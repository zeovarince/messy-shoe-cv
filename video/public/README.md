# Penempatan Aset Video (footage, audio, dataset, musik)

Semua file yang dipakai Remotion diletakkan di **`video/public/`** dan diakses lewat `staticFile('...')`.
Gunakan **huruf kecil, underscore, tanpa spasi**. Jangan taruh file mentah di luar folder ini.

> **Penting saat terima dari teman:** minta file asli lewat **Google Drive / zip / flashdisk**, jangan lewat WhatsApp (videonya dikompres & dikecilkan). Untuk audio VO: **WAV 48 kHz/16-bit** (atau minimal MP3 kualitas tinggi).

> **Realitas aset (20 Des):** footage yang tersedia hanya **3 video** — **video pembukaan**, **video latar belakang Raffi**, dan **video webcam demo (siang, portrait)**. Tidak ada A-roll Hendrik/Riel, B-roll rak/lab, maupun footage fisik ESP32/malam. Scene S03–S07 & S09 = VO + animasi; segmen ESP/malam di S08 = simulasi berlabel `SIMULASI` di Remotion. Skit `S01B_Skit` = full AI. Detail: `video/docs/12-demo-vo-dan-improvisasi-aset.md`.

## Struktur folder

```text
video/public/
├── footage/        # 3 video: pembukaan, raffi_latar_belakang, demo_webapp
├── audio/          # VO per segmen (.wav/.mp3)
│   └── skit/       # SUDAH ADA: 16 MP3 TTS AI (jangan taruh rekaman teman di sini)
├── dataset/        # hasil kurasi gambar dataset (untuk animasi S04/S05/S07/S09)
├── music/          # musik latar + sfx
├── screenshots/    # screenshot webapp/UI (opsional)
└── skit/           # aset visual skit hasil crop dari konsep AI
```

## 1. Footage — hanya 3 video (semua di `video/public/footage/`)

| File | Isi | Dipakai di | Status |
|---|---|---|---|
| `pembukaan.mp4` | **Video pembukaan** | S00 Cold Open (0:00–0:12) | **Ada** — siap dikonfirmasi nama/durasi & disalin |
| `raffi_latar_belakang.mp4` | **Video latar belakang Raffi** | S02 (1:23.90–1:41.90, 18 dtk); opsional potongan S03/S09 | **Ada** — siap dikonfirmasi nama/durasi & disalin |
| `demo_webapp.mp4` | Screen recording webapp via **webcam siang**: upload/jepret → prediksi + confidence | S08 (4:26.90–4:58.90) — **hanya 13 dtk pertama**, tampil sebagai kartu portrait di kiri | **Ada (kandidat)** — portrait 720×1280; 2 file identik 34,04 dtk/25 fps/±16 MB atau 1 file 32,97 dtk/30 fps/±6,9 MB; belum dipilih/disalin |

**Tidak perlu / tidak ada** (jangan buat placeholder file untuk ini — semuanya dibuat di Remotion):
- A-roll Hendrik S04–S05, A-roll Riel S06–S07, dan A-roll Raffi S00/S03/S09 → cukup **VO** (atau potongan footage Raffi yang ada)
- B-roll rak/lab (`broll_rak_*`, `broll_lab_suasana`) → animasi/ilustrasi
- `demo_esp32.mp4`, `demo_jaga_lab.mp4`, footage kondisi malam → **simulasi di Remotion** dengan label `SIMULASI`

## 2. Audio VO per scene → `video/public/audio/`

| Scene | Timecode global | Pemilik suara | File | Naskah |
|---|---|---|---|---|
| S00 Cold Open | 0:00–0:12 | Raffi | `raffi_s00.wav` | `docs/02-script-lengkap.md` |
| S02 Latar Masalah | 1:23.90–1:41.90 | Raffi | `raffi_s02.wav` | `docs/09` bagian 2 / `02` |
| S03 Tujuan | 1:41.90–2:01.90 | Raffi | `raffi_s03.wav` | `docs/09` bagian 3 |
| S04 Dataset | 2:01.90–2:35.90 | Hendrik | `hendrik_s04.wav` | `docs/02-script-lengkap.md` |
| S05 Data Understanding | 2:35.90–3:12.90 | Hendrik | `hendrik_s05.wav` | `docs/02-script-lengkap.md` |
| S06 Arsitektur YOLO | 3:12.90–3:55.90 | Riel | `riel_s06.wav` | `docs/02-script-lengkap.md` |
| S07 Benchmark | 3:55.90–4:26.90 | Riel | `riel_s07.wav` | `docs/02-script-lengkap.md` |
| S08 Demo Sistem | 4:26.90–4:58.90 | Riel | `riel_s08.wav` | **`docs/13-teleprompter-vo-s08.md`** (65 kata / 32 dtk) |
| S09 Penutup | 4:58.90–5:14.90 | Raffi | `raffi_s09.wav` | `docs/02-script-lengkap.md` |

- Audio VO boleh **rekaman susulan** (WAV 48 kHz/16-bit, ruang sunyi, mic dekat) atau **TTS placeholder** sementara. Ganti dengan suara asli sebelum render final bila memungkinkan.
- **Audio footage di-mute**; hanya VO + musik/SFX yang berbunyi. Bila ingin suara klik/alarm asli dari demo, selipkan 1–2 dtk di bagian awal tanpa menutupi VO.
- **Skit full AI** tidak punya file di `audio/` root: 16 MP3 per kalimat ada di `audio/skit/` (sudah ada, lihat bagian 5).

## 3. Dataset (kurasi saja, jangan semua file) → `video/public/dataset/`

| Kebutuhan | Jumlah | Sumber di repo | Penamaan |
|---|---|---|---|
| Thumbnail berantakan | 12–16 | `dataset/berantakan/` | `orig/messy_01.jpg` … |
| Thumbnail rapi | 12–16 | `dataset/rapi/` | `orig/neat_01.jpg` … |
| 1 foto sama dalam 5 kondisi | 5 | `model2.1/dataset_simulasi/val_*` (1 `group_id` yang ada di semua kondisi) | `transform/step1_orig.jpg` … `step5_esp32_night.jpg` |
| 6 skenario train (opsional chip) | 6 | `model2.1/dataset_simulasi/train/` (1 `group_id` di 6 folder) | `scenarios/orig.jpg`, `lowres.jpg`, `blur_gray.jpg`, `esp32_combo.jpg`, `night_dark.jpg`, `esp32_night.jpg` |
| Panel holdout | 5 | `model2.1/dataset_simulasi/val_*` | `holdout/val_orig.jpg`, `val_lowres.jpg`, `val_esp32.jpg`, `val_night.jpg`, `val_esp32_night.jpg` |
| Referensi evaluasi (opsional) | — | `model2.1/outputs/evaluations/*.png` | `eval/…` |

Cara cari `group_id` yang ada di semua kondisi: lihat `model2.1/outputs/features/simulation_manifest.csv` (rincian di `video/docs/04-asset-checklist-dan-panduan-rekaman.md` bagian 2).

## 4. Musik & SFX → `video/public/music/`

- `bgm.mp3` — 1 lagu instrumental bebas royalti, tempo sedang
- `sfx/` — skit: `door`, `steps`, `shoe_drop`, `shoe_drop2`, `phone_buzz`, `chat_pop`, `steps_call`, `ui_card`, `sparkle`, `riser`, `whoosh`, `scan`; scene lain opsional: `ui_click.wav`, `shutter.wav`, `notif.wav`

## 5. Aset skit (full AI) → `video/public/skit/`

Sumber gambar konsep di `video/assets/concepts/` (lihat `task.md` Fase 1), **bukan** rekaman teman:

| Karakter | Foto acuan | Sheet di `video/assets/concepts/` | Status |
|---|---|---|---|
| Hendrik | `video/assets/photos/hendrik.jpg` | `hendrik_v2_sheet.jpg` (+ `hendrik_sheet.jpg` v1 cadangan) | **Sheet v2 belum digenerate** |
| Riel | `video/assets/photos/riel.jpg` | `riel_sheet.jpg` | **Belum digenerate** |
| Raffi | `video/assets/photos/raffi.jpg` | `raffi_sheet.jpg` | **Belum digenerate** |
| Pak Mul | — (fiktif) | `pakmul_sheet.jpg` | **Ada** |
| Latar Lab Sister | — | `lab_sister_bg.jpg` | **Ada** (16:9) |

Generate 3 sheet baru via **tool image AI milik user** + `video/docs/prompts/prompt-karakter-dari-foto.md`, lalu crop ke `video/public/skit/`:
`characters/{hendrik,riel,raffi,pakmul}/`, `backgrounds/`, `props/`, `fx/`.
Teks/UI (papan nama "LAB SISTER", label slot, chat, mission card, HUD, subtitle) dibuat di Remotion, bukan image AI.

**TTS skit (sudah ada):** `audio/skit/skit_*.mp3` — **16 file**, total suara efektif **51,28 dtk**, timeline **63,90 dtk / 1.917 frame**; daftar lengkap di `video/docs/11-pipeline-full-ai-tts-karakter.md` bagian 6.

## 6. Cek cepat setelah menaruh file

```powershell
Get-ChildItem video\public\footage | Select-Object Name, Length
Get-ChildItem video\public\audio -File | Select-Object Name, Length
Get-ChildItem video\public\audio\skit | Measure-Object          # harus 16 MP3
Get-ChildItem video\public\dataset -Recurse -File | Measure-Object
```
Setiap file video/audio yang ditaruh akan menggantikan placeholder di scene terkait; sesuaikan `TIMINGS` S02–S09 dengan durasi audio asli (total jaga di 4:50–5:15).
