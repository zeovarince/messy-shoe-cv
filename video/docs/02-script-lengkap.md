# 02 — Skrip Lengkap per Scene

> **REVISI (skit ditambahkan):** skrip di bawah adalah versi **sebelum skit**. Setelah title card kini ada skit animasi full AI **63,36 detik** (`S01B_Skit`) — naskahnya di [`06-skenario-skit.md`](./06-skenario-skit.md). Bagian **S02 & S03 versi baru (lebih pendek)** ada di [`09-timeline-dan-integrasi-skit.md`](./09-timeline-dan-integrasi-skit.md); timecode di dokumen ini masih timecode lama sebelum skit.
>
> **Total target versi skit: 5:14 (314,37 detik) — skit 63,36 dtk + S02–S09.** Timecode adalah panduan; sesuaikan setelah rekaman asli jadi.
>
> **Legenda:**
> `[ON-CAM]` = tampil di kamera (A-roll) • `[VO]` = suara saja di atas animasi/footage • `[CUTAWAY]` = B-roll footage tanpa muka • `[HANDOFF]` = kalimat perpindahan ke pembicara berikutnya
>
> **Tempo bicara:** ± 2,3–2,5 kata/detik, jeda 0,5–1 detik antar poin. Jangan terburu-buru; animasi butuh waktu untuk "bernapas".

---

## S00 — Cold Open
**0:00–0:12 • 12 detik • Raffi • [VO] di atas B-roll rak sepatu + HUD Remotion**

**Visual:** Footage rak sepatu lab yang berantakan (handheld/statis, 2–3 potongan cepat). Remotion menimpa HUD: sudut bracket viewfinder, titik `● REC`, timestamp, dan scan line horizontal. Di detik terakhir muncul teks besar **"RAPI atau BERANTAKAN?"**

**Suara Raffi [VO]:**
> "Rak sepatu di lab ini selalu jadi saksi: orang datang, melepas sepatu, lalu pergi—dan tidak semuanya kembali rapi. Pertanyaannya, bisakah lab punya mata sendiri untuk tahu kapan raknya berantakan?"

**Teks layar:** `RAPI` / `BERANTAKAN` muncul bergantian mengikuti ritme kalimat terakhir.
**Improv:** Boleh ganti kata "saksi" dengan analogi lokal (mis. "sudut lab yang paling jujur"). Jangan ubah pertanyaan penutup.

---

## S01 — Title Card
**0:12–0:20 • 8 detik • tanpa suara (musik saja) • Animasi penuh**

**Visual:** Freeze frame footage pecah menjadi **grid slot rak 5×4**. Tile-tile berputar/flip acak: sebagian berubah warna coral (berantakan), sebagian teal (rapi), lalu menyatu membentuk judul. Scan line menyapu dari kiri ke kanan.

**Teks layar:**
- Judul: **MATA KEDUA UNTUK LAB**
- Subjudul: *Sistem Computer Vision Penilai Kerapian Rak Sepatu*
- Kecil di bawah: `Raffi · Hendrik · Riel`

**Audio:** Potongan musik pembuka (impact/riser halus di 4 detik terakhir). Tanpa narasi.

---

## S02 — Latar Belakang & Masalah
**0:20–0:55 • 35 detik • Raffi • [ON-CAM] → [CUTAWAY]**

**Visual:** Raffi on-camera di depan rak sepatu/lab (framing medium, rule of thirds). Remotion menimpa lower-third **"Latar Belakang"** dan grid tipis di tepi layar. Saat cutaway, muncul footage rak berantakan vs rapi dengan label kecil.

**Raffi [ON-CAM] (0:20–0:42):**
> "Latar belakangnya sederhana. Ketertiban lab itu penting, tapi ngecek rak sepatu satu per satu itu manual, gampang terlewat, dan konsistensinya susah dijaga. Padahal rak yang berantakan bikin ruang terasa sesak dan mengganggu kenyamanan belajar."

**Raffi [VO di atas CUTAWAY B-ROLL] (0:42–0:50):**
> "Di sisi lain, kamera dan AI sekarang murah dan ringan. Jadi kami bertanya: bisa nggak komputer melihat rak sepatu, lalu menilai rapi atau berantakan secara otomatis?"

**Teks layar (muncul sinkron):** `Manual` → `Tidak konsisten` → `Terlewat`; lalu `Kamera + AI` dengan ikon lensa.
**Improv:** Ceritakan 1 contoh nyata di lab (mis. "habis jam praktikum, rak paling sering…") maksimal 1 kalimat agar durasi tetap.
**Jeda:** 1 detik hening setelah pertanyaan terakhir sebelum masuk S03.

---

## S03 — Tujuan
**0:55–1:20 • 25 detik • Raffi • [ON-CAM] → [VO + kartu tujuan] → [HANDOFF ON-CAM]**

**Visual:** Raffi on-camera singkat, lalu muncul 3 kartu animasi berurutan (slide-up + spring): `01 Akurasi`, `02 Tangguh`, `03 Terintegrasi`. Setiap kartu punya ikon: target, kamera/low-light, layar monitor.

**Raffi [ON-CAM] (0:55–0:59):**
> "Makanya, tujuan proyek ini ada tiga."

**Raffi [VO + kartu animasi] (0:59–1:15):**
> "Pertama, membangun model klasifikasi yang akurat membedakan susunan rapi dan berantakan. Kedua, memastikan model tetap tangguh di kamera sederhana—resolusi rendah, blur, sampai kondisi gelap. Ketiga, mengintegrasikannya ke sistem pemantauan lab: dari kamera, deteksi, hingga notifikasi saat rak berantakan."

**Teks kartu:**
| Kartu | Judul | Subteks |
|---|---|---|
| 01 | Akurasi | Membedakan rapi vs berantakan |
| 02 | Tangguh | ESP32-CAM · low-res · blur · gelap |
| 03 | Terintegrasi | Kamera → deteksi → notifikasi |

**Raffi [HANDOFF ON-CAM] (1:15–1:20):**
> "Untuk bisa melihat seperti itu, kita mulai dari datanya. Hendrik, silakan."

---

## S04 — Dataset
**1:20–1:58 • 38 detik • Hendrik • [ON-CAM] → [VO + animasi counter & mosaik]**

**Visual:** Hendrik on-camera di meja dengan laptop/foto cetak (framing medium-close). Lalu transisi ke animasi: mosaik thumbnail foto asli muncul bertahap; counter besar naik **1 → 194**; donat 50:50 (**97 Berantakan / 97 Rapi**); lalu label **"× 6 skenario"** muncul dan counter melompat ke **948**; lanjut 5 kartu kondisi uji **× 36** → total besar **1.128 CITRA**. Terakhir animasi split anti-leakage: grup foto berlabel `group_id` yang sama tetap di satu sisi (train atau test, tidak terbelah).

**Hendrik [ON-CAM] (1:20–1:30):**
> "Semua dimulai dari data. Kami mengumpulkan 194 foto rak sepatu asli—97 berantakan, dan 97 rapi."

**Hendrik [VO + animasi] (1:30–1:54):**
> "Pembagiannya per grup rak, supaya rak yang sama tidak bocor ke data uji. Dari 158 foto latih, kami buat enam skenario simulasi—jadi totalnya 948 citra latih. Ditambah lima kondisi uji, masing-masing 36 foto. Totalnya, 1.128 citra siap pakai."

**Teks layar / angka:**
- `194 foto asli` → `97 berantakan · 97 rapi`
- `158 × 6 skenario = 948 citra latih`
- `5 kondisi uji × 36 = 180 citra uji`
- `Total 1.128 citra`
- Chip kecil: `Anti-leakage: split per group_id`

**Catatan timing visual:** Saat menyebut "194" counter sudah di 194; saat "948" counter sudah melompat; saat "1.128" angka total muncul dengan highlight kuning. Jangan bicara saat transisi mosaik (beri jeda 1 detik di awal VO).
**Improv:** Hendrik boleh menambah 1 kalimat kenapa 97:97 penting (seimbang, adil). Jangan mengubah angka.

---

## S05 — Data Understanding: 5 Dunia Kamera
**1:58–2:38 • 40 detik • Hendrik • [ON-CAM] → [VO + animasi transformasi foto] → [HANDOFF]**

**Visual (scene andalan):** Foto rak sepatu yang sama (dari `dataset/`) tampil di tengah. Sebuah "lens slider" bergerak, dan foto bertransformasi bertahap di depan mata:
1. **Normal/HP** — tajam, terang (`orig`)
2. **Low-res** — piksel membesar lalu di-upscale, chip `140–260 px · JPEG 22–42`
3. **ESP32 / blur_gray** — blur Gaussian, warna pucat (`blur 1.8–4.0 · saturasi 0.20–0.55`)
4. **Malam (`night_dark`)** — layar meredup (`gamma 1.85–2.85 · brightness 0.28–0.56 · noise`)
5. **ESP32 Malam (`esp32_night`)** — gabungan paling ekstrem (`low-res + gelap + noise tinggi`)
Tutup dengan 5 panel sejajar berlabel kondisi holdout: `val_orig`, `val_lowres`, `val_esp32`, `val_night`, `val_esp32_night` — masing-masing `× 36`.

**Hendrik [ON-CAM] (1:58–2:04):**
> "Ini bagian yang paling penting: data understanding."

**Hendrik [VO + animasi transformasi] (2:04–2:31):**
> "Kami nggak cuma pakai foto bagus dari kamera HP. Satu foto yang sama kami ubah ke lima kondisi dunia nyata. Resolusi rendah dengan kompresi JPEG berat. Blur dan warna pucat, seperti kamera ESP32-CAM. Lalu kondisi gelap: gamma diturunkan, kontras dan saturasi dikurangi, plus noise sensor. Terakhir, versi paling ekstrem: ESP32-CAM sekaligus malam."

**Hendrik [HANDOFF ON-CAM atau VO di atas 5 panel] (2:31–2:38):**
> "Tujuannya satu: model tetap kenal rak berantakan meski kameranya nggak sempurna. Riel akan jelasin cara YOLO belajar."

**Teks layar:** Chip parameter kecil di bawah foto berubah mengikuti tahap (pakai angka di atas). Label besar per tahap: `KAMERA HP` → `LOW-RES` → `ESP32-CAM` → `MALAM` → `ESP32 + MALAM`.
**Improv:** Boleh tambah analogi ("kayak foto yang dikirim lewat WA lalu dibuka pas mati lampu") di jeda visual, maksimal 1 kalimat.
**Catatan:** Scene ini visual-heavy; pastikan narasi tidak menutupi momen transformasi — beri jeda 0,5–1 detik di antara tiap kondisi.

---

## S06 — Arsitektur YOLO
**2:38–3:25 • 47 detik • Riel • [ON-CAM] → [VO + animasi arsitektur] → [ON-CAM/VO]**

**Visual:** Riel on-camera (bisa di depan laptop menampilkan diagram/notebook). Lalu animasi: foto sepatu masuk → blok **Input 224×224** → **Backbone CNN (YOLOv8n-cls)** dengan grid konvolusi & feature map bergerak → **Vektor fitur** (deretan batang) → **Classifier** → dua bar probabilitas: `RAPI 99%` (teal) / `BERANTAKAN 1%` (coral). Muncul badge `Pretrained → Fine-tune` dengan set `948 citra · 8 epoch · batch 16`. Di akhir, split pembanding: jalur A `Pure YOLO v2` (end-to-end) dan jalur B `Model 2.1 ML` (embedding YOLO → SVM RBF).

**Riel [ON-CAM] (2:38–2:47):**
> "Arsitektur yang kami pakai adalah YOLOv8n-cls—versi klasifikasi dari keluarga YOLO. Cara kerjanya seperti dua tahap."

**Riel [VO + animasi] (2:47–3:20):**
> "Pertama, gambar diperkecil ke 224 kali 224 piksel, lalu backbone CNN-nya mengekstrak ciri visual: tepi, tekstur, dan pola susunan sepatu—menjadi vektor fitur. Kedua, classifier mengubah vektor itu jadi dua probabilitas: rapi atau berantakan. Kami mulai dari bobot pretrained, lalu fine-tune seluruh lapisan di 948 citra multi-skenario, selama delapan epoch, batch 16. Hasilnya: Pure YOLO v2. Sebagai pembanding, ada Model 2.1 ML yang memakai embedding YOLO plus SVM RBF."

**Riel [ON-CAM atau VO] (3:20–3:25):**
> "Sekarang, apakah ini benar-benar bikin modelnya lebih tahan?"

**Teks layar:**
- `Input 224×224` → `Backbone CNN` → `Feature Vector` → `Classifier` → `Rapi / Berantakan`
- `Fine-tune: 948 citra · 8 epoch · batch 16 · dropout 0.15`
- Jalur A: `Pure YOLO v2 — end-to-end` | Jalur B: `Model 2.1 ML — embedding + SVM RBF`

**Improv:** Riel boleh pakai analogi bebas untuk backbone ("seperti mata yang membaca tekstur & pola") dan classifier ("seperti otak yang memutuskan"). Pastikan urutan teknis benar: input → ekstraksi fitur → klasifikasi → probabilitas.
**Catatan:** Jangan menyebut "bounding box" untuk classifier ini; YOLOv8n-cls adalah klasifikasi (satu label per gambar). Bounding box orang/sepatu baru muncul di demo (model deteksi terpisah).

---

## S07 — Hasil Benchmark
**3:25–3:58 • 33 detik • Riel • [VO + animasi bar chart] (opsional cut on-camera 3 detik)**

**Visual:** Grafik batang berkelompok yang tumbuh dari kiri ke kanan. 5 kolom kondisi: `Asli`, `Low-res`, `ESP32`, `Malam`, `ESP32 Malam`. 4 kelompok model (atau animasi "before → after"): model lama memerah dan runtuh di 3 kolom terakhir; **Pure YOLO v2** melesat teal dengan angka besar. Muncul ringkasan rata-rata: **99,44%** (Pure YOLO v2) dan **95,00%** (Model 2.1 ML). Highlight pada batang `ESP32 Malam` = 97,22%.

**Data akurat untuk grafik (jangan diubah):**

| Model | Asli | Low-res | ESP32 | Malam | ESP32 Malam | Rata-rata |
|---|---|---|---|---|---|---|
| Pure YOLO v2 (ESP32-Ready) | 100.0 | 100.0 | 100.0 | 100.0 | **97.22** | **99.44** |
| Model 2.1 ML (SVM RBF, C=5.0) | 100.0 | 100.0 | 100.0 | 91.67 | 83.33 | 95.00 |
| Pure YOLO v1 (Lama) | 100.0 | 91.67 | 58.33 | 50.0 | 44.44 | 68.89 |
| Model 2.0 ML (Lama) | 100.0 | 86.11 | 52.78 | 52.78 | 47.22 | 67.78 |

**Riel [VO]:**
> "Lihat hasilnya. Di foto asli, semua model kelihatan sempurna: 100%. Tapi begitu diuji di kamera ESP32 atau kondisi gelap, model lama langsung jatuh. Pure YOLO v1 cuma 58% di ESP32, dan 44% di ESP32 malam. Model 2.0 ML bahkan turun ke 47%. Setelah dilatih dengan data multi-skenario, Pure YOLO v2 melesat: 100% di empat kondisi, 97,22% di ESP32 malam—rata-rata 99,44%. Model 2.1 ML juga naik ke rata-rata 95%."

**Teks layar:** `Rata-rata 5 kondisi:` **99.44%** vs `68.89%` vs `67.78%`. Label kecil `Sumber: benchmark_summary.csv`.
**Improv:** Boleh menambahkan satu kalimat interpretasi ("jadi yang bikin beda bukan modelnya saja, tapi datanya"). Jangan mengubah angka/turun-naik.
**Jeda:** 1 detik setelah angka 95% sebelum pindah ke demo.

---

## S08 — Demo Sistem
**3:58–4:32 • 34 detik • Riel • [VO] di atas footage demo + overlay Remotion → [HANDOFF]**

**Visual:** Screen recording webapp (mode terang) + footage ESP32-CAM di lab. Remotion menimpa: kotak deteksi oranye (orang) & biru (sepatu), panel prediksi `BERANTAKAN 96%` / `RAPI 94%`, langkah Mode Jaga Lab sebagai stepper animasi (`1 Deteksi orang & sepatu` → `2 Tunggu rak kosong & stabil` → `3 Klasifikasi` → `4 Alarm + notifikasi + LED`), lalu kilasan panel statistik & tombol Export CSV.

**Riel [VO]:**
> "Sekarang, kita lihat sistemnya. Pengguna cukup mengunggah foto, atau langsung jepret dari kamera. Model mengembalikan label rapi atau berantakan, lengkap dengan confidence-nya. Untuk Mode Jaga Lab, sistem bekerja dua tahap: pertama, deteksi orang dan sepatu; setelah area rak kosong dan stabil, sistem mengambil foto bersih lalu mengklasifikasikannya. Kalau berantakan, PC admin memutar alarm, memunculkan notifikasi desktop, menyalakan LED ESP32, dan mencatat statistik yang bisa diekspor ke CSV."

**Riel [HANDOFF ON-CAM atau VO] (4:28–4:32):**
> "Jadi, sejauh mana ini menjawab masalah awal kita?"

**Teks layar:** Stepper 4 langkah di atas; callout `Tab Kamera` → `Tab ESP32-CAM` → `Mode Jaga Lab`; chip `Auto-discovery ESP32`; `Export CSV`.
**Improv:** Kalau ada momen lucu/reaksi nyata saat alarm bunyi di rekaman demo, biarkan suara aslinya masuk 1–2 detik — jauh lebih meyakinkan daripada animasi. Pastikan klaim sesuai fitur nyata (dua tahap, alarm `alrm.mp3`/audio kustom, notifikasi desktop, LED, statistik, CSV).
**Catatan:** Kalau footage demo belum ada saat Remotion mulai dibuat, pakai placeholder dan mock UI dulu; jangan mengklaim fitur yang tidak ada di `webapp/`.

---

## S09 — Penutup
**4:32–4:50 • 18 detik • Raffi • [ON-CAM / VO di atas footage callback] + kredit**

**Visual:** Kembali ke footage rak sepatu (callback S00). Grid slot menyapu dan merapikan tampilan; muncul tiga highlight angka: `194 foto asli`, `1.128 citra multi-skenario`, `99,44% rata-rata`. Teks penutup + kredit: **Raffi · Hendrik · Riel** dan judul proyek. 3 detik terakhir musik naik, fade out.

**Raffi [ON-CAM/VO]:**
> "Jadi, dari 194 foto asli dan 1.128 citra multi-skenario, kami membangun mata kedua untuk lab—akurat di foto bagus, tetap andal di kamera sederhana dan kondisi gelap. Ke depan, sistem ini bisa terus belajar dari data baru."

**Teks layar:** `MATA KEDUA UNTUK LAB` • `Terima kasih` • kredit nama.
**Improv:** Boleh ganti kalimat penutup dengan versi lebih personal, tapi tetap sebut 194, 1.128, dan inti "akurat + tahan kondisi nyata".

---

# Mode Teleprompter (Naskah Bersih per Orang)

## RAFFI
> **[S00 VO]** Rak sepatu di lab ini selalu jadi saksi: orang datang, melepas sepatu, lalu pergi—dan tidak semuanya kembali rapi. Pertanyaannya, bisakah lab punya mata sendiri untuk tahu kapan raknya berantakan?
>
> **[S02 ON-CAM]** Latar belakangnya sederhana. Ketertiban lab itu penting, tapi ngecek rak sepatu satu per satu itu manual, gampang terlewat, dan konsistensinya susah dijaga. Padahal rak yang berantakan bikin ruang terasa sesak dan mengganggu kenyamanan belajar.
> **[S02 VO cutaway]** Di sisi lain, kamera dan AI sekarang murah dan ringan. Jadi kami bertanya: bisa nggak komputer melihat rak sepatu, lalu menilai rapi atau berantakan secara otomatis?
>
> **[S03 ON-CAM]** Makanya, tujuan proyek ini ada tiga.
> **[S03 VO]** Pertama, membangun model klasifikasi yang akurat membedakan susunan rapi dan berantakan. Kedua, memastikan model tetap tangguh di kamera sederhana—resolusi rendah, blur, sampai kondisi gelap. Ketiga, mengintegrasikannya ke sistem pemantauan lab: dari kamera, deteksi, hingga notifikasi saat rak berantakan.
> **[S03 HANDOFF]** Untuk bisa melihat seperti itu, kita mulai dari datanya. Hendrik, silakan.
>
> **[S09]** Jadi, dari 194 foto asli dan 1.128 citra multi-skenario, kami membangun mata kedua untuk lab—akurat di foto bagus, tetap andal di kamera sederhana dan kondisi gelap. Ke depan, sistem ini bisa terus belajar dari data baru.

## HENDRIK
> **[S04 ON-CAM]** Semua dimulai dari data. Kami mengumpulkan 194 foto rak sepatu asli—97 berantakan, dan 97 rapi.
> **[S04 VO]** Pembagiannya per grup rak, supaya rak yang sama tidak bocor ke data uji. Dari 158 foto latih, kami buat enam skenario simulasi—jadi totalnya 948 citra latih. Ditambah lima kondisi uji, masing-masing 36 foto. Totalnya, 1.128 citra siap pakai.
>
> **[S05 ON-CAM]** Ini bagian yang paling penting: data understanding.
> **[S05 VO]** Kami nggak cuma pakai foto bagus dari kamera HP. Satu foto yang sama kami ubah ke lima kondisi dunia nyata. Resolusi rendah dengan kompresi JPEG berat. Blur dan warna pucat, seperti kamera ESP32-CAM. Lalu kondisi gelap: gamma diturunkan, kontras dan saturasi dikurangi, plus noise sensor. Terakhir, versi paling ekstrem: ESP32-CAM sekaligus malam.
> **[S05 HANDOFF]** Tujuannya satu: model tetap kenal rak berantakan meski kameranya nggak sempurna. Riel akan jelasin cara YOLO belajar.

## RIEL
> **[S06 ON-CAM]** Arsitektur yang kami pakai adalah YOLOv8n-cls—versi klasifikasi dari keluarga YOLO. Cara kerjanya seperti dua tahap.
> **[S06 VO]** Pertama, gambar diperkecil ke 224 kali 224 piksel, lalu backbone CNN-nya mengekstrak ciri visual: tepi, tekstur, dan pola susunan sepatu—menjadi vektor fitur. Kedua, classifier mengubah vektor itu jadi dua probabilitas: rapi atau berantakan. Kami mulai dari bobot pretrained, lalu fine-tune seluruh lapisan di 948 citra multi-skenario, selama delapan epoch, batch 16. Hasilnya: Pure YOLO v2. Sebagai pembanding, ada Model 2.1 ML yang memakai embedding YOLO plus SVM RBF.
> **[S06 TRANSISI]** Sekarang, apakah ini benar-benar bikin modelnya lebih tahan?
>
> **[S07 VO]** Lihat hasilnya. Di foto asli, semua model kelihatan sempurna: 100%. Tapi begitu diuji di kamera ESP32 atau kondisi gelap, model lama langsung jatuh. Pure YOLO v1 cuma 58% di ESP32, dan 44% di ESP32 malam. Model 2.0 ML bahkan turun ke 47%. Setelah dilatih dengan data multi-skenario, Pure YOLO v2 melesat: 100% di empat kondisi, 97,22% di ESP32 malam—rata-rata 99,44%. Model 2.1 ML juga naik ke rata-rata 95%.
>
> **[S08 VO]** Sekarang, kita lihat sistemnya. Pengguna cukup mengunggah foto, atau langsung jepret dari kamera. Model mengembalikan label rapi atau berantakan, lengkap dengan confidence-nya. Untuk Mode Jaga Lab, sistem bekerja dua tahap: pertama, deteksi orang dan sepatu; setelah area rak kosong dan stabil, sistem mengambil foto bersih lalu mengklasifikasikannya. Kalau berantakan, PC admin memutar alarm, memunculkan notifikasi desktop, menyalakan LED ESP32, dan mencatat statistik yang bisa diekspor ke CSV.
> **[S08 HANDOFF]** Jadi, sejauh mana ini menjawab masalah awal kita?
