import manifest from './recordedAudioManifest.json';
import edgeManifest from './edgeSpeechManifest.json';
import demoManifest from './demoSpeechManifest.json';
export type RecordedLine = {file:string; durationSec:number; speechStartSec:number; speechDurationSec:number};
export const RECORDED_LINES = manifest.lines as Record<string, RecordedLine>;
export const EDGE_LINES = edgeManifest.lines as Record<string, RecordedLine>;
const getVoiceMode = (): 'recordings' | 'edge' | 'edge-custom' => 'edge-custom';
export const VOICE_MODE = getVoiceMode();
export const ACTIVE_LINES = {...(VOICE_MODE === 'recordings' ? RECORDED_LINES : EDGE_LINES),
  ...demoManifest.lines as Record<string, RecordedLine>};

