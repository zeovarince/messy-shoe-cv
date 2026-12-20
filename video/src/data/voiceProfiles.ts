// Sumber data: voiceProfiles.json (dipakai juga oleh scripts/tts/generate_tts.py).
// Pastikan tsconfig Remotion mengaktifkan: "resolveJsonModule": true, "esModuleInterop": true.

import voiceProfilesJson from './voiceProfiles.json';

export type TtsProvider = 'edge' | 'elevenlabs' | 'openai';
export type SpeakerId = 'hendrik' | 'pakmul' | 'dosenlain' | 'riel' | 'raffi';

export type EdgeVoiceProfile = {
  voice: string;
  rate: string; // contoh: "+6%", "-10%"
  pitch: string; // contoh: "+2Hz", "-5Hz"
};

export type ElevenLabsVoiceProfile = {
  voiceId: string;
  model: string;
  stability: number;
  similarityBoost: number;
  style: number;
  useSpeakerBoost: boolean;
};

export type OpenAIVoiceProfile = {
  model: string;
  voice: string;
  instructions: string;
};

export type CharacterVoiceProfile = {
  displayName: string;
  description: string;
  notes?: string;
  preferRealVoice?: boolean;
  providers: {
    edge: EdgeVoiceProfile;
    elevenlabs: ElevenLabsVoiceProfile;
    openai: OpenAIVoiceProfile;
  };
};

export type VoiceProfilesFile = {
  note: string;
  characters: Record<SpeakerId, CharacterVoiceProfile>;
};

export const VOICE_PROFILES = voiceProfilesJson as unknown as VoiceProfilesFile;

export const SPEAKER_IDS: SpeakerId[] = ['hendrik', 'pakmul', 'dosenlain', 'riel', 'raffi'];

export const getVoiceProfile = <P extends TtsProvider>(
  speaker: SpeakerId,
  provider: P,
): CharacterVoiceProfile['providers'][P] => {
  const profile = VOICE_PROFILES.characters[speaker];
  if (!profile) {
    throw new Error(`Voice profile untuk speaker "${speaker}" tidak ditemukan.`);
  }
  return profile.providers[provider];
};

export const isPlaceholderVoiceId = (voiceId: string): boolean =>
  !voiceId || voiceId.startsWith('REPLACE_WITH_');
