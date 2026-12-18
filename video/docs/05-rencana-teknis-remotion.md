# 05 — Rencana Teknis Implementasi Remotion

## 1. Scaffold Proyek

Folder: **`video/`** (di root repo, terpisah dari webapp Flask).

```text
video/
├── package.json
├── tsconfig.json
├── remotion.config.ts
├── public/
│   ├── footage/
│   ├── audio/
│   ├── dataset/
│   ├── screenshots/
│   ├── graphics/
│   └── music/
├── src/
│   ├── index.ts              # registerRoot(RemotionRoot)
│   ├── Root.tsx              # <Composition id="MataKeduaUntukLab" ... />
│   ├── Video.tsx             # master: <Audio> + daftar <Sequence>
│   ├── timings.ts            # sumber tunggal start/durasi scene (dari audio aktual)
│   ├── theme.ts              # warna, font, radius, fps, ukuran
│   ├── data/
│   │   └── projectData.ts    # angka dataset, skenario, benchmark
│   ├── components/
│   │   ├── HudOverlay.tsx
│   │   ├── LowerThird.tsx
│   │   ├── RackGrid.tsx
│   │   ├── ScanWipe.tsx
│   │   ├── Counter.tsx
│   │   └── CalloutChip.tsx
│   └── scenes/
│       ├── S00_ColdOpen.tsx
│       ├── S01_Title.tsx
│       ├── S02_LatarMasalah.tsx
│       ├── S03_Tujuan.tsx
│       ├── S04_Dataset.tsx
│       ├── S05_DataUnderstanding.tsx
│       ├── S06_ArsitekturYOLO.tsx
│       ├── S07_Benchmark.tsx
│       ├── S08_DemoSistem.tsx
│       └── S09_Penutup.tsx
└── docs/                     # dokumen 01–05 ini
```

**Dependency inti (paket npm):**
- `remotion`, `@remotion/cli` (versi 4.x terbaru)
- `@remotion/google-fonts` (Plus Jakarta Sans / Inter)
- `react`, `react-dom`, `typescript`, `@types/react`
- Opsional: `@remotion/transitions` kalau ingin transisi siap pakai; `@remotion/media` tidak wajib.

**Scripts di `package.json`:**
```json
{
  "scripts": {
    "dev": "remotion studio src/index.ts",
    "render": "remotion render src/index.ts MataKeduaUntukLab out/mata-kedua-untuk-lab.mp4",
    "still": "remotion still src/index.ts MataKeduaUntukLab out/frame.png"
  }
}
```

**Konfigurasi `remotion.config.ts` (awal):** `Config.setVideoImageFormat('jpeg')`, `Config.setOverwriteOutput(true)`, `Config.setConcurrency(...)` sesuai CPU. Codec default H.264, CRF 18–20 untuk kualitas presentasi.

---

## 2. Prinsip Implementasi

1. **Audio-led timeline.** Setelah rekaman asli masuk, ukur durasi tiap file audio (mis. `ffprobe -show_entries format=duration`), lalu isi `src/timings.ts`:

```ts
export const FPS = 30;
export const sec = (s: number) => Math.round(s * FPS);

export type SceneTiming = { id: string; from: number; duration: number };

// Nilai awal (target); ganti dengan durasi audio aktual + jeda transisi
export const TIMINGS: SceneTiming[] = [
  { id: 'S00_ColdOpen',          from: sec(0),    duration: sec(12) },
  { id: 'S01_Title',             from: sec(12),   duration: sec(8)  },
  { id: 'S02_LatarMasalah',      from: sec(20),   duration: sec(35) },
  { id: 'S03_Tujuan',            from: sec(55),   duration: sec(25) },
  { id: 'S04_Dataset',           from: sec(80),   duration: sec(38) },
  { id: 'S05_DataUnderstanding', from: sec(118),  duration: sec(40) },
  { id: 'S06_ArsitekturYOLO',    from: sec(158),  duration: sec(47) },
  { id: 'S07_Benchmark',         from: sec(205),  duration: sec(33) },
  { id: 'S08_DemoSistem',        from: sec(238),  duration: sec(34) },
  { id: 'S09_Penutup',           from: sec(272),  duration: sec(18) },
];
// total target = 290 detik (8.700 frame)
```

Buat helper `computeTimeline()` yang menumpuk `from` secara otomatis (`from[i] = from[i-1] + duration[i-1]`) supaya mengubah durasi satu scene tidak merusak scene lain. `Video.tsx` merender `<Sequence from={t.from} durationInFrames={t.duration}>` dan total durasi composition dihitung dari jumlah semua durasi.

2. **Audio master terpisah dari visual.**
   - Satu `<Audio src={staticFile('audio/raffi_s02.wav')}>` per segmen, dimulai di dalam `<Sequence>` scene terkait (atau pakai `startFrom`/`trimBefore` bila satu file mencakup beberapa scene).
   - Footage di-`muted` (`<OffthreadVideo muted />`) kecuali audio ambient/demo di S00/S08 yang memang ingin didengar.
   - Musik latar: satu `<Audio src={staticFile('music/bgm.mp3')} loop volume={f => ducking(f)} />` di root, dengan volume turun saat narasi bicara.
3. **Subtitle (opsional, disarankan untuk S02–S08):** bisa dibuat otomatis dari audio (Whisper) → file `src/data/subtitles.json` → komponen `<Subtitles />` di posisi bawah, muncul hanya saat ada kata. Kalau belum siap, lewati dulu.
4. **Aset gambar di Remotion:** pakai `<Img src={staticFile('dataset/orig/messy_01.jpg')} />` (bukan `<img>` biasa) agar loading menunggu aset siap sebelum render frame.
5. **Video:** selalu `<OffthreadVideo>` (bukan `<Video>`) untuk footage yang diputar berulang/trim; pakai `trimBefore`/`trimAfter` (Remotion 4.x) untuk memotong bagian klip. Bila API versi terpasang berbeda, cek dokumentasi versi tersebut saat implementasi.
6. **Font:** `import { loadFont } from '@remotion/google-fonts/PlusJakartaSans'; const { fontFamily } = loadFont();` dipanggil di komponen root, diteruskan via `theme.font`.

---

## 3. Placeholder → Final Strategy

Karena footage asli belum tersedia saat mulai coding:

- **Fase placeholder:** komponen `<FootageSlot label="raffi_s02" duration={35} />` menampilkan kartu abu-abu bertulisan nama file yang dibutuhkan; audio pakai track dummy/senyap dengan durasi target. Semua animasi (S01, S04, S05, S06, S07) bisa dikerjakan penuh lebih dulu karena hanya butuh gambar dataset yang sudah ada di repo.
- **Fase integrasi:** ganti `<FootageSlot>` dengan `<OffthreadVideo src={staticFile('footage/...')}>`, ganti audio dummy dengan file `.wav` asli, update `TIMINGS` sesuai durasi aktual, cek sinkronisasi kata vs animasi (terutama S04 counter, S05 transformasi, S07 bar chart).
- **Fase polish:** subtitle, SFX, ducking musik, transisi, color grading ringan footage (CSS `filter: contrast(1.02) saturate(1.05)`), review akhir.

---

## 4. Rencana Kerja Bertahap (Milestone)

| Milestone | Deliverable | Estimasi |
|---|---|---|
| **M0 — Scaffold** | Folder `video/`, package.json, Remotion Studio jalan, komposisi kosong 290s 1080p30, `Video.tsx` dengan `<Sequence>` placeholder 10 scene | 30–45 menit |
| **M1 — Data & utility** | `theme.ts`, `projectData.ts`, `timings.ts`, komponen dasar (`LowerThird`, `Counter`, `RackGrid`, `ScanWipe`, `HudOverlay`, `CalloutChip`), kurasi gambar dataset ke `public/dataset/` | 1–2 jam |
| **M2 — Scene animasi inti** | S01 Title, S04 Dataset, S05 Data Understanding, S06 Arsitektur YOLO, S07 Benchmark (bisa direview tanpa footage) | 3–5 jam |
| **M3 — Integrasi footage/audio** | S00, S02, S03, S08, S09 dengan footage & audio sesuai aset yang tersedia; update `timings.ts` dari durasi audio aktual | 2–3 jam |
| **M4 — Polish & render** | Subtitle (opsional), SFX, musik + ducking, review bareng, perbaikan, render final `out/mata-kedua-untuk-lab.mp4` | 1–2 jam |

---

## 5. Perintah Render & Tips

```powershell
cd video
npm install
npm run dev                      # preview di browser (Remotion Studio)
npx remotion render src/index.ts MataKeduaUntukLab out/mata-kedua-untuk-lab.mp4 --crf=18 --concurrency=4
```

- Render pertama akan mengunduh Chrome Headless Shell (Remotion) — pastikan koneksi internet & ruang disk cukup.
- Untuk mengecek 1 frame cepat: `npx remotion still src/index.ts MataKeduaUntukLab out/frame_05.png --frame=1500`.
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
