#!/usr/bin/env python3
"""Generate VO TTS AI untuk scene S00, S02–S10 (di luar skit S01B).

Sumber:
  - video/src/data/voScript.json        (teks per scene & jeda)
  - video/src/data/voiceProfiles.json    (profil suara Edge per karakter)
  - video/src/data/pronunciation.json    (kamus pelafalan)

Output:
  - video/public/audio/vo/vo_<line_id>.mp3
  - video/src/data/voAudioManifest.json

Contoh:
  python video/scripts/tts/generate_vo.py
  python video/scripts/tts/generate_vo.py --force
  python video/scripts/tts/generate_vo.py --only S08 --force
"""

from __future__ import annotations

import argparse
import asyncio
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import edge_tts

VIDEO_ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = VIDEO_ROOT / "src" / "data"
OUT_DIR = VIDEO_ROOT / "public" / "audio" / "vo"

SCRIPT_PATH = DATA_DIR / "voScript.json"
VOICES_PATH = DATA_DIR / "voiceProfiles.json"
PRONUNCIATION_PATH = DATA_DIR / "pronunciation.json"
MANIFEST_PATH = DATA_DIR / "voAudioManifest.json"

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
    items = sorted(mapping.items(), key=lambda item: len(item[0]), reverse=True)
    return [(re.compile(re.escape(source), re.IGNORECASE), target) for source, target in items]


def apply_pronunciation(text: str, patterns: list[tuple[re.Pattern[str], str]]) -> str:
    result = text
    for pattern, replacement in patterns:
        result = pattern.sub(replacement, result)
    return result


async def edge_save(text: str, profile: dict[str, Any], out_path: Path) -> None:
    last_error: Exception | None = None
    for attempt in range(3):
        try:
            communicate = edge_tts.Communicate(
                text=text,
                voice=str(profile["voice"]),
                rate=str(profile.get("rate", "+0%")),
                pitch=str(profile.get("pitch", "+0Hz")),
            )
            await communicate.save(str(out_path))
            if out_path.exists() and out_path.stat().st_size > 1000:
                return
            last_error = RuntimeError("file hasil kosong")
        except Exception as exc:  # noqa: BLE001
            last_error = exc
        await asyncio.sleep(0.8 * (attempt + 1))
    raise RuntimeError(f"Edge TTS gagal untuk '{text[:40]}...': {last_error}")


def analyze_speech_window(path: Path) -> dict[str, float]:
    import numpy as np
    import soundfile as sf

    data, sr = sf.read(str(path), dtype="float32")
    if data.ndim > 1:
        data = data.mean(axis=1)
    file_duration = len(data) / sr
    hop = max(1, int(sr * SPEECH_FRAME_SEC))
    frame_count = len(data) // hop
    if frame_count == 0:
        return {
            "durationSec": round(file_duration, 3),
            "speechStartSec": 0.0,
            "speechEndSec": round(file_duration, 3),
            "speechDurationSec": round(file_duration, 3),
        }
    frames = data[: frame_count * hop].reshape(frame_count, hop)
    rms = np.sqrt(np.mean(frames**2, axis=1))
    peak = float(rms.max())
    if peak <= 1e-6:
        return {
            "durationSec": round(file_duration, 3),
            "speechStartSec": 0.0,
            "speechEndSec": round(file_duration, 3),
            "speechDurationSec": round(file_duration, 3),
        }
    voiced = np.flatnonzero(rms > peak * SPEECH_THRESHOLD_RATIO)
    start = max(0.0, float(voiced[0]) * hop / sr - SPEECH_PAD_START_SEC)
    end = min(file_duration, float(voiced[-1] + 1) * hop / sr + SPEECH_PAD_END_SEC)
    return {
        "durationSec": round(file_duration, 3),
        "speechStartSec": round(start, 3),
        "speechEndSec": round(end, 3),
        "speechDurationSec": round(end - start, 3),
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate VO TTS AI untuk scene non-skit.")
    parser.add_argument("--force", action="store_true", help="Regenerate walau file sudah ada.")
    parser.add_argument("--only", default="", help="Filter ID scene, contoh: S08,S09")
    args = parser.parse_args()

    script = load_json(SCRIPT_PATH)
    voices = load_json(VOICES_PATH)
    pronunciation = load_json(PRONUNCIATION_PATH)
    patterns = compile_pronunciation(pronunciation.get("map", {}))

    only = {token.strip().upper() for token in args.only.split(",") if token.strip()}
    scenes: dict[str, Any] = script.get("scenes", {})
    if only:
        scenes = {k: v for k, v in scenes.items() if k.upper() in only}
    if not scenes:
        print("Tidak ada scene yang dipilih.", file=sys.stderr)
        return 2

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    existing = load_json(MANIFEST_PATH) if MANIFEST_PATH.exists() else {}
    manifest_lines: dict[str, Any] = dict(existing.get("lines", {})) if only else {}

    failures: list[str] = []
    total_speech = 0.0
    for scene_id, scene in scenes.items():
        scene_speaker = str(scene.get("speaker", "raffi"))
        print(f"[{scene_id}]")
        for line in scene.get("lines", []):
            line_id = str(line["id"])
            speaker = str(line.get("speaker", scene_speaker))
            character = voices.get("characters", {}).get(speaker)
            if not character:
                failures.append(f"{line_id}: speaker '{speaker}' tidak ada di voiceProfiles.json")
                print(f"  [FAIL] {line_id}: speaker '{speaker}' tidak ditemukan")
                continue
            profile = character.get("providers", {}).get("edge")
            if not profile:
                failures.append(f"{line_id}: profil edge untuk '{speaker}' tidak ada")
                print(f"  [FAIL] {line_id}: profil edge '{speaker}' tidak ditemukan")
                continue
            tts_text = apply_pronunciation(str(line["text"]), patterns)
            out_path = OUT_DIR / f"vo_{line_id}.mp3"
            if args.force or not out_path.exists() or out_path.stat().st_size < 1000:
                try:
                    asyncio.run(edge_save(tts_text, profile, out_path))
                    status = "OK"
                except Exception as exc:  # noqa: BLE001
                    failures.append(f"{line_id}: {exc}")
                    print(f"  [FAIL] {line_id}: {exc}")
                    continue
            else:
                status = "SKIP"
            info = analyze_speech_window(out_path)
            manifest_lines[line_id] = {
                "id": line_id,
                "scene": scene_id,
                "speaker": speaker,
                "file": f"audio/vo/vo_{line_id}.mp3",
                "text": line["text"],
                "ttsText": tts_text if tts_text != line["text"] else None,
                "gapAfterSec": float(line.get("gapAfterSec", 0)),
                **info,
            }
            total_speech += info["speechDurationSec"]
            print(
                f"  [{status}] {line_id:<10} suara {info['speechDurationSec']:5.2f}s "
                f"(file {info['durationSec']:5.2f}s, lead {info['speechStartSec']:.2f}s)"
            )

    # Susun ulang urutan lines sesuai script penuh agar stabil.
    ordered: dict[str, Any] = {}
    for scene_id, scene in script.get("scenes", {}).items():
        for line in scene.get("lines", []):
            line_id = str(line["id"])
            if line_id in manifest_lines:
                ordered[line_id] = manifest_lines[line_id]

    manifest = {
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "provider": "edge",
        "totalSpeechSec": round(
            sum(float(entry["speechDurationSec"]) for entry in ordered.values()), 3
        ),
        "lines": ordered,
    }
    write_json(MANIFEST_PATH, manifest)
    print("-" * 72)
    print(
        f"Selesai: {len(ordered)} baris VO, total suara {manifest['totalSpeechSec']:.2f}s. "
        f"Manifest: {MANIFEST_PATH}"
    )
    if failures:
        print("Gagal:", file=sys.stderr)
        for failure in failures:
            print(f"  - {failure}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
