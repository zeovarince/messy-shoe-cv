# 01 — Planning Produksi

> **REVISI (skit ditambahkan):** setelah title card kini ada **skit animasi full AI 63,36 detik** (`S01B_Skit`) yang menceritakan Hendrik, Pak Mul, dan asal-usul proyek. Lihat `06`–`11`. **Timeline resmi mengikuti `09-timeline-dan-integrasi-skit.md`** (target **5:14**, 9.431 frame; opsi 4:55 tersedia), bukan tabel struktur lama di bagian 4.

## 1. Tujuan Video

Video ini bukan sekadar demo produk, tapi **presentasi utuh proyek** yang menjelaskan:

1. **Latar belakang & masalah** — rak sepatu lab sering berantakan, pengecekan manual tidak konsisten.
2. **Tujuan** — membangun model klasifikasi rapi/berantakan yang tahan kondisi kamera nyata dan mengintegrasikannya ke sistem pemantauan lab.
3. **Dataset & data understanding** — 194 foto asli, 948 citra latih multi-skenario, 5 kondisi uji; kenapa simulasi ESP32/malam/blur penting.
4. **Arsitektur YOLO** — alur YOLOv8n-cls (input → backbone CNN → vektor fitur → classifier → probabilitas), fine-tuning pada data multi-skenario, plus pembanding Model 2.1 ML (embedding + SVM RBF).
5. **Hasil** — sebelum vs sesudah adaptasi (model lama jatuh di ESP32/malam, Pure YOLO v2 tembus rata-rata 99,44%).
6. **Demo sistem** — webapp upload/jepret kamera, tab ESP32-CAM auto-discovery, Mode Jaga Lab dua tahap (deteksi orang + sepatu → tunggu stabil → klasifikasi → alarm + notifikasi + LED + statistik/CSV).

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
| Berantakan | Coral/merah `#FF5A5F` | Label berantakan, bar model lama yang turun |
| Rapi | Teal/hijau `#2DD4A7` | Label rapi, bar model baru yang tinggi |
| Aksen data | Kuning `#F5C451` | Angka counter, highlight, chip parameter |
| Netral redup | Slate `#64748B` | Grid, garis bantu, teks sekunder |

- **Tipografi (usulan):** heading sans tebal (mis. *Plus Jakarta Sans* / *Inter* via `@remotion/google-fonts`), angka memakai tabular numerals, body 28–36px untuk keterbacaan 1080p.
- **Motion:** transisi utama pakai *spring* halus (damping ~200), durasi 15–30 frame; counter angka naik cepat (20–30 frame); highlight bar chart tumbuh dari 0 dengan stagger.
- **Konsistensi lintas scene:** elemen "scan line" atau "grid rak" muncul di akhir footage lalu diteruskan menjadi pembuka animasi (match cut), dan muncul lagi di penutup.

### Tiga Mode Kolaborasi Footage × Animasi

| Mode | Definisi | Dipakai di |
|---|---|---|
| **A-roll on-camera** | Wajah/orang berbicara penuh layar, Remotion hanya menimpa lower-third/callout/HUD | Pembuka tiap babak & kalimat penutup babak |
| **VO over animation** | Visual 100% animasi Remotion, suara narator tetap jalan dari rekaman yang sama | Bagian penjelasan (dataset, data understanding, arsitektur, benchmark) |
| **Footage + overlay** | Video demo (webapp/ESP32/rak) full-bleed atau dalam frame, Remotion menimpa kotak deteksi, label, callout, angka | Cold open, cutaway, demo sistem |

---

## 3. Strategi Audio — Rekomendasi: **Hybrid "Anchor + VO" (disarankan)**

Pertanyaanmu: *mending selang-seling suara atau full kita (on-camera terus)?*

**Jawaban: jangan full on-camera terus-menerus, dan jangan full voice-over tanpa muka.** Pakai **hybrid per babak**:

- **Setiap orang memiliki babaknya penuh** (tidak ganti suara di tengah penjelasan — menghindari kebingungan dan jump cut canggung).
- Di awal babak, orang tersebut **tampil on-camera 8–15 detik** untuk membuka dan membangun koneksi.
- Setelah itu **suaranya tetap sama, tapi gambar berganti ke animasi Remotion** (VO). Kamu boleh muncul lagi 2–4 detik sebagai *picture-in-picture* atau cut-back untuk kalimat penutup/handoff.
- Perpindahan antar-orang terjadi di **batas babak** dengan kalimat *handoff* singkat (1 kalimat), mis. Raffi → "Hendrik akan jelasin dari datanya." → Hendrik on-camera.

**Kenapa ini yang terbaik untuk durasi 4–5 menit:**
- Full on-camera 5 menit = statis, penonton capek, dan animasi Remotion jadi sia-sia.
- Full voice-over = kehilangan sisi manusia/kolaborasi tim; terasa seperti presentasi slide.
- Hybrid: suara tiap orang tetap "full" di bagiannya (rekaman sekali jadi, natural), tapi **visualnya yang diselang-seling** antara muka, animasi, dan footage demo. Rata-rata 55–60% durasi visual adalah animasi/overlay, 40–45% footage asli.

**Praktisnya saat rekaman:**
- Rekam **audio babak secara penuh dan terpisah** (satu take panjang per orang, hening, mic dekat mulut) → dipakai sebagai master audio tiap babak.
- Rekam **A-roll on-camera** untuk baris yang ditandai `[ON-CAM]` di skrip (boleh teleprompter/HP di samping kamera). Untuk baris `[VO]`, cukup rekam suaranya (bisa sekaligus saat rekam A-roll, nanti editor memilih track audio yang paling bersih).
- Kalau audio dan gambar direkam terpisah (mis. mic HP untuk audio, kamera untuk gambar), lakukan **tepuk tangan 1x di awal take** sebagai penanda sinkronisasi.

**Alternatif (kalau nanti mau diubah):**
- *Selang-seling per kalimat antar-orang* — tidak disarankan; sulit natural dan bikin editing audio rumit.
- *Full on-camera + overlay* — bisa, tapi porsi animasi harus dikurangi drastis; hanya cocok jika video jadi 2–3 menit.

---

## 4. Struktur Babak — rencana lama sebelum skit (4:50 = 290 detik = 8.700 frame @30fps)

> **Tabel ini hanya referensi historis.** Struktur resmi ada di `09` (5:14): ada `S01B_Skit` 63,36 dtk setelah `S01_Title`, S02/S03 dipangkas (18s/20s), durasi lain disesuaikan, total 9.431 frame.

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

**Fleksibilitas durasi:** semua timecode adalah target. Setelah rekaman asli jadi, ukur durasi audio tiap babak lalu sesuaikan `src/timings.ts` (dan geser timecode scene berikutnya). Kalau hasil akhir 4:05 atau 4:55 sama-sama masuk target 4–5 menit.

---

## 5. Pembagian Tugas & Rekaman

| Orang | Rekaman yang diperlukan | Estimasi total bicara |
|---|---|---|
| **Raffi** | S00 VO (12s), S02 on-camera + cutaway (35s), S03 on-camera 4s + VO 21s, S09 on-camera/VO penutup (18s) | ± 1 menit 20 detik |
| **Hendrik** | S04 on-camera 8s + VO 30s, S05 VO 40s (boleh on-camera 3s di awal/akhir) | ± 1 menit 18 detik |
| **Riel** | S06 on-camera 8s + VO 39s, S07 VO 33s (opsional on-camera 4s), S08 VO atau on-camera di depan layar (34s) | ± 1 menit 54 detik |

> Total suara ± 4 menit 30 detik, sisanya jeda visual/transisi. Riel paling banyak karena materinya (arsitektur + hasil + demo) memang paling padat; kalau mau lebih seimbang, sebagian S07 (benchmark) bisa diserahkan ke Hendrik (mis. Hendrik baca hasil benchmark, Riel fokus arsitektur + demo). Itu cukup tukar baris di skrip.

**Timeline produksi yang disarankan:**
1. **Hari 1 — Sepakati skrip:** baca `02-script-lengkap.md`, tandai kalimat yang ingin di-improvisasi/diubah.
2. **Hari 2 — Rekaman:** tiap orang rekam audio babaknya + A-roll; ambil B-roll & screen recording demo (daftar di `04`).
3. **Hari 3 — Setting Remotion:** scaffold `video/`, placeholder semua scene, masukkan audio asli → cek pacing & sesuaikan `timings.ts`.
4. **Hari 4 — Aset & polish:** masukkan footage, gambar dataset, animasi final, subtitle.
5. **Hari 5 — Render & review:** render 1080p, tonton bareng, perbaiki typo/ketidaksinkronan, render final.

---

## 6. Checklist Konten Wajib (Berdasarkan Permintaan)

- [x] Latar belakang masalah rak sepatu lab berantakan
- [x] Tujuan proyek (3 poin)
- [x] Jumlah dataset: 194 asli (97+97), 948 latih simulasi, 5×36 holdout, total 1.128
- [x] Data understanding dari beberapa skenario: kamera biasa/HP, low-res, ESP32 blur+pucat, gelap/malam, ESP32 malam
- [x] Arsitektur YOLO (YOLOv8n-cls: backbone CNN → fitur → classifier; fine-tuning)
- [x] Hasil benchmark sebelum vs sesudah
- [x] Demo sistem: webapp, ESP32-CAM, Mode Jaga Lab (deteksi orang+sepatu, alarm, notifikasi, LED, statistik, CSV)
- [x] Ruang improvisasi: kalimat pembuka/penutup & analogi bebas selama poin teknis tetap akurat

---

## 7. Risiko & Mitigasi

| Risiko | Mitigasi |
|---|---|
| Audio tidak sinkron dengan animasi | Jadikan audio master sumber timeline; sesuaikan durasi `<Sequence>` setelah rekaman jadi |
| Footage belum tersedia saat mulai coding | Buat semua scene dengan placeholder (kartu abu-abu berlabel "FOOTAGE: xxx"), baru ganti di akhir |
| Noise ruangan saat rekaman | Rekam di ruang sunyi, mic dekat (≤30 cm), hindari kipas/AC; bisa rekam ulang audio saja tanpa ulang video |
| File video besar bikin repo berat | Simpan footage di `video/public/footage/` dan tambahkan pola footage/out ke `.gitignore` (diputuskan saat implementasi) |
| Angka salah di grafik/teks | Semua angka bersumber dari `benchmark_summary.csv` & README (lihat `03`) |
| Render lama di CPU | 1080p 30fps ~290s; render dengan `--concurrency` sesuai jumlah core, hindari video 4K |

## 8. Catatan Lisensi & Aset

- **Remotion:** gratis untuk individu/proyek pribadi/skripsi. Untuk penggunaan komersial perusahaan >3 orang perlu lisensi.
- **Musik latar:** gunakan lagu bebas royalti (mis. Pixabay Music / YouTube Audio Library) atau tanpa musik di awal; volume rendah (-22 s.d. -18 dB) di bawah suara narator.
- **Gambar dataset:** sudah milik proyek sendiri (folder `dataset/` & `model2.1/dataset_simulasi/`).
- **Font:** `@remotion/google-fonts` (Plus Jakarta Sans / Inter) atau font sistem.
