# 10 — Teknis Animasi Skit di Remotion

> **FULL AI:** aset karakter/latar berasal dari image AI, semua dialog memakai file **TTS AI per kalimat**. Remotion tidak menghasilkan suara sendiri—file TTS digenerate lebih dulu (lihat [`11-pipeline-full-ai-tts-karakter.md`](./11-pipeline-full-ai-tts-karakter.md)), lalu dipakai di `<Audio>` dan untuk lip sync.

Panduan implementasi skit `S01B_Skit` (63,36 detik / 1.901 frame) di Remotion. Untuk struktur proyek umum, lihat `05-rencana-teknis-remotion.md`; untuk naskah & visual, lihat `06`–`08`.

---

## 1. Struktur Scene

```text
src/
├── scenes/
│   ├── S01B_Skit.tsx            # induk: timeline beat, audio, SFX, transisi
│   └── skit/
│       ├── LabBackground.tsx    # dinding, jendela, meja, koridor (parallax)
│       ├── ShoeRack.tsx         # rak 6 slot + sepatu + sticky note
│       ├── CharacterHendrik.tsx # rig + ekspresi + walk/idle
│       ├── CharacterPakMul.tsx  # rig + ekspresi + gesture
│       ├── ChatBubble.tsx       # chat dosen lain
│       ├── MissionCard.tsx      # kartu proyek
│       ├── Lightbulb.tsx        # efek ide
│       ├── ComicFx.tsx          # speed lines, sparkle, sweat drop, dust
│       └── SkitSfx.tsx          # audio SFX per frame
├── data/
│   ├── skitTimings.ts           # beat, dialog, SFX cue (frame-based)
│   └── skitScript.ts            # teks dialog untuk subtitle (opsional)
└── components/
    └── CameraRig.tsx            # wrapper push-in/pan/shake
```

**Komposisi utama** di `Video.tsx`:
```tsx
<Sequence from={TIMINGS.skit.from} durationInFrames={TIMINGS.skit.duration}>
  <S01B_Skit />
</Sequence>
```

---

## 2. Timeline Internal Skit

Semua cue dialog dihitung otomatis oleh `src/data/skitTimings.ts` dari `skitScript.json` + `skitAudioManifest.json`. Jangan hardcode waktu dialog di komponen; panggil `SKIT_TIMELINE`, `getBeatTiming()`, atau `getLineTiming()`.

```ts
// src/data/skitTimings.ts (ringkas)
export const SKIT_TIMELINE = buildSkitTimeline();
// SKIT_TIMELINE.totalSec    = 63.36 | totalFrames = 1901 | fps = 30
// beat:
//   establishing  0.00– 4.50
//   hendrikEnter  4.50–11.22
//   pakMulEnter  11.22–20.38
//   teguran      20.38–36.23
//   hukuman      36.23–59.86
//   transisi     59.86–63.36
```

Cue SFX masih manual (contoh; selaraskan dengan panel `07`):
```ts
const s = (sec: number) => Math.round(sec * 30);
export const SKIT_SFX = [
  { id: 'door',       at: s(0.3) },
  { id: 'steps',      at: s(1.2) },
  { id: 'shoe_drop',  at: s(6.4) },
  { id: 'shoe_drop2', at: s(7.6) },
  { id: 'phone_buzz', at: s(11.6) },
  { id: 'chat_pop',   at: s(12.0) },
  { id: 'lightbulb',  at: s(36.8) },
  { id: 'whoosh',     at: s(60.0) },
] as const;
```

> **Penting:** `from`/`to` dialog berasal dari manifest; jika naskah atau rate TTS diubah, regenerate TTS + manifest—jangan edit angka frame dialog manual. SFX & panel storyboard boleh digeser mengikuti `SKIT_TIMELINE`.

---

## 3. Audio TTS AI: Satu File per Kalimat, Satu Cue per Kalimat

Semua dialog skit berupa **file TTS AI per kalimat** di `public/audio/skit/` (Hendrik, Pak Mul, dosen lain; transisi Raffi pakai suara asli atau TTS). Generate dengan `edge-tts`, ElevenLabs, Azure, atau OpenAI — lihat `11`. Remotion hanya memutar file tersebut.

**Pola yang dipakai (per kalimat):** `audioFromFrame` = `fromFrame` dikurangi hening awal file (±0,14–0,22 dtk), sehingga suara mulai terdengar tepat di `fromSec`. Ekor hening file (±0,8–1,0 dtk) tidak masuk timeline karena baris berikutnya ditempatkan dari durasi suara efektif.
```tsx
// Di dalam komponen skit (semua angka dari SKIT_TIMELINE):
{SKIT_TIMELINE.lines.map((line) => (
  <Sequence key={line.id} from={line.audioFromFrame}>
    <Audio src={staticFile(line.audioSrc)} />
  </Sequence>
))}
```
Contoh satu baris: `getLineTiming('pakmul_b4_l1')` → `fromSec 21.18`, `toSec 24.84`, `audioFromSec 20.98`, `audioFromFrame 629`. Jangan hardcode angka; ambil dari `SKIT_TIMELINE.lines`.

Script `generate_tts.py` mengukur durasi file (ffprobe → fallback mutagen), lalu menganalisis jendela suara dengan RMS (`soundfile` + `numpy`) dan menulis `durationSec`, `speechStartSec`, `speechEndSec`, `speechDurationSec` ke `src/data/skitAudioManifest.json`. `skitTimings.ts` memakai `speechDurationSec` untuk durasi efektif dan `speechStartSec` untuk `audioFromFrame`.

**Volume:** dialog skit `volume={1}`; musik latar turun ke `0.12–0.18` saat ada dialog (ducking manual via `interpolate`).

**Catatan TTS:**
- Generate per kalimat, bukan satu file panjang → revisi & sinkronisasi mudah.
- Cek lafal istilah teknis; ganti teks TTS dengan ejaan fonetik (kamus di `11` bagian 4).
- Satu voice ID per karakter untuk seluruh skit; jangan ganti provider di tengah.

---

## 4. Rig & Animasi Karakter

### 4.1 Layer & transform
Karakter berupa SVG/PNG berlapis. Setiap bagian dibungkus `<g>`/`<div>` dengan `transform-origin` yang benar:

```tsx
// Contoh sederhana: kepala mengangguk + mata berkedip
const frame = useCurrentFrame();
const nod = Math.sin(frame / 18) * 2;

return (
  <div style={{ position: 'absolute', width: 420, height: 900 }}>
    <img src={staticFile('skit/characters/hendrik/torso.svg')} />
    <div style={{
      transform: `rotate(${nod}deg)`,
      transformOrigin: '50% 90%',
      position: 'absolute', inset: 0,
    }}>
      <img src={staticFile('skit/characters/hendrik/head.svg')} />
      {isBlinking(frame) ? (
        <img src={staticFile('skit/characters/hendrik/eyes_closed.svg')} />
      ) : (
        <img src={staticFile('skit/characters/hendrik/eyes_open.svg')} />
      )}
    </div>
  </div>
);
```

### 4.2 Blink
```ts
export const isBlinking = (frame: number) => {
  const cycle = 90; // ~3 detik
  const local = frame % cycle;
  return local < 2 || local === 3; // 3 frame kedip
};
```
Beri offset acak per karakter agar tidak berkedip bersamaan.

### 4.3 Idle & walk
```ts
// idle: napas halus
const breathe = Math.sin(frame / 24) * 3;
const bodyY = breathe;

// walk cycle 12 frame
const phase = (frame % 12) / 12;
const legSwing = Math.sin(phase * Math.PI * 2) * 12; // derajat
const armSwing = -legSwing * 0.7;
const bodyBob = Math.abs(Math.sin(phase * Math.PI * 2)) * 3;
```
Terapkan `legSwing` ke pivot pinggul, `armSwing` ke pivot bahu, `bodyBob` ke root karakter.

### 4.4 Gesture & ekspresi
Buat komponen ekspresi berbasis state, bukan animasi acak:
```tsx
type Expression = 'neutral' | 'shock' | 'embarrassed' | 'nervous' | 'determined' | 'thinking';
const EXPRESSION_ASSETS: Record<Expression, string> = {
  neutral: 'face_neutral.svg',
  shock: 'face_shock.svg',
  embarrassed: 'face_embarrassed.svg',
  nervous: 'face_nervous.svg',
  determined: 'face_determined.svg',
  thinking: 'face_thinking.svg',
};
```
Ganti ekspresi tepat pada cue dialog (mis. frame saat Pak Mul bilang "Hendrik").

### 4.5 Lip sync
Dua pendekatan:

**A. Manual (disarankan untuk skit pendek):** tentukan 4 bentuk mulut (`closed`, `small`, `wide`, `round`) dan ganti tiap 2–4 frame mengikuti ritme kalimat. Lebih terkontrol dan tidak "getar" berlebihan.

**B. Berbasis amplitudo audio TTS:** gunakan `useAudioData` + `visualizeAudio` dari `@remotion/media-utils` pada file TTS kalimat yang sedang diputar. Panggil hook di dalam `<Sequence>` kalimat agar `frame` lokal dimulai dari 0:
```tsx
import { useAudioData, visualizeAudio } from '@remotion/media-utils';

// Di dalam komponen kalimat: src = audio/skit/skit_pakmul_b4_l1.mp3
const audioData = useAudioData(src);
if (!audioData) return null;

const freq = visualizeAudio({
  fps, frame, audioData, numberOfSamples: 16,
});
const volume = Math.min(1, freq.slice(0, 4).reduce((a, b) => a + b, 0));
const mouthOpen = volume > 0.15;
```
Terapkan smoothing (mis. rata-rata 2–3 frame) agar mulut tidak berkedip liar. File TTS MP3 pendek juga ringan dimuat.

> **Rekomendasi:** manual untuk dialog pendek + efek ekspresi; amplitudo untuk kalimat panjang. Selalu prioritaskan keterbacaan emosi, bukan presisi lip-sync sempurna.

---

## 5. Kamera & Komposisi

Buat wrapper `CameraRig` yang membungkus seluruh frame skit:

```tsx
const CameraRig: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // push-in halus 100% → 105% selama durasi skit (63,36 dtk = 1.901 frame)
  const scale = interpolate(frame, [0, SKIT_TIMELINE.totalFrames], [1, 1.05], {
    extrapolateRight: 'clamp',
  });

  // shake hanya saat sepatu jatuh (P04, sekitar frame 192–202 / rel 6,4 dtk)
  const shake = frame >= 192 && frame <= 202
    ? Math.sin(frame * 2.4) * 3
    : 0;

  return (
    <AbsoluteFill style={{ transform: `scale(${scale}) translateX(${shake}px)` }}>
      {children}
    </AbsoluteFill>
  );
};
```

**Aturan:**
- Gunakan `AbsoluteFill` untuk layer background, midground, foreground.
- Parallax: background bergerak 20% lebih lambat dari karakter saat pan.
- Hindari `filter: blur()` besar berulang (mahal saat render); gunakan gambar blur yang sudah diekspor atau `boxShadow` halus.
- Jangan gerakkan kamera saat dialog penting; biarkan penonton membaca wajah.

---

## 6. Efek Komik & UI

### Chat bubble
```tsx
const pop = spring({ frame: frame - s(12), fps, config: { damping: 14 } }); // chat dosen lain mulai rel 12,0 dtk
<div style={{ transform: `scale(${pop})`, opacity: pop }}>
  <ChatBubble from="Dosen lain" text="Mul, sepatu di Lab Sister berantakan lagi 🙏" />
</div>
```

### Mission card
- Slide-in dari kanan: `translateX(interpolate(spring(...), [0,1], [120,0]))`.
- Garis scan horizontal bergerak (`backgroundPosition`/`translateY`).
- Ikon kecil: kamera, AI chip, notifikasi.

### Lightbulb
- Muncul dengan `spring` + glow (`boxShadow` kuning).
- Sparkle: 4–6 titik dengan delay stagger.

### Shoe drop
- Sepatu: `translateY` + `rotate` dengan easing `Easing.bounce` (Remotion `Easing`), squash 2 frame saat mendarat.
- Dust puff: 3 lingkaran kecil scale + opacity.
- Camera shake 4–6 frame.

### Morph ke dataset (P15)
- Dua layer: close-up sepatu & grid thumbnail.
- Gunakan mask (`clipPath`) atau opacity + scale; grid muncul dengan stagger 2 frame per tile.
- Scan line vertikal menyapu; diakhiri `ScanWipe` ke Raffi.

---

## 7. SFX & Musik

- Setiap SFX = `<Sequence from={cue}>` + `<Audio src={staticFile('music/sfx/...')} volume={0.6} />`.
- Jangan menumpuk SFX di frame yang sama; beri jarak minimal 3 frame.
- Musik skit: satu track lo-fi; volume `0.25` saat tanpa dialog, turun ke `0.12` saat dialog.
- Di transisi P16, riser berakhir tepat saat Raffi mulai bicara.

---

## 8. Aset & Konversi SVG

**Opsi 1 — SVG sebagai React component (paling fleksibel):**
```bash
npx @svgr/cli --out-dir src/components/skit/svg video/public/skit/characters/hendrik
```
Lalu impor dan warnai bagian tertentu via props (jika SVG memakai `currentColor` atau `fill` yang bisa di-override).

**Opsi 2 — `<Img>` + layer terpisah:**
- Ekspor tiap bagian sebagai PNG transparan @2x.
- Posisikan dengan `position: absolute` dan `transform`.
- Lebih mudah jika desainer tidak memakai SVG.

**Tips:** simpan `rig.json` berisi pivot & ukuran tiap bagian agar animasi konsisten:
```json
{
  "head":   { "pivot": [0.5, 0.9], "size": [420, 420] },
  "armL":   { "pivot": [0.2, 0.1], "size": [120, 380] },
  "armR":   { "pivot": [0.8, 0.1], "size": [120, 380] },
  "legL":   { "pivot": [0.4, 0.05], "size": [140, 420] },
  "legR":   { "pivot": [0.6, 0.05], "size": [140, 420] }
}
```

---

## 9. Performa Render

- Gunakan `<Img>` Remotion (bukan `<img>` biasa) untuk aset agar preload.
- Hindari animasi `filter: blur` pada area besar; pakai gambar blur statis.
- Batasi jumlah layer aktif per frame; sembunyikan komponen yang tidak terlihat dengan conditional render, bukan opacity 0.
- Render uji per 5 detik: `npx remotion render ... --frames=600-750` (sesuaikan sintaks versi Remotion).
- Setelah skit selesai, render terpisah ke `out/skit.mp4` untuk review, lalu gabungkan di timeline utama (opsional).

---

## 10. Milestone Skit

| Tahap | Deliverable | Estimasi |
|---|---|---|
| 1. Karakter AI | Generate & pilih desain Hendrik + Pak Mul + ekspresi, bersihkan, pisahkan layer, rig | 1–2 hari |
| 2. Layout | Generate latar Lab Sister (AI) + rak, props, chat, mission card (teks di Remotion) | 1 hari |
| 3. TTS & Animatic | Generate TTS AI per kalimat, ukur durasi & jendela suara, manifest, animatic 63,4 dtk | 3–5 jam |
| 4. Audio final | Review TTS (lafal, emosi), regenerate kalimat bermasalah, tambah SFX | 2–3 jam |
| 5. Animasi | Walk/idle/gesture, lip sync dari audio TTS, kamera, efek komik | 2–3 hari |
| 6. Polish | Sinkron SFX, musik, transisi ke Raffi, review | 1 hari |
| 7. Render | Render 1080p, cek frame, final | 1–2 jam |

---

## 11. Checklist Teknis

- [ ] `S01B_Skit` terdaftar di `TIMINGS` dan `Video.tsx`
- [ ] Semua dialog punya cue frame di `skitTimings.ts` (dari manifest TTS)
- [ ] Audio per kalimat diputar dari `line.audioFromFrame` (bukan `fromFrame`) & volume seimbang
- [ ] Blink, idle, walk, gesture berjalan tanpa lompatan
- [ ] Lip sync tidak menggetar berlebihan
- [ ] Ekspresi berubah tepat pada momen emosional
- [ ] SFX sinkron (sepatu, pintu, chat, lightbulb)
- [ ] Kamera push-in & shake terkontrol
- [ ] Morph ke dataset mulus, match cut ke Raffi bersih
- [ ] Tidak ada frame kosong/aset belum load
- [ ] Render uji skit penuh 63,4 detik selesai tanpa error
