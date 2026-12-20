# Video "Mata Kedua untuk Lab" — Paket Perencanaan & Skrip

Dokumen perencanaan video proyek `messy-shoe-cv`: kombinasi **footage asli yang tersedia (3 video)**, **animasi Remotion**, dan **skit animasi berbasis aset visual AI**. TTS yang tercatat dalam rencana lama tidak dipakai pada render revisi.

## Revisi Audio Aktif

- Render tidak memutar VO/TTS buatan AI, termasuk dialog TTS skit.
- Audio asli di `pembukaan.mp4` dan `raffi_latar_belakang.mp4` tetap dipakai; masing-masing scene menunggu seluruh klip selesai.
- Kalimat penghubung "Hendrik, silakan" dan "Riel akan jelasin cara YOLO belajar" dihapus dari audio.
- Musik latar dan efek suara tetap digunakan.

Catatan ini menggantikan instruksi audio lama yang menyebut TTS sebagai audio render.

## Spesifikasi Video

| Item | Nilai |
|---|---|
| Judul kerja | **Mata Kedua untuk Lab** — Sistem Computer Vision Penilai Kerapian Rak Sepatu |
| Durasi target | **5:14.90** (314,90 detik, **9.447 frame** @30fps) — termasuk **skit animasi full AI 63,90 detik / 1.917 frame** (16 baris / 101 kata, TTS efektif 51,28 dtk); opsi 4:55 ada di `09` |
| Format | **16:9**, 1920×1080, 30 fps, H.264 MP4 |
| Bahasa | Indonesia (istilah teknis Inggris dipertahankan) |
| Gaya | Hybrid 3 mode: **skit full AI** (image AI + TTS AI) • **footage asli + overlay/HUD** (hanya 3 video) • **VO + animasi Remotion** (tanpa A-roll) |
| Alat | Remotion (React + TypeScript), image AI untuk karakter/latar skit, TTS AI untuk dialog skit |
| Output | `out/mata-kedua-untuk-lab.mp4` |

## Realitas Aset (20 Des)

| Aset | Status | Dipakai di |
|---|---|---|
| Video pembukaan | **Ada** | S00 Cold Open (0:00–0:12) |
| Video latar belakang Raffi | **Ada** | S02 (1:23.90–1:41.90); opsional potongan S03/S09 |
| Video webcam demo (siang, portrait 720×1280) | **Ada (kandidat)** — 13 dtk pertama | S08 (4:26.90–4:58.90) sebagai kartu vertikal di kiri |
| A-roll Hendrik/Riel, B-roll rak/lab, footage fisik ESP32/malam | **Tidak ada** | Diganti VO + animasi / simulasi berlabel `SIMULASI` di Remotion |
| Foto asli Hendrik, Riel, Raffi | **Belum ada di repo** → `video/assets/photos/` | Acuan 3 sheet karakter skit (generate via `prompts/prompt-karakter-dari-foto.md`) |
| Konsep Pak Mul & latar Lab Sister | **Ada** (`pakmul_sheet.jpg`, `lab_sister_bg.jpg`) | Skit + animasi callback S09 |
| TTS skit | **Ada** — 16 MP3 Edge, 51,28 dtk efektif | Seluruh dialog `S01B_Skit` |

## Pembagian Peran

| Orang | Babak | Timecode | Fokus |
|---|---|---|---|
| **Raffi** | Cold open, jembatan setelah skit, tujuan, penutup | 0:00–0:20, 1:23.90–2:01.90, 4:58.90–5:14.90 | Kenapa masalah ini penting, apa tujuannya, dan penutup; on-camera di S02 (video latar belakang Raffi) |
| **Hendrik** | Dataset & data understanding (**VO + animasi**, tanpa A-roll) | 2:01.90–3:12.90 | 194 → 1.128 citra, 6 skenario simulasi, 5 kondisi uji |
| **Riel** | Arsitektur YOLO, benchmark, demo sistem (**VO + animasi / demo webcam**, tanpa A-roll) | 3:12.90–4:58.90 | Cara YOLO belajar, bukti angka, demo webcam + simulasi ESP/malam |
| **Skit animasi (FULL AI)** | Tokoh AI: **Hendrik, Riel, Raffi** (wajah dari foto asli) + **Pak Mul** + dosen lain (off-screen); dialog TTS AI | 0:20.00–1:23.90 | Pak Mul menegur Hendrik lalu memanggil kelompoknya (Hendrik, Riel, Raffi) dan menugaskan mereka membangun sistem — **bukan hukuman**, melainkan kepercayaan/kesempatan |

Urutan tampil: **Cold open (video pembukaan) → title card → skit full AI (Hendrik, Riel, Raffi, Pak Mul) → Raffi (video latar belakang Raffi) → 3 tujuan → VO Hendrik (dataset, data understanding) → VO Riel (arsitektur, benchmark, demo) → VO Raffi (penutup)**, dengan kalimat *handoff* pendek di batas babak.

## Daftar Dokumen

| File | Isi | Dipakai oleh |
|---|---|---|
| [`01-planning-produksi.md`](./01-planning-produksi.md) | Tujuan, pesan kunci, gaya visual, 3 mode kolaborasi, strategi audio hybrid, pembagian tugas, risiko & lisensi | Semua |
| [`02-script-lengkap.md`](./02-script-lengkap.md) | **Skrip kata-per-kata** dengan timecode baru: S00 pembukaan, S02/S03 Raffi versi pendek, S04–S07 & S09 VO + animasi, S08 demo + simulasi; mode teleprompter | Raffi, Hendrik, Riel |
| [`03-shotlist-timeline-remotion.md`](./03-shotlist-timeline-remotion.md) | Timeline frame-per-frame 9.447 frame, detail tiap scene Remotion, komponen, transisi, data akurat untuk grafik | Developer Remotion |
| [`04-asset-checklist-dan-panduan-rekaman.md`](./04-asset-checklist-dan-panduan-rekaman.md) | Checklist 3 video footage, **audio VO per segmen (9 file)**, 16 TTS skit, foto & sheet karakter, kurasi dataset, panduan rekam VO, musik/SFX | Semua + editor |
| [`05-rencana-teknis-remotion.md`](./05-rencana-teknis-remotion.md) | Struktur folder `video/` (termasuk `skit/` & data skit), dependency, `TIMINGS` 9.447, placeholder → final, milestone M0–M5 | Developer Remotion |
| [`06-skenario-skit.md`](./06-skenario-skit.md) | **Skenario & naskah skit** 63,90 dtk / 1.917 frame: **16 baris / 101 kata**, 6 beat; Pak Mul menegur Hendrik lalu memanggil kelompoknya (Hendrik, Riel, Raffi) untuk membangun sistem — kepercayaan, bukan hukuman | Semua |
| [`07-storyboard-skit.md`](./07-storyboard-skit.md) | **Storyboard 17 panel P01–P17**: shot, aksi, dialog, SFX, animasi, cue musik | Animator / editor |
| [`08-karakter-dan-aset-visual.md`](./08-karakter-dan-aset-visual.md) | **4 karakter** (Hendrik, Riel, Raffi dari foto + Pak Mul), ekspresi, palet, properti Lab Sister, rig & spesifikasi aset, Do/Don't anti-hukuman | Desainer / animator |
| [`09-timeline-dan-integrasi-skit.md`](./09-timeline-dan-integrasi-skit.md) | **Timeline resmi 5:14.90 / 9.447 frame**, breakdown beat skit, skrip baru Raffi S02/S03, `TIMINGS`, opsi 4:55, dampak aset, QA kontinuitas | Developer Remotion |
| [`10-teknis-animasi-skit-remotion.md`](./10-teknis-animasi-skit-remotion.md) | Cara animasi skit di Remotion: 4 karakter + rig, walk/idle, blink, lip sync, kamera, SFX, mission card, morph dataset, performa | Developer Remotion |
| [`11-pipeline-full-ai-tts-karakter.md`](./11-pipeline-full-ai-tts-karakter.md) | **Pipeline FULL AI:** 5 profil suara, kamus lafal, 16 perintah TTS, prompt karakter dari foto & Pak Mul, status sheet baru, lisensi & biaya | Semua + developer |
| [`12-demo-vo-dan-improvisasi-aset.md`](./12-demo-vo-dan-improvisasi-aset.md) | **Realitas aset (3 video):** demo hanya webcam siang, tanpa ESP/malam; VO Riel 65 kata; simulasi berlabel `SIMULASI`; visual pengganti tiap scene | Riel + developer |
| [`13-teleprompter-vo-s08.md`](./13-teleprompter-vo-s08.md) | **Teleprompter bersih VO demo (S08)** — naskah tanpa timecode, tanda jeda, panduan rekam, versi pendek, catatan editor | Riel |
| [`prompts/prompt-karakter-dari-foto.md`](./prompts/prompt-karakter-dari-foto.md) | Prompt image AI untuk karakter Hendrik v2, Riel, Raffi dari foto asli; fallback tanpa foto; negative prompt | Pembuat aset |
| [`prompts/prompt-gambar-skit.md`](./prompts/prompt-gambar-skit.md) | Prompt lanjutan opsional: close-up rak berantakan/rapi, interior lab, prop sepatu, ekspresi tambahan | Pembuat aset |
| [`prompts/prompt-lanjut-remotion.md`](./prompts/prompt-lanjut-remotion.md) | Prompt siap-pakai untuk AI coding agent melanjutkan implementasi Remotion | Developer Remotion |

> **KEPUTUSAN: SKIT FULL AI.** Karakter & latar skit digenerate dengan **image AI** (wajah Hendrik/Riel/Raffi mengacu foto asli), suara skit memakai **TTS AI** (bukan rekaman tim), animasi & teks/UI di Remotion. Scene lain memakai 3 video yang ada atau VO + animasi.

> **Checklist progres & alur eksekusi:** lihat [`task.md`](../../task.md) di root repo.

## Alur Kerja Singkat

1. **Baca `01`, `02`, `06`, `09`, dan `12`** → pahami skenario baru, timeline 5:14.90, dan realitas 3 video.
2. **Taruh 3 video** di `video/public/footage/` (`pembukaan.mp4`, `raffi_latar_belakang.mp4`, `demo_webapp.mp4`) sesuai `04`.
3. **Aset skit full AI** (`08`, `11`, `prompts/`): taruh foto asli Hendrik/Riel/Raffi di `video/assets/photos/`; generate 3 sheet baru (`hendrik_v2_sheet.jpg`, `riel_sheet.jpg`, `raffi_sheet.jpg`) via tool image AI + `prompt-karakter-dari-foto.md`; Pak Mul & latar sudah ada; TTS 16 MP3 sudah digenerate.
4. **VO scene lain** (`02`, `04`, `13`): rekam VO Raffi/Hendrik/Riel (atau TTS placeholder), terutama VO demo Riel S08 (65 kata / 32 dtk).
5. **Implementasi Remotion** sesuai `09`, `10`, dan `05`: scaffold → `S01B_Skit` (1.917 frame) → scene animasi S01/S04–S07/S09 → integrasi 3 video di S00/S02/S03/S08 + simulasi → musik/SFX.
6. **Preview** di Remotion Studio → **render** final MP4 `out/mata-kedua-untuk-lab.mp4`.

## Angka Kunci Proyek (sumber: repo ini)

- Dataset asli: **194 foto** = 97 `berantakan` + 97 `rapi`
- Split anti-leakage per `group_id`: **158 train / 36 holdout**
- Train simulasi: **948 citra** = 158 × 6 skenario (`orig`, `lowres`, `blur_gray`, `esp32_combo`, `night_dark`, `esp32_night`)
- Holdout: **5 kondisi × 36 citra** (`val_orig`, `val_lowres`, `val_esp32`, `val_night`, `val_esp32_night`)
- Total citra siap pakai: **1.128**
- Benchmark rata-rata 5 kondisi: Pure YOLO v2 **99,44%**, Model 2.1 ML **95,00%**, Pure YOLO v1 lama **68,89%**, Model 2.0 ML lama **67,78%**
- Pure YOLO v2 di `val_esp32_night`: **97,22%** (satu-satunya yang tidak 100%)

> Semua angka di skrip dan grafik diambil dari `README.md`, `model2.1/outputs/evaluations/benchmark_summary.csv`, dan notebook `model2.1/citra-sepatu.ipynb`.
