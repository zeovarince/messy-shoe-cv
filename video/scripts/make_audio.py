#!/usr/bin/env python3
"""Sintesis musik latar lo-fi & SFX orisinal untuk video (tanpa aset pihak ketiga).

Output ke video/public/music/:
  bgm_lofi.wav   — bed musik penuh (dipakai Remotion dengan volume rendah)
  sfx/*.wav      — pop, whoosh, ding, impact, success, ui_tick, alarm.mp3 (dari repo)
"""

from __future__ import annotations

import shutil
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

VIDEO_ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = VIDEO_ROOT / "public" / "music"
SFX_DIR = OUT_DIR / "sfx"
SR = 44100
DURATION_SEC = 380.0

rng = np.random.default_rng(20261220)


def midi_to_hz(note: float) -> float:
    return 440.0 * (2.0 ** ((note - 69.0) / 12.0))


def add(buf: np.ndarray, start_sec: float, wave: np.ndarray, gain: float = 1.0) -> None:
    start = int(round(start_sec * SR))
    if start >= len(buf):
        return
    end = min(len(buf), start + len(wave))
    buf[start:end] += (wave[: end - start] * gain).astype(np.float32)


def epiano(freq: float, dur: float, amp: float = 0.12) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    tone = np.zeros(n, dtype=np.float32)
    for k, a in enumerate([1.0, 0.32, 0.16, 0.07, 0.035], start=1):
        tone += a * np.sin(2 * np.pi * freq * k * t + 0.15 * k * np.sin(2 * np.pi * 4.2 * t))
    attack = np.minimum(1.0, t / 0.012)
    decay = 0.35 + 0.65 * np.exp(-t / 1.9)
    release = np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.35))
    trem = 1.0 + 0.06 * np.sin(2 * np.pi * 4.6 * t)
    return (tone * attack * decay * release * trem * amp).astype(np.float32)


def pluck(freq: float, dur: float, amp: float = 0.06) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    tone = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * 2 * freq * t) + 0.12 * np.sin(2 * np.pi * 3 * freq * t)
    env = np.exp(-t / 0.28) * np.minimum(1.0, t / 0.004)
    return (tone * env * amp).astype(np.float32)


def pad_chord(notes: list[float], dur: float, amp: float = 0.035) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    tone = np.zeros(n, dtype=np.float32)
    for i, freq in enumerate(notes):
        det = 1.0 + 0.0015 * (-1) ** i
        sw = np.sin(2 * np.pi * freq * det * t + 0.4 * np.sin(2 * np.pi * 0.13 * t + i))
        sw += 0.28 * np.sin(2 * np.pi * freq * 2 * det * t + 0.2 * np.sin(2 * np.pi * 0.11 * t + i * 2))
        tone += sw
    attack = np.minimum(1.0, t / 1.2)
    release = np.minimum(1.0, np.maximum(0.0, (dur - t) / 1.2))
    lfo = 0.85 + 0.15 * np.sin(2 * np.pi * 0.09 * t)
    return (tone / max(1, len(notes)) * attack * release * lfo * amp).astype(np.float32)


def bass_note(freq: float, dur: float, amp: float = 0.15) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    tone = np.sin(2 * np.pi * freq * t) + 0.22 * np.sin(2 * np.pi * 2 * freq * t) + 0.06 * np.sin(2 * np.pi * 3 * freq * t)
    env = np.minimum(1.0, t / 0.02) * np.exp(-t / 0.7) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.06))
    return (tone * env * amp).astype(np.float32)


def kick(amp: float = 0.22) -> np.ndarray:
    n = int(0.32 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    freq = 48.0 + 70.0 * np.exp(-t / 0.045)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    tone = np.sin(phase) * np.exp(-t / 0.12)
    return (tone * amp).astype(np.float32)


def snare(amp: float = 0.05) -> np.ndarray:
    n = int(0.22 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    noise = rng.standard_normal(n).astype(np.float32)
    sos = signal.butter(2, [1400, 5200], btype="bandpass", fs=SR, output="sos")
    noise = signal.sosfilt(sos, noise).astype(np.float32)
    tone = 0.35 * np.sin(2 * np.pi * 185 * t)
    env = np.exp(-t / 0.055) * np.minimum(1.0, t / 0.002)
    return ((noise * 0.8 + tone) * env * amp).astype(np.float32)


def hat(amp: float = 0.018, decay: float = 0.028) -> np.ndarray:
    n = int(0.09 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    noise = rng.standard_normal(n).astype(np.float32)
    sos = signal.butter(3, 6500, btype="highpass", fs=SR, output="sos")
    noise = signal.sosfilt(sos, noise).astype(np.float32)
    env = np.exp(-t / decay) * np.minimum(1.0, t / 0.001)
    return (noise * env * amp).astype(np.float32)


CHORDS = [
    # (bass midi, pad/epiano voicing, arp notes)
    (38, [50, 53, 57, 60, 64], [74, 77, 81, 76]),      # Dm9
    (34, [46, 50, 53, 57, 60], [70, 74, 77, 73]),      # Bbmaj7
    (41, [53, 57, 60, 64, 67], [77, 81, 84, 79]),      # Fmaj9
    (36, [48, 52, 55, 60, 62], [72, 76, 79, 74]),      # Cadd9
]


def build_bgm() -> np.ndarray:
    total = int(DURATION_SEC * SR)
    buf = np.zeros(total, dtype=np.float32)
    bpm = 82.0
    beat = 60.0 / bpm
    bar = 4 * beat
    chord_dur = 2 * bar  # 2 bar per chord

    kicks = [kick(0.20), kick(0.16)]
    snares = [snare(0.05), snare(0.06)]
    hat_closed = hat(0.016)
    hat_open = hat(0.024, 0.07)

    chord_index = 0
    t0 = 0.0
    while t0 < DURATION_SEC + chord_dur:
        bass_midi, voicing, arp = CHORDS[chord_index % len(CHORDS)]
        # E-piano voicing
        for i, note in enumerate(voicing):
            add(buf, t0 + 0.012 * i, epiano(midi_to_hz(note), chord_dur * 0.96, 0.075))
            add(buf, t0 + 0.03 * i, epiano(midi_to_hz(note + 12), chord_dur * 0.9, 0.028))
        # Pad
        add(buf, t0, pad_chord([midi_to_hz(n - 12) for n in voicing[:4]], chord_dur + 0.6, 0.026))
        # Bass per bar
        for b in range(2):
            bt = t0 + b * bar
            add(buf, bt, bass_note(midi_to_hz(bass_midi), 1.45 * beat, 0.15))
            add(buf, bt + 1.5 * beat, bass_note(midi_to_hz(bass_midi), 0.75 * beat, 0.11))
            add(buf, bt + 2.5 * beat, bass_note(midi_to_hz(bass_midi + 7), 1.1 * beat, 0.12))
        # Drums per bar
        for b in range(2):
            bt = t0 + b * bar
            add(buf, bt, kicks[b % 2])
            add(buf, bt + 2.0 * beat, snares[b % 2])
            if b == 1:
                add(buf, bt + 1.75 * beat, kicks[1].copy() * 0.6)
            for e in range(8):
                ht = bt + e * 0.5 * beat
                if e == 3 and b == 1:
                    add(buf, ht, hat_open)
                else:
                    add(buf, ht, hat_closed * (1.0 if e % 2 == 0 else 0.55))
        # Arpeggio pluck (setiap paruh chord)
        offsets = [0.0, 1.0, 1.5, 2.5, 3.0, 4.0, 5.5, 6.0]
        for j, off in enumerate(offsets):
            if off >= chord_dur / beat:
                break
            note = arp[j % len(arp)]
            add(buf, t0 + off * beat, pluck(midi_to_hz(note), 0.45, 0.038 if j % 2 == 0 else 0.028))
        t0 += chord_dur
        chord_index += 1

    # Mastering sederhana: high-pass, low-pass, normalisasi, fade.
    sos = signal.butter(2, 35, btype="highpass", fs=SR, output="sos")
    buf = signal.sosfilt(sos, buf).astype(np.float32)
    sos2 = signal.butter(2, 11000, btype="lowpass", fs=SR, output="sos")
    buf = signal.sosfilt(sos2, buf).astype(np.float32)
    peak = float(np.max(np.abs(buf)))
    buf = buf / peak * 0.82

    fade_in = int(2.0 * SR)
    fade_out = int(4.0 * SR)
    buf[:fade_in] *= np.linspace(0.0, 1.0, fade_in, dtype=np.float32)
    buf[-fade_out:] *= np.linspace(1.0, 0.0, fade_out, dtype=np.float32)
    return buf


def write_sfx() -> None:
    SFX_DIR.mkdir(parents=True, exist_ok=True)

    # pop
    n = int(0.14 * SR)
    t = np.arange(n) / SR
    freq = 520 + 900 * t
    pop = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t / 0.035) * np.minimum(1, t / 0.002)
    sf.write(SFX_DIR / "pop.wav", (pop * 0.5).astype(np.float32), SR)

    # ui_tick
    n = int(0.05 * SR)
    t = np.arange(n) / SR
    tick = np.sin(2 * np.pi * 1900 * t) * np.exp(-t / 0.008) * 0.35
    sf.write(SFX_DIR / "ui_tick.wav", tick.astype(np.float32), SR)

    # whoosh
    n = int(0.8 * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    noise = signal.sosfilt(signal.butter(2, [300, 6000], btype="bandpass", fs=SR, output="sos"), noise)
    env = (t / 0.8) ** 2.2 * np.exp(-((t - 0.55) ** 2) / 0.02)
    env = np.maximum(env, 0) * np.minimum(1, t / 0.05)
    swish = noise * env * 0.5
    sf.write(SFX_DIR / "whoosh.wav", swish.astype(np.float32), SR)

    # ding
    n = int(1.4 * SR)
    t = np.arange(n) / SR
    ding = np.zeros(n)
    for f, a, d in [(1318.5, 0.4, 0.28), (1975.5, 0.18, 0.2), (2637.0, 0.08, 0.12)]:
        ding += a * np.sin(2 * np.pi * f * t) * np.exp(-t / d)
    ding *= np.minimum(1, t / 0.004)
    sf.write(SFX_DIR / "ding.wav", (ding * 0.5).astype(np.float32), SR)

    # success (3 nada naik)
    n = int(1.1 * SR)
    t = np.arange(n) / SR
    succ = np.zeros(n)
    for i, (f, at) in enumerate([(523.25, 0.0), (659.25, 0.14), (783.99, 0.28), (1046.5, 0.42)]):
        tt = np.maximum(0, t - at)
        env = np.exp(-tt / 0.25) * (t >= at) * np.minimum(1, tt / 0.004)
        succ += (0.28 - 0.03 * i) * np.sin(2 * np.pi * f * tt) * env
    sf.write(SFX_DIR / "success.wav", (succ * 0.5).astype(np.float32), SR)

    # impact
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    freq = 42 + 55 * np.exp(-t / 0.08)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    body = np.sin(phase) * np.exp(-t / 0.22)
    noise = rng.standard_normal(n) * np.exp(-t / 0.06)
    noise = signal.sosfilt(signal.butter(2, 1200, btype="lowpass", fs=SR, output="sos"), noise)
    sf.write(SFX_DIR / "impact.wav", ((body + 0.15 * noise) * 0.6).astype(np.float32), SR)

    # scan/riser
    n = int(1.1 * SR)
    t = np.arange(n) / SR
    freq = 220 * (2 ** (t / 1.1 * 1.0))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    riser = np.sin(phase) * (t / 1.1) ** 2 * 0.16
    sf.write(SFX_DIR / "riser.wav", (riser * np.minimum(1, (1.1 - t) / 0.1)).astype(np.float32), SR)

    # alarm: salin dari repo (jika ada)
    src_alarm = VIDEO_ROOT.parent / "alrm.mp3"
    if src_alarm.exists():
        shutil.copyfile(src_alarm, SFX_DIR / "alarm.mp3")
        print(f"[sfx] alarm.mp3 disalin dari {src_alarm.name}")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    bgm = build_bgm()
    out = OUT_DIR / "bgm_lofi.wav"
    sf.write(out, bgm, SR, subtype="PCM_16")
    print(f"[bgm] {out} ({len(bgm) / SR:.1f}s)")
    write_sfx()
    print(f"[sfx] {SFX_DIR}")


if __name__ == "__main__":
    main()
