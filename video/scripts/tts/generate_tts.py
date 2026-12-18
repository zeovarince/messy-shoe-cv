#!/usr/bin/env python3
"""Generate dialog skit (TTS AI) + skitAudioManifest.json.

Sumber data:
  - video/src/data/skitScript.json      (daftar kalimat, speaker, beat, gap)
  - video/src/data/voiceProfiles.json   (voice/rate/pitch/model per karakter)
  - video/src/data/pronunciation.json   (kamus pelafalan istilah teknis)

Output:
  - video/public/audio/skit/skit_<line_id>.mp3
  - video/src/data/skitAudioManifest.json

Contoh:
  python video/scripts/tts/generate_tts.py --provider edge
  python video/scripts/tts/generate_tts.py --only hendrik --force
  python video/scripts/tts/generate_tts.py --provider elevenlabs --only pakmul_b4_l2 --force
  python video/scripts/tts/generate_tts.py --list
"""

from __future__ import annotations

import argparse
import asyncio
import json
import os
import re
import shutil
import subprocess
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

VIDEO_ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = VIDEO_ROOT / "src" / "data"
PUBLIC_DIR = VIDEO_ROOT / "public"
OUT_DIR = PUBLIC_DIR / "audio" / "skit"

SCRIPT_PATH = DATA_DIR / "skitScript.json"
VOICES_PATH = DATA_DIR / "voiceProfiles.json"
PRONUNCIATION_PATH = DATA_DIR / "pronunciation.json"
MANIFEST_PATH = DATA_DIR / "skitAudioManifest.json"

PROVIDERS = ("edge", "elevenlabs", "openai")

# Analisis jendela suara (RMS per 20ms) untuk mengabaikan hening di awal/akhir file.
SPEECH_FRAME_SEC = 0.02
SPEECH_THRESHOLD_RATIO = 0.03
SPEECH_PAD_START_SEC = 0.06
SPEECH_PAD_END_SEC = 0.10


def load_json(path: Path) -> dict[str, Any]:
    with path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def write_json(path: Path, data: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8", newline="\n") as handle:
        json.dump(data, handle, ensure_ascii=False, indent=2)
        handle.write("\n")


def compile_pronunciation(mapping: dict[str, str]) -> list[tuple[re.Pattern[str], str]]:
    # Frasa terpanjang dulu agar "ESP32-CAM" tidak diproses sebagai "ESP32".
    items = sorted(mapping.items(), key=lambda item: len(item[0]), reverse=True)
    return [(re.compile(re.escape(source), re.IGNORECASE), target) for source, target in items]


def apply_pronunciation(text: str, patterns: list[tuple[re.Pattern[str], str]]) -> str:
    result = text
    for pattern, replacement in patterns:
        result = pattern.sub(replacement, result)
    return result


def resolve_tts_text(line: dict[str, Any], patterns: list[tuple[re.Pattern[str], str]]) -> str:
    if line.get("ttsText"):
        return str(line["ttsText"])
    return apply_pronunciation(str(line["text"]), patterns)


def estimate_duration_sec(line: dict[str, Any]) -> float:
    words = len(re.findall(r"\S+", str(line["text"])))
    return max(1.1, words / 2.45 + 0.25)


def get_duration_sec(path: Path, fallback_line: dict[str, Any]) -> tuple[float, bool]:
    """Return (durationSec, isEstimated)."""
    ffprobe = shutil.which("ffprobe")
    if ffprobe:
        try:
            completed = subprocess.run(
                [
                    ffprobe,
                    "-v",
                    "error",
                    "-show_entries",
                    "format=duration",
                    "-of",
                    "default=nw=1:nk=1",
                    str(path),
                ],
                capture_output=True,
                text=True,
                check=True,
                timeout=30,
            )
            value = completed.stdout.strip()
            if value:
                return float(value), False
        except Exception:
            pass

    try:
        from mutagen.mp3 import MP3  # type: ignore

        return float(MP3(str(path)).info.length), False
    except Exception:
        pass

    try:
        from mutagen import File as MutagenFile  # type: ignore

        media = MutagenFile(str(path))
        if media is not None and media.info is not None:
            return float(media.info.length), False
    except Exception:
        pass

    return estimate_duration_sec(fallback_line), True


def analyze_speech_window(path: Path) -> dict[str, float] | None:
    """Cari awal & akhir suara (bukan hening) di file TTS.

    Return dict berisi speechStartSec, speechEndSec, speechDurationSec, atau None
    bila soundfile/numpy tidak tersedia atau file tidak bisa dianalisis.
    """
    try:
        import numpy as np  # type: ignore
        import soundfile as sf  # type: ignore
    except ImportError:
        return None

    try:
        data, sr = sf.read(str(path), dtype="float32")
    except Exception:
        return None
    if data.size == 0:
        return None
    if data.ndim > 1:
        data = data.mean(axis=1)

    file_duration = len(data) / sr
    hop = max(1, int(sr * SPEECH_FRAME_SEC))
    frame_count = len(data) // hop
    if frame_count == 0:
        return None
    frames = data[: frame_count * hop].reshape(frame_count, hop)
    rms = np.sqrt(np.mean(frames**2, axis=1))
    peak = float(rms.max())
    if peak <= 1e-6:
        return None

    voiced = np.flatnonzero(rms > peak * SPEECH_THRESHOLD_RATIO)
    if voiced.size == 0:
        return None

    start = max(0.0, float(voiced[0]) * hop / sr - SPEECH_PAD_START_SEC)
    end = min(file_duration, float(voiced[-1] + 1) * hop / sr + SPEECH_PAD_END_SEC)
    return {
        "speechStartSec": round(start, 3),
        "speechEndSec": round(end, 3),
        "speechDurationSec": round(end - start, 3),
    }


async def _edge_save(text: str, profile: dict[str, Any], out_path: Path) -> None:
    try:
        import edge_tts  # type: ignore
    except ImportError as exc:
        raise RuntimeError(
            "Paket 'edge-tts' belum terpasang. Jalankan: "
            "python -m pip install -r video/scripts/tts/requirements.txt"
        ) from exc

    communicate = edge_tts.Communicate(
        text=text,
        voice=str(profile["voice"]),
        rate=str(profile.get("rate", "+0%")),
        pitch=str(profile.get("pitch", "+0Hz")),
    )
    await communicate.save(str(out_path))


def _http_post_bytes(
    url: str,
    payload: dict[str, Any],
    headers: dict[str, str],
    timeout: int = 180,
) -> bytes:
    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        method="POST",
        headers=headers,
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return response.read()
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {exc.code} dari {url}: {body[:500]}") from exc
    except urllib.error.URLError as exc:
        raise RuntimeError(f"Gagal terhubung ke {url}: {exc.reason}") from exc


def _elevenlabs_save(text: str, profile: dict[str, Any], out_path: Path) -> None:
    api_key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("Environment variable ELEVENLABS_API_KEY belum di-set.")

    voice_id = str(profile.get("voiceId", "")).strip()
    if not voice_id or voice_id.startswith("REPLACE_WITH_"):
        raise RuntimeError(
            "voiceId ElevenLabs masih placeholder. Isi di src/data/voiceProfiles.json."
        )

    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128"
    payload = {
        "text": text,
        "model_id": str(profile.get("model", "eleven_multilingual_v2")),
        "voice_settings": {
            "stability": float(profile.get("stability", 0.5)),
            "similarity_boost": float(profile.get("similarityBoost", 0.8)),
            "style": float(profile.get("style", 0.3)),
            "use_speaker_boost": bool(profile.get("useSpeakerBoost", True)),
        },
    }
    audio = _http_post_bytes(
        url,
        payload,
        {
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        },
    )
    out_path.write_bytes(audio)


def _openai_save(text: str, profile: dict[str, Any], out_path: Path) -> None:
    api_key = os.environ.get("OPENAI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("Environment variable OPENAI_API_KEY belum di-set.")

    payload: dict[str, Any] = {
        "model": str(profile.get("model", "gpt-4o-mini-tts")),
        "voice": str(profile.get("voice", "onyx")),
        "input": text,
    }
    if profile.get("instructions"):
        payload["instructions"] = str(profile["instructions"])

    audio = _http_post_bytes(
        "https://api.openai.com/v1/audio/speech",
        payload,
        {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        },
    )
    out_path.write_bytes(audio)


def generate_audio(
    provider: str,
    text: str,
    profile: dict[str, Any],
    out_path: Path,
) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    if provider == "edge":
        asyncio.run(_edge_save(text, profile, out_path))
    elif provider == "elevenlabs":
        _elevenlabs_save(text, profile, out_path)
    elif provider == "openai":
        _openai_save(text, profile, out_path)
    else:
        raise RuntimeError(f"Provider tidak dikenal: {provider}")


def matches_filter(line: dict[str, Any], filters: list[str]) -> bool:
    if not filters:
        return True
    line_id = str(line["id"]).lower()
    speaker = str(line["speaker"]).lower()
    return any(token == line_id or token == speaker for token in filters)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate dialog skit dengan TTS AI dan tulis skitAudioManifest.json.",
    )
    parser.add_argument(
        "--provider",
        choices=PROVIDERS,
        default=os.environ.get("TTS_PROVIDER", "edge"),
        help="Provider TTS (default: env TTS_PROVIDER atau edge).",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Regenerate walau file MP3 sudah ada.",
    )
    parser.add_argument(
        "--only",
        default="",
        help="Filter id baris atau speaker, pisahkan koma. Contoh: hendrik,pakmul_b4_l2",
    )
    parser.add_argument(
        "--list",
        action="store_true",
        help="Tampilkan daftar baris skit lalu keluar (tanpa generate).",
    )
    args = parser.parse_args()

    script = load_json(SCRIPT_PATH)
    voices = load_json(VOICES_PATH)
    pronunciation = load_json(PRONUNCIATION_PATH)
    patterns = compile_pronunciation(pronunciation.get("map", {}))

    lines: list[dict[str, Any]] = list(script.get("lines", []))
    if not lines:
        print("Tidak ada baris pada skitScript.json.", file=sys.stderr)
        return 2

    if args.list:
        print(f"{'ID':<20} {'SPEAKER':<11} {'BEAT':<4} TEXT")
        print("-" * 100)
        for line in lines:
            print(
                f"{line['id']:<20} {line['speaker']:<11} {line['beat']:<4} {line['text']}"
            )
        return 0

    filters = [token.strip().lower() for token in args.only.split(",") if token.strip()]
    selected = [line for line in lines if matches_filter(line, filters)]
    if not selected:
        print(f"Filter --only tidak cocok dengan baris mana pun: {args.only}", file=sys.stderr)
        return 2

    existing_manifest = load_json(MANIFEST_PATH) if MANIFEST_PATH.exists() else {}
    manifest_lines: dict[str, Any] = (
        dict(existing_manifest.get("lines", {})) if filters else {}
    )

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    failures: list[str] = []
    estimate_warnings: list[str] = []
    generated_count = 0
    skipped_count = 0

    for line in selected:
        line_id = str(line["id"])
        speaker = str(line["speaker"])
        out_path = OUT_DIR / f"skit_{line_id}.mp3"
        rel_file = f"audio/skit/{out_path.name}"

        character = voices.get("characters", {}).get(speaker)
        if not character:
            failures.append(f"{line_id}: speaker '{speaker}' tidak ada di voiceProfiles.json")
            manifest_lines.pop(line_id, None)
            print(f"[FAIL] {line_id}: profil speaker '{speaker}' tidak ditemukan")
            continue

        profile = character.get("providers", {}).get(args.provider)
        if not profile:
            failures.append(f"{line_id}: profil provider '{args.provider}' tidak ada")
            manifest_lines.pop(line_id, None)
            print(f"[FAIL] {line_id}: profil provider '{args.provider}' tidak ditemukan")
            continue

        tts_text = resolve_tts_text(line, patterns)
        status = "skip"

        if args.force or not out_path.exists():
            try:
                generate_audio(args.provider, tts_text, profile, out_path)
                status = "ok"
                generated_count += 1
            except Exception as exc:  # noqa: BLE001 - continue generating other lines
                failures.append(f"{line_id}: {exc}")
                if not out_path.exists():
                    manifest_lines.pop(line_id, None)
                print(f"[FAIL] {line_id} ({speaker}): {exc}")
                continue
        else:
            skipped_count += 1

        duration_sec, is_estimated = get_duration_sec(out_path, line)
        if is_estimated:
            estimate_warnings.append(line_id)

        speech_window = None if is_estimated else analyze_speech_window(out_path)
        if speech_window is None:
            speech_start = 0.0
            speech_duration = round(max(0.5, duration_sec - 0.2), 3)
        else:
            speech_start = speech_window["speechStartSec"]
            speech_duration = speech_window["speechDurationSec"]
        speech_end = round(speech_start + speech_duration, 3)

        manifest_lines[line_id] = {
            "file": rel_file,
            "durationSec": round(duration_sec, 3),
            "speechStartSec": speech_start,
            "speechEndSec": speech_end,
            "speechDurationSec": speech_duration,
            "speaker": speaker,
            "beat": line["beat"],
            "text": line["text"],
        }

        preview = tts_text if tts_text != line["text"] else ""
        suffix = f" | TTS: {preview}" if preview else ""
        flag = " (estimasi durasi)" if is_estimated else ""
        print(
            f"[{status.upper():<4}] {line_id:<20} {speech_duration:5.2f}s suara"
            f" (file {duration_sec:5.2f}s){flag}{suffix}"
        )

    ordered_lines = {
        str(line["id"]): manifest_lines[str(line["id"])]
        for line in lines
        if str(line["id"]) in manifest_lines
    }
    total_speech_sec = round(
        sum(float(entry.get("speechDurationSec", 0)) for entry in ordered_lines.values()),
        3,
    )
    total_file_duration_sec = round(
        sum(float(entry.get("durationSec", 0)) for entry in ordered_lines.values()),
        3,
    )
    manifest = {
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "provider": args.provider,
        "totalSpeechSec": total_speech_sec,
        "totalFileDurationSec": total_file_duration_sec,
        "lines": ordered_lines,
    }
    write_json(MANIFEST_PATH, manifest)

    print("-" * 80)
    print(
        f"Selesai: {generated_count} digenerate, {skipped_count} dilewati, "
        f"{len(failures)} gagal. Total durasi suara: {total_speech_sec:.2f}s "
        f"(durasi file mentah: {total_file_duration_sec:.2f}s)"
    )
    print(f"Manifest: {MANIFEST_PATH}")
    if estimate_warnings:
        print(
            "Peringatan: durasi masih estimasi untuk: " + ", ".join(estimate_warnings),
            file=sys.stderr,
        )
    if failures:
        print("Gagal:", file=sys.stderr)
        for failure in failures:
            print(f"  - {failure}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
