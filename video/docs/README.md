# Video "Mata Kedua untuk Lab" — Paket Perencanaan & Skrip

Dokumen perencanaan video kolaborasi **footage asli (Raffi, Hendrik, Riel) + animasi Remotion** untuk proyek `messy-shoe-cv`.

## Spesifikasi Video

| Item | Nilai |
|---|---|
| Judul kerja | **Mata Kedua untuk Lab** — Sistem Computer Vision Penilai Kerapian Rak Sepatu |
| Durasi target | **4:50** (fleksibel 4–5 menit, total 8.700 frame @30fps) |
| Format | **16:9**, 1920×1080, 30 fps, H.264 MP4 |
| Bahasa | Indonesia (istilah teknis Inggris dipertahankan) |
| Gaya | Hybrid: **A-roll on-camera + voice-over di atas animasi Remotion** (suara tiap orang penuh di babaknya, visual diselang-seling) |
| Alat | Remotion (React + TypeScript), footage direkam terpisah per orang |
| Output | `out/mata-kedua-untuk-lab.mp4` |

## Pembagian Peran

| Orang | Babak | Timecode | Fokus |
|---|---|---|---|
| **Raffi** | Cold open, judul, latar belakang & masalah, tujuan, penutup | 0:00–1:20 & 4:32–4:50 | Kenapa masalah ini penting & apa tujuannya |
| **Hendrik** | Dataset & data understanding | 1:20–2:38 | 194 → 1.128 citra, 6 skenario simulasi, 5 kondisi uji |
| **Riel** | Arsitektur YOLO, hasil benchmark, demo sistem | 2:38–4:32 | Cara YOLO belajar, bukti angka, demo webapp/ESP32/Jaga Lab |

Urutan tampil: **Raffi → Hendrik → Riel → Raffi (penutup)**, dengan kalimat *handoff* pendek di akhir tiap babak supaya terasa mengalir.

## Daftar Dokumen

| File | Isi | Dipakai oleh |
|---|---|---|
| [`01-planning-produksi.md`](./01-planning-produksi.md) | Konsep, pesan kunci, gaya visual, struktur babak, **strategi audio (rekomendasi selang-seling vs full)**, alur produksi, risiko | Semua |
| [`02-script-lengkap.md`](./02-script-lengkap.md) | **Skrip kata-per-kata** dengan timecode, pemilik suara, mode (on-camera/VO), teks layar, catatan akting & improvisasi | Raffi, Hendrik, Riel |
| [`03-shotlist-timeline-remotion.md`](./03-shotlist-timeline-remotion.md) | Timeline frame-per-frame, detail tiap scene Remotion, animasi, transisi, data akurat untuk grafik | Developer Remotion |
| [`04-asset-checklist-dan-panduan-rekaman.md`](./04-asset-checklist-dan-panduan-rekaman.md) | Checklist footage per orang, B-roll, screen recording, gambar dataset, penamaan file, tips rekaman & sinkronisasi | Semua + editor |
| [`05-rencana-teknis-remotion.md`](./05-rencana-teknis-remotion.md) | Struktur folder `video/`, dependency, komponen, timeline, render, milestone implementasi | Developer Remotion |

## Alur Kerja Singkat

1. **Baca `01` dan `02`** → sepakati pembagian suara & jadwal rekaman.
2. **Rekam** sesuai `04`: tiap orang rekam audio penuh babaknya + A-roll on-camera untuk baris yang ditandai `[ON-CAM]`; sekalian ambil B-roll.
3. **Taruh aset** di `video/public/` sesuai penamaan di `04`.
4. **Implementasi Remotion** sesuai `03` dan `05`: mulai dari placeholder, lalu ganti dengan footage asli. Timeline di `src/timings.ts` disesuaikan dengan durasi audio hasil rekaman.
5. **Preview** di Remotion Studio → **render** final MP4.

## Angka Kunci Proyek (sumber: repo ini)

- Dataset asli: **194 foto** = 97 `berantakan` + 97 `rapi`
- Split anti-leakage per `group_id`: **158 train / 36 holdout**
- Train simulasi: **948 citra** = 158 × 6 skenario (`orig`, `lowres`, `blur_gray`, `esp32_combo`, `night_dark`, `esp32_night`)
- Holdout: **5 kondisi × 36 citra** (`val_orig`, `val_lowres`, `val_esp32`, `val_night`, `val_esp32_night`)
- Total citra siap pakai: **1.128**
- Benchmark rata-rata 5 kondisi: Pure YOLO v2 **99,44%**, Model 2.1 ML **95,00%**, Pure YOLO v1 lama **68,89%**, Model 2.0 ML lama **67,78%**
- Pure YOLO v2 di `val_esp32_night`: **97,22%** (satu-satunya yang tidak 100%)

> Semua angka di skrip dan grafik diambil dari `README.md`, `model2.1/outputs/evaluations/benchmark_summary.csv`, dan notebook `model2.1/citra-sepatu.ipynb`.
