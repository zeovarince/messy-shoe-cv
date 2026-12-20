// Token visual & helper animasi yang dipakai seluruh scene.

export const COLORS = {
  bg: '#070D18',
  bg2: '#0D1828',
  bg3: '#122238',
  panel: 'rgba(16, 28, 46, 0.86)',
  panelSolid: '#101C2E',
  panelBorder: 'rgba(148, 180, 214, 0.22)',
  text: '#EEF4FB',
  muted: '#93A6BE',
  dim: '#64758D',
  teal: '#25C2AE',
  tealDark: '#0E6E66',
  coral: '#FF6B5E',
  coralDark: '#8E2F2A',
  amber: '#F5B942',
  blue: '#5B9DFF',
  cream: '#F5F1E8',
  ink: '#0F172A',
  white: '#FFFFFF',
};

export const FONT = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
export const MONO = "'Cascadia Mono', 'Consolas', 'Courier New', monospace";

export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Progress 0..1 dengan easing out cubic. */
export const easeOut = (t: number): number => 1 - Math.pow(1 - clamp01(t), 3);

/** Progress 0..1 dengan easing in-out. */
export const easeInOut = (t: number): number => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

/** Muncul dari bawah + fade; mengembalikan style siap pakai. */
export const appear = (
  frame: number,
  start: number,
  duration = 14,
  distance = 26,
): {opacity: number; transform: string} => {
  const p = easeOut((frame - start) / duration);
  return {
    opacity: p,
    transform: `translateY(${(1 - p) * distance}px)`,
  };
};

/** Pop scale spring-like (tanpa dependency). */
export const pop = (frame: number, start: number, duration = 12): {opacity: number; transform: string} => {
  const p = clamp01((frame - start) / duration);
  const overshoot = 1 + 0.12 * Math.sin(Math.PI * p) * (1 - p * 0.4);
  const scale = p <= 0 ? 0.85 : lerp(0.85, 1, p) * overshoot;
  return {opacity: Math.min(1, p * 2.2), transform: `scale(${scale})`};
};

/** Angka acak deterministik 0..1 dari seed integer. */
export const rand = (seed: number): number => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export const conditionLabels: Record<string, string> = {
  orig: 'val_orig',
  lowres: 'val_lowres',
  esp32: 'val_esp32',
  night: 'val_night',
  esp32_night: 'val_esp32_night',
};

export const CONDITIONS = ['orig', 'lowres', 'esp32', 'night', 'esp32_night'] as const;
export type ConditionKey = (typeof CONDITIONS)[number];

export const datasetImg = (condition: ConditionKey | string, index: number): string =>
  `dataset/${condition}/img_${String(index % 36).padStart(2, '0')}.jpg`;

export const speakerLabel = (speaker: string): string => {
  switch (speaker) {
    case 'raffi':
      return 'RAFFI';
    case 'hendrik':
      return 'HENDRIK';
    case 'riel':
      return 'RIEL';
    case 'pakmul':
      return 'PAK MULAB';
    case 'dosenlain':
      return 'DOSEN LAIN';
    default:
      return speaker.toUpperCase();
  }
};

export const speakerColor = (speaker: string): string => {
  switch (speaker) {
    case 'raffi':
      return COLORS.amber;
    case 'hendrik':
      return COLORS.blue;
    case 'riel':
      return COLORS.teal;
    case 'pakmul':
      return '#C8A2FF';
    case 'dosenlain':
      return COLORS.coral;
    default:
      return COLORS.teal;
  }
};
