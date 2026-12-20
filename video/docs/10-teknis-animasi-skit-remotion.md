# 10 — Teknis Animasi Skit di Remotion

> **FULL AI:** aset karakter/latar berasal dari image AI (wajah **Hendrik, Riel, Raffi** mengacu foto asli; Pak Mul dari konsep), semua dialog memakai file **TTS AI per kalimat**. Remotion tidak menghasilkan suara sendiri—file TTS digenerate lebih dulu (lihat [`11-pipeline-full-ai-tts-karakter.md`](./11-pipeline-full-ai-tts-karakter.md)), lalu dipakai di `<Audio>` dan untuk lip sync.

Panduan implementasi skit `S01B_Skit` (**63,90 detik / 1.917 frame**) di Remotion. Untuk struktur proyek umum, lihat `05-rencana-teknis-remotion.md`; untuk naskah & visual, lihat `06`–`08`; untuk timeline resmi, lihat `09`.

---

## 1. Struktur Scene

```text
src/
├── scenes/
│   ├── S01B_Skit.tsx            # induk: timeline beat, audio, SFX, transisi
│   └── skit/
│       ├── LabBackground.tsx    # dinding, jendela, meja, koridor (parallax)
│       ├── ShoeRack.tsx         # rak 6 slot + sepatu + sticky note
│       ├── CharacterHendrik.tsx # rig + ekspresi + walk/idle (dari foto)
│       ├── CharacterRiel.tsx    # rig + ekspresi + walk/idle (dari foto)
│       ├── CharacterRaffi.tsx   # rig + ekspresi + walk/idle (dari foto)
│       ├── CharacterPakMul.tsx  # rig + ekspresi + gesture
│       ├── ChatBubble.tsx       # chat dosen lain + riwayat chat lama
│       ├── MissionCard.tsx      # kartu proyek (HUD)
│       ├── Sparkle.tsx           # aksen "ting!" / semangat (opsional)
│       ├── ComicFx.tsx          # speed lines, sparkle, sweat drop, dust
│       └── SkitSfx.tsx          # audio SFX per frame
├── data/
│   ├── skitTimings.ts           # beat, dialog, SFX cue (frame-based)
│   ├── skitScript.ts            # teks dialog, beat, ekspresi
│   └── voiceProfiles.ts         # profil suara per karakter
└── components/
    └── CameraRig.tsx            # wrapper push-in/pan/shake
```

**Komposisi utama** di `Video.tsx`:
```tsx
<Sequence from={TIMINGS.skit.from} durationInFrames={TIMINGS.skit.duration}>
  <S01B_Skit />
</Sequence>
```

`TIMINGS.skit.duration` diambil dari `SKIT_TIMELINE.totalFrames` (**1.917**), bukan angka hardcode.

---

## 2. Timeline Internal Skit

Semua cue dialog dihitung otomatis oleh `src/data/skitTimings.ts` dari `skitScript.json` + `skitAudioManifest.json`. Jangan hardcode waktu dialog di komponen; panggil `SKIT_TIMELINE`, `getBeatTiming()`, atau `getLineTiming()`.

```ts
// src/data/skitTimings.ts (ringkas)
export const SKIT_TIMELINE = buildSkitTimeline();
// SKIT_TIMELINE.totalSec    = 63.90 | totalFrames = 1917 | fps = 30
// beat:
//   establishing  0.00– 4.50   (135 frame)
//   hendrikEnter  4.50–11.00   (195 frame)
//   pakMulEnter  11.00–19.71   (261 frame)
//   teguran      19.71–34.86   (455 frame)
//   penugasan    34.86–60.40   (766 frame)
//   transisi     60.40–63.90   (105 frame)
```

**16 baris dialog** (rel skit; `audioFromFrame` = frame mulai memutar file MP3):

| ID | Speaker | From (dtk) | To (dtk) | Durasi | `audioFromFrame` |
|---|---|---:|---:|---:|---:|
| `hendrik_b2_l1` | hendrik | 8,90 | 10,42 | 1,52 | 262 |
| `dosenlain_b3_l1` | dosenlain | 11,45 | 16,67 | 5,22 | 339 |
| `pakmul_b3_l1` | pakmul | 16,77 | 19,61 | 2,84 | 497 |
| `pakmul_b4_l1` | pakmul | 20,16 | 23,82 | 3,66 | 599 |
| `hendrik_b4_l1` | hendrik | 23,92 | 27,00 | 3,08 | 713 |
| `pakmul_b4_l2` | pakmul | 27,10 | 31,50 | 4,40 | 808 |
| `pakmul_b4_l3` | pakmul | 31,60 | 34,76 | 3,16 | 943 |
| `pakmul_b5_l1` | pakmul | 35,21 | 40,03 | 4,82 | 1052 |
| `riel_b5_l1` | riel | 40,13 | 41,17 | 1,04 | 1197 |
| `pakmul_b5_l2` | pakmul | 41,27 | 45,19 | 3,92 | 1234 |
| `raffi_b5_l1` | raffi | 45,29 | 46,77 | 1,48 | 1353 |
| `pakmul_b5_l3` | pakmul | 46,87 | 53,95 | 7,08 | 1403 |
| `hendrik_b5_l2` | hendrik | 54,05 | 55,39 | 1,34 | 1617 |
| `pakmul_b5_l4` | pakmul | 55,49 | 59,03 | 3,54 | 1660 |
| `raffi_b5_l2` | raffi | 59,15 | 60,25 | 1,10 | 1769 |
| `raffi_b6_l1` | raffi | 60,60 | 63,68 | 3,08 | 1814 |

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
  { id: 'steps_call', at: s(35.3) },
  { id: 'ui_card',    at: s(45.3) },
  { id: 'sparkle',    at: s(54.0) },
  { id: 'riser',      at: s(59.5) },
  { id: 'whoosh',     at: s(60.5) },
  { id: 'scan',       at: s(61.6) },
] as const;
```

> **Penting:** `from`/`to` dialog berasal dari manifest; jika naskah atau rate TTS diubah, regenerate TTS + manifest—jangan edit angka frame dialog manual. SFX & panel storyboard boleh digeser mengikuti `SKIT_TIMELINE`.

---

## 3. Audio TTS AI: Satu File per Kalimat, Satu Cue per Kalimat

Semua dialog skit berupa **file TTS AI per kalimat** di `public/audio/skit/` (Hendrik, Riel, Raffi, Pak Mul, dosen lain). Generate dengan `edge-tts`, ElevenLabs, Azure, atau OpenAI — lihat `11`. Remotion hanya memutar file tersebut.

**Pola yang dipakai (per kalimat):** `audioFromFrame` = `fromFrame` dikurangi hening awal file (±0,12–0,24 dtk), sehingga suara mulai terdengar tepat di `fromSec`. Ekor hening file (±0,7–1,0 dtk) tidak masuk timeline karena baris berikutnya ditempatkan dari durasi suara efektif.

```tsx
// Di dalam komponen skit (semua angka dari SKIT_TIMELINE):
{SKIT_TIMELINE.lines.map((line) => (
  <Sequence key={line.id} from={line.audioFromFrame}>
    <Audio src={staticFile(line.audioSrc)} />
  </Sequence>
))}
```

Contoh satu baris: `getLineTiming('pakmul_b4_l1')` → `fromSec 20.16`, `toSec 23.82`, `audioFromSec 19.96`, `audioFromFrame 599`. Jangan hardcode angka; ambil dari `SKIT_TIMELINE.lines`.

Script `generate_tts.py` mengukur durasi file (ffprobe → fallback mutagen), lalu menganalisis jendela suara dengan RMS (`soundfile` + `numpy`) dan menulis `durationSec`, `speechStartSec`, `speechEndSec`, `speechDurationSec` ke `src/data/skitAudioManifest.json`. `skitTimings.ts` memakai `speechDurationSec` untuk durasi efektif dan `speechStartSec` untuk `audioFromFrame`.

**Volume:** dialog skit `volume={1}`; musik latar turun ke `0.12–0.18` saat ada dialog (ducking manual via `interpolate`).

**Catatan TTS:**
- Generate per kalimat, bukan satu file panjang → revisi & sinkronisasi mudah.
- Cek lafal istilah teknis; ganti teks TTS dengan ejaan fonetik (kamus di `11` bagian 4).
- Satu voice ID per karakter untuk seluruh skit; jangan ganti provider di tengah.
- Prototipe Edge: Hendrik, Riel, Raffi, dan Pak Mul sama-sama `id-ID-ArdiNeural`, dibedakan rate/pitch (lihat `11`); final gunakan voice berbeda per karakter.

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
type Expression =
  | 'casual' | 'annoyed' | 'tired' | 'firm' | 'embarrassed'
  | 'thinking' | 'neutral' | 'warm' | 'curious' | 'inspired' | 'determined';

const EXPRESSION_ASSETS: Record<Expression, string> = {
  casual: 'face_casual.svg',
  annoyed: 'face_annoyed.svg',
  tired: 'face_tired.svg',
  firm: 'face_firm.svg',
  embarrassed: 'face_embarrassed.svg',
  thinking: 'face_thinking.svg',
  neutral: 'face_neutral.svg',
  warm: 'face_warm.svg',
  curious: 'face_curious.svg',
  inspired: 'face_inspired.svg',
  determined: 'face_determined.svg',
};
```

Ganti ekspresi tepat pada cue dialog (mis. `embarrassed` saat Hendrik mulai "Maaf, Pak...", `warm` saat Pak Mul "Ini bukan hukuman...", `curious` saat Raffi "Sistem apa, Pak?", `determined` saat Hendrik "Kami sanggup, Pak."). Field `expression` tiap baris ada di `skitScript.json`.

Pose/aksi kunci yang perlu didukung rig: walk-in Hendrik/Riel/Raffi, duduk di kursi putar, menendang sepatu, mengetuk bahu, gestur terbuka Pak Mul, mengangguk, mencatat (Riel), memegang folder (Raffi), menatap rak.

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

  // push-in halus 100% → 105% selama durasi skit (63,90 dtk = 1.917 frame)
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
- Satu push-in utama (0–1.917) + push-in rak menjelang P16; sisanya cut/static dengan breathing halus.

---

## 6. Efek Komik & UI

### Chat bubble
```tsx
const pop = spring({ frame: frame - s(12.0), fps, config: { damping: 14 } }); // chat dosen lain mulai rel ±12,0 dtk
<div style={{ transform: `scale(${pop})`, opacity: pop }}>
  <ChatBubble
    from="Dosen lain"
    text="Mul, sepatu di Lab Sister berantakan lagi. Tolong ditertibkan."
  />
</div>
```
Tampilkan juga 2–3 bubble lama yang blur di belakang untuk menunjukkan masalah berulang. Teks chat dibuat di Remotion, bukan image AI.

### Mission card
- Muncul setelah pertanyaan Raffi "Sistem apa, Pak?" — slide-in dari kanan, rel ±45,3 dtk (`ui_card`).
- `translateX(interpolate(spring(...), [0,1], [120,0]))`; teks `PROYEK: Sistem Deteksi Kerapian Rak Sepatu`, baris `Input: kamera · Output: Rapi / Berantakan · Bebas: kamera, AI, notifikasi`.
- Ikon kecil: kamera, AI chip, notifikasi; garis scan horizontal bergerak.
- Fade out menjelang push-in rak (P15→P16).
- **Jangan** memakai ikon hukuman/rantai/push-up; kesannya kepercayaan/kesempatan.

### Sparkle
- Muncul dengan `spring` + glow kuning di sekitar "Kami sanggup, Pak." (rel ±54,0 dtk).
- Sparkle: 4–6 titik dengan delay stagger; bisa juga sebagai aksen mission card.

### Shoe drop
- Sepatu: `translateY` + `rotate` dengan easing `Easing.bounce` (Remotion `Easing`), squash 2 frame saat mendarat.
- Dust puff: 3 lingkaran kecil scale + opacity.
- Camera shake 6–10 frame (frame 192–202).
- Dua kejadian: `shoe_drop` rel 6,4 dtk dan `shoe_drop2` rel 7,6 dtk.

### Morph ke dataset (P15→P16→P17)
- Dua layer: close-up sepatu (rel 60,4–61,9) & grid thumbnail dataset.
- Gunakan mask (`clipPath`) atau opacity + scale; grid muncul dengan stagger 2 frame per tile.
- Scan line vertikal menyapu (`scan` rel 61,6); diakhiri `ScanWipe`/match cut ke Raffi (P17, rel 61,9–63,9).
- Setelah match cut, pakai footage **video latar belakang Raffi** (frame sama dengan pembuka S02) atau close-up Raffi animasi bila footage belum siap; audio footage di-mute dan pakai `skit_raffi_b6_l1.mp3`.

---

## 7. SFX & Musik

- Setiap SFX = `<Sequence from={cue}>` + `<Audio src={staticFile('music/sfx/...')} volume={0.6} />`.
- Jangan menumpuk SFX di frame yang sama; beri jarak minimal 3 frame.
- Musik skit: satu track lo-fi; volume `0.25` saat tanpa dialog, turun ke `0.12` saat dialog.
- Cue musik: lo-fi ringan (0:00) → beat komedi saat Hendrik masuk (0:04.5) → turun saat Pak Mul melihat rak (0:11.0) → hampir hening saat teguran (0:19.71) → menghangat saat Riel & Raffi dipanggil (0:34.86) → hangat/hening kecil setelah "Ini bukan hukuman..." (0:41.3) → riser (0:55.5–1:00.4) → whoosh + scan (1:00.4–1:01.9) → tema utama saat match cut ke Raffi (1:01.9–1:03.9).
- Di transisi P16, riser berakhir tepat saat Raffi mulai bicara ("Mulai dari data." sudah diucapkan di P15; B6 mulai rel 1:00.60).

**Daftar file SFX yang disiapkan di `public/music/sfx/`:** `door.wav`, `steps.wav`, `shoe_drop.wav`, `phone_buzz.wav`, `chat_pop.wav`, `ui_card.wav`, `sparkle.wav`, `whoosh_scan.wav`, `riser.wav`, `scan.wav` (opsional jika digabung dengan whoosh).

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

**Empat karakter rig:** `hendrik/`, `riel/`, `raffi/`, `pakmul/` di `public/skit/characters/`. Untuk karakter dari foto (`hendrik_v2_sheet.jpg`, `riel_sheet.jpg`, `raffi_sheet.jpg`), pendekatan tercepat: cutout full body + headshot ekspresi bulat sebagai reaction bubble; rig SVG penuh opsional bila kualitas butuh.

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
| 1. Karakter AI | Generate & pilih desain **Hendrik v2, Riel, Raffi (dari foto) + Pak Mul**, bersihkan, pisahkan layer, rig 4 karakter | 1–2 hari |
| 2. Layout | Latar Lab Sister (`lab_sister_bg.jpg`) + rak, props, chat, mission card (teks di Remotion), 4 karakter | 1 hari |
| 3. TTS & Animatic | **16 file TTS AI** per kalimat (`51,28 dtk` efektif), manifest, animatic **63,90 dtk / 1.917 frame** | 3–5 jam |
| 4. Audio final | Review TTS (lafal, emosi), regenerate kalimat bermasalah, ganti voice final bila perlu, tambah SFX | 2–3 jam |
| 5. Animasi | Walk/idle/gesture 4 karakter, lip sync dari audio TTS, kamera, efek komik, mission card, morph dataset | 2–3 hari |
| 6. Polish | Sinkron SFX, musik, transisi ke Raffi, review | 1 hari |
| 7. Render | Render 1080p, cek frame, final | 1–2 jam |

---

## 11. Checklist Teknis

- [ ] `S01B_Skit` terdaftar di `TIMINGS` (`from 600`, `duration 1917`) dan `Video.tsx`
- [ ] Semua 16 dialog punya cue frame di `skitTimings.ts` (dari manifest TTS)
- [ ] Audio per kalimat diputar dari `line.audioFromFrame` (bukan `fromFrame`) & volume seimbang
- [ ] Rig 4 karakter (Hendrik, Riel, Raffi, Pak Mul) + 6 ekspresi masing-masing
- [ ] Blink, idle, walk, gesture berjalan tanpa lompatan
- [ ] Lip sync tidak menggetar berlebihan
- [ ] Ekspresi berubah tepat pada momen emosional (malu → tegas, hangat, penasaran)
- [ ] SFX sinkron (pintu, langkah, sepatu, HP, chat, mission card, sparkle, riser, whoosh, scan)
- [ ] Kamera push-in & shake (frame 192–202) terkontrol
- [ ] Mission card muncul rel ±45,3 dtk dan fade out sebelum morph
- [ ] Morph ke dataset mulus (P15→P16), match cut ke Raffi bersih (P16→P17)
- [ ] Tidak ada frame kosong/aset belum load
- [ ] Tidak ada visual hukuman/push-up/ejekan; penugasan terasa kepercayaan
- [ ] Render uji skit penuh **63,90 detik / 1.917 frame** selesai tanpa error
