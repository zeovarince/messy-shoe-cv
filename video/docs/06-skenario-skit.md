# 06 — Skenario Skit "Satu Rak, Satu Pelajaran"

> **KEPUTUSAN: FULL AI** — karakter digenerate dengan image AI (wajah **Hendrik, Riel, Raffi** mengacu foto asli), semua suara skit memakai **TTS AI** (bukan rekaman tim), animasi & compositing di Remotion. Pipeline lengkap, provider TTS, dan contoh perintah ada di [`11-pipeline-full-ai-tts-karakter.md`](./11-pipeline-full-ai-tts-karakter.md). Prompt karakter dari foto: [`prompts/prompt-karakter-dari-foto.md`](./prompts/prompt-karakter-dari-foto.md).

**Posisi di video:** setelah Cold Open + Title Card, **sebelum** penjelasan Raffi.
**Scene ID:** `S01B_Skit` • **Durasi aktual:** 63,90 dtk (1.917 frame @30fps; global 0:20.00–1:23.90) — target ≤64 dtk agar total video tetap ≤5:15
**Format:** animasi 2D flat vector (aset AI) — detail gaya & karakter di `08-karakter-dan-aset-visual.md`
**Storyboard frame-per-frame:** lihat `07-storyboard-skit.md`

> **Catatan revisi 20 Des (skenario penugasan):** setelah menegur Hendrik, Pak Mul memanggil **kelompok PSD Hendrik (Hendrik, Riel, Raffi)** dan menugaskan mereka membangun sistem — **bukan hukuman**, kesannya kepercayaan/kesempatan. Naskah kini **16 baris / 101 kata**; TTS Edge **16 file MP3**; total suara efektif **51,28 dtk** (file mentah 65,712 dtk). Timeline final dihitung otomatis oleh `src/data/skitTimings.ts` dari `src/data/skitAudioManifest.json` (durasi suara efektif tanpa hening awal/akhir): skit **63,90 dtk / 1.917 frame** → total video **5:14.90 (9.447 frame)**. Riel & Raffi kini tokoh on-screen di skit; Raffi menjadi jembatan ke penjelasan Raffi asli.

---

## 1. Fungsi Dramatis Skit

Skit ini menggantikan sebagian besar eksposisi "latar belakang" yang tadinya diceritakan Raffi. Prinsipnya **show, don't tell**:

1. **Memperkenalkan masalah secara konkret** — rak sepatu berantakan, bukan sekadar narasi.
2. **Memperkenalkan tekanan nyata** — dosen lain sering menegur Pak Mul; masalahnya berulang, bukan insiden sekali.
3. **Memperkenalkan asal-usul proyek** — sistem ini lahir dari **penugasan** Pak Mul kepada kelompok Hendrik sebagai bentuk kepercayaan setelah teguran, bukan hukuman.
4. **Menghubungkan ke penjelasan teknis** — kalimat "Mulai dari data." (Raffi) langsung menyambung ke Raffi dan bab dataset.
5. **Menjaga nada ringan** — relatable, sedikit komedi, tidak menggurui, tidak mempermalukan siapa pun.

> **Pesan yang harus tertinggal di penonton:** "Oh, masalahnya sederhana tapi sering terjadi—dan solusinya harus sistemik, bukan cuma diingatkan manual. Dan ini kesempatan buat kelompok Hendrik, bukan hukuman."

---

## 2. Setting

| Elemen | Detail |
|---|---|
| Lokasi | **Lab Sister** (sesuai permintaan; jika "Sister" adalah singkatan, kepanjangannya bisa ditambahkan di papan nama) |
| Waktu | Pagi, ±08.10 — cahaya hangat dari jendela |
| Ruang | Pintu masuk, rak sepatu 6 slot di dekat pintu, meja PC mahasiswa, meja dosen, whiteboard "Jadwal PSD", tanaman, jam dinding |
| Detail kunci | Papan nama **LAB SISTER**, rak kayu dengan label slot `01`–`06`, sticky note miring **"TOLONG RAPIKAN SEPATU"**, sepatu putih Hendrik, sandal, sepatu formal Pak Mul |
| Mood | Hangat → sedikit tegang saat Pak Mul masuk → hangat lagi saat nasihat → bersemangat saat penugasan |

**Kontinuitas:** rak, sepatu, dan papan nama yang sama harus muncul lagi di S00 (cold open) dan S09 (penutup) agar terasa satu dunia.

---

## 3. Karakter (ringkas — detail di `08`)

| Karakter | Peran | Sifat & fungsi dramatis |
|---|---|---|
| **Hendrik** | Mahasiswa PSD, anggota kelompok | Santai, buru-buru, awalnya abai; bukan nakal—hanya tidak sadar dampaknya. Berkembang dari malu → menerima tanggung jawab bersama ("Kami sanggup, Pak."). |
| **Riel** | Mahasiswa PSD, anggota kelompok Hendrik | Ceria, cepat paham, enerjik. Datang saat dipanggil, menjawab "Iya, Pak.", langsung siap saat tahu tugasnya. |
| **Raffi** | Mahasiswa PSD, anggota kelompok Hendrik | Penasaran, hangat, analitis. Bertanya "Sistem apa, Pak?", menutup dengan "Mulai dari data.", lalu menjadi jembatan ke penjelasan Raffi asli. |
| **Pak Mul** | Kepala Lab Sister & dosen pengampu PSD | Tegas, bijak, sedikit lelah karena sering ditegur dosen lain. Tidak pemarah; tegurannya tenang. Memberi **penugasan** yang mendidik sebagai bentuk kepercayaan, bukan hukuman. |
| **Dosen lain (off-screen)** | Pemicu tekanan eksternal | Hanya suara + chat bubble. Menunjukkan bahwa masalah ini sudah berulang dan menjadi perhatian banyak pihak. |
| **Mahasiswa latar (opsional)** | Suasana lab | 2 siluet/figur tanpa dialog; lewat, duduk di PC. Membuat lab terasa hidup. |

> **Kelompok Hendrik = Hendrik + Riel + Raffi** (satu kelompok PSD). Mereka dipanggil bersama dan menerima tugas bersama.

---

## 4. Struktur Beat (aktual 63,90 detik)

> Waktu di bawah dihasilkan oleh `buildSkitTimeline()` dari `skitScript.json` + `skitAudioManifest.json`. Jika naskah/TTS diubah, regenerate TTS dan pakai angka baru dari `skitTimings.ts`.

| Beat | Waktu (relatif skit) | Durasi | Frame rel | Isi | Fungsi |
|---|---:|---:|---:|---|---|
| **B1 — Establishing** | 0:00.0–0:04.5 | 4,5 dtk | 0–135 | Papan nama Lab Sister, rak sepatu, pagi | Menetapkan tempat & suasana |
| **B2 — Hendrik masuk** | 0:04.5–0:11.0 | 6,5 dtk | 135–330 | Hendrik masuk sambil dengar musik, menendang sepatu, duduk di PC, menggerutu "Telat lima menit doang... aman." | Memperlihatkan masalah tanpa narasi |
| **B3 — Pak Mul & chat dosen lain** | 0:11.0–0:19.71 | 8,71 dtk | 330–591 | Pak Mul lihat rak, chat dosen lain masuk, ia menghela napas & membalas "Iya, Bu. Saya tangani." | Menunjukkan masalah berulang & tekanan |
| **B4 — Teguran & nasihat** | 0:19.71–0:34.86 | 15,15 dtk | 591–1046 | Pak Mul menegur Hendrik dengan tenang; Hendrik malu; "Duduk dulu. Dosen lain sering menegur saya." | Konflik utama + nilai |
| **B5 — Penugasan kelompok** | 0:34.86–1:00.40 | 25,54 dtk | 1046–1812 | Pak Mul memanggil Riel & Raffi; "Ini bukan hukuman. Kelompok kalian yang saya pilih bangun sistemnya."; mission card; "Kami sanggup, Pak."; "Bagus. Selesaikan, mulai dari data."; Raffi "Mulai dari data." | Titik balik, kepercayaan & asal proyek |
| **B6 — Transisi ke Raffi** | 1:00.40–1:03.90 | 3,50 dtk | 1812–1917 | Push-in ke rak → grid dataset → match cut ke Raffi; "Dan dari satu rak yang berantakan, dimulailah proyek ini." | Menyambung ke penjelasan Raffi |
| **TOTAL** | **0:00–1:03.90** | **63,90 dtk** | **1.917 frame @30fps** | | **→ total video 5:14.90 (9.447 frame)** |

**Tabel dialog aktual (relatif skit; `audioFromFrame` = kapan file MP3 mulai diputar di Remotion):**

| ID | Speaker | From (dtk) | To (dtk) | Durasi suara | fromFrame | audioFromFrame | Teks |
|---|---|---:|---:|---:|---:|---:|---|
| `hendrik_b2_l1` | hendrik | 8,90 | 10,42 | 1,52 | 267 | 262 | Telat lima menit doang... aman. |
| `dosenlain_b3_l1` | dosenlain | 11,45 | 16,67 | 5,22 | 344 | 339 | Mul, sepatu di Lab Sister berantakan lagi. Tolong ditertibkan. |
| `pakmul_b3_l1` | pakmul | 16,77 | 19,61 | 2,84 | 503 | 497 | Iya, Bu. Saya tangani. |
| `pakmul_b4_l1` | pakmul | 20,16 | 23,82 | 3,66 | 605 | 599 | Hendrik. Sepatu itu ditaruh di rak, bukan dilempar. |
| `hendrik_b4_l1` | hendrik | 23,92 | 27,00 | 3,08 | 718 | 713 | Maaf, Pak. Saya buru-buru. |
| `pakmul_b4_l2` | pakmul | 27,10 | 31,50 | 4,40 | 813 | 808 | Buru-buru bukan alasan. Satu rak berantakan, semua kena imbas. |
| `pakmul_b4_l3` | pakmul | 31,60 | 34,76 | 3,16 | 948 | 943 | Duduk dulu. Dosen lain sering menegur saya. |
| `pakmul_b5_l1` | pakmul | 35,21 | 40,03 | 4,82 | 1056 | 1052 | Riel, Raffi, sini. Kelompok PSD-nya Hendrik, kan? |
| `riel_b5_l1` | riel | 40,13 | 41,17 | 1,04 | 1204 | 1197 | Iya, Pak. |
| `pakmul_b5_l2` | pakmul | 41,27 | 45,19 | 3,92 | 1238 | 1234 | Ini bukan hukuman. Kelompok kalian yang saya pilih bangun sistemnya. |
| `raffi_b5_l1` | raffi | 45,29 | 46,77 | 1,48 | 1359 | 1353 | Sistem apa, Pak? |
| `pakmul_b5_l3` | pakmul | 46,87 | 53,95 | 7,08 | 1406 | 1403 | Sistem yang bisa lihat rak ini, tahu kapan berantakan. Kamera, AI, notifikasi—terserah kalian. |
| `hendrik_b5_l2` | hendrik | 54,05 | 55,39 | 1,34 | 1622 | 1617 | Kami sanggup, Pak. |
| `pakmul_b5_l4` | pakmul | 55,49 | 59,03 | 3,54 | 1665 | 1660 | Bagus. Selesaikan, mulai dari data. |
| `raffi_b5_l2` | raffi | 59,15 | 60,25 | 1,10 | 1775 | 1769 | Mulai dari data. |
| `raffi_b6_l1` | raffi | 60,60 | 63,68 | 3,08 | 1818 | 1814 | Dan dari satu rak yang berantakan, dimulailah proyek ini. |

> Nilai presisi (termasuk `fromSec`, `toSec`, `audioFromSec`) diambil dari `SKIT_TIMELINE` (`src/data/skitTimings.ts`); angka di atas adalah cerminannya.

---

## 5. Naskah Skit (kata-per-kata)

> **Legenda:** `[AKSI]` = aksi visual • `[SFX]` = efek suara • `[KAMERA]` = pergerakan kamera • `[MUSIK]` = cue musik.
> **Tempo:** santai, natural. Jeda 0,5–1 detik setelah kalimat penting. Pak Mul **tidak membentak**—tenang dan tegas.

### B1 — Establishing (0:00–0:04.5)

`[KAMERA]` Slow push-in dari lorong ke pintu **LAB SISTER**. Cahaya pagi, bayangan panjang. Jam dinding menunjukkan 08.10.
`[AKSI]` Pintu terbuka; terdengar langkah kaki dan denting botol minuman.
`[SFX]` Langkah kaki, pintu berderit halus, ambience lab (kipas PC samar).
`[MUSIK]` Lo-fi ringan mulai masuk.

**Teks layar (kecil, pojok kiri bawah):** `Lab Sister · 08.10`

---

### B2 — Hendrik masuk (0:04.5–0:11.0)

`[KAMERA]` Medium shot dari dalam lab menghadap pintu.
`[AKSI]` **Hendrik** masuk sambil memakai earphone, membawa tas ransel dan es teh. Tanpa melihat rak, ia menendang sepatu kiri—`plok!`—lalu kanan—`plok!`. Sepatu jatuh miring, satu di lantai, satu menyangkut di tepi rak. Ia berjalan santai ke meja PC.
`[SFX]` Musik dari earphone (samar), dua kali bunyi sepatu jatuh, satu "squeak" lucu, debu kecil mengepul.
`[KAMERA]` Cut ke close-up sepatu: label HUD kecil muncul **`SLOT 03 — BERANTAKAN`** (coral, berkedip 2x).

**Hendrik** (menggerutu, setengah dengar, rel 0:08.90–0:10.42):
> "Telat lima menit doang... aman."

`[AKSI]` Ia duduk, membuka laptop, langsung membuka game/tab hiburan. Rak sepatu tetap berantakan di belakangnya.
`[MUSIK]` Beat ringan, sedikit komedi.

---

### B3 — Pak Mul & chat dosen lain (0:11.0–0:19.71)

`[KAMERA]` Cut ke pintu: **Pak Mul** masuk membawa clipboard/tablet. Ia berhenti. Pandangannya jatuh ke rak.
`[AKSI]` Close-up rak berantakan. HP Pak Mul bergetar—`bzz bzz`. Muncul **chat bubble** melayang di sampingnya:

**Dosen lain (chat, dibacakan TTS, rel 0:11.45–0:16.67):**
> "Mul, sepatu di Lab Sister berantakan lagi. Tolong ditertibkan."

`[SFX]` Getaran HP, notifikasi chat, helaan napas Pak Mul.

`[AKSI]` Pak Mul menghela napas, memijat pelipis. Sticky note **"TOLONG RAPIKAN SEPATU"** di rak terlihat miring dan lusuh—detail kecil yang menunjukkan ini sudah lama terjadi.

**Pak Mul** (pelan, kepada diri sendiri / membalas chat, rel 0:16.77–0:19.61):
> "Iya, Bu. Saya tangani."

`[KAMERA]` Pandangannya beralih ke Hendrik yang masih asyik di depan laptop.
`[MUSIK]` Musik sedikit menurun, memberi ruang ketegangan.

---

### B4 — Teguran & nasihat (0:19.71–0:34.86)

`[KAMERA]` Over-the-shoulder Pak Mul mendekati Hendrik. Ia mengetuk bahu Hendrik pelan.
`[AKSI]` Hendrik kaget, buru-buru menutup tab, melepas earphone. Ekspresi bersalah.

**Pak Mul** (tenang, tegas, rel 0:20.16–0:23.82):
> "Hendrik. Sepatu itu ditaruh di rak, bukan dilempar."

**Hendrik** (malu, menunduk, rel 0:23.92–0:27.00):
> "Maaf, Pak. Saya buru-buru."

**Pak Mul** (rel 0:27.10–0:31.50):
> "Buru-buru bukan alasan. Satu rak berantakan, semua kena imbas."

`[AKSI]` Hendrik mengangguk menyesal dan mulai berdiri untuk membereskan.

**Pak Mul** (mengangkat tangan, mempersilakan duduk lagi, rel 0:31.60–0:34.76):
> "Duduk dulu. Dosen lain sering menegur saya."

`[KAMERA]` Cut singkat ke layar HP Pak Mul: deretan chat/notifikasi lama tentang rak berantakan (3–4 bubble kecil, tidak perlu terbaca semua). Kembali ke two-shot.
`[AKSI]` Hendrik menunduk, benar-benar merasa bersalah—bukan ditakuti. Pak Mul menatapnya dengan tenang, lalu menoleh ke arah Riel & Raffi.

`[SFX]` Hening singkat sebelum beat berikutnya.

---

### B5 — Penugasan kelompok (0:34.86–1:00.40)

`[KAMERA]` Medium wide: Pak Mul berdiri, menoleh ke arah **Riel & Raffi** yang berada tak jauh dari meja PC. Hendrik masih duduk, mengangkat kepala.
`[AKSI]` Riel & Raffi menghampiri. Pak Mul mempersilakan dengan gestur terbuka (bukan menunjuk menghakimi). Fokus berpindah ke trio Hendrik–Riel–Raffi.

**Pak Mul** (tegas, hangat, rel 0:35.21–0:40.03):
> "Riel, Raffi, sini. Kelompok PSD-nya Hendrik, kan?"

**Riel** (sopan, cepat, rel 0:40.13–0:41.17):
> "Iya, Pak."

`[AKSI]` Riel & Raffi berdiri di samping Hendrik. Raffi sedikit mengangkat alis—penasaran, bukan takut. Hendrik menegakkan badan.

**Pak Mul** (hangat, menatap ketiganya, rel 0:41.27–0:45.19):
> "Ini bukan hukuman. Kelompok kalian yang saya pilih bangun sistemnya."

`[SFX]` Musik menghangat; hening kecil sebagai penegas "bukan hukuman".
`[AKSI]` Riel & Raffi bertukar pandang, lalu menatap Pak Mul. Hendrik terangkat dagunya.

**Raffi** (penasaran, rel 0:45.29–0:46.77):
> "Sistem apa, Pak?"

`[AKSI]` Muncul **mission card** melayang di samping Pak Mul, bergaya HUD (dibuat di Remotion):

> **PROYEK: Sistem Deteksi Kerapian Rak Sepatu**
> Input: kamera · Output: Rapi / Berantakan · Bebas: kamera, AI, notifikasi

**Pak Mul** (bersemangat, menunjuk rak, rel 0:46.87–0:53.95):
> "Sistem yang bisa lihat rak ini, tahu kapan berantakan. Kamera, AI, notifikasi—terserah kalian."

`[AKSI]` Riel mengangguk cepat sambil mencatat di buku/tablet; Raffi menatap rak lalu kembali ke Pak Mul; Hendrik berdiri, ekspresinya berubah dari malu menjadi tegas. `[SFX]` "ting!" kecil + sparkle.

**Hendrik** (tegas, rel 0:54.05–0:55.39):
> "Kami sanggup, Pak."

**Pak Mul** (tersenyum, mengangguk, rel 0:55.49–0:59.03):
> "Bagus. Selesaikan, mulai dari data."

`[AKSI]` Riel & Raffi mengangguk. Kamera sedikit push-in ke rak sepatu. `[MUSIK]` Nada naik (riser) mulai masuk.

**Raffi** (menatap rak, mantap, rel 0:59.15–1:00.25):
> "Mulai dari data."

---

### B6 — Transisi ke Raffi (1:00.40–1:03.90)

`[KAMERA]` Push-in cepat ke rak sepatu → fokus ke sepatu yang berantakan → sepatu memudar menjadi **grid thumbnail foto dataset** (berantakan & rapi) → scan line menyapu → match cut ke **Raffi** on-camera (footage *video latar belakang Raffi*).
`[SFX]` Whoosh + scan digital.
`[AKSI]` Raffi on-camera melanjutkan jembatan ke penjelasan.

**Raffi** (VO/TTS di atas grid → on-cam, rel 1:00.60–1:03.68):
> "Dan dari satu rak yang berantakan, dimulailah proyek ini."

`[TEKS LAYAR]` `BAB 1 — KENAPA INI PENTING` (opsional, 2 detik).

> **Catatan aset:** Raffi di skit adalah karakter animasi (TTS Edge); di akhir B6 match cut ke footage Raffi asli dari *video latar belakang Raffi* (jika tersedia; jika tidak, tetap animasi Raffi). Dialog B6 memakai file `skit_raffi_b6_l1.mp3`; pada S02 suara kembali ke audio Raffi asli.

---

## 6. Alternatif & Improvisasi

- **Baris lucu tambahan (opsional, maks. 1, wajib hitung ulang durasi):**
  - Riel (saat dipanggil): "Tim penyelamat rak, Pak?"
  - Pak Mul (hangat): "Anggap saja kalian yang dipilih, bukan yang dihukum."
  - Atau saat Hendrik menendang sepatu: "Sandal aja punya tempat, masa sepatu nggak."
- **Jika ingin lebih singkat (52 detik):** potong beat B3 (chat dosen lain) menjadi ±5 detik, ringkas 1 kalimat nasihat Pak Mul, dan/atau hapus echo Raffi "Mulai dari data." (baris `raffi_b5_l2`). Detail versi 4:55 ada di `09-timeline-dan-integrasi-skit.md`.
- **Catatan versi aktual:** dengan 16 baris TTS Edge di atas, durasi skit **63,90 dtk** (total video 5:14.90, masih dalam batas 5:15). Jangan menambah baris tanpa menghitung ulang `SKIT_TIMELINE`.
- **Jika ingin lebih dramatis:** tambahkan hening kecil saat Pak Mul melihat rak atau saat kalimat "Ini bukan hukuman."—lakukan dengan mengubah `leadInSec`/`gapAfterSec` di `skitScript.json`, lalu cek `SKIT_TIMELINE` tetap ≤64 dtk.
- **Yang jangan diubah:** Hendrik tetap mahasiswa PSD; Pak Mul kepala lab & dosen PSD; Riel & Raffi adalah anggota kelompok PSD Hendrik; penugasan adalah **kepercayaan/kesempatan, bukan hukuman**; kalimat "mulai dari data" sebagai jembatan ke Raffi.

---

## 7. Nada & Batasan (Penting)

- **Pak Mul tidak boleh digambarkan pemarah/otoriter.** "Marah" di sini adalah teguran tenang yang membuat sadar. Ia mentor, bukan antagonis.
- **Hendrik tidak boleh dipermalukan.** Ia protagonis yang melakukan kesalahan wajar dan kemudian berkembang. Jangan ada ejekan fisik, stereotip, atau dialog merendahkan.
- **Bukan hukuman:** jangan ada framing "hukuman", push-up, hukuman fisik, ancaman, dipermalukan di depan teman, atau kesan "kesannya kurang". Penugasan disampaikan dengan hangat dan tulus: *"Ini bukan hukuman. Kelompok kalian yang saya pilih bangun sistemnya."* Riel & Raffi ikut menerima tugas sebagai **kepercayaan**, bukan ikut dihukum.
- **Tidak ada kekerasan fisik.**
- **Tidak ada nama dosen nyata** kecuali sudah diizinkan. Gunakan "Dosen lain" atau nama fiktif.
- **Jangan menampilkan logo kampus/lab asli** tanpa izin; gunakan papan nama generik "LAB SISTER".
- **Representasi realistis:** pakaian sopan, latar bersih, bahasa Indonesia natural (boleh sedikit santai khas mahasiswa, tapi sopan ke dosen).

---

## 8. Casting Suara — FULL AI (TTS)

| Karakter | Sumber suara AI | Profil / arahan |
|---|---|---|
| **Hendrik** | Edge `id-ID-ArdiNeural`, `rate +10%`, pitch `+2Hz`; final voice muda ElevenLabs/Google | Pria muda/20-an, santai & agak cepat di awal; menyesal saat ditegur; tegas saat "Kami sanggup, Pak." |
| **Riel** | Edge `id-ID-ArdiNeural`, `rate +8%`, pitch `+5Hz` (fallback; final: voice pria muda berbeda) | Ceria, enerjik, cepat; sopan saat menjawab "Iya, Pak." |
| **Raffi (di skit)** | Edge `id-ID-ArdiNeural`, `rate +4%`, pitch `-1Hz` | Penasaran saat "Sistem apa, Pak?"; mantap saat "Mulai dari data."; hangat saat jembatan B6. Di S02 memakai suara Raffi asli dari *video latar belakang Raffi* |
| **Pak Mul** | Edge `id-ID-ArdiNeural`, `rate +10%`, pitch `-5Hz`; final voice pria dewasa **berbeda** (ElevenLabs/Google) | Rendah, tenang, tempo terkendali; tegas tapi hangat; **tidak membentak**; paling hangat saat "Ini bukan hukuman..." dan "Bagus." |
| **Dosen lain** | Edge `id-ID-GadisNeural`, `rate +12%`, pitch `+0Hz` | Cepat, praktis, sedikit kesal tapi sopan (1 kalimat) |

> **Catatan prototipe Edge:** belum ada voice pria Indonesia ketiga di Edge; Hendrik, Riel, Raffi, dan Pak Mul sama-sama memakai `id-ID-ArdiNeural`, dibedakan lewat rate/pitch. Untuk produksi final, pakai voice pria berbeda per karakter (ElevenLabs/Google/Azure) — lihat `11`.

**Rate disetel untuk durasi:** dengan rate di atas, total suara efektif (tanpa hening awal/akhir file) = **51,28 dtk** untuk 16 baris (file mentah 65,712 dtk). Ditambah lead/tail beat & jeda antarkalimat, timeline skit menjadi **63,90 dtk**. File MP3 Edge punya hening awal/ekor ±0,1–0,2 dtk awal dan ±0,7–1,0 dtk ekor; script TTS mengukur `speechStartSec`/`speechDurationSec`, dan Remotion memutar audio mulai `audioFromFrame` sehingga hening itu tidak memakan waktu timeline. Detail teknis: `skitTimings.ts` & `10`.

**Generate, bukan rekam:** TTS dijalankan **per kalimat** → file `audio/skit/<karakter>_<beat>_<line>.mp3`. Cek pelafalan istilah teknis (YOLO, ESP32, PSD, dll.) dan ganti teks TTS dengan ejaan fonetik bila perlu. Detail provider, profil suara, perintah, dan tips akting TTS ada di [`11-pipeline-full-ai-tts-karakter.md`](./11-pipeline-full-ai-tts-karakter.md).

---

## 9. Aset Suara & Musik Skit

| File | Isi |
|---|---|
| `audio/skit/skit_hendrik_b2_l1.mp3`, `skit_hendrik_b4_l1.mp3`, `skit_hendrik_b5_l2.mp3` | Dialog Hendrik per kalimat (TTS AI) |
| `audio/skit/skit_pakmul_b3_l1.mp3`, `skit_pakmul_b4_l1..l3.mp3`, `skit_pakmul_b5_l1..l4.mp3` | Dialog Pak Mul per kalimat (TTS AI) |
| `audio/skit/skit_riel_b5_l1.mp3` | Dialog Riel (TTS AI) |
| `audio/skit/skit_raffi_b5_l1.mp3`, `skit_raffi_b5_l2.mp3`, `skit_raffi_b6_l1.mp3` | Dialog Raffi di skit (TTS AI) |
| `audio/skit/skit_dosenlain_b3_l1.mp3` | 1 kalimat dosen lain (TTS AI) |
| `music/sfx/door.wav` | Pintu |
| `music/sfx/steps.wav` | Langkah kaki |
| `music/sfx/shoe_drop.wav` | Sepatu jatuh (2 variasi) |
| `music/sfx/phone_buzz.wav` | HP bergetar |
| `music/sfx/chat_pop.wav` | Notifikasi chat |
| `music/sfx/ui_card.wav` | Mission card muncul (opsional) |
| `music/sfx/sparkle.wav` | Aksen "ting!" / semangat (opsional) |
| `music/sfx/whoosh_scan.wav` | Transisi ke dataset |
| `music/sfx/riser.wav` | Riser menjelang Raffi |

---

## 10. Yang Perlu Dikonfirmasi

1. **Ejaan nama lab:** "Lab Sister" sudah benar? Kalau singkatan, apa kepanjangannya (untuk papan nama & subtitle)?
2. **Nama "Pak Mul":** apakah tokoh ini berdasarkan dosen nyata? Kalau iya, pastikan portrayal-nya sudah disetujui dan tetap sopan.
3. **Hendrik sebagai "pelaku":** apakah Hendrik oke dengan perannya (dengan nada ringan, bukan mempermalukan)? Kalau tidak, bisa diganti tokoh fiktif "Mahasiswa" dan Hendrik jadi narator.
4. **Riel & Raffi sebagai anggota kelompok yang dipanggil:** pastikan keduanya oke tampil sebagai karakter animasi (wajah mengacu foto) dan tidak keberatan dengan alur penugasan.
5. **Ejaan nama:** "Riel" dan "Raffi" sudah benar untuk subtitle & kredit?
6. **Foto referensi:** taruh foto Riel/Hendrik/Raffi di `video/assets/photos/` agar character sheet dari foto bisa digenerate dengan prompt `prompts/prompt-karakter-dari-foto.md`.
7. ~~Gaya visual~~ → **sudah diputuskan: full AI** (karakter & suara AI, animasi Remotion). Lihat `11-pipeline-full-ai-tts-karakter.md`.
