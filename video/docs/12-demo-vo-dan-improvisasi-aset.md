# 12 — Demo Webcam, VO, dan Improvisasi Aset

> **Konteks (20 Des):** aset footage yang tersedia hanya **tiga video** — **video pembukaan**, **video latar belakang Raffi**, dan **video webcam demo**. Tidak ada A-roll Hendrik/Riel, tidak ada B-roll rak/lab, tidak ada footage fisik ESP32-CAM maupun kondisi malam. Skit `S01B_Skit` dibuat **full AI** (karakter image AI + TTS AI, animasi Remotion). Karena itu: bagian penjelasan S03–S07 dan S09 dibuat **VO + animasi**, segmen ESP32/malam di S08 dibuat **simulasi di Remotion** dengan label jelas, dan VO demo disiapkan untuk direkam Riel (atau TTS placeholder).

---

## 1. Kondisi Aset Aktual

| Aset | Status | Konsekuensi |
|---|---|---|
| **Video pembukaan** | **Ada** (siap dikonfirmasi & ditempatkan) | Dipakai di **S00 Cold Open** (0:00–0:12) + HUD/teks; VO Raffi di atasnya |
| **Video latar belakang Raffi** | **Ada** (siap dikonfirmasi & ditempatkan) | Dipakai di **S02** (1:23.90–1:41.90) — Raffi on-camera; opsional potongannya untuk S03/S09 |
| **Demo webcam (siang)** | **Ada — kandidat belum dipilih/ditempatkan.** Kandidat: portrait 720×1280, 25 fps, ±34,04 dtk (2 file identik, ±16 MB) atau 32,97 dtk, 30 fps, ±6,9 MB | Dipakai **13 detik pertama** di S08 sebagai **kartu vertikal** di kiri; panel stepper/HUD di kanan (bukan full-bleed 16:9) |
| A-roll Hendrik (S04, S05) | **Tidak ada** | S04–S05 = VO Hendrik (TTS AI atau rekaman susulan) + animasi penuh |
| A-roll Riel penjelasan (S06–S08) | **Tidak ada** | S06–S07 = VO Riel + animasi; S08 = demo + VO Riel (rekam atau TTS placeholder) |
| B-roll rak/lab (S00, S02, S09) | **Tidak ada** | S00 pakai video pembukaan; S02 pakai video latar belakang Raffi + animasi; S09 animasi callback |
| Footage ESP32-CAM fisik | **Tidak ada** | Disimulasikan di Remotion (label `SIMULASI`) |
| Footage kondisi malam | **Tidak ada** | Disimulasikan dengan transformasi low-res/gamma/noise di Remotion (label `SIMULASI`) |
| Audio demo/alarm | Opsional | Bisa pakai `alrm.mp3` di root repo atau rekam ulang; audio footage demo di-mute agar VO bersih |
| Skit full AI | **Sudah TTS 16 baris / 51,28 dtk efektif**; aset visual 4 karakter menunggu sheet dari foto | Lihat `06`–`11`; bukan bagian rekaman tim |

---

## 2. Prinsip Kejujuran Visual

- Demo webcam **asli** tetap ditampilkan sebagai demo nyata.
- Segmen ESP32/malam diberi label kecil permanen **`SIMULASI`** di sudut frame/panel.
- Jangan menampilkan klaim "rekaman ESP32 asli" atau "kondisi malam asli" pada bagian simulasi.
- Bagian yang berupa animasi/VO tidak diberi kesan seolah footage on-camera.
- Angka benchmark & dataset tetap memakai data asli repo (tidak diubah).

---

## 3. S08 Revisi — 32 detik (4:26.90–4:58.90)

| Rel S08 | Global | Visual | Audio |
|---|---|---|---|
| 0:00–0:08 | 4:26.90–4:34.90 | **Demo webcam asli:** kartu portrait 720×1280 di kiri (rekaman demo 0:00–0:08) — buka webapp → upload/jepret foto → proses; panel HUD di kanan | VO Riel baris 1 |
| 0:08–0:13 | 4:34.90–4:39.90 | Hasil prediksi: label `RAPI`/`BERANTAKAN` + confidence; overlay HUD di panel kanan | VO Riel baris 2 |
| 0:13–0:22 | 4:39.90–4:48.90 | **Mode Jaga Lab (simulasi Remotion):** stepper 4 langkah + kotak deteksi orang/sepatu (overlay) + panel statistik | VO Riel baris 3 |
| 0:22–0:26 | 4:48.90–4:52.90 | Alarm + notifikasi + LED (simulasi) + statistik/CSV + `Export CSV` | VO Riel baris 4 |
| 0:26–0:32 | 4:52.90–4:58.90 | **Split-screen:** kiri demo webcam siang, kanan simulasi ESP32-CAM/malam (low-res, noise, gamma turun) + label `SIMULASI`; caption `data uji: ESP32 + malam` | VO Riel baris 5 |

**Handoff:** baris "Jadi, sejauh mana..." dihapus dari S08. S09 Raffi sudah membuka dengan "Jadi, dari 194 foto asli..." sehingga transisi tetap mulus.

**Catatan teknis:** file demo kandidat berdurasi ±33–34 dtk; hanya **13 dtk pertama** yang dipakai (0:00–0:13), sisanya tidak perlu. Audio asli footage di-mute; hanya VO Riel + SFX alarm/notifikasi yang berbunyi. Jika ingin momen klik/alarm asli, boleh selipkan 1–2 dtk audio demo di bagian awal tanpa menutupi VO.

---

## 4. VO Demo — Naskah untuk Direkam Riel

> **Versi siap baca (teleprompter bersih, tanpa timecode): [`13-teleprompter-vo-s08.md`](./13-teleprompter-vo-s08.md).**

Target tempo: **2,0–2,3 kata/detik** (santai, tidak buru-buru). Total **65 kata** ≈ 32 detik.

| Waktu (rel) | Global | Naskah | Arahan |
|---|---|---|---|
| 0:00–0:08 | 4:26.90–4:34.90 | "Sekarang, kita lihat sistemnya. Pengguna cukup mengunggah foto, atau menjepret langsung dari kamera." | Tenang, seperti memulai demo; tunjuk layar saat "mengunggah" / "menjepret" |
| 0:08–0:13 | 4:34.90–4:39.90 | "Model langsung memberi label rapi atau berantakan, lengkap dengan confidence-nya." | Tekankan "langsung"; beri jeda kecil sebelum "confidence" |
| 0:13–0:22 | 4:39.90–4:48.90 | "Mode Jaga Lab bekerja dua tahap: deteksi orang dan sepatu; setelah rak kosong dan stabil, sistem memotret lalu mengklasifikasikannya." | Tempo stabil; jeda setelah "dua tahap"; jangan terburu-buru di "mengklasifikasikannya" |
| 0:22–0:26 | 4:48.90–4:52.90 | "Kalau berantakan, alarm, notifikasi, dan LED aktif—statistiknya tercatat otomatis." | Sedikit lebih tegas di "alarm, notifikasi, LED"; melunak di "tercatat otomatis" |
| 0:26–0:32 | 4:52.90–4:58.90 | "Bahkan di kamera ESP32 dan kondisi malam, model tetap membaca rak dengan baik." | Bangga tapi tidak berlebihan; ini penutup demo |

**Cara rekam:**
- File: `video/public/audio/riel_s08.wav` (WAV 48 kHz/16-bit; MP3 kualitas tinggi juga boleh).
- Rekam audio bersih tanpa musik; mulai 2 detik sebelum bicara, beri 2 detik hening setelah selesai.
- Jika audio dan gambar dipisah, tepuk 1× di awal take untuk sinkronisasi.
- Jika belum sempat rekam, placeholder TTS memakai profil `riel` (Edge `id-ID-ArdiNeural`, rate `+8%`, pitch `+5Hz`) dengan teks yang sama; ganti dengan suara asli sebelum render final. Untuk produksi final, suara Riel bisa direkam sendiri (tidak perlu on-camera).

---

## 5. Visual Bagian B — Simulasi ESP32 & Malam (Remotion)

Urutan yang disarankan:
1. **Split-screen** 0:26–0:32 (frame global 8787–8967): kiri footage webcam asli (siang, kartu portrait), kanan panel simulasi ESP32-CAM. Panel kanan: frame low-res, JPEG artifact, grain, sudut bracket HUD, timestamp.
2. **Toggle siang → malam:** turunkan gamma/brightness, tambah noise, desaturasi, label `MALAM · SIMULASI`.
3. **Contoh hasil:** tampilkan sample `val_esp32_night` dari `model2.1/dataset_simulasi/` (foto asli yang sudah disimulasikan) sebagai bukti model tetap membaca — beri caption `data uji: ESP32 + malam`.
4. **Mode Jaga Lab (0:13–0:26):** stepper 4 langkah, kotak oranye `Orang`, biru `Sepatu`, alarm, notifikasi desktop, LED, panel statistik + tombol `Export CSV`. Semua ini **simulasi/overlay Remotion**, bukan footage fisik.
5. **Label `SIMULASI`** selalu terlihat di panel simulasi.

> Jika ingin menambah durasi bagian simulasi, potong bagian demo webcam yang tidak penting—jangan menambah total S08 melebihi 32 detik tanpa menyesuaikan scene lain.

---

## 6. Visual Pengganti / Pendukung (tanpa B-roll)

Tidak perlu merekam ulang lab. Gunakan aset yang ada:

| Scene | Visual |
|---|---|
| **S00 Cold Open** | **Video pembukaan** (`footage/pembukaan.mp4`) full-bleed + HUD Remotion (`● REC`, bracket, timestamp, scan line) + teks "RAPI atau BERANTAKAN?" + VO Raffi |
| **S02 Latar Masalah** | **Video latar belakang Raffi** (`footage/raffi_latar_belakang.mp4`) untuk 12 dtk pertama (Raffi on-cam) + animasi/HUD 6 dtk (split ilustrasi rak berantakan vs rapi, chip `Kamera + AI`) |
| **S03 Tujuan** | VO Raffi + 3 kartu animasi (`01 Akurasi`, `02 Tangguh`, `03 Terintegrasi`); cutaway video latar belakang Raffi bila cocok, atau animasi penuh |
| **S04–S07** | Animasi penuh Remotion + VO (Hendrik untuk S04–S05, Riel untuk S06–S07): dataset, transformasi 5 kondisi, diagram YOLO, bar chart benchmark |
| **S09 Penutup** | Animasi callback: push-in ke rak, grid slot menyapu, thumbnail dataset, angka `194` / `1.128` / `99,44%`, kredit; VO Raffi. Boleh memakai ulang potongan video latar belakang Raffi bila cocok |

**Sumber visual animasi:**
- **Latar:** `video/assets/concepts/lab_sister_bg.jpg` (pintu, rak, jendela pagi).
- **Close-up rak berantakan/rapi:** generate dengan prompt di `video/docs/prompts/prompt-gambar-skit.md` (atau animasikan dari latar + properti SVG).
- **Mosaik dataset:** foto asli dari `dataset/` & `model2.1/dataset_simulasi/` (salinan kurasi ke `video/public/dataset/`).
- **Teks/UI/HUD:** selalu dibuat di Remotion (bukan image AI).

---

## 7. Dampak ke Dokumen & Task

- `video/docs/01-planning-produksi.md` — pembagian peran, realitas aset, timeline produksi.
- `video/docs/02-script-lengkap.md` — timecode baru, skrip S02/S03 versi pendek, S04–S07/S09 VO + animasi, S08 demo + simulasi, mode teleprompter.
- `video/docs/03-shotlist-timeline-remotion.md` — timeline S00–S09 baru, S00 video pembukaan, S02 video latar belakang Raffi, S04–S07/S09 animasi + VO, S08 demo portrait + simulasi.
- `video/docs/04-asset-checklist-dan-panduan-rekaman.md` — checklist footage hanya 3 video; tidak ada A-roll Hendrik/Riel, B-roll, ESP/malam.
- `video/docs/09-timeline-dan-integrasi-skit.md` — timeline resmi 5:14.90 / 9.447 frame dan skrip S02/S03 baru.
- `video/docs/13-teleprompter-vo-s08.md` — teleprompter + timecode global baru.
- `video/public/README.md` — penempatan `pembukaan.mp4`, `raffi_latar_belakang.mp4`, `demo_webapp.mp4`, audio VO, dan status aset.
- `task.md` — Fase 1–6 disesuaikan dengan skenario baru dan realitas aset.
