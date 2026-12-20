# 02 — Skrip Lengkap per Scene

> **REVISI 20 Des:** total target **5:14.90** (314,90 detik, **9.447 frame @30fps**), termasuk **skit animasi full AI 63,90 detik** (`S01B_Skit`, frame 600–2517) setelah title card. Naskah skit ada di [`06-skenario-skit.md`](./06-skenario-skit.md); storyboard di `07`; timeline resmi & skrip S02/S03 versi pendek di [`09-timeline-dan-integrasi-skit.md`](./09-timeline-dan-integrasi-skit.md). Timecode di dokumen ini sudah mengikuti timeline baru.
>
> **Realitas aset:** footage yang tersedia hanya **video pembukaan** (S00), **video latar belakang Raffi** (S02; opsional S03/S09), dan **video webcam demo** (S08, siang, portrait). Tidak ada A-roll Hendrik/Riel, tidak ada B-roll lab, tidak ada footage ESP32/malam. S04–S07 dan S09 = **VO + animasi**; S08 = demo webcam + simulasi di Remotion dengan label `SIMULASI`; skit = full AI. Detail: [`12-demo-vo-dan-improvisasi-aset.md`](./12-demo-vo-dan-improvisasi-aset.md).
>
> **Legenda:**
> `[ON-CAM]` = tampil di kamera (hanya Raffi dari footage) • `[VO]` = suara saja di atas animasi/footage • `[CUTAWAY]` = potongan footage tanpa muka • `[HANDOFF]` = kalimat perpindahan ke pembicara berikutnya
>
> **Tempo bicara:** ± 2,3–2,5 kata/detik, jeda 0,5–1 detik antar poin. Jangan terburu-buru; animasi butuh waktu untuk "bernapas".

---

## S00 — Cold Open
**0:00–0:12 • 12 detik • Raffi • [VO] di atas video pembukaan + HUD Remotion**

**Visual:** **Video pembukaan** (`footage/pembukaan.mp4`) diputar full-bleed. Remotion menimpa HUD: sudut bracket viewfinder, titik `● REC`, timestamp, dan scan line horizontal. Di detik terakhir muncul teks besar **"RAPI atau BERANTAKAN?"**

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

## S01B — Skit "Satu Rak, Satu Pelajaran"
**0:20.00–1:23.90 • 63,90 detik / 1.917 frame • Full AI • 16 baris dialog TTS AI**

**Visual:** Animasi 2D flat vector di Lab Sister. Hendrik masuk sambil memakai earphone dan menendang sepatu; Pak Mul melihat rak, menerima chat dosen lain, lalu menegur Hendrik dengan tenang. Setelah nasihat "Duduk dulu. Dosen lain sering menegur saya.", Pak Mul memanggil **Riel & Raffi**, dan menugaskan **kelompok Hendrik (Hendrik, Riel, Raffi)** membangun sistem — **bukan hukuman, melainkan kepercayaan/kesempatan**. Ditutup push-in rak → grid thumbnail dataset → match cut ke Raffi.

**Dialog:** 16 baris (Hendrik, Riel, Raffi, Pak Mul, dosen lain) — teks lengkap, beat, dan tabel timing ada di [`06-skenario-skit.md`](./06-skenario-skit.md). Storyboard 17 panel ada di [`07-storyboard-skit.md`](./07-storyboard-skit.md).

**Musik/SFX:** lo-fi ringan → beat komedi → menurun saat teguran → menghangat saat penugasan → riser/whoosh/scan ke Raffi. **Tidak ada framing hukuman/push-up/permalukan.**

---

## S02 — Latar Belakang & Masalah
**1:23.90–1:41.90 • 18 detik • Raffi • [ON-CAM] (video latar belakang Raffi) → [VO + animasi/HUD]**

**Visual:** Match cut dari grid dataset (akhir skit) ke **Raffi on-camera** — footage **video latar belakang Raffi** (`footage/raffi_latar_belakang.mp4`) — framing medium di depan rak/lab. Remotion menimpa lower-third **"Latar Belakang"** dan grid tipis di tepi layar. Saat bagian VO, visual beralih ke animasi/HUD: ilustrasi rak berantakan vs rapi dan chip `Kamera + AI`.

**Raffi [ON-CAM] (1:23.90–1:35.90 / rel S02 0:00–0:12):**
> "Kami mulai berpikir: kenapa masalah sesederhana ini sulit dijaga konsisten? Jawabannya bukan cuma soal disiplin—tapi sistem."

**Raffi [VO di atas animasi/HUD] (1:35.90–1:41.90 / rel S02 0:12–0:18):**
> "Di sinilah computer vision masuk: kamera dan AI yang bisa menilai rak secara otomatis."

**Teks layar (muncul sinkron):** `Masalah berulang` → `Butuh sistem, bukan cuma teguran` → `Computer Vision`.
**Catatan:** kalimat "Dan dari satu rak yang berantakan, dimulailah proyek ini." sudah diucapkan Raffi di akhir skit (P17). Jangan ulangi; S02 mulai dengan "Kami mulai berpikir...". Sesuaikan dengan isi **video latar belakang Raffi**: kalau kalimat di footage berbeda, potong bagian yang cocok dan lengkapi dengan VO Raffi (rekaman susulan atau TTS placeholder) — jangan biarkan audio footage bertabrakan dengan teks ini.
**Improv:** Boleh menambah 1 contoh nyata di lab maksimal 1 kalimat pendek; jangan menambah durasi.

---

## S03 — Tujuan
**1:41.90–2:01.90 • 20 detik • Raffi • [ON-CAM / cutaway video Raffi] → [VO + kartu animasi] → [HANDOFF]**

**Visual:** Potongan footage **video latar belakang Raffi** untuk 4 detik pertama (bila cocok); jika tidak, langsung animasi. Muncul 3 kartu animasi berurutan (slide-up + spring): `01 Akurasi`, `02 Tangguh`, `03 Terintegrasi`. Setiap kartu punya ikon: target, kamera/low-light, layar monitor.

**Raffi [ON-CAM / cutaway] (1:41.90–1:45.90 / rel S03 0:00–0:04):**
> "Makanya, tujuan proyek ini ada tiga."

**Raffi [VO + kartu animasi] (1:45.90–1:58.90 / rel S03 0:04–0:17):**
> "Pertama, model yang akurat membedakan rapi dan berantakan. Kedua, tetap tangguh di kamera sederhana—resolusi rendah, blur, sampai gelap. Ketiga, terintegrasi ke sistem pemantauan lab: dari kamera sampai notifikasi."

**Teks kartu:**
| Kartu | Judul | Subteks |
|---|---|---|
| 01 | Akurasi | Membedakan rapi vs berantakan |
| 02 | Tangguh | ESP32-CAM · low-res · blur · gelap |
| 03 | Terintegrasi | Kamera → deteksi → notifikasi |

**Raffi [HANDOFF] (1:58.90–2:01.90 / rel S03 0:17–0:20):**
> "Kita mulai dari datanya. Hendrik, silakan."

**Catatan handoff:** karena tidak ada A-roll Hendrik, kalimat "Hendrik, silakan." langsung dijawab VO Hendrik di atas animasi dataset (boleh dengan kartu nama `Hendrik — Dataset`).

---

## S04 — Dataset
**2:01.90–2:35.90 • 34 detik • Hendrik • [VO + animasi] (tanpa A-roll)**

**Visual:** Animasi penuh di atas background gelap + grid tipis. Mosaik thumbnail foto asli muncul bertahap; counter besar naik **1 → 194**; donat 50:50 (**97 Berantakan / 97 Rapi**); lalu label **"× 6 skenario"** muncul dan counter melompat ke **948**; lanjut 5 kartu kondisi uji **× 36** → total besar **1.128 CITRA**. Terakhir animasi split anti-leakage: grup foto berlabel `group_id` yang sama tetap di satu sisi (train atau test, tidak terbelah). Tutup dengan scan wipe.

**Catatan:** tidak ada A-roll Hendrik. Chip/lower-third `Hendrik — Dataset` muncul saat VO dimulai.

**Hendrik [VO + animasi] (2:01.90–2:33.90 / rel S04 0:00–0:32):**
> "Semua dimulai dari data. Kami mengumpulkan 194 foto rak sepatu asli—97 berantakan, dan 97 rapi. Pembagiannya per grup rak, supaya rak yang sama tidak bocor ke data uji. Dari 158 foto latih, kami buat enam skenario simulasi—jadi totalnya 948 citra latih. Ditambah lima kondisi uji, masing-masing 36 foto. Totalnya, 1.128 citra siap pakai."

**Teks layar / angka:**
- `194 foto asli` → `97 berantakan · 97 rapi`
- `158 × 6 skenario = 948 citra latih`
- `5 kondisi uji × 36 = 180 citra uji`
- `Total 1.128 citra`
- Chip kecil: `Anti-leakage: split per group_id`

**Catatan timing visual (rel S04):**
- 0:00–0:07 — mosaik + counter 194 → 97:97
- 0:07–0:15 — `158 × 6 skenario` → 948
- 0:15–0:22 — 5 kondisi uji `× 36` = 180
- 0:22–0:31 — total **1.128** + animasi anti-leakage
- 0:31–0:34 — hold/scan wipe ke S05

**Improv:** Hendrik boleh menambah 1 kalimat kenapa 97:97 penting (seimbang, adil). Jangan mengubah angka.

---

## S05 — Data Understanding: 5 Dunia Kamera
**2:35.90–3:12.90 • 37 detik • Hendrik • [VO + animasi] (tanpa A-roll)**

**Visual (scene andalan):** Foto rak sepatu yang sama (dari `dataset/`) tampil di tengah. Sebuah "lens slider" bergerak, dan foto bertransformasi bertahap di depan mata:
1. **Normal/HP** — tajam, terang (`orig`)
2. **Low-res** — piksel membesar lalu di-upscale, chip `140–260 px · JPEG 22–42`
3. **ESP32 / blur_gray** — blur Gaussian, warna pucat (`blur 1.8–4.0 · saturasi 0.20–0.55`)
4. **Malam (`night_dark`)** — layar meredup (`gamma 1.85–2.85 · brightness 0.28–0.56 · noise`)
5. **ESP32 Malam (`esp32_night`)** — gabungan paling ekstrem (`low-res + gelap + noise tinggi`)
Tutup dengan 5 panel sejajar berlabel kondisi holdout: `val_orig`, `val_lowres`, `val_esp32`, `val_night`, `val_esp32_night` — masing-masing `× 36`.

**Hendrik [VO pembuka] (2:35.90–2:39.90 / rel S05 0:00–0:04):**
> "Ini bagian yang paling penting: data understanding."

**Hendrik [VO + animasi transformasi] (2:39.90–3:06.90 / rel S05 0:04–0:31):**
> "Kami nggak cuma pakai foto bagus dari kamera HP. Satu foto yang sama kami ubah ke lima kondisi dunia nyata. Resolusi rendah dengan kompresi JPEG berat. Blur dan warna pucat, seperti kamera ESP32-CAM. Lalu kondisi gelap: gamma diturunkan, kontras dan saturasi dikurangi, plus noise sensor. Terakhir, versi paling ekstrem: ESP32-CAM sekaligus malam."

**Hendrik [VO handoff di atas 5 panel] (3:06.90–3:12.90 / rel S05 0:31–0:37):**
> "Tujuannya satu: model tetap kenal rak berantakan meski kameranya nggak sempurna. Riel akan jelasin cara YOLO belajar."

**Teks layar:** Chip parameter kecil di bawah foto berubah mengikuti tahap (pakai angka di atas). Label besar per tahap: `KAMERA HP` → `LOW-RES` → `ESP32-CAM` → `MALAM` → `ESP32 + MALAM`.
**Improv:** Boleh tambah analogi ("kayak foto yang dikirim lewat WA lalu dibuka pas mati lampu") di jeda visual, maksimal 1 kalimat.
**Catatan:** Scene ini visual-heavy; pastikan narasi tidak menutupi momen transformasi — beri jeda 0,5–1 detik di antara tiap kondisi.

---

## S06 — Arsitektur YOLO
**3:12.90–3:55.90 • 43 detik • Riel • [VO + animasi] (tanpa A-roll)**

**Visual:** Animasi penuh. Foto sepatu masuk → blok **Input 224×224** → **Backbone CNN (YOLOv8n-cls)** dengan grid konvolusi & feature map bergerak → **Vektor fitur** (deretan batang) → **Classifier** → dua bar probabilitas: `RAPI 99%` (teal) / `BERANTAKAN 1%` (coral). Muncul badge `Pretrained → Fine-tune` dengan set `948 citra · 8 epoch · batch 16`. Di akhir, split pembanding: jalur A `Pure YOLO v2` (end-to-end) dan jalur B `Model 2.1 ML` (embedding YOLO → SVM RBF).

**Riel [VO + animasi] (3:12.90–3:20.90 / rel S06 0:00–0:08):**
> "Arsitektur yang kami pakai adalah YOLOv8n-cls—versi klasifikasi dari keluarga YOLO. Cara kerjanya seperti dua tahap."

**Riel [VO + animasi] (3:20.90–3:50.90 / rel S06 0:08–0:38):**
> "Pertama, gambar diperkecil ke 224 kali 224 piksel, lalu backbone CNN-nya mengekstrak ciri visual: tepi, tekstur, dan pola susunan sepatu—menjadi vektor fitur. Kedua, classifier mengubah vektor itu jadi dua probabilitas: rapi atau berantakan. Kami mulai dari bobot pretrained, lalu fine-tune seluruh lapisan di 948 citra multi-skenario, selama delapan epoch, batch 16. Hasilnya: Pure YOLO v2. Sebagai pembanding, ada Model 2.1 ML yang memakai embedding YOLO plus SVM RBF."

**Riel [VO transisi] (3:50.90–3:55.90 / rel S06 0:38–0:43):**
> "Sekarang, apakah ini benar-benar bikin modelnya lebih tahan?"

**Teks layar:**
- `Input 224×224` → `Backbone CNN` → `Feature Vector` → `Classifier` → `Rapi / Berantakan`
- `Fine-tune: 948 citra · 8 epoch · batch 16 · dropout 0.15`
- Jalur A: `Pure YOLO v2 — end-to-end` | Jalur B: `Model 2.1 ML — embedding + SVM RBF`

**Improv:** Riel boleh pakai analogi bebas untuk backbone ("seperti mata yang membaca tekstur & pola") dan classifier ("seperti otak yang memutuskan"). Pastikan urutan teknis benar: input → ekstraksi fitur → klasifikasi → probabilitas.
**Catatan:** Jangan menyebut "bounding box" untuk classifier ini; YOLOv8n-cls adalah klasifikasi (satu label per gambar). Bounding box orang/sepatu baru muncul di demo (model deteksi terpisah).

---

## S07 — Hasil Benchmark
**3:55.90–4:26.90 • 31 detik • Riel • [VO + animasi bar chart] (tanpa A-roll)**

**Visual:** Grafik batang berkelompok yang tumbuh dari kiri ke kanan. 5 kolom kondisi: `Asli`, `Low-res`, `ESP32`, `Malam`, `ESP32 Malam`. 4 kelompok model (atau animasi "before → after"): model lama memerah dan runtuh di 3 kolom terakhir; **Pure YOLO v2** melesat teal dengan angka besar. Muncul ringkasan rata-rata: **99,44%** (Pure YOLO v2) dan **95,00%** (Model 2.1 ML). Highlight pada batang `ESP32 Malam` = 97,22%.

**Data akurat untuk grafik (jangan diubah):**

| Model | Asli | Low-res | ESP32 | Malam | ESP32 Malam | Rata-rata |
|---|---|---|---|---|---|---|
| Pure YOLO v2 (ESP32-Ready) | 100.0 | 100.0 | 100.0 | 100.0 | **97.22** | **99.44** |
| Model 2.1 ML (SVM RBF, C=5.0) | 100.0 | 100.0 | 100.0 | 91.67 | 83.33 | 95.00 |
| Pure YOLO v1 (Lama) | 100.0 | 91.67 | 58.33 | 50.0 | 44.44 | 68.89 |
| Model 2.0 ML (Lama) | 100.0 | 86.11 | 52.78 | 52.78 | 47.22 | 67.78 |

**Riel [VO + animasi]:**
> "Lihat hasilnya. Di foto asli, semua model kelihatan sempurna: 100%. Tapi begitu diuji di kamera ESP32 atau kondisi gelap, model lama langsung jatuh. Pure YOLO v1 cuma 58% di ESP32, dan 44% di ESP32 malam. Model 2.0 ML bahkan turun ke 47%. Setelah dilatih dengan data multi-skenario, Pure YOLO v2 melesat: 100% di empat kondisi, 97,22% di ESP32 malam—rata-rata 99,44%. Model 2.1 ML juga naik ke rata-rata 95%."

**Teks layar:** `Rata-rata 5 kondisi:` **99.44%** vs `68.89%` vs `67.78%`. Label kecil `Sumber: benchmark_summary.csv`.
**Improv:** Boleh menambahkan satu kalimat interpretasi ("jadi yang bikin beda bukan modelnya saja, tapi datanya"). Jangan mengubah angka/turun-naik. Jangan menambah durasi.
**Jeda:** beri jeda pendek setelah angka 95% sebelum pindah ke demo.

---

## S08 — Demo Sistem
**4:26.90–4:58.90 • 32 detik • Riel • [VO] di atas demo webcam asli (portrait) + simulasi Mode Jaga Lab/ESP32/malam di Remotion**

> **Realitas aset:** demo yang ada hanya screen recording **webcam, siang**, portrait 720×1280, ±33–34 dtk (kandidat belum dipilih/ditempatkan). Tidak ada footage ESP32-CAM fisik dan tidak ada kondisi malam. Bagian ESP/malam **disimulasikan** di Remotion dengan label `SIMULASI`; bukan klaim footage asli. Detail: [`12-demo-vo-dan-improvisasi-aset.md`](./12-demo-vo-dan-improvisasi-aset.md).

**Visual:**
- **Rel 0:00–0:08 (global 4:26.90–4:34.90):** footage webapp webcam asli **13 detik pertama** ditampilkan sebagai **kartu portrait rounded** di kiri frame (tinggi ±880 px), panel HUD/stepper di kanan — upload/jepret foto → proses. Bukan full-bleed 16:9.
- **Rel 0:08–0:13 (4:34.90–4:39.90):** hasil prediksi: label `RAPI`/`BERANTAKAN` + confidence di panel overlay.
- **Rel 0:13–0:22 (4:39.90–4:48.90):** Mode Jaga Lab (stepper 4 langkah, simulasi Remotion) + kotak deteksi oranye (orang) & biru (sepatu) → panel statistik.
- **Rel 0:22–0:26 (4:48.90–4:52.90):** alarm, notifikasi desktop, LED, statistik + `Export CSV` (semua simulasi).
- **Rel 0:26–0:32 (4:52.90–4:58.90):** split-screen: kiri demo webcam siang, kanan panel simulasi ESP32-CAM + kondisi malam (low-res, noise, gamma turun), label `SIMULASI`; caption `data uji: ESP32 + malam`.

**Riel [VO] (rekam ulang atau TTS placeholder; ±65 kata / 32 dtk):**
> **[0:00–0:08 / 4:26.90–4:34.90]** "Sekarang, kita lihat sistemnya. Pengguna cukup mengunggah foto, atau menjepret langsung dari kamera."
>
> **[0:08–0:13 / 4:34.90–4:39.90]** "Model langsung memberi label rapi atau berantakan, lengkap dengan confidence-nya."
>
> **[0:13–0:22 / 4:39.90–4:48.90]** "Mode Jaga Lab bekerja dua tahap: deteksi orang dan sepatu; setelah rak kosong dan stabil, sistem memotret lalu mengklasifikasikannya."
>
> **[0:22–0:26 / 4:48.90–4:52.90]** "Kalau berantakan, alarm, notifikasi, dan LED aktif—statistiknya tercatat otomatis."
>
> **[0:26–0:32 / 4:52.90–4:58.90]** "Bahkan di kamera ESP32 dan kondisi malam, model tetap membaca rak dengan baik."

**Teks layar:** `DEMO WEBCAM` (bagian awal); stepper `1 Deteksi orang & sepatu` → `2 Tunggu rak kosong & stabil` → `3 Klasifikasi` → `4 Alarm + notifikasi + LED`; chip `SIMULASI` di panel ESP/malam; `Export CSV`.
**Catatan:** tidak ada handoff di akhir S08 — S09 Raffi langsung membuka dengan "Jadi, dari 194 foto asli...". Audio asli footage demo di-mute; hanya VO Riel + SFX yang berbunyi. Jangan klaim footage ESP/malam sebagai rekaman asli. Naskah siap baca untuk Riel: [`13-teleprompter-vo-s08.md`](./13-teleprompter-vo-s08.md).
**Improv:** jika ingin, selipkan 1–2 detik suara klik/notifikasi asli dari demo di bagian awal tanpa menutupi VO.

---

## S09 — Penutup
**4:58.90–5:14.90 • 16 detik • Raffi • [VO + animasi callback] (tanpa A-roll; opsional potongan video latar belakang Raffi)**

**Visual:** Animasi callback ke rak sepatu/lab: grid slot menyapu dan "merapikan" tampilan; muncul tiga highlight angka: `194 foto asli`, `1.128 citra multi-skenario`, `99,44% rata-rata`. Teks penutup + kredit: **Raffi · Hendrik · Riel** dan judul proyek. 3 detik terakhir musik naik, fade out. Tidak perlu B-roll baru—gunakan latar lab (`lab_sister_bg.jpg`), foto dataset, dan animasi Remotion; potongan **video latar belakang Raffi** boleh dipakai ulang bila cocok.

**Raffi [VO]:**
> "Jadi, dari 194 foto asli dan 1.128 citra multi-skenario, kami membangun mata kedua untuk lab—akurat di foto bagus, tetap andal di kamera sederhana dan kondisi gelap. Ke depan, sistem ini bisa terus belajar dari data baru."

**Teks layar:** `MATA KEDUA UNTUK LAB` • `Terima kasih` • kredit nama.
**Improv:** Boleh ganti kalimat penutup dengan versi lebih personal, tapi tetap sebut 194, 1.128, dan inti "akurat + tahan kondisi nyata". Jangan menambah durasi.

---

# Mode Teleprompter (Naskah Bersih per Orang)

> **Catatan revisi audio:** render memakai suara asli yang tertanam di video pembukaan dan video Raffi. VO/TTS AI, termasuk dialog skit, tidak diputar. Kalimat penghubung yang mempersilakan Hendrik/Riel juga tidak digunakan.

## RAFFI
> **[S00 VO di atas video pembukaan]** Rak sepatu di lab ini selalu jadi saksi: orang datang, melepas sepatu, lalu pergi—dan tidak semuanya kembali rapi. Pertanyaannya, bisakah lab punya mata sendiri untuk tahu kapan raknya berantakan?
>
> **[S02 ON-CAM — video latar belakang Raffi]** Kami mulai berpikir: kenapa masalah sesederhana ini sulit dijaga konsisten? Jawabannya bukan cuma soal disiplin—tapi sistem.
> **[S02 VO]** Di sinilah computer vision masuk: kamera dan AI yang bisa menilai rak secara otomatis.
>
> **[S03 ON-CAM/cutaway — video Raffi]** Makanya, tujuan proyek ini ada tiga.
> **[S03 VO]** Pertama, model yang akurat membedakan rapi dan berantakan. Kedua, tetap tangguh di kamera sederhana—resolusi rendah, blur, sampai gelap. Ketiga, terintegrasi ke sistem pemantauan lab: dari kamera sampai notifikasi.
> **[S03 HANDOFF]** Kalimat penghubung ke Hendrik dihapus; lanjut ke scene dataset setelah transisi visual.
>
> **[S09 VO + animasi]** Jadi, dari 194 foto asli dan 1.128 citra multi-skenario, kami membangun mata kedua untuk lab—akurat di foto bagus, tetap andal di kamera sederhana dan kondisi gelap. Ke depan, sistem ini bisa terus belajar dari data baru.

## HENDRIK
> **[S04 VO]** Semua dimulai dari data. Kami mengumpulkan 194 foto rak sepatu asli—97 berantakan, dan 97 rapi. Pembagiannya per grup rak, supaya rak yang sama tidak bocor ke data uji. Dari 158 foto latih, kami buat enam skenario simulasi—jadi totalnya 948 citra latih. Ditambah lima kondisi uji, masing-masing 36 foto. Totalnya, 1.128 citra siap pakai.
>
> **[S05 VO pembuka]** Ini bagian yang paling penting: data understanding.
> **[S05 VO]** Kami nggak cuma pakai foto bagus dari kamera HP. Satu foto yang sama kami ubah ke lima kondisi dunia nyata. Resolusi rendah dengan kompresi JPEG berat. Blur dan warna pucat, seperti kamera ESP32-CAM. Lalu kondisi gelap: gamma diturunkan, kontras dan saturasi dikurangi, plus noise sensor. Terakhir, versi paling ekstrem: ESP32-CAM sekaligus malam.
> **[S05 VO handoff]** Tujuannya satu: model tetap kenal rak berantakan meski kameranya nggak sempurna. Kalimat penghubung ke Riel dihapus.

## RIEL
> **Teleprompter bersih untuk VO demo (S08): [`13-teleprompter-vo-s08.md`](./13-teleprompter-vo-s08.md)** — naskah tanpa timecode + tanda jeda, siap dibaca saat merekam.
>
> **[S06 VO]** Arsitektur yang kami pakai adalah YOLOv8n-cls—versi klasifikasi dari keluarga YOLO. Cara kerjanya seperti dua tahap. Pertama, gambar diperkecil ke 224 kali 224 piksel, lalu backbone CNN-nya mengekstrak ciri visual: tepi, tekstur, dan pola susunan sepatu—menjadi vektor fitur. Kedua, classifier mengubah vektor itu jadi dua probabilitas: rapi atau berantakan. Kami mulai dari bobot pretrained, lalu fine-tune seluruh lapisan di 948 citra multi-skenario, selama delapan epoch, batch 16. Hasilnya: Pure YOLO v2. Sebagai pembanding, ada Model 2.1 ML yang memakai embedding YOLO plus SVM RBF. Sekarang, apakah ini benar-benar bikin modelnya lebih tahan?
>
> **[S07 VO]** Lihat hasilnya. Di foto asli, semua model kelihatan sempurna: 100%. Tapi begitu diuji di kamera ESP32 atau kondisi gelap, model lama langsung jatuh. Pure YOLO v1 cuma 58% di ESP32, dan 44% di ESP32 malam. Model 2.0 ML bahkan turun ke 47%. Setelah dilatih dengan data multi-skenario, Pure YOLO v2 melesat: 100% di empat kondisi, 97,22% di ESP32 malam—rata-rata 99,44%. Model 2.1 ML juga naik ke rata-rata 95%.
>
> **[S08 VO — demo + simulasi]** Sekarang, kita lihat sistemnya. Pengguna cukup mengunggah foto, atau menjepret langsung dari kamera. Model langsung memberi label rapi atau berantakan, lengkap dengan confidence-nya. Mode Jaga Lab bekerja dua tahap: deteksi orang dan sepatu; setelah rak kosong dan stabil, sistem memotret lalu mengklasifikasikannya. Kalau berantakan, alarm, notifikasi, dan LED aktif—statistiknya tercatat otomatis. Bahkan di kamera ESP32 dan kondisi malam, model tetap membaca rak dengan baik.
