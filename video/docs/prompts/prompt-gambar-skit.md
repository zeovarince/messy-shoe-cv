# Prompt Gambar Skit — Sudah Dipakai & Lanjutan

> **Karakter utama (Hendrik, Riel, Raffi) dibuat dari FOTO ASLI** → prompt khusus ada di [`prompt-karakter-dari-foto.md`](./prompt-karakter-dari-foto.md). File ini untuk latar/properti/close-up pelengkap + konsep Pak Mul.

Gambar konsep yang sudah ada di `video/assets/concepts/`:
- `pakmul_sheet.jpg` (1752×2336) — Pak Mul: full body + 6 ekspresi — **dipakai**
- `lab_sister_bg.jpg` (2720×1530, 16:9) — latar Lab Sister: pintu kaca, rak 6 slot, papan nama kosong — **dipakai**
- `hendrik_sheet.jpg` (1752×2336) — Hendrik v1: full body + 6 ekspresi — **cadangan** (diganti `hendrik_v2_sheet.jpg` dari foto)

Menunggu generate (via tool image AI user + `prompt-karakter-dari-foto.md`): `hendrik_v2_sheet.jpg`, `riel_sheet.jpg`, `raffi_sheet.jpg`.

Prompt lengkap versi asli Pak Mul & latar ada di `video/docs/11-pipeline-full-ai-tts-karakter.md` bagian 7. File ini berisi **prompt lanjutan opsional** untuk aset skit yang belum ada.

> **Aturan wajib di semua prompt:** `flat vector illustration`, `flat 2D style`, `simple rounded shapes`, `minimal shading`, `no text, no logo, no watermark`, palet dari `video/docs/08-karakter-dan-aset-visual.md` bagian 3. Jangan minta teks/UI ke image AI (papan nama, chat, mission card, jam, sticky note tulisan, label slot) — buat di Remotion/SVG.

---

## 1. Close-up Rak Sepatu — Kondisi Berantakan (16:9)

Dipakai untuk P02 (sticky note lusuh), animasi rak berantakan, cutaway.

```text
Flat vector illustration close-up of a wooden shoe rack with six slots (2 rows x 3),
in a university computer lab, most slots messy and overcrowded, sneakers and sandals
tumbled, one white sneaker with coral sole fallen on the floor in front, one crumpled
yellow sticky note tilted on the rack edge (blank, no writing), morning light from the
side, clean minimal flat 2D style, simple rounded shapes, minimal shading, warm muted
palette with navy, teal, mustard and coral accents, 16:9 composition, no people, no
text, no logo, no watermark, high resolution
```

## 2. Close-up Rak Sepatu — Kondisi Rapi (16:9)

Dipakai untuk pembanding / penutup / morph ke data.

```text
Flat vector illustration close-up of a wooden shoe rack with six slots (2 rows x 3),
in a university computer lab, neatly arranged shoes in every slot, small teal labels
on the rack slots (blank, no writing), clean floor, soft morning light, clean minimal
flat 2D style, simple rounded shapes, minimal shading, warm muted palette with navy,
teal, mustard and coral accents, 16:9 composition, no people, no text, no logo,
no watermark, high resolution
```

## 3. Interior Lab — Area Meja PC (16:9)

Dipakai untuk shot Hendrik duduk di PC (P05) / medium wide.

```text
Flat vector illustration interior of an Indonesian university computer lab,
rows of desks with dark monitors and keyboards, swivel office chairs, whiteboard on
the wall, window with morning sunlight, potted plant, tidy cables, clean minimal flat
2D style, simple rounded shapes, minimal shading, warm friendly palette, 16:9
composition, no people, no text, no logo, no watermark, high resolution
```

## 4. Prop Sheet Sepatu Putih Hendrik (latar polos)

Dipakai untuk animasi tendangan sepatu, rak berantakan, callback. Hasilnya di-crop manual per pose.

```text
Flat vector illustration prop sheet of a pair of white low-top sneakers with coral
soles, four poses: neatly placed side by side, one shoe flying in the air, one shoe
tumbled on the floor, and a single shoe fallen on its side, clean plain light
background, consistent flat 2D style, simple rounded shapes, minimal shading, no text,
no logo, no watermark, high resolution
```

## 5. Ekspresi Tambahan (opsional, kalau 6 ekspresi dirasa kurang)

```text
same character as reference, expression sheet: thinking, relieved smile, proud,
surprised sideways, four headshots, consistent design, flat vector style, clean plain
light background, no text, no logo, no watermark
```
(Gunakan sheet karakter terbaru sebagai referensi: `hendrik_v2_sheet.jpg`, `riel_sheet.jpg`, `raffi_sheet.jpg`, atau `pakmul_sheet.jpg` — tergantung karakter — bila tool-nya mendukung reference image.)

---

## Yang JANGAN digenerate AI (buat di Remotion/SVG/ambil dari data asli)

| Kebutuhan | Sumber |
|---|---|
| Teks papan nama "LAB SISTER", label slot `01`–`06` | Remotion (teks di atas papan kosong) |
| Sticky note bertulisan "TOLONG RAPIKAN SEPATU" | SVG/HTML di Remotion |
| Chat bubble dosen lain, layar HP, mission card, HUD, lightbulb | SVG/HTML di Remotion |
| Grid thumbnail dataset / mosaik 194 foto | Foto asli dari `dataset/` & `model2.1/dataset_simulasi/` (salinan kurasi ke `video/public/dataset/`) |
| Foto/grafik benchmark & arsitektur YOLO | Animasi Remotion dari angka di `README.md` repo |
| Character sheet Hendrik v2 / Riel / Raffi | **Wajah dari foto asli** — pakai `prompt-karakter-dari-foto.md` |
| Character sheet Pak Mul | Sudah ada di `pakmul_sheet.jpg` |
| Latar Lab Sister | Sudah ada di `lab_sister_bg.jpg` |

## Penamaan file lanjutan (simpan di `video/assets/concepts/`)

- `rack_messy_closeup.jpg`
- `rack_neat_closeup.jpg`
- `lab_desks.jpg`
- `shoes_white_prop_sheet.jpg`
- `extra_expressions.jpg` (opsional)
- `hendrik_v2_sheet.jpg`, `riel_sheet.jpg`, `raffi_sheet.jpg` (dari foto — lihat `prompt-karakter-dari-foto.md`)
