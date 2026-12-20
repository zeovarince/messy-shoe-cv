# 05 — Rencana Teknis Implementasi Remotion

## 1. Scaffold Proyek

Folder: **`video/`** (di root repo, terpisah dari webapp Flask).

```text
video/
├── package.json
├── tsconfig.json                 # sudah ada
├── remotion.config.ts
├── scripts/
│   └── tts/
│       └── generate_tts.py       # generator TTS AI + manifest (Edge; lihat 11)
├── public/
│   ├── footage/                  # 3 video: pembukaan, raffi_latar_belakang, demo_webapp
│   ├── audio/
│   │   └── skit/                 # 16 MP3 TTS AI per kalimat (sudah ada)
│   ├── dataset/                  # kurasi thumbnail foto asli & simulasi
│   ├── skit/                     # aset karakter/latar/props AI (dari assets/concepts)
│   ├── screenshots/
│   ├── graphics/
│   └── music/
├── assets/
│   ├── photos/                   # foto referensi asli Hendrik, Riel, Raffi
│   └── concepts/                 # sheet karakter & latar hasil image AI
├── docs/                         # dokumen 01–13 + prompts/
└── src/
    ├── index.ts                  # registerRoot(RemotionRoot)
    ├── Root.tsx                  # <Composition id="MataKeduaUntukLab" ... />
    ├── Video.tsx                 # master: <Audio> + daftar <Sequence>
    ├── timings.ts                # sumber tunggal start/durasi scene (TIMINGS resmi dari 09)
    ├── theme.ts                  # warna, font, radius, fps, ukuran
    ├── data/
    │   ├── projectData.ts        # angka dataset, skenario, benchmark
    │   ├── skitScript.json       # naskah skit 16 baris/101 kata (sumber tunggal)
    │   ├── skitAudioManifest.json# durasi + jendela suara 16 MP3 TTS
    │   ├── skitTimings.ts        # SKIT_TIMELINE 63,90 dtk / 1.917 frame (dari manifest)
    │   ├── skitScript.ts         # helper teks dialog per frame (subtitle)
    │   ├── voiceProfiles.json    # profil TTS 5 karakter (Edge + slot final)
    │   ├── voiceProfiles.ts
    │   └── pronunciation.json    # kamus ejaan fonetik istilah teknis
    ├── components/
    │   ├── HudOverlay.tsx
    │   ├── LowerThird.tsx
    │   ├── RackGrid.tsx
    │   ├── ScanWipe.tsx
    │   ├── Counter.tsx
    │   ├── CalloutChip.tsx
    │   └── CameraRig.tsx
    └── scenes/
        ├── S00_ColdOpen.tsx
        ├── S01_Title.tsx
        ├── S01B_Skit.tsx         # induk skit (pakai SKIT_TIMELINE)
        ├── skit/                 # LabBackground, ShoeRack, CharacterHendrik, CharacterRiel,
        │                         # CharacterRaffi, CharacterPakMul, ChatBubble, MissionCard,
        │                         # Sparkle, ComicFx, SkitSfx
        ├── S02_LatarMasalah.tsx
        ├── S03_Tujuan.tsx
        ├── S04_Dataset.tsx
        ├── S05_DataUnderstanding.tsx
        ├── S06_ArsitekturYOLO.tsx
        ├── S07_Benchmark.tsx
        ├── S08_DemoSistem.tsx
        └── S09_Penutup.tsx
```

**Dependency inti (paket npm):**
- `remotion`, `@remotion/cli` (versi 4.x terbaru)
- `@remotion/google-fonts` (Plus Jakarta Sans / Inter)
- `@remotion/media-utils` (opsional untuk lip sync berbasis audio TTS)
- `react`, `react-dom`, `typescript`, `@types/react`
- Opsional: `@remotion/transitions`; `@remotion/media` tidak wajib.

**Scripts di `package.json`:**
```json
{
  "scripts": {
    "studio": "remotion studio src/index.ts",
    "render": "remotion render src/index.ts MataKeduaUntukLab out/mata-kedua-untuk-lab.mp4",
    "still": "remotion still src/index.ts MataKeduaUntukLab out/frame.png"
  }
}
```

**Konfigurasi `remotion.config.ts` (awal):** `Config.setVideoImageFormat('jpeg')`, `Config.setOverwriteOutput(true)`, `Config.setConcurrency(...)` sesuai CPU. Codec default H.264, CRF 18–20 untuk kualitas presentasi.

---

## 2. Prinsip Implementasi

1. **Timeline resmi & audio-led.** `TIMINGS` resmi ada di [`09-timeline-dan-integrasi-skit.md`](./09-timeline-dan-integrasi-skit.md) — total **9.447 frame / 5:14.90 @30fps**:

```ts
export const FPS = 30;
export const sec = (s: number) => Math.round(s * FPS);

export const TIMINGS = [
  { id: 'S00_ColdOpen',           from: 0,    duration: 360  }, // 0:00–0:12
  { id: 'S01_Title',              from: 360,  duration: 240  }, // 0:12–0:20
  { id: 'S01B_Skit',              from: 600,  duration: 1917 }, // 0:20.00–1:23.90 (SKIT_TIMELINE.totalFrames)
  { id: 'S02_LatarMasalah',       from: 2517, duration: 540  }, // 1:23.90–1:41.90
  { id: 'S03_Tujuan',             from: 3057, duration: 600  }, // 1:41.90–2:01.90
  { id: 'S04_Dataset',            from: 3657, duration: 1020 }, // 2:01.90–2:35.90
  { id: 'S05_DataUnderstanding',  from: 4677, duration: 1110 }, // 2:35.90–3:12.90
  { id: 'S06_ArsitekturYOLO',     from: 5787, duration: 1290 }, // 3:12.90–3:55.90
  { id: 'S07_Benchmark',          from: 7077, duration: 930  }, // 3:55.90–4:26.90
  { id: 'S08_DemoSistem',         from: 8007, duration: 960  }, // 4:26.90–4:58.90
  { id: 'S09_Penutup',            from: 8967, duration: 480  }, // 4:58.90–5:14.90
] as const;
// total 9447 frame = 314,90 detik (5:14.90)
```

`S01B_Skit` memakai `duration = SKIT_TIMELINE.totalFrames` (**1.917**) dari `src/data/skitTimings.ts`, bukan angka hardcode. Setelah audio VO final tersedia, sesuaikan durasi scene S02–S09 dan geser `from` berikutnya secara berantai lewat helper `computeTimeline()`; **jangan** ubah durasi skit tanpa regenerate TTS + manifest.

2. **Audio master terpisah dari visual.**
   - Satu `<Audio src={staticFile('audio/...')}>` per segmen, dimulai di dalam `<Sequence>` scene terkait.
   - **Skit:** audio diputar per baris di `line.audioFromFrame` (bukan `fromFrame`, karena hening awal file TTS) — lihat `10` bagian 3.
   - Footage di-`muted` (`<OffthreadVideo muted />`); audio asli footage demo di-mute, hanya VO + SFX yang berbunyi.
   - Musik latar: satu `<Audio src={staticFile('music/bgm.mp3')} loop volume={f => ducking(f)} />` di root, dengan volume turun saat narasi bicara.
3. **Subtitle (opsional, disarankan untuk S02–S09):** bisa dibuat otomatis dari audio (Whisper) → `src/data/subtitles.json` → `<Subtitles />`; untuk skit, subtitle per kalimat dari `line.text` + `fromFrame`/`toFrame`.
4. **Aset gambar di Remotion:** pakai `<Img src={staticFile('...')} />` (bukan `<img>` biasa) agar loading menunggu aset siap sebelum render frame.
5. **Video:** selalu `<OffthreadVideo>` untuk footage yang diputar berulang/trim; pakai `trimBefore`/`trimAfter` (Remotion 4.x). Bila API versi terpasang berbeda, cek dokumentasi versi tersebut saat implementasi.
6. **Font:** `import { loadFont } from '@remotion/google-fonts/PlusJakartaSans'; const { fontFamily } = loadFont();` dipanggil di komponen root, diteruskan via `theme.font`.

---

## 3. Placeholder → Final Strategy (realitas 3 video)

Aset footage yang tersedia hanya **tiga video** — `pembukaan.mp4`, `raffi_latar_belakang.mp4`, `demo_webapp.mp4` (kandidat belum ditempatkan). Foto Riel/Hendrik/Raffi & 3 sheet baru juga belum ada.

- **Fase placeholder:** `<FootageSlot label="pembukaan" />` / `label="raffi_latar_belakang"` / `label="demo_webapp"` menampilkan kartu berlabel nama file yang dibutuhkan; audio pakai track dummy/senyap dengan durasi target. **S01, S04–S07, S09 animasi dapat dikerjakan penuh lebih dulu** karena hanya butuh data & gambar dataset yang sudah ada di repo. **S01B_Skit** bisa dibangun dengan aset karakter sementara (konsep Pak Mul + latar sudah ada) sambil menunggu sheet dari foto.
- **Fase integrasi:** ganti `<FootageSlot>` dengan `<OffthreadVideo muted src={staticFile('footage/...')}>`, ganti audio dummy dengan VO asli/TTS, cek sinkronisasi kata vs animasi (S04 counter, S05 transformasi, S07 bar chart, S08 demo + simulasi).
- **Fase polish:** subtitle, SFX, ducking musik, transisi, color grading ringan footage (CSS `filter: contrast(1.02) saturate(1.05)`), review akhir.

> **Tidak perlu menunggu footage untuk:** skit, S01, S03–S07, S09. Segmen ESP32/malam di S08 adalah simulasi Remotion berlabel `SIMULASI`; tidak bergantung pada footage fisik.

---

## 4. Rencana Kerja Bertahap (Milestone)

| Milestone | Deliverable | Estimasi |
|---|---|---|
| **M0 — Scaffold** | Folder `video/`, package.json, Remotion Studio jalan, komposisi kosong **314,9 dtk / 9.447 frame @30fps**, `Video.tsx` dengan `<Sequence>` placeholder 11 scene (termasuk `S01B_Skit` 1.917 frame) | 30–45 menit |
| **M1 — Data & utility** | `theme.ts`, `projectData.ts`, `timings.ts` (TIMINGS resmi 9.447), `skitScript.ts`, `skitTimings.ts` (63,90/1.917), `voiceProfiles.ts`, komponen dasar (`LowerThird`, `Counter`, `RackGrid`, `ScanWipe`, `HudOverlay`, `CalloutChip`, `CameraRig`), kurasi gambar dataset ke `public/dataset/` | 1–2 jam |
| **M2 — Skit full AI `S01B_Skit`** | Aset 4 karakter (Hendrik v2, Riel, Raffi dari foto + Pak Mul), latar, props/FX; audio 16 TTS per `line.audioFromFrame`; animasi beat B1–B6 & panel P01–P17; ekspresi, subtitle, SFX, musik, kamera; animatic **63,90 dtk / 1.917 frame** | 3–5 hari (paralel dengan M3) |
| **M3 — Scene animasi inti** | S01 Title, S04 Dataset, S05 Data Understanding, S06 Arsitektur YOLO, S07 Benchmark, S09 Penutup (VO + animasi, tanpa A-roll) | 3–5 jam |
| **M4 — Integrasi footage terbatas** | S00 (video pembukaan + HUD), S02 (video latar belakang Raffi + animasi), S03 (VO + 3 kartu), S08 (demo portrait 13 dtk pertama + simulasi `SIMULASI`); update `timings.ts` dari durasi audio aktual | 2–3 jam |
| **M5 — Polish & render** | Subtitle, SFX, musik + ducking, review bareng, verifikasi wajah mirip foto & tidak ada framing hukuman, render final `out/mata-kedua-untuk-lab.mp4` | 1–2 jam + render |

---

## 5. Perintah Render & Tips

```powershell
cd video
npm install
npm run studio                   # preview di browser (Remotion Studio)
npx remotion render src/index.ts MataKeduaUntukLab out/mata-kedua-untuk-lab.mp4 --crf=18 --concurrency=4
```

- Render pertama akan mengunduh Chrome Headless Shell (Remotion) — pastikan koneksi internet & ruang disk cukup.
- Untuk mengecek 1 frame cepat: `npx remotion still src/index.ts MataKeduaUntukLab out/frame_05.png --frame=1500`.
- Render uji skit: potong rentang frame (600–2517) atau render komposisi skit terpisah untuk review.
- Jangan commit `node_modules/`, `out/`, dan footage mentah berukuran besar; tambahkan pola ke `.gitignore` (mis. `video/node_modules/`, `video/out/`, `video/public/footage/`, `video/public/audio/`) saat mulai implementasi — atau simpan aset di drive terpisah bila repo terlalu berat.
- Jika render 1080p terasa lambat di CPU: turunkan `--concurrency`, hindari efek blur/filter CSS yang sangat luas, dan render scene animasi saja dulu untuk uji coba.

---

## 6. Referensi Cepat Sumber Data di Repo

| Data | Path |
|---|---|
| Ringkasan model & akurasi | `README.md` |
| Benchmark 4 model × 5 kondisi | `model2.1/outputs/evaluations/benchmark_summary.csv` |
| Detail skenario & desain anti-leakage | markdown di `model2.1/citra-sepatu.ipynb` |
| Manifest path gambar per skenario/split | `model2.1/outputs/features/simulation_manifest.csv` |
| Gambar simulasi (5 kondisi holdout) | `model2.1/dataset_simulasi/val_*/` |
| Gambar asli (194) | `dataset/berantakan/`, `dataset/rapi/` |
| Fitur webapp, ESP32, Jaga Lab, endpoint | `webapp/README.md`, `webapp/app.py`, `README.md` |
| Visual referensi evaluasi | `model2.1/outputs/evaluations/*.png` |
