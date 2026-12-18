# 06 — Skenario Skit "Satu Rak, Satu Pelajaran"

> **KEPUTUSAN: FULL AI** — karakter digenerate dengan image AI, semua suara skit memakai **TTS AI** (bukan rekaman tim), animasi & compositing di Remotion. Pipeline lengkap, prompt, provider TTS, dan contoh perintah ada di [`11-pipeline-full-ai-tts-karakter.md`](./11-pipeline-full-ai-tts-karakter.md).

**Posisi di video:** setelah Cold Open + Title Card, **sebelum** penjelasan Raffi.
**Scene ID:** `S01B_Skit` • **Durasi aktual:** 63,36 dtk (1.901 frame @30fps; global 0:20–1:23.37) — anggaran ≤64 dtk agar total video tetap ≤5:15
**Format:** animasi 2D flat vector (aset AI) — detail gaya & karakter di `08-karakter-dan-aset-visual.md`
**Storyboard frame-per-frame:** lihat `07-storyboard-skit.md`

> **Catatan revisi setelah generate TTS (Edge):** naskah di bagian 5 sudah diringkas dari versi awal 126 kata/15 baris menjadi **96 kata/14 baris** agar muat dengan tempo natural. Timeline final dihitung otomatis oleh `src/data/skitTimings.ts` dari `src/data/skitAudioManifest.json` (durasi suara efektif tanpa hening awal/akhir). Total video menjadi **5:14 (9.431 frame)**.

---

## 1. Fungsi Dramatis Skit

Skit ini menggantikan sebagian besar eksposisi "latar belakang" yang tadinya diceritakan Raffi. Prinsipnya **show, don't tell**:

1. **Memperkenalkan masalah secara konkret** — rak sepatu berantakan, bukan sekadar narasi.
2. **Memperkenalkan tekanan nyata** — dosen lain sering menegur Pak Mul; masalahnya berulang, bukan insiden sekali.
3. **Memperkenalkan asal-usul proyek** — sistem ini lahir dari "hukuman" kreatif Pak Mul kepada Hendrik, bukan tugas abstrak.
4. **Menghubungkan ke penjelasan teknis** — kalimat terakhir "Mulai dari data..." langsung menyambung ke Raffi dan bab dataset.
5. **Menjaga nada ringan** — relatable, sedikit komedi, tidak menggurui, tidak mempermalukan siapa pun.

> **Pesan yang harus tertinggal di penonton:** "Oh, masalahnya sederhana tapi sering terjadi—dan solusinya harus sistemik, bukan cuma diingatkan manual."

---

## 2. Setting

| Elemen | Detail |
|---|---|
| Lokasi | **Lab Sister** (sesuai permintaan; jika "Sister" adalah singkatan, kepanjangannya bisa ditambahkan di papan nama) |
| Waktu | Pagi, ±08.10 — cahaya hangat dari jendela |
| Ruang | Pintu masuk, rak sepatu 6 slot di dekat pintu, meja PC mahasiswa, meja dosen, whiteboard "Jadwal PSD", tanaman, jam dinding |
| Detail kunci | Papan nama **LAB SISTER**, rak kayu dengan label slot `01`–`06`, sticky note miring **"TOLONG RAPIKAN SEPATU"**, sepatu putih Hendrik, sandal, sepatu formal Pak Mul |
| Mood | Hangat → sedikit tegang saat Pak Mul masuk → hangat lagi saat nasihat → bersemangat saat tantangan |

**Kontinuitas:** rak, sepatu, dan papan nama yang sama harus muncul lagi di S00 (cold open) dan S09 (penutup) agar terasa satu dunia.

---

## 3. Karakter (ringkas — detail di `08`)

| Karakter | Peran | Sifat & fungsi dramatis |
|---|---|---|
| **Hendrik** | Mahasiswa, anak PSD | Santai, buru-buru, awalnya abai; bukan nakal—hanya tidak sadar dampaknya. Berkembang dari malu → tertantang → termotivasi. |
| **Pak Mul** | Kepala Lab Sister & dosen pengampu PSD | Tegas, bijak, sedikit lelah karena sering ditegur dosen lain. Tidak pemarah; "marahnya" berupa teguran tenang yang membuat sadar. Memberi hukuman yang mendidik. |
| **Dosen lain (off-screen)** | Pemicu tekanan eksternal | Hanya suara + chat bubble. Menunjukkan bahwa masalah ini sudah berulang dan menjadi perhatian banyak pihak. |
| **Mahasiswa latar (opsional)** | Suasana lab | 2 siluet/figur tanpa dialog; lewat, duduk di PC. Membuat lab terasa hidup. |

---

## 4. Struktur Beat (aktual 63,4 detik)

> Waktu di bawah dihasilkan oleh `buildSkitTimeline()` dari `skitScript.json` + `skitAudioManifest.json`. Jika naskah/TTS diubah, regenerate dan pakai angka baru dari `skitTimings.ts`.

| Beat | Waktu (relatif skit) | Durasi | Isi | Fungsi |
|---|---:|---:|---|---|
| **B1 — Establishing** | 0:00.0–0:04.5 | 4,5 dtk | Papan nama Lab Sister, rak sepatu, pagi | Menetapkan tempat & suasana |
| **B2 — Hendrik masuk** | 0:04.5–0:11.2 | 6,7 dtk | Hendrik masuk sambil dengar musik, menendang sepatu, duduk di PC | Memperlihatkan masalah tanpa narasi |
| **B3 — Pak Mul & chat dosen lain** | 0:11.2–0:20.4 | 9,2 dtk | Pak Mul lihat rak, chat dosen lain masuk, ia menghela napas | Menunjukkan masalah berulang & tekanan |
| **B4 — Teguran & nasihat** | 0:20.4–0:36.2 | 15,9 dtk | Pak Mul menegur Hendrik dengan tenang; Hendrik malu | Konflik utama + nilai |
| **B5 — Hukuman / tantangan** | 0:36.2–0:59.9 | 23,6 dtk | "Hukumannya bukan push-up"—Hendrik harus membuat sistem | Titik balik & asal proyek |
| **B6 — Transisi ke Raffi** | 0:59.9–1:03.4 | 3,5 dtk | Push-in ke rak → grid dataset → Raffi | Menyambung ke penjelasan teknis |
| **TOTAL** | **0:00–1:03.36** | **63,36 dtk** | **1.901 frame @30fps** | **→ total video 5:14** |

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

### B2 — Hendrik masuk (0:04.5–0:11.2)

`[KAMERA]` Medium shot dari dalam lab menghadap pintu.
`[AKSI]` **Hendrik** masuk sambil memakai earphone, membawa tas ransel dan es teh. Tanpa melihat rak, ia menendang sepatu kiri—`plok!`—lalu kanan—`plok!`. Sepatu jatuh miring, satu di lantai, satu menyangkut di tepi rak. Ia berjalan santai ke meja PC.
`[SFX]` Musik dari earphone (samar), dua kali bunyi sepatu jatuh, satu "squeak" lucu, debu kecil mengepul.
`[KAMERA]` Cut ke close-up sepatu: label HUD kecil muncul **`SLOT 03 — BERANTAKAN`** (coral, berkedip 2x).

**Hendrik** (menggerutu, setengah dengar):
> "Telat lima menit doang... aman."

`[AKSI]` Ia duduk, membuka laptop, langsung membuka game/tab hiburan. Rak sepatu tetap berantakan di belakangnya.
`[MUSIK]` Beat ringan, sedikit komedi.

---

### B3 — Pak Mul & chat dosen lain (0:11.2–0:20.4)

`[KAMERA]` Cut ke pintu: **Pak Mul** masuk membawa clipboard/tablet. Ia berhenti. Pandangannya jatuh ke rak.
`[AKSI]` Close-up rak berantakan. HP Pak Mul bergetar—`bzz bzz`. Muncul **chat bubble** melayang di sampingnya:

**Dosen lain (chat, dibacakan TTS):**
> "Mul, sepatu di Lab Sister berantakan lagi 🙏 Tolong ditertibkan."

`[SFX]` Getaran HP, notifikasi chat, helaan napas Pak Mul.

`[AKSI]` Pak Mul menghela napas, memijat pelipis. Sticky note **"TOLONG RAPIKAN SEPATU"** di rak terlihat miring dan lusuh—detail kecil yang menunjukkan ini sudah lama terjadi.

**Pak Mul** (pelan, kepada diri sendiri / membalas chat):
> "Iya, Bu. Saya tangani."

`[KAMERA]` Pandangannya beralih ke Hendrik yang masih asyik di depan laptop.
`[MUSIK]` Musik sedikit menurun, memberi ruang ketegangan.

---

### B4 — Teguran & nasihat (0:20.4–0:36.2)

`[KAMERA]` Over-the-shoulder Pak Mul mendekati Hendrik. Ia mengetuk bahu Hendrik pelan.
`[AKSI]` Hendrik kaget, buru-buru menutup tab, melepas earphone. Ekspresi bersalah.

**Pak Mul** (tenang, tegas):
> "Hendrik. Sepatu itu ditaruh di rak, bukan dilempar."

**Hendrik** (malu, menunduk):
> "Maaf, Pak. Saya buru-buru."

**Pak Mul:**
> "Buru-buru bukan alasan. Satu rak berantakan, semua kena imbas."

`[AKSI]` Hendrik mengangguk menyesal dan mulai berdiri untuk membereskan.

**Pak Mul** (mengangkat tangan, mempersilakan duduk lagi):
> "Duduk dulu. Dosen lain sering menegur saya."

`[KAMERA]` Cut ke layar HP Pak Mul: deretan chat/notifikasi lama tentang rak berantakan (3–4 bubble kecil, tidak perlu terbaca semua). Kembali ke two-shot.
`[AKSI]` Hendrik menunduk, benar-benar merasa bersalah. Ekspresinya berubah dari gugup menjadi tertantang saat Pak Mul menatapnya dan mulai berpikir—bukan marah.

`[SFX]` Hening singkat (0,5–1 detik) sebelum beat berikutnya.

---

### B5 — Hukuman / tantangan (0:36.2–0:59.9)

`[KAMERA]` Close-up Pak Mul. Matanya menyipit—ide muncul. `ding!` lampu kecil/lightbulb di atas kepalanya menyala (gaya komik).
`[AKSI]` Pak Mul menunjuk Hendrik.

**Pak Mul:**
> "Kamu anak PSD, kan? Hukumannya bukan push-up, kamu yang bikin sistemnya."

**Hendrik** (kaget, menunjuk diri sendiri):
> "Sistem apa, Pak?"

`[AKSI]` Muncul **mission card** melayang di samping Pak Mul, bergaya HUD:

> **PROYEK: Sistem Deteksi Kerapian Rak Sepatu**
> Input: kamera · Output: Rapi / Berantakan · Bonus: notifikasi

**Pak Mul:**
> "Sistem yang bisa lihat rak ini, tahu kapan berantakan. Kamera, AI, notifikasi, terserah kamu."

`[AKSI]` Hendrik menelan ludah. Lalu ekspresinya berubah: dari gugup menjadi tertantang. Matanya berbinar. `[SFX]` "ting!" kecil + sparkle.

**Hendrik:**
> "Oke, Pak. Saya coba."

**Pak Mul** (tersenyum tipis, menepuk bahu Hendrik):
> "Bukan coba. Selesaikan. Mulai dari data."

`[KAMERA]` Close-up Hendrik. Ia mengangguk pelan, lalu menoleh ke rak sepatu.

**Hendrik** (pelan, penuh tekad):
> "Mulai dari data..."

`[MUSIK]` Nada naik (riser) mulai masuk.

---

### B6 — Transisi ke Raffi (0:59.9–1:03.4)

`[KAMERA]` Push-in cepat ke rak sepatu → fokus ke sepatu yang berantakan → sepatu memudar menjadi **grid thumbnail foto dataset** (berantakan & rapi) → scan line menyapu → match cut ke **Raffi** on-camera.
`[SFX]` Whoosh + scan digital.
`[AKSI]` Raffi muncul (atau VO di atas grid) mengucapkan jembatan ke penjelasan.

**Raffi** (VO/on-cam):
> "Dan dari satu rak yang berantakan, dimulailah proyek ini."

`[TEKS LAYAR]` `BAB 1 — KENAPA INI PENTING` (opsional, 2 detik).

---

## 6. Alternatif & Improvisasi

- **Baris lucu tambahan (opsional, maks. 1):**
  - Hendrik: "Sepatu kan cuma numpang lewat, Pak."
  - Pak Mul: "Justru karena cuma numpang lewat, dia harus pulang ke tempatnya."
  - Atau saat Hendrik menendang sepatu: "Sandal aja punya tempat, masa sepatu nggak."
- **Jika ingin lebih singkat (52 detik):** potong beat B3 (chat dosen lain) menjadi ±5 detik, ringkas 1 kalimat nasihat Pak Mul, dan/atau hapus baris "Oke, Pak. Saya coba." Detail versi 4:55 ada di `09-timeline-dan-integrasi-skit.md`.
- **Catatan versi aktual:** dengan 14 baris TTS Edge di atas, durasi skit 63,36 dtk (masih dalam batas total 5:14). Jangan menambah baris tanpa menghitung ulang `SKIT_TIMELINE`.
- **Jika ingin lebih dramatis:** tambahkan 2 detik hening saat Pak Mul melihat rak, dan close-up sticky note lusuh.
- **Yang jangan diubah:** Hendrik tetap mahasiswa PSD; Pak Mul kepala lab & dosen PSD; hukuman berupa membuat sistem; kalimat "mulai dari data" sebagai jembatan ke Raffi.

---

## 7. Nada & Batasan (Penting)

- **Pak Mul tidak boleh digambarkan pemarah/otoriter.** "Marah" di sini adalah teguran tenang yang membuat sadar. Ia mentor, bukan antagonis.
- **Hendrik tidak boleh dipermalukan.** Ia protagonis yang melakukan kesalahan wajar dan kemudian berkembang. Jangan ada ejekan fisik, stereotip, atau dialog merendahkan.
- **Tidak ada kekerasan fisik.** "Hukuman" adalah tantangan membangun sistem—ini justru lucu dan inspiratif.
- **Tidak ada nama dosen nyata** kecuali sudah diizinkan. Gunakan "Dosen lain" atau nama fiktif.
- **Jangan menampilkan logo kampus/lab asli** tanpa izin; gunakan papan nama generik "LAB SISTER".
- **Representasi realistis:** pakaian sopan, latar bersih, bahasa Indonesia natural (boleh sedikit santai khas mahasiswa, tapi sopan ke dosen).

---

## 8. Casting Suara — FULL AI (TTS)

| Karakter | Sumber suara AI | Profil / arahan |
|---|---|---|
| **Hendrik** | TTS AI (mis. Edge/Azure `id-ID-ArdiNeural`; atau voice muda ElevenLabs) | Pria muda/20-an, `rate +10%`, pitch `+2Hz`; santai & agak cepat di awal; menyesal saat ditegur; tegas di akhir |
| **Pak Mul** | TTS AI voice pria dewasa **berbeda** dari Hendrik (mis. ElevenLabs voice Indonesia / Google pria) | Prototipe Edge: `id-ID-ArdiNeural`, `rate +10%`, pitch `-5Hz` agar terdengar lebih rendah & tenang; tegas tapi hangat; **tidak membentak** |
| **Dosen lain** | TTS AI wanita (mis. `id-ID-GadisNeural`, `rate +12%`) | Cepat, praktis, sedikit kesal tapi sopan (1 kalimat) |
| **Raffi (transisi)** | **Disarankan tetap suara Raffi asli** (agar nyambung ke S02); atau TTS AI (`rate +4%`, pitch `-1Hz`) jika ingin full AI total | Hangat, seperti membuka cerita. Catatan: pergantian suara saat masuk S02 akan terasa jika TTS |

**Rate disetel untuk durasi:** dengan rate di atas, total suara efektif (tanpa hening awal/akhir file) = **48,84 dtk** untuk 14 baris. Ditambah lead/tail beat & jeda antarkalimat, timeline skit menjadi **63,36 dtk**. File MP3 Edge punya hening ekor ±0,8–1,0 dtk; script TTS mengukur `speechStartSec`/`speechDurationSec`, dan Remotion memutar audio mulai `audioFromFrame` sehingga hening itu tidak memakan waktu timeline. Detail teknis: `skitTimings.ts` & `10`.

**Generate, bukan rekam:** TTS dijalankan **per kalimat** → file `audio/skit/<karakter>_<beat>_<line>.mp3`. Cek pelafalan istilah teknis (YOLO, ESP32, PSD, dll.) dan ganti teks TTS dengan ejaan fonetik bila perlu. Detail provider, profil suara, perintah, dan tips akting TTS ada di [`11-pipeline-full-ai-tts-karakter.md`](./11-pipeline-full-ai-tts-karakter.md).

---

## 9. Aset Suara & Musik Skit

| File | Isi |
|---|---|
| `audio/skit/skit_hendrik_b*_l*.mp3` | Dialog Hendrik per kalimat (TTS AI) |
| `audio/skit/skit_pakmul_b*_l*.mp3` | Dialog Pak Mul per kalimat (TTS AI) |
| `audio/skit/skit_dosenlain_b3_l1.mp3` | 1 kalimat dosen lain (TTS AI) |
| `audio/skit/skit_raffi_transisi_b6_l1.mp3` | "Dan dari satu rak yang berantakan..." (Raffi asli atau TTS AI) |
| `music/sfx/door.wav` | Pintu |
| `music/sfx/steps.wav` | Langkah kaki |
| `music/sfx/shoe_drop.wav` | Sepatu jatuh (2 variasi) |
| `music/sfx/phone_buzz.wav` | HP bergetar |
| `music/sfx/chat_pop.wav` | Notifikasi chat |
| `music/sfx/lightbulb.wav` | Ide muncul |
| `music/sfx/whoosh_scan.wav` | Transisi ke dataset |
| `music/sfx/riser.wav` | Riser menjelang Raffi |

---

## 10. Yang Perlu Dikonfirmasi

1. **Ejaan nama lab:** "Lab Sister" sudah benar? Kalau singkatan, apa kepanjangannya (untuk papan nama & subtitle)?
2. **Nama "Pak Mul":** apakah tokoh ini berdasarkan dosen nyata? Kalau iya, pastikan portrayal-nya sudah disetujui dan tetap sopan.
3. **Hendrik sebagai "pelaku":** apakah Hendrik oke dengan perannya (dengan nada ringan, bukan mempermalukan)? Kalau tidak, bisa diganti tokoh fiktif "Mahasiswa" dan Hendrik jadi narator.
4. **Hukuman:** apakah frasa "hukumannya bukan push-up" oke, atau ingin lebih formal ("tugas pengganti")?
5. ~~Gaya visual~~ → **sudah diputuskan: full AI** (karakter & suara AI, animasi Remotion). Lihat `11-pipeline-full-ai-tts-karakter.md`.
