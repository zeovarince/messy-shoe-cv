# Prompt Karakter dari Foto Asli — Riel, Hendrik, Raffi (+ Pak Mul)

Tujuan: mengubah **foto asli** Riel, Hendrik, dan Raffi menjadi karakter **animasi 2D flat vector** yang **wajahnya tetap mirip** (tidak terlalu berbeda jauh) dan gayanya konsisten dengan latar `lab_sister_bg.jpg` serta Pak Mul `pakmul_sheet.jpg`.

> **Skenario baru:** Pak Mul menegur Hendrik, lalu memanggil **kelompok Hendrik (Hendrik, Riel, Raffi)** dan menugaskan mereka membangun sistem — **bukan hukuman**, kesannya kepercayaan/kesempatan. Jadi Riel & Raffi sekarang tokoh on-screen di skit (bukan cuma nama di kredit).

---

## 0. Sebelum generate — siapkan & taruh foto

1. Siapkan **1 foto per orang** (minimal): wajah terlihat jelas, menghadap depan/sedikit serong, cahaya cukup, tanpa masker/kacamata hitam, rambut terlihat. Boleh tambah 1 foto samping kalau ada.
2. Simpan di repo (opsional, biar tim bisa reproduksi):

```text
video/assets/photos/
├── hendrik.jpg
├── riel.jpg
└── raffi.jpg
```

3. **Cara pakai di tool image AI:**
   - **Mode edit / image-to-image + upload foto referensi** (paling penting): ChatGPT image / Gemini image / Claude + tool gambar / Midjourney `--cref` / Firefly / Krea — pilih yang mendukung **reference photo**.
   - Lampirkan foto, lalu tempel prompt di bawah (ganti `[NAMA]`).
   - Kalau hasil wajahnya "jadi orang lain": ulangi, tambahkan kalimat "keep the exact facial structure and hairstyle from the reference photo" lalu tulis 3–5 ciri spesifik dari foto (lihat bagian 2).
   - Jangan gunakan prompt wajah artis/figur publik/tokoh nyata lain.

---

## 1. Prompt universal — Character Sheet dari Foto (salin & ganti bagian `[...]`)

```text
Use the attached photo of [NAMA] as the identity reference for a flat 2D vector
character. Keep his facial likeness clearly recognizable: same face shape, jawline,
nose, lips, eyebrows, eyes, hairstyle and hairline, skin tone, and glasses/facial hair
if present in the photo. He is an Indonesian male university student, the same age
and build as the photo. Do not change his age, ethnicity, or identity, and do not
make him look like a generic character.

Redraw him in this exact flat vector illustration style: flat 2D style, simple rounded
shapes, clean thin dark outlines, minimal shading, soft flat colors, friendly
expressive face, consistent proportions around 5.5-6 heads tall.

Output: a single character sheet on a clean plain light background (#F4F6FA).
Left: one full-body front view standing in a relaxed neutral pose.
Right: six round headshot expression icons in a 2x3 grid (neutral calm, surprised,
embarrassed/nervous, thinking, determined/serious, warm smile).
Outfit: [PAKAIAN].
Accessories: [AKSESORI].
No text, no letters, no logo, no watermark, no UI, high resolution.
```

**Negative prompt (tempel di kolom negative bila ada):**

```text
text, letters, numbers, logo, watermark, signature, UI, photorealistic, 3D render,
anime, chibi, different person, generic face, changed hairstyle, changed skin tone,
extra fingers, deformed hands, harsh shadows, cluttered background, mockery, angry
shouting, punishment imagery
```

---

## 2. Prompt per karakter

> Sebelum generate, lihat fotonya dan tulis ciri khas yang paling menonjol. Contoh format: `short black hair with side part, thin eyebrows, oval face, no glasses, light-medium skin`. Ganti bagian `CIRI DARI FOTO: ...` dengan ciri tersebut — ini kunci wajah tidak berubah jauh.

### 2.1 Hendrik — Mahasiswa PSD (dari `video/assets/photos/hendrik.jpg`)

Ciri dari foto: `[CIRI DARI FOTO — mis. bentuk wajah, rambut, alis, kacamata/tidak, kumis/jenggot/tidak]`

```text
Use the attached photo of Hendrik as the identity reference for a flat 2D vector
character. Keep his facial likeness clearly recognizable: same face shape, jawline,
nose, lips, eyebrows, eyes, hairstyle and hairline, skin tone, and glasses/facial hair
if present in the photo. CIRI DARI FOTO: [isi ciri khas dari foto]. He is an
Indonesian male university student around 20-21 years old, slim build. Do not change
his age, ethnicity, or identity, and do not make him look like a generic character.

Redraw him in this exact flat vector illustration style: flat 2D style, simple rounded
shapes, clean thin dark outlines, minimal shading, soft flat colors, friendly
expressive face, consistent proportions around 5.5-6 heads tall.

Output: a single character sheet on a clean plain light background (#F4F6FA).
Left: full-body front view standing in a relaxed neutral pose.
Right: six round headshot expression icons in a 2x3 grid: neutral calm, surprised,
embarrassed, nervous/gulping, determined, thinking.

Outfit: navy hoodie (#2B3A67) with white drawstrings, gray chinos (#3F4A5A), white
low-top sneakers with coral soles (#FF5A5F), mustard yellow backpack (#F5C451),
white earphones around the neck, student lanyard.

No text, no letters, no logo, no watermark, no UI, high resolution.
```

### 2.2 Riel — Mahasiswa PSD, anggota kelompok Hendrik (dari `video/assets/photos/riel.jpg`)

Ciri dari foto: `[CIRI DARI FOTO]`

```text
Use the attached photo of Riel as the identity reference for a flat 2D vector
character. Keep his facial likeness clearly recognizable: same face shape, jawline,
nose, lips, eyebrows, eyes, hairstyle and hairline, skin tone, and glasses/facial hair
if present in the photo. CIRI DARI FOTO: [isi ciri khas dari foto]. He is an
Indonesian male university student around 20-21 years old, medium build. Do not change
his age, ethnicity, or identity, and do not make him look like a generic character.

Redraw him in this exact flat vector illustration style: flat 2D style, simple rounded
shapes, clean thin dark outlines, minimal shading, soft flat colors, friendly
expressive face, consistent proportions around 5.5-6 heads tall.

Output: a single character sheet on a clean plain light background (#F4F6FA).
Left: full-body front view standing in a relaxed neutral pose.
Right: six round headshot expression icons in a 2x3 grid: neutral calm, surprised,
curious/thinking, excited smile, determined, nervous.

Outfit: teal casual jacket (#2F7F86) over a white t-shirt, charcoal chinos (#334155),
white sneakers with teal accent, carrying a small notebook or tablet in one hand,
slim backpack optional.

No text, no letters, no logo, no watermark, no UI, high resolution.
```

### 2.3 Raffi — Mahasiswa PSD, anggota kelompok Hendrik (dari `video/assets/photos/raffi.jpg`)

Ciri dari foto: `[CIRI DARI FOTO]`

```text
Use the attached photo of Raffi as the identity reference for a flat 2D vector
character. Keep his facial likeness clearly recognizable: same face shape, jawline,
nose, lips, eyebrows, eyes, hairstyle and hairline, skin tone, and glasses/facial hair
if present in the photo. CIRI DARI FOTO: [isi ciri khas dari foto]. He is an
Indonesian male university student around 20-21 years old, medium build. Do not change
his age, ethnicity, or identity, and do not make him look like a generic character.

Redraw him in this exact flat vector illustration style: flat 2D style, simple rounded
shapes, clean thin dark outlines, minimal shading, soft flat colors, friendly
expressive face, consistent proportions around 5.5-6 heads tall.

Output: a single character sheet on a clean plain light background (#F4F6FA).
Left: full-body front view standing in a relaxed neutral pose.
Right: six round headshot expression icons in a 2x3 grid: neutral calm, surprised,
curious, warm smile, determined, thinking.

Outfit: mustard/ochre casual overshirt (#E0A33E) over a white t-shirt, dark navy
chinos (#1F2937), white sneakers with navy accent, carrying a folder or laptop sleeve.

No text, no letters, no logo, no watermark, no UI, high resolution.
```

### 2.4 Pak Mul — tidak perlu foto (pakai konsep yang sudah ada)

`video/assets/concepts/pakmul_sheet.jpg` (1752×2336) **tetap dipakai**. Kalau mau menyegarkan gayanya agar sama dengan 3 karakter baru, pakai prompt di `prompt-gambar-skit.md` / `11` bagian 7 (tanpa foto asli; fiktif, 48 tahun, kemeja batik navy, kacamata, clipboard).

---

## 3. Kalau tool gambar TIDAK mendukung foto referensi

Tetap bisa: isi deskripsi ciri wajah dari foto ke dalam prompt (tanpa lampiran), lalu minta:

```text
Flat 2D vector character sheet of an Indonesian male university student, around 20-21
years old, medium build, [DESKRIPSI RAMBUT: panjang, warna, gaya], [BENTUK WAJAH],
[WARNA KULIT], [ALIS], [MATA], [HIDUNG], [BIBIR], [KACAMATA/JIDAT/KUMIS bila ada],
wearing [PAKAIAN]. Full body front view on the left plus six round headshot
expressions in a 2x3 grid: neutral, surprised, embarrassed/nervous, thinking,
determined, warm smile. Clean plain light background (#F4F6FA), flat 2D style, simple
rounded shapes, clean thin dark outlines, minimal shading, soft flat colors, no text,
no logo, no watermark, high resolution.
```

Hasilnya bisa mirip, tapi versi dengan foto referensi + edit mode biasanya jauh lebih mirip.

---

## 4. Prompt opsional — foto grup (sesuai skenario baru)

Dipakai untuk still/thumbnail atau referensi relasi antar-karakter (bukan pengganti karakter sheet). Lampirkan keempat character sheet (Hendrik, Riel, Raffi, Pak Mul) sebagai referensi.

```text
Flat vector illustration, flat 2D style, 16:9. In the Lab Sister university computer
lab in the morning: Pak Mul, an Indonesian male lecturer around 48 years old with
round glasses and a navy batik shirt, stands near a wooden shoe rack with six slots
(one white sneaker with coral sole messy on the floor). He is calmly talking to three
Indonesian male university students standing in front of him: Hendrik (navy hoodie,
mustard backpack), Riel (teal jacket, holding a notebook) and Raffi (mustard overshirt,
holding a folder). The students look attentive and motivated, not afraid and not
humiliated; warm mentoring mood, Pak Mul gently points toward a blank clipboard. Clean
plain light background elements from the lab: desks with dark monitors, window morning
light, potted plant. No text, no letters, no logo, no watermark, no UI, high resolution.
```

> **Jangan** minta gambar bertema hukuman (push-up, berlutut, ditendang, dosen membentak, mahasiswa ditertawakan). Nada skit: tegas tapi hangat, penugasan = kepercayaan.

---

## 5. Ekspresi & pose yang perlu tersedia (untuk animasi Remotion)

| Karakter | Ekspresi wajib | Pose penting (skit baru) |
|---|---|---|
| **Hendrik** | santai, kaget, malu, gugup, tegas, bingung | masuk sambil earphone, menendang sepatu, duduk di PC, kaget saat ditegur, menoleh ke rak, "Kami sanggup, Pak." |
| **Riel** | netral, kaget, penasaran, semangat, tegas, gugup | datang saat dipanggil, menjawab "Iya, Pak.", mendengarkan penugasan, mengangguk siap |
| **Raffi** | netral, kaget, penasaran, senyum hangat, tegas, berpikir | datang saat dipanggil, bertanya "Sistem apa, Pak?", mengangguk, "Mulai dari data." |
| **Pak Mul** | netral/tegas, kecewa/lelah, menegur, berpikir, ide, hangat/bangga | melihat rak, mengetuk bahu, memanggil Riel & Raffi, menunjuk kelompok, menepuk bahu, tersenyum |

## 6. Penamaan & penempatan hasil

Simpan hasil generate di `video/assets/concepts/`:

- `hendrik_v2_sheet.jpg` (dari foto; `hendrik_sheet.jpg` lama tetap ada sebagai cadangan)
- `riel_sheet.jpg`
- `raffi_sheet.jpg`
- `kelompok_hendrik_shot.jpg` (opsional)
- `pakmul_sheet.jpg` (sudah ada)

Lalu crop ke `video/public/skit/characters/{hendrik,riel,raffi,pakmul}/` (full body + 6 headshot) sesuai `task.md` Fase 1.2. Teks/UI (papan nama "LAB SISTER", chat, mission card, subtitle) **tetap dibuat di Remotion** — jangan diminta ke image AI.
