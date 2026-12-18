// Sumber tunggal naskah skit untuk Remotion & scripts/tts/generate_tts.py.
// Edit skitScript.json; file ini hanya menyediakan tipe & helper.

import skitScriptJson from './skitScript.json';
import {applyPronunciation} from './pronunciation';
import type {SpeakerId} from './voiceProfiles';

export type SkitBeat = {
  id: number;
  key: string;
  name: string;
  plannedDurationSec: number;
  leadInSec: number;
  tailSec: number;
};

export type SkitLine = {
  id: string;
  speaker: SpeakerId;
  beat: number;
  gapAfterSec: number;
  expression?: string;
  text: string;
  /** Opsional: override teks TTS jika kamus pelafalan tidak cukup. */
  ttsText?: string;
};

export type SkitScript = {
  title: string;
  fps: number;
  targetTotalSec: number;
  beats: SkitBeat[];
  lines: SkitLine[];
};

export const SKIT_SCRIPT = skitScriptJson as unknown as SkitScript;
export const SKIT_BEATS: SkitBeat[] = SKIT_SCRIPT.beats;
export const SKIT_LINES: SkitLine[] = SKIT_SCRIPT.lines;

export const getLine = (lineId: string): SkitLine => {
  const line = SKIT_LINES.find((item) => item.id === lineId);
  if (!line) {
    throw new Error(`Baris skit "${lineId}" tidak ditemukan di skitScript.json.`);
  }
  return line;
};

export const getBeat = (beatId: number): SkitBeat => {
  const beat = SKIT_BEATS.find((item) => item.id === beatId);
  if (!beat) {
    throw new Error(`Beat skit ${beatId} tidak ditemukan di skitScript.json.`);
  }
  return beat;
};

/** Teks yang dikirim ke TTS (fonetik), sementara subtitle memakai line.text. */
export const getTtsText = (line: SkitLine): string =>
  line.ttsText ?? applyPronunciation(line.text);

/** Path relatif terhadap public/, siap dipakai staticFile(). */
export const getAudioSrc = (lineOrId: SkitLine | string): string => {
  const id = typeof lineOrId === 'string' ? lineOrId : lineOrId.id;
  return `audio/skit/skit_${id}.mp3`;
};

export const getLinesForBeat = (beatId: number): SkitLine[] =>
  SKIT_LINES.filter((line) => line.beat === beatId);
