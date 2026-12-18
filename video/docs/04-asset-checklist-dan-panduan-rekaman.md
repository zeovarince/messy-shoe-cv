# 04 — Checklist Aset & Panduan Rekaman

Semua aset diletakkan di `video/public/` dan diakses Remotion lewat `staticFile('...')`.

> **Catatan FULL AI untuk skit:** dokumen ini untuk footage & suara asli **Raffi/Hendrik/Riel** di babak penjelasan (mulai 1:23.37). Skit `S01B_Skit` (0:20.00–1:23.37, 63,36 dtk) **tidak direkam tim** — karakter & latar dari image AI, dialog dari TTS AI. Lihat [`06`](./06-skenario-skit.md) & [`11`](./11-pipeline-full-ai-tts-karakter.md).
>
> **Timecode di tabel bawah adalah rencana lama sebelum skit.** Setelah skit 63,36 dtk masuk, semua scene S02–S09 bergeser +101 frame (+3,37 dtk): mis. Raffi S02 mulai 1:23.37, Hendrik S04 mulai 2:01.37, Riel S06 mulai 3:12.37, penutup 4:58.37–5:14.37. **Acuan resmi: [`09-timeline-dan-integrasi-skit.md`](./09-timeline-dan-integrasi-skit.md).**

```text
video/public/
├── footage/                  # klip video asli (A-roll, B-roll, demo)
├── audio/                    # audio master per segmen (.wav/.mp3)
│   └── skit/                 # hasil TTS AI per kalimat (bukan rekaman tim)
├── skit/                     # aset karakter/latar/properti AI untuk skit
├── dataset/                  # kurasi thumbnail foto asli & simulasi
├── screenshots/              # screenshot webapp / UI
├── graphics/                 # logo, ikon, background (jika ada)
└── music/                    # musik latar bebas royalti + sfx/
```

---

## 1. Checklist Footage per Orang

### Raffi
| File | Isi | Timecode di video | Catatan |
|---|---|---|---|
| `audio/raffi_s00.wav` + `footage/broll_rak_*.mp4` | VO cold open | 0:00–0:12 | Audio bersih; B-roll rak berantakan (boleh 3–4 klip 3 detik) |
| `footage/raffi_s02.mp4` + `audio/raffi_s02.wav` | A-roll + cutaway | 0:20–0:55 | Rekam 1 take ±35–45 detik (siapkan over-rekam 10 detik), framing medium di depan rak/lab |
| `footage/raffi_s03.mp4` + `audio/raffi_s03.wav` | A-roll singkat + VO 3 tujuan | 0:55–1:20 | Minimal rekam bagian on-camera pembuka & handoff; VO bisa dari take yang sama |
| `footage/raffi_s09.mp4` + `audio/raffi_s09.wav` | Penutup | 4:32–4:50 | On-camera atau VO; boleh di depan rak/lab |

### Hendrik
| File | Isi | Timecode | Catatan |
|---|---|---|---|
| `footage/hendrik_s04.mp4` + `audio/hendrik_s04.wav` | A-roll + VO dataset | 1:20–1:58 | Rekam pembuka on-camera 8–10 detik, lanjut VO sampai habis |
| `footage/hendrik_s05.mp4` + `audio/hendrik_s05.wav` | On-camera singkat + VO data understanding + handoff | 1:58–2:38 | Rekam full audio; A-roll hanya 5–8 detik awal & handoff |

### Riel
| File | Isi | Timecode | Catatan |
|---|---|---|---|
| `footage/riel_s06.mp4` + `audio/riel_s06.wav` | A-roll + VO arsitektur YOLO | 2:38–3:25 | Rekam full audio; A-roll 8–10 detik awal + kalimat transisi |
| `audio/riel_s07.wav` (opsional `footage/riel_s07.mp4` 3–4 detik) | VO benchmark | 3:25–3:58 | Fokus audio jernih; visual penuh grafik |
| `audio/riel_s08.wav` (+ opsional on-camera pembuka/penutup) | VO demo sistem + handoff | 3:58–4:32 | Boleh direkam sambil melihat layar; tetap jernih |

> **Boleh tukar peran:** kalau Riel terlalu banyak, pindahkan S07 (VO benchmark) ke Hendrik. Tinggal ganti label pemilik di skrip dan nama file audio.

### B-roll wajib / opsional
| File | Isi | Dipakai di |
|---|---|---|
| `broll_rak_berantakan_1.mp4`, `_2.mp4` | Rak sepatu lab kondisi berantakan (HP/shake halus) | S00, S02, S09 |
| `broll_rak_rapi_1.mp4` | Rak sepatu kondisi rapi | S02, S09 |
| `broll_lab_suasana.mp4` | Suasana lab / orang datang-melepas sepatu (opsional) | S00, S02 |
| `demo_webapp.mp4` | Screen recording: buka webapp → upload foto / jepret kamera → hasil prediksi + confidence | S08 |
| `demo_esp32.mp4` | Rekaman fisik ESP32-CAM di lab + alur "Cari Otomatis" / live preview | S08 |
| `demo_jaga_lab.mp4` | Mode Jaga Lab: deteksi orang+sepatu → rak kosong → klasifikasi → alarm/notif/LED → riwayat & export CSV | S08 |
| `demo_alarm_audio.mp3` (opsional) | Potongan suara alarm asli dari demo (1–2 detik) | S08 |

**Rekomendasi durasi rekaman mentah:** 2–3x lebih panjang dari kebutuhan, supaya editor/Remotion punya ruang potong. Selalu mulai rekaman 2 detik sebelum bicara dan biarkan kamera jalan 2 detik setelah selesai.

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

**Screenshots pendukung (opsional, untuk overlay S08):** logo/title webapp, tampilan hasil prediksi, panel Jaga Lab, tombol Export CSV — screenshot dari `webapp` saat dijalankan lokal (`python -m uvicorn webapp.app:app --reload --port 8087`, buka `http://127.0.0.1:8087`).

---

## 3. Panduan Rekaman A-roll & Audio

### Peralatan minimal
- **Kamera:** HP flagship/mid (rekam 1080p 30fps, **horizontal/landscape**), atau webcam laptop kalau tidak ada.
- **Audio:** mic clip-on/wireless (terbaik) atau HP kedua diletakkan dekat pembicara (≤ 30 cm, mode perekam suara). Hindari mic kamera kalau ruangan bergema.
- **Pencahayaan:** menghadap sumber cahaya (jendela/lampu), jangan membelakangi jendela.
- **Latar:** rak sepatu lab atau meja kerja yang rapi dan relevan.

### Aturan teknis
1. Mode kamera: **1920×1080, 30 fps, fokus terkunci (AF lock) ke wajah**, jangan zoom digital.
2. Framing: medium shot (dada ke atas), mata di sepertiga atas, sisakan ruang di samping untuk lower-third.
3. **Sinkronisasi audio-video:** kalau audio direkam terpisah, tepuk tangan 1× di awal setiap take (di depan kamera & mic) → nanti di Remotion, geser audio sehingga bunyi tepuk pas dengan frame tepuk.
4. Ruangan sunyi: matikan AC/kipas, jauhkan HP lain dari speaker (getaran), rekam di ruang kecil berkarpet/tirai.
5. Rekam **per segmen** (mis. `raffi_s02`, `raffi_s03`, dst.) supaya mudah dikelola. Boleh 2–3 take per segmen; ambil take terbaik untuk audio dan gambar.
6. Bicara santai seperti menjelaskan ke teman, bukan membaca laporan. Kalau salah, ulangi dari awal kalimat (jangan potong di tengah rekaman).
7. Simpan file mentah di `video/public/footage/` dan audio di `video/public/audio/` dengan penamaan di atas.

### Kalimat uji coba (cek mic & framing)
> "Tes satu dua tiga, mikir cepet nggak? Oke, rak sepatu di lab ini selalu jadi saksi."

---

## 4. Panduan Screen Recording Demo (untuk Riel)

1. Jalankan webapp: `python -m uvicorn webapp.app:app --reload --port 8087` lalu buka `http://127.0.0.1:8087`.
2. Siapkan 2 foto contoh: satu berantakan, satu rapi (dari tab contoh dataset).
3. Rekam layar (OBS Studio / Xbox Game Bar `Win+G` / Loom) resolusi 1920×1080, 30fps, kualitas tinggi:
   - **Klip 1:** upload foto berantakan → tunggu hasil `Berantakan` + confidence muncul → (opsional) hover probabilitas kedua kelas.
   - **Klip 2:** upload foto rapi → hasil `Rapi`.
   - **Klip 3:** tab Kamera / tab ESP32-CAM → `Cari Otomatis` → tampilkan live preview + `Jepret & Analisis`.
   - **Klip 4 (Mode Jaga Lab):** mulai mode jaga → perlihatkan kotak oranye (orang) & biru (sepatu) → orang pergi, tunggu 3 detik → hasil muncul `Berantakan` → alarm berbunyi & notifikasi desktop muncul → LED ESP32 menyala (bisa disambung footage fisik terpisah) → buka panel statistik/riwayat → klik `Export CSV`.
4. Rekam seluruh aset demo jangan ada data pribadi sensitif (nama, wajah) yang tidak ingin tampil.

> Aturan emas: **audio demo asli (alarm, klik) jangan di-mute total**—biarkan 1–2 detik masuk di S08 agar terasa nyata.

---

## 5. Musik & Audio Lain

- [ ] 1 lagu musik latar bebas royalti untuk keseluruhan video (pilih instrumental, tempo sedang, tidak ramai di frekuensi suara) → `music/bgm.mp3` (atau `.wav`).
- [ ] Efek suara opsional: whoosh untuk scan wipe, klik untuk counter (`ui_click.wav`), shutter kamera (`shutter.wav`), suara notifikasi (`notif.wav`). Boleh dari pustaka gratis; taruh di `music/sfx/`.
- [ ] Volume: suara narator puncak sekitar `-3 dB` s.d. `-1 dB`, musik latar `-22` s.d. `-18 dB` dengan sidechain/ducking manual lewat `interpolate` volume di Remotion.

---

## 6. Checklist Akhir Sebelum Implementasi Remotion

- [ ] Semua audio per segmen (9 file) sudah ada & bisa diputar jernih
- [ ] **Skit (full AI):** 14 file TTS Edge sudah digenerate & dicek lafalnya; total suara efektif 48,84 dtk; manifest berisi durasi + jendela suara (`skitAudioManifest.json`)
- [ ] **Skit (full AI):** karakter & latar hasil image AI sudah final (saat ini belum—generate image AI gagal `Invalid credential`; prompt di `11` bagian 7), teks/UI (papan nama, chat, mission card) dibuat di Remotion
- [ ] Semua A-roll footage sudah ada (minimal Raffi S02, Hendrik S04/S05, Riel S06/S08)
- [ ] B-roll rak berantakan & rapi sudah ada
- [ ] Screen recording demo webapp / Jaga Lab sudah ada
- [ ] Kurasi gambar dataset sudah disalin ke `video/public/dataset/`
- [ ] Musik latar sudah dipilih
- [ ] Durasi aktual tiap audio dicatat → untuk update `src/timings.ts`
