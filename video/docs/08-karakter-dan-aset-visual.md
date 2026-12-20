# 08 — Karakter & Aset Visual Skit

> **KEPUTUSAN: FULL AI.** Karakter, latar, dan properti digenerate dengan **image AI** (lalu dirapikan/dirig), semua suara memakai **TTS AI**, animasi di Remotion. Prompt lengkap, provider TTS, dan pipeline ada di [`11-pipeline-full-ai-tts-karakter.md`](./11-pipeline-full-ai-tts-karakter.md).
>
> **Karakter dari foto (20 Des):** wajah **Hendrik, Riel, Raffi** dibuat dari **foto asli** mereka agar tidak berbeda jauh — prompt siap pakai ada di [`prompts/prompt-karakter-dari-foto.md`](./prompts/prompt-karakter-dari-foto.md). **Pak Mul** tetap memakai konsep `pakmul_sheet.jpg`; latar memakai `lab_sister_bg.jpg`.
>
> **Skenario:** Pak Mul menegur Hendrik, lalu memanggil **kelompok Hendrik (Hendrik, Riel, Raffi)** dan menugaskan mereka membangun sistem — **bukan hukuman**, kesannya kepercayaan/kesempatan.

Dokumen ini menjawab: **"karakter-karakternya sebaiknya bagaimana?"** — mulai dari gaya animasi, desain tokoh, properti, sampai spesifikasi aset untuk Remotion. Durasi skit aktual 63,90 dtk / 1.917 frame (global 0:20.00–1:23.90).

---

## 1. Rekomendasi Gaya: Animasi 2D Flat Vector (Utama)

| Opsi | Deskripsi | Kelebihan | Kekurangan | Cocok jika |
|---|---|---|---|---|
| **A. Animasi 2D flat vector** ⭐ rekomendasi | Karakter & latar digambar vektor, dianimasikan di Remotion | Konsisten, bisa dikontrol penuh, cocok dengan animasi explainer, tidak perlu syuting | Perlu desain rig & animasi manual; effort menengah–tinggi | Ingin skit rapi, lucu, dan menyatu dengan animasi Remotion |
| **B. Live-action skit + overlay** | Tim berakting direkam, Remotion menimpa efek komik/HUD | Cepat syuting, autentik, ekspresi nyata | Perlu lokasi, lighting, continuity, akting; gaya bercampur dengan animasi lain | Ingin cepat & nyaman tampil di kamera |
| **C. Motion comic / semi-animasi** | Panel ilustrasi + camera pan/zoom + mouth flap terbatas | Paling cepat dari sisi animasi, tetap bergaya | Gerakan terbatas, terasa seperti komik bergerak | Waktu produksi sangat sempit |

**Keputusan:** **Opsi A — animasi 2D flat vector dengan aset AI.** Video ini sudah memakai animasi Remotion sebagai bahasa visual utama, skit 2D membuat lelucon visual (sepatu terbang, mission card, sparkle) lebih mudah, dan karakter + suara dibangkitkan AI (lihat `11`). Opsi B/C disimpan sebagai pembanding, tidak dipakai.

**Gaya visual yang disarankan:**
- Flat 2D, bentuk membulat, garis tipis gelap (2–3 px) atau tanpa outline.
- Proporsi sedikit stilasi: **5,5–6 kepala**, kepala agak besar agar ekspresif.
- Warna solid + 1 layer shadow lembut; tekstur grain halus di seluruh frame agar tidak terlalu "digital".
- Ekspresi jelas dari jarak jauh (mata & alis besar, mulut sederhana).
- Latar belakang bergaya ilustrasi bersih, bukan realistis.
- **Wajah 3 mahasiswa (Hendrik, Riel, Raffi) harus tetap mirip foto asli** (bentuk wajah, alis, mata, hidung, bibir, rambut, kacamata bila ada) — hanya gayanya yang di-flat-kan, bukan identitasnya.

---

## 2. Desain Karakter

> **Urutan tampil:** Hendrik (pelaku yang ditegur), **Riel** & **Raffi** (anggota kelompok yang dipanggil), Pak Mul (mentor). Riel & Raffi kini tokoh on-screen; Raffi sekaligus jembatan ke footage Raffi asli di S02.

### 2.1 Hendrik — Mahasiswa PSD, anggota kelompok

| Aspek | Detail |
|---|---|
| **Usia/penampilan** | 20–21 tahun, rambut hitam agak berantakan (sesuai foto — lihat `video/assets/photos/hendrik.jpg`) |
| **Pakaian** | Hoodie navy `#2B3A67` dengan tali putih, chino abu `#3F4A5A`, sneakers putih `#F2F4F8` dengan sol coral `#FF5A5F`, tas ransel mustard `#F5C451`, lanyard kartu mahasiswa |
| **Aksesori** | Earphone putih, gelas es teh, laptop 14", HP |
| **Sifat** | Santai, buru-buru, sedikit cuek—tapi bukan nakal. Malu saat ditegur, lalu terangkat saat kelompoknya dipercaya. |
| **Fungsi dramatis** | "Pelaku" yang relatable; penonton melihat dirinya sendiri. Perkembangannya: abai → malu → menerima tanggung jawab bersama ("Kami sanggup, Pak."). |
| **Warna aksen** | Navy + mustard; **coral hanya pada sol sepatu** (petunjuk visual "berantakan") |
| **Suara** | Ceria, tempo agak cepat; menurun & pelan saat malu; tegas saat "Kami sanggup, Pak." |

**Ekspresi wajib:**
1. **Santai** — mata setengah tertutup, senyum kecil.
2. **Kaget** — mata besar, mulut "O", keringat kecil.
3. **Malu** — alis naik, mata melihat ke bawah, pipi blush.
4. **Gugup** — senyum canggung, keringat, tangan menggaruk kepala.
5. **Tegas/termotivasi** — alis turun, mata fokus, mulut lurus, sparkle kecil.
6. **Bingung/berpikir** — kepala miring, tanda tanya.

**Pose penting:** berjalan santai (earphone), menendang sepatu, duduk di kursi putar, kaget menutup laptop, menunduk saat ditegur, menegakkan badan saat dipanggil, berkata "Kami sanggup, Pak.", menoleh ke rak.

---

### 2.2 Riel — Mahasiswa PSD, anggota kelompok Hendrik ⭐ baru

| Aspek | Detail |
|---|---|
| **Usia/penampilan** | 20–21 tahun, postur sedang; rambut, wajah, kacamata/jidat sesuai foto `video/assets/photos/riel.jpg` |
| **Pakaian** | Jaket kasual teal `#2F7F86` di atas kaos putih, chino charcoal `#334155`, sneakers putih dengan aksen teal `#2DD4A7`, membawa buku catatan/tablet kecil |
| **Aksesori** | Buku catatan/tablet, tas selempang tipis (opsional), pulpen |
| **Sifat** | Ceria, cepat paham, enerjik; sopan saat menjawab dosen, langsung siap saat tahu tugasnya |
| **Fungsi dramatis** | Anggota kelompok yang menjawab "Iya, Pak." dan menunjukkan bahwa penugasan disambut dengan antusias, bukan ketakutan |
| **Warna aksen** | Teal `#2F7F86` / `#2DD4A7` + putih; membawa energi "solusi/rapi" |
| **Suara** | Pria muda ceria, tempo cepat; jawaban pendek dan sopan |

**Ekspresi wajib:**
1. **Netral/sopan** — senyum tipis, mata ramah.
2. **Kaget/terkejut** — alis naik saat dipanggil.
3. **Penasaran/berpikir** — kepala sedikit miring, mendengarkan.
4. **Semangat** — mata berbinar, senyum lebar.
5. **Tegas/siap** — mengangguk mantap, catat di buku.
6. **Gugup ringan** — keringat kecil (opsional, untuk variasi).

**Pose penting:** menghampiri saat dipanggil (datang dari kanan), menjawab "Iya, Pak.", berdiri di samping Hendrik, mengangguk cepat, mencatat di buku/tablet, tersenyum saat tahu tugasnya.

---

### 2.3 Raffi — Mahasiswa PSD, anggota kelompok Hendrik ⭐ baru

| Aspek | Detail |
|---|---|
| **Usia/penampilan** | 20–21 tahun, postur sedang; rambut, bentuk wajah, kacamata/jidat sesuai foto `video/assets/photos/raffi.jpg` |
| **Pakaian** | Overshirt kasual mustard/ochre `#E0A33E` di atas kaos putih, chino navy gelap `#1F2937`, sneakers putih dengan aksen navy, membawa folder/laptop sleeve |
| **Aksesori** | Folder/laptop sleeve, jam tangan sederhana (opsional) |
| **Sifat** | Penasaran, hangat, analitis; berani bertanya "Sistem apa, Pak?", lalu mantap "Mulai dari data." |
| **Fungsi dramatis** | Anggota kelompok yang mempertanyakan detail tugas (bukan menolak) lalu menjadi jembatan ke penjelasan Raffi asli — match cut di akhir skit |
| **Warna aksen** | Mustard `#E0A33E` + navy `#1F2937`; hangat & penasaran |
| **Suara** | Pria muda hangat, tempo sedang; nada tanya naik saat "Sistem apa, Pak?"; mantap di "Mulai dari data." |

**Ekspresi wajib:**
1. **Netral/penasaran** — alis sedikit terangkat.
2. **Kaget** — mata membesar saat dipanggil.
3. **Curious** — kepala miring, menunjuk/bertanya.
4. **Senyum hangat** — senyum ramah.
5. **Tegas/mantap** — alis turun, menatap rak.
6. **Berpikir** — tangan di dagu, mata ke atas.

**Pose penting:** menghampiri saat dipanggil, bertanya "Sistem apa, Pak?" (tangan sedikit terangkat), menatap rak, mengangguk, "Mulai dari data.", close-up match cut ke Raffi asli.

---

### 2.4 Pak Mul — Kepala Lab & Dosen PSD

| Aspek | Detail |
|---|---|
| **Usia/penampilan** | 45–50 tahun, tinggi sedang, rambut rapi dengan sedikit uban di pelipis, kacamata bulat/persegi, kumis tipis (opsional) |
| **Pakaian** | Kemeja batik navy `#1E3A5F` dengan motif garis/grid halus (nods ke motif rak) aksen teal `#2DD4A7` & kuning `#F5C451`, celana hitam `#1F2937`, sepatu cokelat `#6B4F3A`, jam tangan, membawa clipboard/tablet |
| **Aksesori** | Kacamata, clipboard kayu/tablet, ponsel, pulpen di saku |
| **Sifat** | Tegas, bijak, tenang, sedikit lelah karena masalah berulang. Tidak pemarah; tegurannya membuat sadar, bukan takut. |
| **Fungsi dramatis** | Mentor & pemicu proyek. **Penugasan** yang ia berikan kepada kelompok Hendrik adalah bentuk **kepercayaan/kesempatan**, bukan hukuman. |
| **Warna aksen** | Navy batik + teal; hangat & berwibawa |
| **Suara** | Rendah, lambat, artikulasi jelas; hangat saat "Ini bukan hukuman..."; **tidak pernah membentak** |

**Ekspresi wajib:**
1. **Netral/tegas** — alis lurus, mulut datar.
2. **Kecewa/lelah** — mata menutup, helaan napas, tangan ke pelipis.
3. **Menegur** — alis turun sedikit, mata fokus, mulut terbuka tenang.
4. **Berpikir** — mata ke samping, tangan di dagu.
5. **Hangat/memberi kepercayaan** — senyum lembut, gestur terbuka.
6. **Bangga** — senyum mantap, mengangguk, menepuk bahu (opsional).

**Pose penting:** masuk membawa clipboard, berhenti melihat rak, menghela napas, mengetuk bahu, menepuk bahu ringan, menoleh ke Riel & Raffi, gestur terbuka mempersilakan, menunjuk rak, menunjuk mission card, mengangguk bangga.

---

### 2.5 Dosen Lain (Off-screen / Chat)

| Aspek | Detail |
|---|---|
| **Kemunculan** | Hanya suara + chat bubble. Tidak perlu desain penuh. |
| **Suara** | Perempuan/cepat/praktis (atau disesuaikan); nada sedikit kesal tapi sopan |
| **Dialog** | "Mul, sepatu di Lab Sister berantakan lagi. Tolong ditertibkan." |
| **Fungsi** | Menunjukkan tekanan eksternal & masalah berulang tanpa menambah adegan |
| **Catatan** | Jangan gunakan nama dosen nyata tanpa izin; gunakan "Dosen lain" atau nama fiktif |

### 2.6 Mahasiswa Latar (Opsional)

- 2 figur tanpa dialog: satu berjalan lewat membawa laptop, satu duduk di PC.
- Warna desaturasi (`#94A3B8`), tanpa detail wajah, agar fokus tetap ke empat karakter utama.
- Bisa juga berupa siluet di balik jendela/koridor.

---

## 3. Palet & Token Visual

```ts
export const skitTheme = {
  // Karakter
  hendrik: {
    hoodie: '#2B3A67',
    hoodieShadow: '#1F2B4D',
    pants: '#3F4A5A',
    skin: '#D9A066',
    hair: '#1B1B1F',
    sneaker: '#F2F4F8',
    sole: '#FF5A5F',
    backpack: '#F5C451',
  },
  riel: {
    jacket: '#2F7F86',
    jacketShadow: '#225E63',
    shirt: '#F2F4F8',
    pants: '#334155',
    sneaker: '#F2F4F8',
    sneakerAccent: '#2DD4A7',
    notebook: '#F5C451',
  },
  raffi: {
    overshirt: '#E0A33E',
    overshirtShadow: '#B57F2A',
    shirt: '#F2F4F8',
    pants: '#1F2937',
    sneaker: '#F2F4F8',
    sneakerAccent: '#1F2937',
    folder: '#3F4A5A',
  },
  pakMul: {
    batik: '#1E3A5F',
    batikMotif: '#2DD4A7',
    batikAccent: '#F5C451',
    pants: '#1F2937',
    skin: '#C98B5E',
    hair: '#2A2A2E',
    gray: '#9CA3AF',
    shoe: '#6B4F3A',
  },
  lab: {
    wall: '#EDE7DC',
    floor: '#CBD5E1',
    rackWood: '#8B5E3C',
    rackSlot: '#2DD4A7',
    windowLight: '#FFE8B0',
    plant: '#4ADE80',
    pc: '#1E293B',
    whiteboard: '#F8FAFC',
  },
  accent: {
    messy: '#FF5A5F',
    neat: '#2DD4A7',
    warning: '#F5C451',
    text: '#F4F6FA',
    muted: '#94A3B8',
  },
} as const;
```

**Aturan warna:**
- Coral **hanya** untuk hal berantakan/konflik (sepatu, label `BERANTAKAN`, chat masalah).
- Teal untuk rapi/solusi (slot rak, label `RAPI`, sistem) — sekaligus aksen Riel.
- Kuning untuk perhatian/ide/angka penting — tas Hendrik & overshirt Raffi.
- Hindari terlalu banyak warna dalam satu frame; maksimal 3 warna aksen.
- Warna kulit/rambut tiap karakter diambil dari foto referensi agar mirip aslinya.

---

## 4. Environment & Properti

### Lab Sister
| Elemen | Deskripsi visual |
|---|---|
| Pintu | Kayu/putih dengan jendela kecil, papan nama **LAB SISTER** di atas, handle logam |
| Rak sepatu | 6 slot (2 baris × 3), kayu `#8B5E3C`, label slot `01`–`06` teal, sepatu & sandal bervariasi |
| Meja PC | 2–3 unit, monitor gelap, keyboard, mouse, kursi putar |
| Meja dosen | Lebih besar, ada laptop, buku, tanaman kecil, cangkir |
| Whiteboard | Tulisan "Jadwal PSD" + jadwal kotak-kotak (tidak perlu terbaca) |
| Jendela | Cahaya pagi hangat, tirai tipis, tanaman |
| Detail | Jam dinding 08.10, sticky note miring **"TOLONG RAPIKAN SEPATU"**, tempat sampah, kabel rapi |

### Properti Cerita
- Sepatu putih Hendrik (2 buah) — properti utama, harus konsisten.
- Es teh plastik + sedotan.
- Earphone putih.
- Tas ransel mustard (Hendrik).
- Buku catatan/tablet (Riel), folder/laptop sleeve (Raffi).
- Laptop + sticky note di layar.
- Clipboard/tablet Pak Mul.
- HP dengan chat bubble (dosen lain + chat lama).
- **Mission card HUD** (`PROYEK: Sistem Deteksi Kerapian Rak Sepatu`).
- Lightbulb/sparkle ide (opsional).
- Kursi putar.

### Penamaan file aset

```text
video/public/skit/
├── characters/
│   ├── hendrik/hendrik_neutral.png, hendrik_shock.png, ... (dari foto)
│   ├── riel/riel_neutral.png, riel_kaget.png, ...          (dari foto)
│   ├── raffi/raffi_neutral.png, raffi_kaget.png, ...       (dari foto)
│   ├── pakmul/pakmul_neutral.png, pakmul_sigh.png, ...
│   └── rig/hendrik_parts.svg, riel_parts.svg, raffi_parts.svg, pakmul_parts.svg
├── backgrounds/
│   ├── lab_wide.png            # dari lab_sister_bg.jpg (tanpa teks)
│   ├── lab_rack_closeup.png
│   ├── lab_desk.png
│   └── corridor_door.png
├── props/
│   ├── rack.png
│   ├── shoes_white_pair.png
│   ├── phone_chat.png
│   ├── mission_card.png        # bingkai kartu; teks di Remotion
│   ├── lightbulb.png
│   └── sticky_note.png
└── fx/
    ├── speed_lines.svg
    ├── sparkle.svg
    ├── sweat_drop.svg
    └── dust_puff.svg
```

---

## 5. Spesifikasi Rig & Ekspor untuk Remotion

Agar karakter bisa dianimasikan (bukan sekadar gambar diam), ekspor **layer terpisah**:

```text
<karakter>_parts.svg
├── shadow
├── leg_back
├── arm_back
├── torso
├── head
│   ├── hair_back
│   ├── face
│   ├── eye_l / eye_r (bisa blink)
│   ├── brow_l / brow_r
│   ├── mouth (beberapa bentuk)
│   └── hair_front
├── leg_front
└── arm_front
```

**Rekomendasi teknis:**
- **SVG layer** dengan `id` jelas (`head`, `eye_l`, `mouth`, `arm_front`, dst.) → diimpor sebagai React component (mis. `svgr`) atau ditempatkan sebagai `<Img>` dan dianimasikan per grup dengan CSS transform.
- **PNG transparan @2x** (3840×2160 canvas) sebagai alternatif jika SVG terlalu rumit; ekspor tiap bagian terpisah.
- **Anchor/pivot:** tentukan titik putar untuk kepala, lengan atas, lengan bawah, kaki atas, kaki bawah; dokumentasikan di file `rig.json` atau komentar komponen.
- **Mouth shapes:** minimal `M` (tertutup), `A`, `E`, `I`, `O`, `U`; bisa 4 saja (`closed`, `small`, `wide`, `round`).
- **Blink:** 2 frame mata tertutup + 1 frame setengah, loop acak tiap 3–5 detik.
- **Walk cycle:** 8–12 frame loop; body bob 2 px; lengan berlawanan dengan kaki.
- **Ukuran karakter di frame:** medium shot ± 65–75% tinggi frame; full body ± 85%.
- **Konsistensi:** semua aset 1920×1080 (atau 3840×2160 untuk @2x), warna dari token di atas, tanpa bayangan tajam.

### 5.1 Alur Kerja Generate Aset dengan AI

1. **Siapkan foto referensi** (minimal 1 foto per orang, wajah jelas & cahaya cukup) di:
   ```text
   video/assets/photos/
   ├── hendrik.jpg
   ├── riel.jpg
   └── raffi.jpg
   ```
   (saat ini foto belum ada di repo — lihat catatan realitas di bawah).
2. **Generate character sheet dari foto** dengan tool image AI bermode **edit/reference photo**: lampirkan foto + prompt [`prompts/prompt-karakter-dari-foto.md`](./prompts/prompt-karakter-dari-foto.md). Minta **full-body di kiri + 6 headshot ekspresi (grid 2×3) di kanan, latar polos `#F4F6FA`, tanpa teks/logo**. Wajah harus tetap mirip foto; kalau meleset, ulangi dengan menambahkan ciri spesifik dari foto.
3. **Pak Mul & latar** memakai konsep yang sudah ada: `pakmul_sheet.jpg`, `lab_sister_bg.jpg` (opsional regenerate dengan gaya yang sama).
4. **Pilih hasil paling konsisten**, simpan dengan nama di bagian 6 (`video/assets/concepts/`), lalu **crop** tiap karakter ke `video/public/skit/characters/<nama>/`.
5. **Teks & UI jangan digenerate AI** — papan nama "LAB SISTER", chat bubble, mission card, HUD, jam, sticky note tulisan, label slot dibuat di Remotion (HTML/CSS/SVG) agar tajam dan bisa diubah.
6. **Bersihkan**: hapus latar (background removal), rapikan garis/warna dengan palet di atas bila perlu.
7. **Pisahkan layer** (kepala, mata, mulut, lengan, kaki, tubuh) → vector trace ke SVG atau cutout PNG transparan @2x.
8. **Rig** sesuai `rig.json` & pivot di atas; buat mouth shapes + blink manual dari wajah dasar agar konsisten.
9. **Latar & properti** pendukung digenerate terpisah dengan komposisi 16:9; simpan prompt + seed di `video/docs/prompts/`.

> **Catatan realitas (20 Des):** tool image AI internal belum bisa dipakai (gagal `Invalid credential`). Saat ini tersedia 3 gambar konsep lama di `video/assets/concepts/`: `hendrik_sheet.jpg` (versi 1, akan diganti dari foto), `pakmul_sheet.jpg` (dipakai), `lab_sister_bg.jpg` (dipakai). Character sheet baru dari foto (`hendrik_v2_sheet.jpg`, `riel_sheet.jpg`, `raffi_sheet.jpg`) **dibuat lewat tool image AI milik user** dengan melampirkan foto; prompt sudah siap. Detail + aturan: `prompts/prompt-karakter-dari-foto.md`.

---

## 6. Arahan Suara — FULL AI (TTS)

Profil Edge yang dipakai generate aktual (**16 baris / 101 kata, 51,28 dtk suara efektif → timeline skit 63,90 dtk / 1.917 frame**):

| Karakter | Sumber suara AI | Arahan |
|---|---|---|
| Hendrik | TTS AI pria muda (Edge `id-ID-ArdiNeural`, `rate +10%`, pitch `+2Hz`; final bisa voice muda ElevenLabs) | Natural, seperti bicara ke teman; agak cepat di awal; menyesal saat ditegur; tegas di akhir ("Kami sanggup, Pak.") |
| Riel | Edge `id-ID-ArdiNeural`, `rate +8%`, pitch `+5Hz` (fallback; final voice pria muda berbeda) | Ceria, enerjik, cepat, sopan saat menjawab "Iya, Pak." |
| Raffi (di skit) | Edge `id-ID-ArdiNeural`, `rate +4%`, pitch `−1Hz` | Penasaran ("Sistem apa, Pak?"), mantap ("Mulai dari data."), hangat saat jembatan B6 |
| Pak Mul | Prototipe Edge `id-ID-ArdiNeural` dengan `rate +10%`, pitch `−5Hz`; final ganti TTS pria dewasa **berbeda** (ElevenLabs/Google voice pria) | Rendah, tenang, tempo terkendali; tegas tanpa membentak; hangat saat "Ini bukan hukuman..." dan "Bagus." |
| Dosen lain | TTS AI wanita (Edge `id-ID-GadisNeural`, `rate +12%`) | Cepat, praktis, sedikit kesal tapi sopan |

> **Catatan prototipe:** Hendrik, Riel, Raffi, dan Pak Mul masih memakai voice Edge yang sama (`id-ID-ArdiNeural`) karena keterbatasan pilihan suara Indonesia di Edge; pembedanya rate/pitch. Untuk produksi final wajib ganti tiap karakter ke voice berbeda (lihat `11`).

**Tips TTS (bukan rekaman):**
- Generate **per kalimat**; simpan `audio/skit/skit_<karakter>_<beat>_<line>.mp3`.
- Pakai **satu voice ID per karakter** untuk seluruh skit; jangan ganti provider di tengah.
- Ganti ejaan istilah teknis di teks TTS bila salah lafal (lihat kamus di `11` bagian 4).
- Beri arahan emosi lewat instruksi gaya/SSML, bukan pitch-shift ekstrem.
- Cek lisensi provider & jangan clone suara orang nyata tanpa izin.

Pipeline, contoh perintah, dan perbandingan provider: [`11-pipeline-full-ai-tts-karakter.md`](./11-pipeline-full-ai-tts-karakter.md).

---

## 7. Do & Don't

**Do:**
- Buat karakter terasa seperti orang Indonesia: nama, pakaian, gestur, bahasa.
- Pertahankan wajah Hendrik, Riel, Raffi agar tetap mirip foto asli (bentuk wajah, rambut, kacamata, jidat/kumis bila ada).
- Pertahankan warna & bentuk konsisten di semua shot.
- Beri ekspresi berlebihan sedikit (animasi butuh terbaca dari jauh).
- Tunjukkan emosi lewat mata & alis, bukan hanya mulut.
- Gunakan properti cerita (sepatu, sticky note, chat, mission card) untuk menyampaikan informasi tanpa dialog.
- Tunjukkan penugasan sebagai **kepercayaan**: gestur terbuka, senyum hangat, trio yang bersemangat.

**Don't:**
- Jangan menampilkan adegan **hukuman**: push-up, berlutut, ancaman, dipermalukan, ditertawakan, atau framing "kesannya kurang" pada Hendrik/kelompoknya.
- Jangan membuat Pak Mul terlihat kejam/otoriter atau Hendrik terlihat bodoh.
- Jangan meniru wajah/identitas nyata secara berlebihan tanpa izin; foto hanya dipakai sebagai acuan ilustrasi karakter yang sudah disetujui pemiliknya.
- Jangan memakai logo kampus/lab asli tanpa izin.
- Jangan memakai lebih dari 3 font/warna aksen per scene.
- Jangan menaruh detail kecil yang tidak terbaca di 1080p (mis. teks chat terlalu panjang).

---

## 8. Checklist Aset Karakter

- [ ] Foto referensi Riel, Hendrik, Raffi ada di `video/assets/photos/`
- [ ] Character sheet **Hendrik v2** dari foto (`hendrik_v2_sheet.jpg`) — full body + 6 ekspresi
- [ ] Character sheet **Riel** dari foto (`riel_sheet.jpg`) — full body + 6 ekspresi
- [ ] Character sheet **Raffi** dari foto (`raffi_sheet.jpg`) — full body + 6 ekspresi
- [ ] Character sheet **Pak Mul** final (`pakmul_sheet.jpg` sudah ada; opsional refresh gaya)
- [ ] Sheet dipilih & dirapikan (wajah tidak berubah jauh dari foto; tidak ada teks/logo asing)
- [ ] Rig layer 4 karakter (Hendrik, Riel, Raffi, Pak Mul) — SVG/PNG terpisah di `video/public/skit/characters/`
- [ ] Mouth shapes & blink frames per karakter
- [ ] Background Lab Sister (wide, rack close-up, meja, koridor)
- [ ] Props: rak, sepatu, HP/chat, mission card, sparkle/lightbulb, sticky note, clipboard, laptop, es teh, earphone, buku catatan, folder
- [ ] FX: speed lines, sparkle, sweat drop, dust puff, scan line
- [ ] Semua aset diberi nama sesuai struktur di atas
- [ ] Review konsistensi warna dengan `theme.ts` video utama
