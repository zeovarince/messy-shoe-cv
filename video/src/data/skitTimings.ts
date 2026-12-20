import {ACTIVE_LINES} from './recordedAudio';
// Timeline skit: menggabungkan skitScript.json (urutan, gap, beat) dengan
// skitAudioManifest.json (durasi TTS aktual). Jika manifest belum berisi durasi,
// dipakai estimasi dari jumlah kata agar scene tetap bisa di-preview.

import {
  SKIT_BEATS,
  SKIT_LINES,
  SKIT_SCRIPT,
  getAudioSrc,
  type SkitBeat,
  type SkitLine,
} from './skitScript';
import manifestJson from './skitAudioManifest.json';

export const SKIT_FPS = SKIT_SCRIPT.fps;
export const SKIT_TARGET_SEC = SKIT_SCRIPT.targetTotalSec;

export type SkitAudioManifestEntry = {
  file: string;
  /** Durasi file MP3 mentah (termasuk hening awal/akhir). */
  durationSec: number;
  /** Detik dari awal file sampai suara mulai terdengar (lead silence). */
  speechStartSec?: number;
  /** Detik suara berakhir di dalam file. */
  speechEndSec?: number;
  /** Durasi efektif suara (tanpa hening awal/akhir) — dipakai untuk timeline. */
  speechDurationSec?: number;
  speaker?: string;
  beat?: number;
  text?: string;
};

export type SkitAudioManifest = {
  generatedAt: string | null;
  provider?: string | null;
  totalSpeechSec?: number;
  totalFileDurationSec?: number;
  lines: Record<string, SkitAudioManifestEntry>;
};

export const SKIT_AUDIO_MANIFEST = manifestJson as unknown as SkitAudioManifest;

export type SkitLineTiming = {
  id: string;
  speaker: SkitLine['speaker'];
  beat: number;
  text: string;
  expression?: string;
  audioSrc: string;
  /** Detik mulai suara terdengar (relatif ke awal skit). */
  fromSec: number;
  /** Detik suara selesai (relatif ke awal skit). */
  toSec: number;
  /** Durasi efektif suara (tanpa hening). */
  durationSec: number;
  /** Frame mulai suara terdengar (untuk perubahan ekspresi/subtitle). */
  fromFrame: number;
  /** Durasi efektif dalam frame. */
  durationInFrames: number;
  /** Detik mulai file audio diputar = fromSec - lead silence. */
  audioFromSec: number;
  /** Frame mulai file audio diputar; pakai untuk <Sequence> audio. */
  audioFromFrame: number;
  /** Hening awal file yang ikut diputar (detik). */
  leadSilenceSec: number;
  /** true bila durasi masih estimasi (file TTS belum ada di manifest). */
  isEstimated: boolean;
};

export type SkitBeatTiming = {
  id: number;
  key: string;
  name: string;
  fromSec: number;
  toSec: number;
  durationSec: number;
  fromFrame: number;
  durationInFrames: number;
  lineIds: string[];
};

export type SkitTimeline = {
  fps: number;
  targetTotalSec: number;
  totalSec: number;
  totalFrames: number;
  overTarget: boolean;
  warnings: string[];
  beats: SkitBeatTiming[];
  lines: SkitLineTiming[];
};

const round3 = (value: number): number => Math.round(value * 1000) / 1000;

const estimateDurationSec = (line: SkitLine): number => {
  const words = line.text.trim().split(/\s+/).filter(Boolean).length;
  // Rata-rata TTS Indonesia ±2,45 kata/detik + jeda napas kecil.
  return Math.max(1.1, words / 2.45 + 0.25);
};

export const buildSkitTimeline = (options?: {
  manifest?: SkitAudioManifest;
  fps?: number;
}): SkitTimeline => {
  const fps = options?.fps ?? SKIT_FPS;
  const manifest = options?.manifest ?? SKIT_AUDIO_MANIFEST;
  const warnings: string[] = [];

  const beats: SkitBeatTiming[] = [];
  const lines: SkitLineTiming[] = [];

  const sortedBeats = [...SKIT_BEATS].sort((a, b) => a.id - b.id);
  let cursorSec = 0;

  for (const beat of sortedBeats) {
    const beatStartSec = cursorSec;
    const beatLines = SKIT_LINES.filter((line) => line.beat === beat.id);
    let t = beatStartSec + beat.leadInSec;
    let lastLineEnd = beatStartSec;
    const lineIds: string[] = [];

    for (const line of beatLines) {
      const entry = ACTIVE_LINES[line.id] ?? manifest.lines?.[line.id];
      const hasSpeechDuration =
        typeof entry?.speechDurationSec === 'number' && entry.speechDurationSec > 0;
      const hasFileDuration =
        typeof entry?.durationSec === 'number' && entry.durationSec > 0;
      const hasRealDuration = hasSpeechDuration || hasFileDuration;
      const durationSec = hasSpeechDuration
        ? entry.speechDurationSec!
        : hasFileDuration
          ? entry.durationSec!
          : estimateDurationSec(line);
      const leadSilenceSec =
        hasFileDuration && typeof entry?.speechStartSec === 'number'
          ? Math.max(0, entry.speechStartSec)
          : 0;

      if (!hasRealDuration) {
        warnings.push(
          `Durasi "${line.id}" masih estimasi (belum ada di skitAudioManifest.json).`,
        );
      }

      const fromSec = round3(t);
      const toSec = round3(fromSec + durationSec);
      const fromFrame = Math.round(fromSec * fps);
      const durationInFrames = Math.max(
        1,
        Math.ceil(toSec * fps) - fromFrame,
      );
      const audioFromSec = round3(Math.max(0, fromSec - leadSilenceSec));
      const audioFromFrame = Math.round(audioFromSec * fps);

      lines.push({
        id: line.id,
        speaker: line.speaker,
        beat: line.beat,
        text: line.text,
        expression: line.expression,
        audioSrc: getAudioSrc(line),
        fromSec,
        toSec,
        durationSec: round3(durationSec),
        fromFrame,
        durationInFrames,
        audioFromSec,
        audioFromFrame,
        leadSilenceSec: round3(leadSilenceSec),
        isEstimated: !hasRealDuration,
      });

      lineIds.push(line.id);
      lastLineEnd = toSec;
      t = toSec + (line.gapAfterSec ?? 0.35);
    }

    const contentEndSec = beatLines.length
      ? lastLineEnd + beat.tailSec
      : beatStartSec + beat.plannedDurationSec;
    const durationSec = Math.max(beat.plannedDurationSec, contentEndSec - beatStartSec);
    const beatEndSec = round3(beatStartSec + durationSec);
    const fromFrame = Math.round(beatStartSec * fps);
    const durationInFrames = Math.max(1, Math.round(beatEndSec * fps) - fromFrame);

    beats.push({
      id: beat.id,
      key: beat.key,
      name: beat.name,
      fromSec: round3(beatStartSec),
      toSec: beatEndSec,
      durationSec: round3(durationSec),
      fromFrame,
      durationInFrames,
      lineIds,
    });

    cursorSec = beatEndSec;
  }

  const totalSec = round3(cursorSec);
  const totalFrames = Math.round(totalSec * fps);
  const overTarget = totalSec > SKIT_TARGET_SEC + 0.05;

  if (overTarget) {
    warnings.push(
      `Durasi skit ${totalSec.toFixed(2)}s melebihi target ${SKIT_TARGET_SEC}s. ` +
        `Percepat rate TTS, pangkas kalimat di skitScript.json, atau tambah durasi skit.`,
    );
  }

  return {
    fps,
    targetTotalSec: SKIT_TARGET_SEC,
    totalSec,
    totalFrames,
    overTarget,
    warnings,
    beats,
    lines,
  };
};

/** Timeline default (manifest aktual bila sudah ada; fallback estimasi). */
export const SKIT_TIMELINE = buildSkitTimeline();

export const getLineTiming = (lineId: string): SkitLineTiming => {
  const found = SKIT_TIMELINE.lines.find((line) => line.id === lineId);
  if (!found) {
    throw new Error(`Timing untuk baris "${lineId}" tidak ditemukan.`);
  }
  return found;
};

export const getBeatTiming = (beatId: number): SkitBeatTiming => {
  const found = SKIT_TIMELINE.beats.find((beat) => beat.id === beatId);
  if (!found) {
    throw new Error(`Timing untuk beat ${beatId} tidak ditemukan.`);
  }
  return found;
};
