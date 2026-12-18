# 08 — Karakter & Aset Visual Skit

> **KEPUTUSAN: FULL AI.** Karakter, latar, dan properti digenerate dengan **image AI** (lalu dirapikan/dirig), semua suara memakai **TTS AI**, animasi di Remotion. Prompt lengkap, provider TTS, dan pipeline ada di [`11-pipeline-full-ai-tts-karakter.md`](./11-pipeline-full-ai-tts-karakter.md).

Dokumen ini menjawab: **"karakter-karakternya sebaiknya bagaimana?"** — mulai dari gaya animasi, desain tokoh, properti, sampai spesifikasi aset untuk Remotion.

---

## 1. Rekomendasi Gaya: Animasi 2D Flat Vector (Utama)

| Opsi | Deskripsi | Kelebihan | Kekurangan | Cocok jika |
|---|---|---|---|---|
| **A. Animasi 2D flat vector** ⭐ rekomendasi | Karakter & latar digambar vektor, dianimasikan di Remotion | Konsisten, bisa dikontrol penuh, cocok dengan animasi explainer, tidak perlu syuting | Perlu desain rig & animasi manual; effort menengah–tinggi | Ingin skit rapi, lucu, dan menyatu dengan animasi Remotion |
| **B. Live-action skit + overlay** | Tim berakting direkam, Remotion menimpa efek komik/HUD | Cepat syuting, autentik, ekspresi nyata | Perlu lokasi, lighting, continuity, akting; gaya bercampur dengan animasi lain | Ingin cepat & nyaman tampil di kamera |
| **C. Motion comic / semi-animasi** | Panel ilustrasi + camera pan/zoom + mouth flap terbatas | Paling cepat dari sisi animasi, tetap bergaya | Gerakan terbatas, terasa seperti komik bergerak | Waktu produksi sangat sempit |

**Keputusan:** **Opsi A — animasi 2D flat vector dengan aset AI.** Video ini sudah memakai animasi Remotion sebagai bahasa visual utama, skit 2D membuat lelucon visual (sepatu terbang, lightbulb, mission card) lebih mudah, dan karakter + suara dibangkitkan AI (lihat `11`). Opsi B/C disimpan sebagai pembanding, tidak dipakai.

**Gaya visual yang disarankan:**
- Flat 2D, bentuk membulat, garis tipis gelap (2–3 px) atau tanpa outline.
- Proporsi sedikit stilasi: **5,5–6 kepala**, kepala agak besar agar ekspresif.
- Warna solid + 1 layer shadow lembut; tekstur grain halus di seluruh frame agar tidak terlalu "digital".
- Ekspresi jelas dari jarak jauh (mata & alis besar, mulut sederhana).
- Latar belakang bergaya ilustrasi bersih, bukan realistis.

---

## 2. Desain Karakter

### 2.1 Hendrik — Mahasiswa PSD

| Aspek | Detail |
|---|---|
| **Usia/penampilan** | 20–21 tahun, tinggi kurus, rambut hitam agak berantakan, tanpa kacamata (atau pakai kacamata jika akrab dengan aslinya) |
| **Pakaian** | Hoodie navy `#2B3A67` dengan tali putih, chino abu `#3F4A5A`, sneakers putih `#F2F4F8` dengan sol coral `#FF5A5F`, tas ransel mustard `#F5C451`, lanyard kartu mahasiswa |
| **Aksesori** | Earphone putih, gelas es teh, laptop 14", HP |
| **Sifat** | Santai, buru-buru, sedikit cuek—tapi bukan nakal. Cepat belajar dan bangga dengan pekerjaannya. |
| **Fungsi dramatis** | "Pelaku" yang relatable; penonton melihat dirinya sendiri. Perkembangannya: abai → malu → tertantang → termotivasi. |
| **Warna aksen** | Navy + mustard; **coral hanya pada sol sepatu** (petunjuk visual "berantakan") |
| **Suara** | Ceria, tempo agak cepat; menurun & pelan saat malu; tegas saat menerima tantangan |

**Ekspresi wajib:**
1. **Santai** — mata setengah tertutup, senyum kecil.
2. **Kaget** — mata besar, mulut "O", keringat kecil.
3. **Malu** — alis naik, mata melihat ke bawah, pipi blush.
4. **Gugup** — senyum canggung, keringat, tangan menggaruk kepala.
5. **Tegas/termotivasi** — alis turun, mata fokus, mulut lurus, sparkle kecil.
6. **Bingung** — kepala miring, tanda tanya.

**Pose penting:** berjalan santai (earphone), menendang sepatu, duduk di kursi putar, kaget menutup laptop, menunjuk diri sendiri, mengangguk, menoleh ke rak.

---

### 2.2 Pak Mul — Kepala Lab & Dosen PSD

| Aspek | Detail |
|---|---|
| **Usia/penampilan** | 45–50 tahun, tinggi sedang, rambut rapi dengan sedikit uban di pelipis, kacamata hitam bulat/persegi, kumis tipis (opsional) |
| **Pakaian** | Kemeja batik navy `#1E3A5F` dengan motif garis/grid halus (nods ke motif rak) aksen teal `#2DD4A7` & kuning `#F5C451`, celana hitam `#1F2937`, sepatu cokelat `#6B4F3A`, jam tangan, membawa clipboard/tablet |
| **Aksesori** | Kacamata, clipboard kayu/tablet, ponsel, pulpen di saku |
| **Sifat** | Tegas, bijak, tenang, sedikit lelah karena masalah berulang. Tidak pemarah; tegurannya membuat sadar, bukan takut. |
| **Fungsi dramatis** | Mentor & pemicu proyek. "Hukuman" yang ia berikan sebenarnya bentuk kepercayaan. |
| **Warna aksen** | Navy batik + teal; hangat & berwibawa |
| **Suara** | Rendah, lambat, artikulasi jelas; hangat di akhir; **tidak pernah membentak** |

**Ekspresi wajib:**
1. **Netral/tegas** — alis lurus, mulut datar.
2. **Kecewa/lelah** — mata menutup, helaan napas, tangan ke pelipis.
3. **Menegur** — alis turun sedikit, mata fokus, mulut terbuka tenang.
4. **Berpikir** — mata ke samping, tangan di dagu.
5. **Ide** — mata terbuka, lightbulb, senyum tipis.
6. **Bangga/hangat** — senyum lembut, tangan di bahu.

**Pose penting:** masuk membawa clipboard, berhenti melihat rak, menghela napas, mengetuk bahu, menunjuk rak, menunjukkan HP, menepuk bahu, tersenyum.

---

### 2.3 Dosen Lain (Off-screen / Chat)

| Aspek | Detail |
|---|---|
| **Kemunculan** | Hanya suara + chat bubble. Tidak perlu desain penuh. |
| **Suara** | Perempuan/cepat/praktis (atau disesuaikan); nada sedikit kesal tapi sopan |
| **Dialog** | "Mul, sepatu di Lab Sister berantakan lagi 🙏 Tolong ditertibkan." |
| **Fungsi** | Menunjukkan tekanan eksternal & masalah berulang tanpa menambah adegan |
| **Catatan** | Jangan gunakan nama dosen nyata tanpa izin; gunakan "Dosen lain" atau nama fiktif |

### 2.4 Mahasiswa Latar (Opsional)

- 2 figur tanpa dialog: satu berjalan lewat membawa laptop, satu duduk di PC.
- Warna desaturasi (`#94A3B8`), tanpa detail wajah, agar fokus tetap ke Hendrik & Pak Mul.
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
- Teal untuk rapi/solusi (slot rak, label `RAPI`, sistem).
- Kuning untuk perhatian/ide/angka penting.
- Hindari terlalu banyak warna dalam satu frame; maksimal 3 warna aksen.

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
- Tas ransel mustard.
- Laptop + sticky note di layar.
- Clipboard/tablet Pak Mul.
- HP dengan chat bubble.
- Mission card HUD.
- Lightbulb ide.
- Kursi putar.

### Penamaan file aset

```text
video/public/skit/
├── characters/
│   ├── hendrik/hendrik_neutral.svg, hendrik_shock.svg, ...
│   ├── pakmul/pakmul_neutral.svg, pakmul_sigh.svg, ...
│   └── rig/hendrik_parts.svg, pakmul_parts.svg   # layer terpisah untuk animasi
├── backgrounds/
│   ├── lab_wide.svg
│   ├── lab_rack_closeup.svg
│   ├── lab_desk.svg
│   └── corridor_door.svg
├── props/
│   ├── rack.svg
│   ├── shoes_white_pair.svg
│   ├── phone_chat.svg
│   ├── mission_card.svg
│   ├── lightbulb.svg
│   └── sticky_note.svg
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
hendrik_parts.svg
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

### 5.1 Generate Aset dengan AI (alur kerja)

1. **Generate character sheet** (Hendrik & Pak Mul) dengan image AI — prompt ada di `11` bagian 7. Minta: full-body, latar polos, gaya flat vector konsisten, **tanpa teks/logo**.
2. **Pilih hasil paling konsisten**, jadikan **referensi** untuk generate ekspresi/shot berikutnya (pakai fitur reference/character/seed bila tersedia).
3. **Teks & UI jangan digenerate AI** — papan nama "LAB SISTER", chat bubble, mission card, HUD dibuat di Remotion (HTML/CSS/SVG) agar tajam dan bisa diubah.
4. **Bersihkan**: hapus latar (background removal), rapikan garis/warna dengan palet di atas bila perlu.
5. **Pisahkan layer** (kepala, mata, mulut, lengan, kaki, tubuh) → vector trace ke SVG atau cutout PNG transparan @2x.
6. **Rig** sesuai `rig.json` & pivot di atas; buat mouth shapes + blink manual dari wajah dasar agar konsisten.
7. **Latar Lab Sister & properti** digenerate terpisah dengan komposisi 16:9; simpan prompt + seed di `video/docs/prompts/`.

> **Catatan realitas:** image AI belum bisa langsung menghasilkan rig siap-animasi. Pemisahan layer & perapian tetap semi-manual. Untuk skit 63,36 detik ini, itu sepadan dengan kontrol yang didapat. Detail lengkap + prompt ada di `11-pipeline-full-ai-tts-karakter.md` (status: aset image AI belum tergenerate—kredensial; prompt siap di bagian 7).

---

## 6. Arahan Suara — FULL AI (TTS)

Profil Edge yang dipakai generate aktual (14 baris, 48,84 dtk suara efektif → timeline skit 63,36 dtk):

| Karakter | Sumber suara AI | Arahan |
|---|---|---|
| Hendrik | TTS AI pria muda (Edge `id-ID-ArdiNeural`, `rate +10%`, pitch `+2Hz`; final bisa voice muda ElevenLabs) | Natural, seperti bicara ke teman; agak cepat di awal; menyesal saat ditegur; tegas di akhir |
| Pak Mul | Prototipe Edge `id-ID-ArdiNeural` dengan `rate +10%`, pitch `−5Hz`; final ganti TTS pria dewasa **berbeda** (ElevenLabs/Google voice pria) | Rendah, tenang, tempo terkendali; tegas tanpa membentak; hangat di akhir |
| Dosen lain | TTS AI wanita (Edge `id-ID-GadisNeural`, `rate +12%`) | Cepat, praktis, sedikit kesal tapi sopan |
| Raffi transisi | Disarankan tetap suara Raffi asli; atau TTS AI (`id-ID-ArdiNeural`, `rate +4%`, pitch `−1Hz`) jika full AI total | Hangat, seperti membuka cerita |

> **Catatan prototipe:** Hendrik & Pak Mul masih memakai voice Edge yang sama (`id-ID-ArdiNeural`) karena keterbatasan pilihan suara Indonesia di Edge; pembeda utamanya pitch (`+2Hz` vs `−5Hz`). Untuk produksi final wajib ganti Pak Mul ke voice pria dewasa yang berbeda (lihat `11`).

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
- Pertahankan warna & bentuk konsisten di semua shot.
- Beri ekspresi berlebihan sedikit (animasi butuh terbaca dari jauh).
- Tunjukkan emosi lewat mata & alis, bukan hanya mulut.
- Gunakan properti cerita (sepatu, sticky note, chat) untuk menyampaikan informasi tanpa dialog.

**Don't:**
- Jangan meniru wajah/identitas nyata secara berlebihan tanpa izin.
- Jangan memakai logo kampus/lab asli tanpa izin.
- Jangan membuat Pak Mul terlihat kejam atau Hendrik terlihat bodoh.
- Jangan memakai lebih dari 3 font/warna aksen per scene.
- Jangan menaruh detail kecil yang tidak terbaca di 1080p (mis. teks chat terlalu panjang).

---

## 8. Checklist Aset Karakter

- [ ] Desain final Hendrik (tampak depan, samping, 5–6 ekspresi, 3 pose)
- [ ] Desain final Pak Mul (tampak depan, samping, 5–6 ekspresi, 3 pose)
- [ ] Rig layer Hendrik & Pak Mul (SVG/PNG terpisah)
- [ ] Mouth shapes & blink frames
- [ ] Background Lab Sister (wide, rack close-up, meja, koridor)
- [ ] Props: rak, sepatu, HP/chat, mission card, lightbulb, sticky note, clipboard, laptop, es teh, earphone
- [ ] FX: speed lines, sparkle, sweat drop, dust puff, scan line
- [ ] Semua aset diberi nama sesuai struktur di atas
- [ ] Review konsistensi warna dengan `theme.ts` video utama
