# 01 — Planning Produksi

> **REVISI 20 Des (skenario penugasan + realitas aset):** setelah title card kini ada **skit animasi full AI 63,90 detik / 1.917 frame** (`S01B_Skit`) yang menceritakan **Hendrik, Riel, Raffi, dan Pak Mul**: Pak Mul menegur Hendrik, lalu memanggil kelompok PSD Hendrik dan menugaskan mereka membangun sistem — **bukan hukuman**, melainkan kepercayaan/kesempatan. Lihat `06`–`11`. Footage yang tersedia hanya **video pembukaan**, **video latar belakang Raffi**, dan **video webcam demo**; scene lain berupa animasi + VO (TTS AI/rekaman susulan). **Timeline resmi mengikuti [`09-timeline-dan-integrasi-skit.md`](./09-timeline-dan-integrasi-skit.md)** (target **5:14.90 / 9.447 frame**; opsi 4:55 tersedia), bukan tabel struktur lama di bagian 4.

## 1. Tujuan Video

Video ini bukan sekadar demo produk, tapi **presentasi utuh proyek** yang menjelaskan:

1. **Latar belakang & masalah** — rak sepatu lab sering berantakan, pengecekan manual tidak konsisten.
2. **Tujuan** — membangun model klasifikasi rapi/berantakan yang tahan kondisi kamera nyata dan mengintegrasikannya ke sistem pemantauan lab.
3. **Dataset & data understanding** — 194 foto asli, 948 citra latih multi-skenario, 5 kondisi uji; kenapa simulasi ESP32/malam/blur penting.
4. **Arsitektur YOLO** — alur YOLOv8n-cls (input → backbone CNN → vektor fitur → classifier → probabilitas), fine-tuning pada data multi-skenario, plus pembanding Model 2.1 ML (embedding + SVM RBF).
5. **Hasil** — sebelum vs sesudah adaptasi (model lama jatuh di ESP32/malam, Pure YOLO v2 tembus rata-rata 99,44%).
6. **Demo sistem** — webapp upload/jepret kamera, Mode Jaga Lab dua tahap (deteksi orang + sepatu → tunggu stabil → klasifikasi → alarm + notifikasi + LED + statistik/CSV); segmen ESP32/malam disimulasikan dengan label `SIMULASI`.

**Pesan kunci (satu kalimat):**
> "Dari 194 foto asli dan 1.128 citra multi-skenario, kami membangun mata kedua untuk lab — model yang akurat di foto bagus, tapi tetap andal di kamera sederhana dan kondisi gelap."

**Audiens:** dosen penguji, teman sekelas, atau penonton umum yang paham teknologi dasar. Hindari istilah yang terlalu padat tanpa visual pendukung; setiap istilah teknis harus muncul bersamaan dengan animasinya.

---

## 2. Gaya Visual

- **Motif utama:** garis **grid slot rak** + **HUD kamera/viewfinder** (sudut bracket, titik REC, scan line, kotak deteksi).
- **Palet warna:**

| Peran | Warna | Contoh pemakaian |
|---|---|---|
| Latar gelap | Deep navy `#0B1220` / `#101828` | Background animasi, HUD |
| Netral terang | Off-white `#F4F6FA` | Teks utama |
| Berantakan | Coral/merah `#FF5A5F` | Label berantakan, bar model lama yang turun, sol sepatu Hendrik |
| Rapi | Teal/hijau `#2DD4A7` | Label rapi, bar model baru yang tinggi, aksen Riel |
| Aksen data | Kuning `#F5C451` | Angka counter, highlight, chip parameter, tas Hendrik/overshirt Raffi |
| Netral redup | Slate `#64748B` | Grid, garis bantu, teks sekunder |

- **Tipografi (usulan):** heading sans tebal (mis. *Plus Jakarta Sans* / *Inter* via `@remotion/google-fonts`), angka memakai tabular numerals, body 28–36px untuk keterbacaan 1080p.
- **Motion:** transisi utama pakai *spring* halus (damping ~200), durasi 15–30 frame; counter angka naik cepat (20–30 frame); highlight bar chart tumbuh dari 0 dengan stagger.
- **Konsistensi lintas scene:** elemen "scan line" atau "grid rak" muncul di akhir footage/skit lalu diteruskan menjadi pembuka animasi (match cut), dan muncul lagi di penutup.

### Mode Kolaborasi Footage, Animasi & Skit Full AI

| Mode | Definisi | Dipakai di |
|---|---|---|
| **Skit full AI** | Animasi 2D flat vector: karakter image AI (wajah Hendrik/Riel/Raffi dari foto) + dialog TTS AI; bukan rekaman tim | `S01B_Skit` (0:20.00–1:23.90) |
| **Footage + overlay** | Video asli (Raffi/demo) dengan lower-third, HUD, kotak deteksi, label, callout di Remotion | `S00` (video pembukaan), `S02` (video latar belakang Raffi), `S08` (demo webcam portrait) |
| **VO over animation** | Visual 100% animasi Remotion; suara narator (rekaman susulan atau TTS AI) | `S01` (musik), `S03`–`S07`, `S09` — **tanpa A-roll Hendrik/Riel** |

> **Realitas aset:** hanya ada 3 video (pembukaan, latar belakang Raffi, webcam demo siang). Tidak ada A-roll Hendrik/Riel, B-roll lab, atau footage fisik ESP32/malam. Detail & pengganti: [`12-demo-vo-dan-improvisasi-aset.md`](./12-demo-vo-dan-improvisasi-aset.md).

---

## 3. Strategi Audio — Hybrid "Anchor + VO"

Pertanyaan: *mending selang-seling suara atau full on-camera terus?*

**Jawaban: hybrid per babak — dan sesuaikan dengan aset yang ada.** Jangan full on-camera terus-menerus, dan jangan pula semua VO tanpa wajah.

- **Raffi** adalah anchor on-camera yang footage-nya tersedia (**video latar belakang Raffi**): tampil di S02 untuk membuka jembatan dari skit, lalu suaranya tetap sama di atas animasi/HUD.
- **Hendrik (S04–S05)** dan **Riel (S06–S07)** tidak punya A-roll. Suara mereka disajikan sebagai **VO di atas animasi penuh** — bisa direkam susulan sebagai audio bersih atau memakai **TTS AI** (prototipe sudah memakai Edge untuk skit; placeholder VO bisa memakai profil yang sama). Penonton tetap mendengar satu suara konsisten per babak.
- **S08** memakai **video demo webcam asli** (tanpa wajah pembicara) + **VO Riel** 65 kata; tidak perlu on-camera.
- **S09** penutup Raffi berupa VO di atas animasi callback (opsional memakai potongan video latar belakang Raffi).
- Perpindahan antar-orang terjadi di **batas babak** dengan kalimat *handoff* singkat, mis. Raffi → "Kita mulai dari datanya. Hendrik, silakan." → VO Hendrik di atas animasi dataset.

**Kenapa ini yang terbaik untuk durasi 4–5 menit:**
- Full on-camera 5 menit = statis dan tidak mungkin tanpa footage semua orang.
- Full VO tanpa wajah sama sekali = kehilangan sisi manusia; karena itu S02 tetap menampilkan Raffi asli sebelum masuk animasi.
- Hybrid: suara tiap orang "penuh" di babaknya, sementara visual diselang-seling antara footage Raffi/demo, animasi, skit AI, dan simulasi. Porsi besar visual berupa animasi/overlay, dengan footage asli di S00, S02, dan S08.

**Praktisnya saat produksi:**
- **Raffi:** gunakan footage yang ada; untuk S00/S03/S09 cukup siapkan audio VO bersih (rekam susulan atau TTS bila belum sempat) di `audio/raffi_s00.wav`, `raffi_s02.wav`, `raffi_s03.wav`, `raffi_s09.wav`.
- **Hendrik/Riel:** rekam **VO terpisah** (satu take per segmen, hening, mic dekat) atau generate TTS; tidak perlu rekam gambar. Kalau merekam audio dan gambar terpisah untuk keperluan lain, lakukan tepuk tangan 1× sebagai penanda sinkron.
- **S08:** VO Riel boleh direkam santai tanpa mengikuti demo real-time; editor menyusun visual mengikuti suara. Naskah: `13-teleprompter-vo-s08.md`.

**Alternatif (kalau nanti mau diubah):**
- *Selang-seling per kalimat antar-orang* — tidak disarankan; sulit natural dan bikin editing audio rumit.
- *Full on-camera + overlay* — tidak memungkinkan untuk semua babak karena tidak ada A-roll Hendrik/Riel.

---

## 4. Struktur Babak — rencana lama sebelum skit (4:50 = 290 detik = 8.700 frame @30fps)

> **Tabel ini hanya referensi historis.** Struktur resmi ada di `09` (5:14.90 / 9.447 frame): ada `S01B_Skit` 63,90 dtk setelah `S01_Title`, S02/S03 dipangkas (18s/20s), durasi lain disesuaikan.

| # | Scene ID | Timecode | Durasi | Frame | Suara | Mode visual | Isi |
|---|---|---|---|---|---|---|---|
| 0 | `S00_ColdOpen` | 0:00–0:12 | 12s | 0–360 | Raffi | Footage B-roll rak + HUD overlay | Hook masalah |
| 1 | `S01_Title` | 0:12–0:20 | 8s | 360–600 | — (musik) | Animasi penuh | Judul + motif grid |
| 2 | `S02_LatarMasalah` | 0:20–0:55 | 35s | 600–1650 | Raffi | A-roll + cutaway B-roll | Latar belakang & masalah |
| 3 | `S03_Tujuan` | 0:55–1:20 | 25s | 1650–2400 | Raffi | A-roll 4s → VO + kartu animasi | 3 tujuan + handoff ke Hendrik |
| 4 | `S04_Dataset` | 1:20–1:58 | 38s | 2400–3540 | Hendrik | A-roll 8s → VO + animasi counter/mosaik | 194 → 948 train → 1.128 citra |
| 5 | `S05_DataUnderstanding` | 1:58–2:38 | 40s | 3540–4740 | Hendrik | VO + animasi transformasi foto | 5 kondisi kamera + handoff ke Riel |
| 6 | `S06_ArsitekturYOLO` | 2:38–3:25 | 47s | 4740–6150 | Riel | A-roll 8s → VO + animasi arsitektur | YOLOv8n-cls + fine-tuning + pembanding |
| 7 | `S07_Benchmark` | 3:25–3:58 | 33s | 6150–7140 | Riel | VO + animasi bar chart | Sebelum vs sesudah |
| 8 | `S08_DemoSistem` | 3:58–4:32 | 34s | 7140–8160 | Riel | Footage demo + overlay UI/HUD | Webapp, ESP32-CAM, Jaga Lab |
| 9 | `S09_Penutup` | 4:32–4:50 | 18s | 8160–8700 | Raffi | A-roll/overlay → animasi penutup | Recap, pesan, kredit |

**Fleksibilitas durasi:** semua timecode adalah target. Setelah audio VO final tersedia, ukur durasi tiap segmen lalu sesuaikan `src/timings.ts` (dan geser timecode scene berikutnya). Total harus tetap dalam rentang QA **4:50–5:15**; target saat ini **5:14.90** — masih di dalam batas.

---

## 5. Pembagian Tugas & Rekaman

| Orang / Tim | Kontribusi di video | Aset yang perlu disiapkan |
|---|---|---|
| **Raffi** | S00 VO di atas video pembukaan; S02 on-camera dari **video latar belakang Raffi** + VO; S03 VO + kartu tujuan + handoff (opsional cutaway dari footage yang sama); S09 VO penutup di atas animasi callback | Footage: **video pembukaan**, **video latar belakang Raffi**. Audio VO Raffi bila perlu (`raffi_s00/s02/s03/s09.wav`) — rekam susulan atau TTS placeholder |
| **Hendrik** | S04–S05 VO dataset & data understanding di atas animasi (tanpa A-roll) | Audio VO/TTS (`hendrik_s04.wav`, `hendrik_s05.wav`); **tidak perlu footage** |
| **Riel** | S06–S07 VO arsitektur & benchmark di atas animasi; S08 VO demo 65 kata di atas demo webcam + simulasi | Audio VO/TTS (`riel_s06.wav`, `riel_s07.wav`, `riel_s08.wav`); **tidak perlu A-roll** |
| **Skit full AI** | S01B: animasi 2D flat vector, tokoh Hendrik, Riel, Raffi, Pak Mul, dosen lain (chat/off-screen); dialog TTS AI | 16 MP3 TTS sudah ada; 3 sheet karakter dari foto + Pak Mul + latar; rig & animasi Remotion |

> **Tidak perlu direkam:** A-roll Hendrik/Riel, B-roll rak/lab, footage fisik ESP32-CAM, kondisi malam. Semuanya digantikan animasi/simulasi di Remotion. Untuk demo webcam, kandidat file sudah ada (portrait 720×1280, 25–30 fps, ±33–34 dtk) dan tinggal dipilih/dikonfirmasi.

**Timeline produksi yang disarankan:**
1. **Hari 1 — Sepakati skrip & aset:** baca `02`, `06`, `09`, `12`; konfirmasi nama/durasi 3 video; pilih kandidat demo webcam.
2. **Hari 2 — Aset skit:** taruh foto Riel/Hendrik/Raffi di `video/assets/photos/`; generate `hendrik_v2_sheet.jpg`, `riel_sheet.jpg`, `raffi_sheet.jpg` dengan `prompts/prompt-karakter-dari-foto.md`; siapkan crop 4 karakter, latar, props, FX.
3. **Hari 3 — Scaffold Remotion & skit:** scaffold `video/`, masukkan TTS + aset skit, bangun `S01B_Skit` (animatic 63,90 dtk / 1.917 frame).
4. **Hari 4 — Scene animasi & integrasi footage:** S01, S04–S07, S09 animasi + VO/TTS; S00, S02, S03, S08 dengan 3 video; musik & SFX.
5. **Hari 5 — Review & render:** cek sinkron, angka, kontinuitas, likeliness wajah, tidak ada framing hukuman; render 1080p 30fps, tonton bareng, perbaiki, render final.

---

## 6. Checklist Konten Wajib (Berdasarkan Permintaan)

- [x] Latar belakang masalah rak sepatu lab berantakan
- [x] Tujuan proyek (3 poin)
- [x] Jumlah dataset: 194 asli (97+97), 948 latih simulasi, 5×36 holdout, total 1.128
- [x] Data understanding dari beberapa skenario: kamera biasa/HP, low-res, ESP32 blur+pucat, gelap/malam, ESP32 malam
- [x] Arsitektur YOLO (YOLOv8n-cls: backbone CNN → fitur → classifier; fine-tuning)
- [x] Hasil benchmark sebelum vs sesudah
- [x] Demo sistem: webapp, Mode Jaga Lab (deteksi orang+sepatu, alarm, notifikasi, LED, statistik, CSV) + simulasi ESP32/malam berlabel `SIMULASI`
- [x] Skit: masalah berulang, teguran tenang, penugasan kelompok (kepercayaan, bukan hukuman), jembatan "Mulai dari data."
- [x] Ruang improvisasi: kalimat pembuka/penutup & analogi bebas selama poin teknis tetap akurat

---

## 7. Risiko & Mitigasi

| Risiko | Mitigasi |
|---|---|
| Audio tidak sinkron dengan animasi | Audio master sumber timeline; sesuaikan durasi `<Sequence>` setelah VO final; skit memakai `SKIT_TIMELINE` dari manifest |
| Footage belum tersedia saat mulai coding | Buat placeholder (kartu berlabel nama file), prioritas skit & scene animasi yang hanya butuh data repo, ganti di akhir |
| Wajah karakter dari foto kurang mirip | Gunakan mode edit/reference photo + ciri spesifik dari foto (`prompt-karakter-dari-foto.md`), iterasi sampai mirip; jangan pakai wajah generik |
| Noise ruangan saat rekaman VO | Rekam di ruang sunyi, mic dekat (≤30 cm), hindari kipas/AC; bisa rekam ulang audio saja tanpa ulang video |
| File video besar bikin repo berat | Simpan footage di `video/public/footage/` dan tambahkan pola footage/out ke `.gitignore` saat implementasi |
| Angka salah di grafik/teks | Semua angka bersumber dari `benchmark_summary.csv` & README (lihat `03`) |
| Render lama di CPU | 1080p 30fps ±315 detik; render dengan `--concurrency` sesuai jumlah core, hindari video 4K/filter berat |

## 8. Catatan Lisensi & Aset

- **Remotion:** gratis untuk individu/proyek pribadi/skripsi. Untuk penggunaan komersial perusahaan >3 orang perlu lisensi.
- **Musik latar:** gunakan lagu bebas royalti (mis. Pixabay Music / YouTube Audio Library) atau tanpa musik di awal; volume rendah (-22 s.d. -18 dB) di bawah suara narator.
- **Gambar dataset:** sudah milik proyek sendiri (folder `dataset/` & `model2.1/dataset_simulasi/`).
- **Font:** `@remotion/google-fonts` (Plus Jakarta Sans / Inter) atau font sistem.
- **Image AI & foto referensi:** foto Riel/Hendrik/Raffi hanya dipakai sebagai acuan ilustrasi karakter yang disetujui pemiliknya; jangan clone suara orang nyata tanpa izin; cek lisensi tool image AI & TTS.
- **API key:** jangan commit `.env` atau kunci API apa pun.
