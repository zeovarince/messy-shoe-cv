// Kamus pelafalan untuk teks yang dikirim ke TTS.
// Subtitle/tampilan tetap memakai teks asli dari skitScript.

import pronunciationJson from './pronunciation.json';

export const PRONUNCIATION_MAP: Record<string, string> = pronunciationJson.map;

const escapeRegExp = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Ganti frasa terpanjang lebih dulu agar "ESP32-CAM" tidak diproses sebagai "ESP32" lalu sisa "-CAM".
const SORTED_ENTRIES = Object.entries(PRONUNCIATION_MAP).sort(
  ([a], [b]) => b.length - a.length,
);

const COMPILED_REPLACERS = SORTED_ENTRIES.map(([from, to]) => ({
  pattern: new RegExp(escapeRegExp(from), 'gi'),
  replacement: to,
}));

/**
 * Mengubah teks tampilan menjadi teks fonetik untuk TTS.
 * Contoh: "Kelompok PSD-nya Hendrik, kan?" -> "Kelompok P S D-nya Hendrik, kan?".
 */
export const applyPronunciation = (text: string): string =>
  COMPILED_REPLACERS.reduce(
    (result, {pattern, replacement}) => result.replace(pattern, replacement),
    text,
  );
