import {ACTIVE_LINES} from './recordedAudio';
import {FLOW_FRAMES} from './flowTiming';
// Timeline VO (S00, S02–S10) dihitung dari durasi TTS aktual (voAudioManifest.json)
// + jeda di voScript.json. Skit S01B memakai SKIT_TIMELINE (frame-based).

import voScriptJson from './voScript.json';
import sourceVideoDurations from './sourceVideoDurations.json';
import voAudioManifestJson from './voAudioManifest.json';
import {SKIT_TIMELINE} from './skitTimings';

export const FPS = 30;
const sourceFrames = (id: 'S00' | 'S02') => Math.ceil(sourceVideoDurations[id].ticks * FPS / sourceVideoDurations[id].timescale);
export const S00_FRAMES = sourceFrames('S00');
export const TITLE_FRAMES = 240; // S01 — 8 detik
export const SKIT_FRAMES = SKIT_TIMELINE.totalFrames; // 1917 frame
export const S02_FRAMES = sourceFrames('S02');

export type VoSceneId = 'S00' | 'S02' | 'S03' | 'S04' | 'S05' | 'S06' | 'S07' | 'S08' | 'S09' | 'S10';

type VoLineScript = {
  id: string;
  text: string;
  gapAfterSec: number;
  speaker?: string;
};

type VoSceneScript = {
  speaker: string;
  leadInSec: number;
  tailSec: number;
  minDurationSec: number;
  lines: VoLineScript[];
};

type VoAudioEntry = {
  id: string;
  scene: string;
  speaker: string;
  file: string;
  text: string;
  durationSec: number;
  speechStartSec: number;
  speechEndSec: number;
  speechDurationSec: number;
};

const VO_SCRIPT = voScriptJson as unknown as {scenes: Record<VoSceneId, VoSceneScript>};
const VO_MANIFEST = voAudioManifestJson as unknown as {lines: Record<string, VoAudioEntry>};

export type VoLineTiming = {
  id: string;
  scene: VoSceneId;
  speaker: string;
  text: string;
  audioSrc: string;
  /** Detik relatif awal scene saat suara mulai terdengar. */
  startSec: number;
  endSec: number;
  durationSec: number;
  /** Frame relatif awal scene saat suara mulai terdengar. */
  startFrame: number;
  endFrame: number;
  durationInFrames: number;
  /** Detik relatif awal scene saat file audio mulai diputar (termasuk lead silence). */
  audioFromSec: number;
  audioFromFrame: number;
  audioDurationInFrames: number;
};

export type VoSceneTiming = {
  id: VoSceneId;
  fromSec: number;
  fromFrame: number;
  durationSec: number;
  durationInFrames: number;
  lines: VoLineTiming[];
  lineById: Record<string, VoLineTiming>;
};

const round3 = (value: number): number => Math.round(value * 1000) / 1000;

const buildVoScenes = (): Record<VoSceneId, VoSceneTiming> => {
  const result = {} as Record<VoSceneId, VoSceneTiming>;
  let cursorFrame = 0;
  let cursorSec = 0;
  let titleAndSkitInserted = false;

  for (const sceneId of Object.keys(VO_SCRIPT.scenes) as VoSceneId[]) {
    // S01 (judul) + S01B (skit) disisipkan setelah S00; scene VO lain mengikuti setelahnya.
    if (sceneId !== 'S00' && !titleAndSkitInserted) {
      cursorFrame += TITLE_FRAMES + SKIT_FRAMES;
      cursorSec = round3(cursorSec + (TITLE_FRAMES + SKIT_FRAMES) / FPS);
      titleAndSkitInserted = true;
    }
    const script = VO_SCRIPT.scenes[sceneId];
    const lines: VoLineTiming[] = [];
    const lineById: Record<string, VoLineTiming> = {};
    let cursor = script.leadInSec;
    let lastSpeechEnd = script.leadInSec;

    for (const lineScript of script.lines) {
      const baseEntry = VO_MANIFEST.lines[lineScript.id];
      const entry = baseEntry && {...baseEntry, ...ACTIVE_LINES[lineScript.id]};
      if (!entry) {
        throw new Error(`Audio VO untuk "${lineScript.id}" belum ada di voAudioManifest.json.`);
      }
      const startSec = round3(cursor);
      const endSec = round3(startSec + entry.speechDurationSec);
      const startFrame = Math.round(startSec * FPS);
      const endFrame = Math.ceil(endSec * FPS);
      const audioFromSec = round3(Math.max(0, startSec - entry.speechStartSec));
      const timing: VoLineTiming = {
        id: lineScript.id,
        scene: sceneId,
        speaker: entry.speaker,
        text: lineScript.text,
        audioSrc: entry.file,
        startSec,
        endSec,
        durationSec: round3(entry.speechDurationSec),
        startFrame,
        endFrame,
        durationInFrames: Math.max(1, endFrame - startFrame),
        audioFromSec,
        audioFromFrame: Math.round(audioFromSec * FPS),
        audioDurationInFrames: Math.max(1, Math.ceil(entry.durationSec * FPS)),
      };
      lines.push(timing);
      lineById[timing.id] = timing;
      lastSpeechEnd = endSec;
      cursor = endSec + lineScript.gapAfterSec;
    }

    const contentEnd = lastSpeechEnd + script.tailSec;
    const durationSec = round3(Math.max(script.minDurationSec, contentEnd));
    const fixedFrames =
      sceneId === 'S00' ? S00_FRAMES : sceneId === 'S02' ? S02_FRAMES : null;
    // S08 ends with a separate night dataset comparison after the recorded demos.
    const durationInFrames = fixedFrames ?? Math.ceil(durationSec * FPS) + (sceneId === 'S08' ? 360 : 0);
    result[sceneId] = {
      id: sceneId,
      fromSec: round3(cursorSec),
      fromFrame: cursorFrame,
      durationSec: round3(durationInFrames / FPS),
      durationInFrames,
      lines,
      lineById,
    };
    cursorSec = round3(cursorSec + durationInFrames / FPS);
    cursorFrame += durationInFrames;
  }

  return result;
};

export const VO_SCENES = buildVoScenes();

export const SKIT_FROM_FRAME = VO_SCENES.S00.durationInFrames + TITLE_FRAMES;

export type SceneSequence = {
  id: string;
  from: number;
  durationInFrames: number;
};

const buildSequence = (): SceneSequence[] => {
  const entries: Array<{id: string; durationInFrames: number}> = [
    {id: 'S00', durationInFrames: VO_SCENES.S00.durationInFrames},
    {id: 'S01', durationInFrames: TITLE_FRAMES},
    {id: 'S01B', durationInFrames: SKIT_FRAMES},
    ...(['S02', 'S03', 'S04', 'S05', 'S06'] as const).map((id) => ({id, durationInFrames: VO_SCENES[id].durationInFrames})),
    {id: 'S06A', durationInFrames: FLOW_FRAMES},
    {id: 'S07', durationInFrames: VO_SCENES.S07.durationInFrames},
    {id: 'S08A', durationInFrames: 1147},
    ...(['S08', 'S09', 'S10'] as const).map((id) => ({id, durationInFrames: VO_SCENES[id].durationInFrames})),
  ];
  let cursor = 0;
  return entries.map((entry) => {
    const item = {...entry, from: cursor};
    cursor += entry.durationInFrames;
    return item;
  });
};

export const SCENE_SEQUENCE: SceneSequence[] = buildSequence();

export const TOTAL_FRAMES =
  SCENE_SEQUENCE[SCENE_SEQUENCE.length - 1].from +
  SCENE_SEQUENCE[SCENE_SEQUENCE.length - 1].durationInFrames;

export const TOTAL_SEC = round3(TOTAL_FRAMES / FPS);

export const formatTimecode = (frame: number): string => {
  const totalSeconds = Math.max(0, Math.floor(frame / FPS));
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

/** Helper: progress 0..1 dari frame relatif scene, di-clamp. */
export const progress = (frame: number, start: number, end: number): number => {
  if (end <= start) return frame >= end ? 1 : 0;
  return Math.min(1, Math.max(0, (frame - start) / (end - start)));
};
