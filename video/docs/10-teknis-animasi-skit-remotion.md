# 10 — Teknis Animasi Skit di Remotion

> **FULL AI:** aset karakter/latar berasal dari image AI, semua dialog memakai file **TTS AI per kalimat**. Remotion tidak menghasilkan suara sendiri—file TTS digenerate lebih dulu (lihat [`11-pipeline-full-ai-tts-karakter.md`](./11-pipeline-full-ai-tts-karakter.md)), lalu dipakai di `<Audio>` dan untuk lip sync.

Panduan implementasi skit `S01B_Skit` (60 detik) di Remotion. Untuk struktur proyek umum, lihat `05-rencana-teknis-remotion.md`; untuk naskah & visual, lihat `06`–`08`.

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

Simpan semua cue di satu file agar mudah disesuaikan:

```ts
// src/data/skitTimings.ts
export const SKIT_FPS = 30;
const s = (sec: number) => Math.round(sec * SKIT_FPS);

export const SKIT = {
  total: s(60),
  beats: {
    establishing: { from: s(0),  to: s(6)  },
    hendrikEnter: { from: s(6),  to: s(18) },
    pakMulEnter:  { from: s(18), to: s(28) },
    teguran:      { from: s(28), to: s(44) },
    hukuman:      { from: s(44), to: s(56) },
    transisi:     { from: s(56), to: s(60) },
  },
  lines: [
    { who: 'hendrik', text: 'Telat lima menit doang... aman.', from: s(13), to: s(17) },
    { who: 'dosenLain', text: 'Mul, sepatu di Lab Sister berantakan lagi.', from: s(21), to: s(24) },
    { who: 'pakMul', text: 'Iya, Bu. Saya tangani.', from: s(25), to: s(28) },
    { who: 'pakMul', text: 'Hendrik. Sepatu itu ditaruh di rak, bukan dilempar.', from: s(31), to: s(35) },
    { who: 'hendrik', text: 'Maaf, Pak. Saya buru-buru.', from: s(35), to: s(37.5) },
    { who: 'pakMul', text: 'Buru-buru bukan alasan. Lab ini dipakai bersama. Satu rak berantakan, semua orang kena imbasnya.', from: s(37.5), to: s(42) },
    // ... lanjutkan sesuai naskah
  ],
  sfx: [
    { id: 'door',       at: s(0.5) },
    { id: 'steps',      at: s(2) },
    { id: 'shoe_drop',  at: s(9.2) },
    { id: 'shoe_drop2', at: s(10.4) },
    { id: 'phone_buzz', at: s(21) },
    { id: 'chat_pop',   at: s(21.6) },
    { id: 'lightbulb',  at: s(44.5) },
    { id: 'whoosh',     at: s(56.5) },
  ],
} as const;
```

> **Penting:** `from`/`to` di atas adalah target kasar. Setelah audio asli direkam, ukur durasi tiap kalimat dan sesuaikan. Lebih baik animasi mengikuti audio daripada memaksa audio mengikuti animasi.

---

## 3. Audio TTS AI: Satu File per Kalimat, Satu Cue per Kalimat

Semua dialog skit berupa **file TTS AI per kalimat** di `public/audio/skit/` (Hendrik, Pak Mul, dosen lain; transisi Raffi pakai suara asli atau TTS). Generate dengan `edge-tts`, ElevenLabs, Azure, atau OpenAI — lihat `11`. Remotion hanya memutar file tersebut.

**Pola yang dipakai (per kalimat):**
```tsx
<Sequence from={s(31)} durationInFrames={s(4)}>
  <Audio src={staticFile('audio/skit/skit_pakmul_b4_l1.mp3')} />
</Sequence>
```
Durasi tiap file diukur dengan `ffprobe` → `src/data/skitAudioManifest.json` → `skitTimings.ts` menghitung `from` berurutan (durasi + jeda 0.3–0.8s). Jangan hardcode durasi tanpa cek manifest.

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

  // push-in halus 100% → 105% selama 60 detik
  const scale = interpolate(frame, [0, 60 * fps], [1, 1.05], {
    extrapolateRight: 'clamp',
  });

  // shake hanya saat sepatu jatuh (frame 270–280)
  const shake = frame >= 270 && frame <= 280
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
const pop = spring({ frame: frame - s(21), fps, config: { damping: 14 } });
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
| 3. TTS & Animatic | Generate TTS AI per kalimat, ukur durasi, manifest, animatic 60 detik | 3–5 jam |
| 4. Audio final | Review TTS (lafal, emosi), regenerate kalimat bermasalah, tambah SFX | 2–3 jam |
| 5. Animasi | Walk/idle/gesture, lip sync dari audio TTS, kamera, efek komik | 2–3 hari |
| 6. Polish | Sinkron SFX, musik, transisi ke Raffi, review | 1 hari |
| 7. Render | Render 1080p, cek frame, final | 1–2 jam |

---

## 11. Checklist Teknis

- [ ] `S01B_Skit` terdaftar di `TIMINGS` dan `Video.tsx`
- [ ] Semua dialog punya cue frame di `skitTimings.ts`
- [ ] Audio per kalimat (atau offset benar) & volume seimbang
- [ ] Blink, idle, walk, gesture berjalan tanpa lompatan
- [ ] Lip sync tidak menggetar berlebihan
- [ ] Ekspresi berubah tepat pada momen emosional
- [ ] SFX sinkron (sepatu, pintu, chat, lightbulb)
- [ ] Kamera push-in & shake terkontrol
- [ ] Morph ke dataset mulus, match cut ke Raffi bersih
- [ ] Tidak ada frame kosong/aset belum load
- [ ] Render uji 60 detik selesai tanpa error
