# Video "Mata Kedua untuk Lab" — Paket Perencanaan & Skrip

Dokumen perencanaan video kolaborasi **footage asli (Raffi, Hendrik, Riel) + animasi Remotion** untuk proyek `messy-shoe-cv`.

## Spesifikasi Video

| Item | Nilai |
|---|---|
| Judul kerja | **Mata Kedua untuk Lab** — Sistem Computer Vision Penilai Kerapian Rak Sepatu |
| Durasi target | **5:14** (314,37 detik, 9.431 frame @30fps) — termasuk **skit animasi full AI 63,36 detik**; opsi 4:55 ada di `09` |
| Format | **16:9**, 1920×1080, 30 fps, H.264 MP4 |
| Bahasa | Indonesia (istilah teknis Inggris dipertahankan) |
| Gaya | Hybrid: **A-roll on-camera + voice-over di atas animasi Remotion** (suara tiap orang penuh di babaknya, visual diselang-seling) |
| Alat | Remotion (React + TypeScript), footage direkam terpisah per orang |
| Output | `out/mata-kedua-untuk-lab.mp4` |

## Pembagian Peran

| Orang | Babak | Timecode | Fokus |
|---|---|---|---|
| **Raffi** | Cold open, judul, jembatan setelah skit, tujuan, penutup | 0:00–0:20, 1:23.37–2:01.37, 4:58.37–5:14.37 | Kenapa masalah ini penting & apa tujuannya |
| **Hendrik** | Dataset & data understanding | 2:01.37–3:12.37 | 194 → 1.128 citra, 6 skenario simulasi, 5 kondisi uji |
| **Riel** | Arsitektur YOLO, hasil benchmark, demo sistem | 3:12.37–4:58.37 | Cara YOLO belajar, bukti angka, demo webapp/ESP32/Jaga Lab |
| **Skit animasi (FULL AI)** | Tokoh AI: **Hendrik** (mahasiswa) & **Pak Mul** (kepala lab/dosen PSD) + dosen lain (off-screen); suara TTS AI | 0:20.00–1:23.37 | Latar masalah & asal-usul proyek dalam bentuk cerita |

Urutan tampil: **Cold open → skit (Hendrik & Pak Mul) → Raffi → Hendrik → Riel → Raffi (penutup)**, dengan kalimat *handoff* pendek di akhir tiap babak supaya terasa mengalir.

## Daftar Dokumen

| File | Isi | Dipakai oleh |
|---|---|---|
| [`01-planning-produksi.md`](./01-planning-produksi.md) | Konsep, pesan kunci, gaya visual, struktur babak, **strategi audio (rekomendasi selang-seling vs full)**, alur produksi, risiko | Semua |
| [`02-script-lengkap.md`](./02-script-lengkap.md) | **Skrip kata-per-kata** dengan timecode, pemilik suara, mode (on-camera/VO), teks layar, catatan akting & improvisasi | Raffi, Hendrik, Riel |
| [`03-shotlist-timeline-remotion.md`](./03-shotlist-timeline-remotion.md) | Timeline frame-per-frame, detail tiap scene Remotion, animasi, transisi, data akurat untuk grafik | Developer Remotion |
| [`04-asset-checklist-dan-panduan-rekaman.md`](./04-asset-checklist-dan-panduan-rekaman.md) | Checklist footage per orang, B-roll, screen recording, gambar dataset, penamaan file, tips rekaman & sinkronisasi | Semua + editor |
| [`05-rencana-teknis-remotion.md`](./05-rencana-teknis-remotion.md) | Struktur folder `video/`, dependency, komponen, timeline, render, milestone implementasi | Developer Remotion |
| [`06-skenario-skit.md`](./06-skenario-skit.md) | **Skenario & naskah skit** 63,36 detik (14 baris): Hendrik masuk lab, sepatu berantakan, Pak Mul menegur & menantangnya membangun sistem | Semua |
| [`07-storyboard-skit.md`](./07-storyboard-skit.md) | **Storyboard 16 panel** skit: shot, aksi, dialog, SFX, animasi, cue musik | Animator / editor |
| [`08-karakter-dan-aset-visual.md`](./08-karakter-dan-aset-visual.md) | **Desain karakter Hendrik & Pak Mul**, ekspresi, palet, properti Lab Sister, rig & spesifikasi aset | Desainer / animator |
| [`09-timeline-dan-integrasi-skit.md`](./09-timeline-dan-integrasi-skit.md) | **Timeline revisi 5:14** (dan opsi 4:55), skrip baru Raffi setelah skit, `timings.ts`, QA kontinuitas | Developer Remotion |
| [`10-teknis-animasi-skit-remotion.md`](./10-teknis-animasi-skit-remotion.md) | Cara animasi skit di Remotion: rig, walk/idle, blink, lip sync, kamera, SFX, performa | Developer Remotion |
| [`11-pipeline-full-ai-tts-karakter.md`](./11-pipeline-full-ai-tts-karakter.md) | **Pipeline FULL AI:** provider TTS Indonesia, profil suara AI, kamus lafal, prompt image AI untuk karakter/latar, manifest audio, lisensi & estimasi biaya | Semua + developer |

> **KEPUTUSAN: SKIT FULL AI.** Karakter & latar skit digenerate dengan **image AI**, suara skit memakai **TTS AI** (bukan rekaman tim), animasi & compositing di Remotion. Bagian Raffi/Hendrik/Riel setelah skit tetap footage & suara asli tim.

> **Catatan revisi:** timeline di `03` masih berguna untuk detail animasi S04–S09, tetapi **urutan & durasi resmi mengikuti `09`** karena adanya skit `S01B_Skit` setelah title card.

## Alur Kerja Singkat

1. **Baca `01`, `02`, `06`, dan `11`** → sepakati naskah skit, pembagian suara asli vs AI, dan jadwal.
2. **Siapkan aset skit full AI** (`08`, `11`): generate karakter/latar dengan image AI, generate dialog skit dengan TTS AI per kalimat, cek lafal & durasi.
3. **Rekam** sesuai `04`: audio babak Raffi/Hendrik/Riel (asli), A-roll, B-roll, dan demo. *(Dialog skit tidak direkam tim — dari TTS AI.)*
4. **Taruh aset** di `video/public/` sesuai penamaan di `04` dan `08`.
5. **Implementasi Remotion** sesuai `09`, `10`, dan `05`: mulai dari placeholder/animatic skit, lalu integrasi footage asli. Timeline di `src/timings.ts` mengikuti `09` dan durasi audio aktual.
6. **Preview** di Remotion Studio → **render** final MP4.

## Angka Kunci Proyek (sumber: repo ini)

- Dataset asli: **194 foto** = 97 `berantakan` + 97 `rapi`
- Split anti-leakage per `group_id`: **158 train / 36 holdout**
- Train simulasi: **948 citra** = 158 × 6 skenario (`orig`, `lowres`, `blur_gray`, `esp32_combo`, `night_dark`, `esp32_night`)
- Holdout: **5 kondisi × 36 citra** (`val_orig`, `val_lowres`, `val_esp32`, `val_night`, `val_esp32_night`)
- Total citra siap pakai: **1.128**
- Benchmark rata-rata 5 kondisi: Pure YOLO v2 **99,44%**, Model 2.1 ML **95,00%**, Pure YOLO v1 lama **68,89%**, Model 2.0 ML lama **67,78%**
- Pure YOLO v2 di `val_esp32_night`: **97,22%** (satu-satunya yang tidak 100%)

> Semua angka di skrip dan grafik diambil dari `README.md`, `model2.1/outputs/evaluations/benchmark_summary.csv`, dan notebook `model2.1/citra-sepatu.ipynb`.
