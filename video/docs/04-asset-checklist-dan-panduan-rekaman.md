# 04 — Checklist Aset & Panduan Rekaman

Semua aset diletakkan di `video/public/` dan diakses Remotion lewat `staticFile('...')`.

> **Catatan FULL AI untuk skit (20 Des):** skit `S01B_Skit` (0:20.00–1:23.90, **63,90 dtk / 1.917 frame**) **tidak direkam tim** — karakter & latar dari image AI (wajah **Hendrik, Riel, Raffi** mengacu foto asli; Pak Mul dari konsep), dialog dari **TTS AI** (16 file MP3, **51,28 dtk** suara efektif). Lihat [`06`](./06-skenario-skit.md), [`10`](./10-teknis-animasi-skit-remotion.md), dan [`11`](./11-pipeline-full-ai-tts-karakter.md).
>
> **Timecode resmi (sudah termasuk skit):** **5:14.90 / 9.447 frame @30fps**. Semua scene S02–S09 mulai setelah frame 2.517 (1:23.90). Acuan: [`09-timeline-dan-integrasi-skit.md`](./09-timeline-dan-integrasi-skit.md).
>
> **Realitas aset (20 Des):** footage yang tersedia hanya **tiga video** — **video pembukaan** (S00), **video latar belakang Raffi** (S02; opsional potongan S03/S09), dan **video webcam demo** (S08; siang, portrait). Tidak ada A-roll Hendrik/Riel, tidak ada B-roll rak/lab, tidak ada footage fisik ESP32-CAM maupun kondisi malam. Scene S03–S07 dan S09 berupa **VO + animasi**; segmen ESP/malam di S08 **disimulasikan di Remotion** dengan label `SIMULASI`. Detail: [`12-demo-vo-dan-improvisasi-aset.md`](./12-demo-vo-dan-improvisasi-aset.md).

```text
video/public/
├── footage/                  # 3 video: pembukaan, latar belakang Raffi, demo webcam
├── audio/                    # audio VO per segmen (.wav/.mp3)
│   └── skit/                 # 16 MP3 TTS AI per kalimat (bukan rekaman tim)
├── skit/                     # aset karakter/latar/properti AI untuk skit
├── dataset/                  # kurasi thumbnail foto asli & simulasi
├── screenshots/              # screenshot webapp / UI (opsional)
├── graphics/                 # logo, ikon, background (jika ada)
└── music/                    # musik latar bebas royalti + sfx/
```

---

## 1. Checklist Footage & Audio per Scene

### Raffi
| File | Isi | Timecode global | Catatan |
|---|---|---|---|
| `footage/pembukaan.mp4` + `audio/raffi_s00.wav` | Video pembukaan + VO cold open | 0:00–0:12 | Footage **ada** (siap dikonfirmasi & ditempatkan); VO Raffi di atasnya + HUD Remotion |
| `footage/raffi_latar_belakang.mp4` + `audio/raffi_s02.wav` | Video latar belakang Raffi + VO jembatan/masalah | 1:23.90–1:41.90 | Footage **ada**; pakai 18 dtk sesuai skrip baru (buka 1:23.90, **bukan** mengulang kalimat penutup skit) |
| `audio/raffi_s03.wav` (opsional cutaway `raffi_latar_belakang.mp4`) | VO 3 tujuan + handoff | 1:41.90–2:01.90 | Tanpa A-roll baru; cukup VO, opsional potongan footage yang sama |
| `audio/raffi_s09.wav` (opsional potongan `raffi_latar_belakang.mp4`) | VO penutup | 4:58.90–5:14.90 | Animasi callback; tidak perlu footage baru |

### Hendrik
| File | Isi | Timecode global | Catatan |
|---|---|---|---|
| `audio/hendrik_s04.wav` | VO dataset | 2:01.90–2:35.90 | **Tidak ada footage** — VO + animasi penuh (rekaman susulan atau TTS placeholder) |
| `audio/hendrik_s05.wav` | VO data understanding + handoff | 2:35.90–3:12.90 | **Tidak ada footage** — VO + animasi penuh |

### Riel
| File | Isi | Timecode global | Catatan |
|---|---|---|---|
| `audio/riel_s06.wav` | VO arsitektur YOLO + transisi | 3:12.90–3:55.90 | **Tidak ada footage** — VO + animasi penuh |
| `audio/riel_s07.wav` | VO benchmark | 3:55.90–4:26.90 | **Tidak ada footage** — VO + animasi bar chart |
| `audio/riel_s08.wav` | VO demo sistem (**65 kata / 32 dtk**) | 4:26.90–4:58.90 | Demo webcam portrait + simulasi; naskah siap baca: [`13-teleprompter-vo-s08.md`](./13-teleprompter-vo-s08.md) |

> **Tidak ada A-roll untuk Hendrik maupun Riel.** Semua scene S04–S07 & S09 cukup audio VO (rekaman suara susulan atau TTS) di atas animasi; S08 memakai demo webcam tanpa wajah pembicara.

### Footage & demo (semua di `video/public/footage/`)
| File | Isi | Dipakai di | Status |
|---|---|---|---|
| `pembukaan.mp4` | **Video pembukaan** | S00 | **Ada** — siap dikonfirmasi nama/durasi & disalin |
| `raffi_latar_belakang.mp4` | **Video latar belakang Raffi** | S02 (opsional potongan S03/S09) | **Ada** — siap dikonfirmasi nama/durasi & disalin |
| `demo_webapp.mp4` | Screen recording webapp via **webcam** (siang): upload/jepret → prediksi + confidence | S08 (hanya **13 dtk pertama** sebagai kartu portrait di kiri) | **Ada (kandidat)** — portrait 720×1280, 25–30 fps, ±33–34 dtk; file belum dipilih & belum disalin |
| ~~B-roll rak/lab~~ | — | S00, S02, S09 | **Tidak ada** → animasi/ilustrasi di Remotion (latar `lab_sister_bg.jpg` + close-up) |
| ~~`demo_esp32.mp4`~~ | — | S08 | **Tidak ada** → disimulasikan di Remotion, label `SIMULASI` |
| ~~`demo_jaga_lab.mp4`~~ | — | S08 | **Tidak ada** → disimulasikan di Remotion, label `SIMULASI` |
| `audio/demo_alarm_audio.mp3` (opsional) | Potongan suara alarm asli (1–2 dtk) | S08 | Opsional; bisa pakai `alrm.mp3` di root repo |

**Kandidat file demo webcam:** 2 file identik **34,04 dtk / 25 fps / ±16 MB** dan 1 file **32,97 dtk / 30 fps / ±6,9 MB** (semua portrait 720×1280). Pilih salah satu, salin ke `footage/demo_webapp.mp4`. Audio asli footage di-mute saat S08.

**Rekomendasi durasi rekaman VO mentah:** 1,3–1,5x durasi target supaya editor punya ruang potong. Mulai rekam 2 detik sebelum bicara dan biarkan recorder jalan 2 detik setelah selesai.

---

## 2. Checklist Aset Visual (Gambar Dataset)

Salin **kurasi** (jangan semua 194 + 948 file) ke `video/public/dataset/` agar ringan:

| Kebutuhan | Jumlah file | Sumber | Penamaan |
|---|---|---|---|
| Thumbnail mosaik berantakan | 12–16 | `dataset/berantakan/` | `orig/messy_01.jpg` … |
| Thumbnail mosaik rapi | 12–16 | `dataset/rapi/` | `orig/neat_01.jpg` … |
| Pasangan foto untuk S05 (satu foto sama, 5 kondisi) | 5 file | Cari 1 `group_id` yang ada di semua `model2.1/dataset_simulasi/val_*` (mis. gunakan `val_orig`, `val_lowres`, `val_esp32`, `val_night`, `val_esp32_night`) | `transform/step1_orig.jpg` … `step5_esp32_night.jpg` |
| Thumbnail 6 skenario train (opsional untuk chip) | 6 | `model2.1/dataset_simulasi/train/...` satu `group_id` di 6 folder skenario | `scenarios/orig.jpg`, `lowres.jpg`, `blur_gray.jpg`, `esp32_combo.jpg`, `night_dark.jpg`, `esp32_night.jpg` |
| 5 panel holdout | 5 | `model2.1/dataset_simulasi/val_*` (boleh sama dengan pasangan transformasi) | `holdout/val_orig.jpg` … |
| Referensi visual (opsional) | — | `model2.1/outputs/evaluations/simulasi_samples.png`, `benchmark_comparison.png`, `confusion_esp32_comparison.png` | `eval/` |

**Tips mencari 1 group_id untuk S05:** lihat `model2.1/outputs/features/simulation_manifest.csv`; pilih `group_id` yang muncul di semua `split` (`val_orig`, `val_lowres`, `val_esp32`, `val_night`, `val_esp32_night`) lalu ambil path-nya dari kolom `path`.

**Screenshots pendukung (opsional, untuk overlay S08):** logo/title webapp, tampilan hasil prediksi, panel Jaga Lab, tombol Export CSV — screenshot dari `webapp` saat dijalankan lokal (`python -m uvicorn webapp.app:app --reload --port 8087`, buka `http://127.0.0.1:8087`). Tidak wajib karena demo webcam sudah merekam alur upload/jepret → hasil.

---

## 3. Panduan Rekaman VO (tanpa A-roll)

> Karena tidak ada A-roll Hendrik/Riel dan Raffi memakai 3 video yang sudah ada, yang perlu direkam hanyalah **suara VO** bila tidak memakai TTS. Rekam audio saja; tidak perlu kamera.

### Peralatan minimal
- **Mic:** mic clip-on/wireless (terbaik) atau HP kedua diletakkan dekat mulut (≤ 30 cm, mode perekam suara). Hindari mic kamera kalau ruangan bergema.
- **Ruangan:** sunyi, matikan AC/kipas, jauhkan HP lain dari speaker (getaran), rekam di ruang kecil berkarpet/tirai.
- **Format:** WAV 48 kHz/16-bit (atau minimal MP3 kualitas tinggi).

### Aturan teknis
1. **Satu file per segmen** (`raffi_s00.wav`, `raffi_s02.wav`, `raffi_s03.wav`, `raffi_s09.wav`, `hendrik_s04.wav`, `hendrik_s05.wav`, `riel_s06.wav`, `riel_s07.wav`, `riel_s08.wav`) supaya mudah dikelola.
2. Mulai rekam, **diam 2 detik**, baru bicara. Setelah selesai, **diam 2 detik** lagi.
3. Bicara santai seperti menjelaskan ke teman, bukan membaca laporan. Kalau salah, ulangi dari awal kalimat (jangan potong di tengah rekaman).
4. Rekam **per paragraf/segmen**; boleh 2–3 take, ambil take terbaik.
5. Simpan file mentah di `video/public/audio/` dengan penamaan di atas.
6. Kalau ingin menyinkronkan dengan footage, tepuk tangan 1× di awal take (opsional—tidak wajib untuk VO murni).

**Naskah VO per segmen:** [`02-script-lengkap.md`](./02-script-lengkap.md) (S00, S02–S07, S09); khusus S08 versi bersih tanpa timecode: [`13-teleprompter-vo-s08.md`](./13-teleprompter-vo-s08.md).

### Kalimat uji coba (cek mic)
> "Tes satu dua tiga, mikir cepet nggak? Oke, rak sepatu di lab ini selalu jadi saksi."

---

## 4. Panduan Screen Recording Demo Webcam (opsional — sudah ada kandidat)

> **Kandidat demo webcam (siang) sudah ada**: portrait 720×1280, 25–30 fps, ±33–34 dtk. Panduan ini hanya untuk rekaman ulang bila hasil kandidat kurang memuaskan. **ESP32 & kondisi malam tidak perlu direkam** — disimulasikan di Remotion dengan label `SIMULASI` (lihat `12`).

1. Jalankan webapp: `python -m uvicorn webapp.app:app --reload --port 8087` lalu buka `http://127.0.0.1:8087`.
2. Siapkan 2 foto contoh: satu berantakan, satu rapi (dari tab contoh dataset).
3. Rekam layar (OBS Studio / Xbox Game Bar `Win+G` / Loom) kualitas tinggi (ideal 1080p, 30fps; portrait webcam juga boleh):
   - **Klip 1 (0:00–0:08):** buka webapp → upload/jepret foto berantakan → tunggu proses → hasil `Berantakan` + confidence muncul.
   - **Klip 2 (0:08–0:13):** tampilkan hasil prediksi rapi/berantakan + confidence (boleh foto rapi atau probabilitas kedua kelas).
4. Hanya **13 detik pertama** yang dipakai di S08 (rel 0:00–0:13). Sisanya tidak perlu.
5. Rekam tanpa data pribadi sensitif (nama, wajah) yang tidak ingin tampil.
6. Audio asli footage **di-mute** saat S08; hanya VO Riel + SFX alarm/notifikasi simulasi yang berbunyi.

---

## 5. Musik & Audio Lain

- [ ] 1 lagu musik latar bebas royalti untuk keseluruhan video (pilih instrumental, tempo sedang, tidak ramai di frekuensi suara) → `music/bgm.mp3` (atau `.wav`).
- [ ] Musik/SFX skit: lo-fi ringan, beat komedi, `door`, `steps`, `shoe_drop`, `shoe_drop2`, `phone_buzz`, `chat_pop`, `steps_call`, `ui_card`, `sparkle`, `riser`, `whoosh`, `scan` → `music/sfx/` (daftar cue di `10` bagian 7).
- [ ] Efek suara opsional scene lain: klik counter (`ui_click.wav`), shutter kamera (`shutter.wav`), notifikasi (`notif.wav`).
- [ ] Volume: suara narator puncak sekitar `-3 dB` s.d. `-1 dB`; musik latar `-22` s.d. `-18 dB` (saat dialog turun ke `0.12–0.18` lewat ducking manual `interpolate` di Remotion).

---

## 6. Checklist Akhir Sebelum Implementasi Remotion

- [ ] **Skit (full AI):** 16 file TTS Edge sudah digenerate & dicek lafalnya; total suara efektif **51,28 dtk** (file mentah 65,712 dtk); manifest `skitAudioManifest.json` berisi 16 entri durasi + jendela suara; timeline **63,90 dtk / 1.917 frame**
- [ ] **Skit (full AI):** foto asli Riel/Hendrik/Raffi tersedia di `video/assets/photos/`; 3 sheet baru (`hendrik_v2_sheet.jpg`, `riel_sheet.jpg`, `raffi_sheet.jpg`) digenerate via tool image AI user + `prompts/prompt-karakter-dari-foto.md`; Pak Mul (`pakmul_sheet.jpg`) & latar (`lab_sister_bg.jpg`) dipakai; teks/UI (papan nama, chat, mission card) dibuat di Remotion
- [ ] **3 video footage** sudah ditempatkan di `video/public/footage/`: `pembukaan.mp4`, `raffi_latar_belakang.mp4`, `demo_webapp.mp4` (kandidat portrait dipilih)
- [ ] Audio VO per segmen (9 file: `raffi_s00/s02/s03/s09`, `hendrik_s04/s05`, `riel_s06/s07/s08`) sudah ada — rekaman atau TTS placeholder — dan durasinya tercatat
- [ ] B-roll rak/lab **tidak perlu direkam**—dibuat animasi di Remotion; ESP32/malam **tidak perlu direkam**—simulasi berlabel `SIMULASI`
- [ ] Kurasi gambar dataset sudah disalin ke `video/public/dataset/`
- [ ] Musik latar & SFX sudah dipilih
- [ ] Durasi aktual tiap audio dicatat → untuk update `src/timings.ts`
