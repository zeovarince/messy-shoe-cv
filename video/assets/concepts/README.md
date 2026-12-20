# Konsep Visual Skit — Sumber & Status

Gambar konsep hasil generate image AI (18–20 Des 2026). Prompt acuan:
- Karakter dari foto: `video/docs/prompts/prompt-karakter-dari-foto.md`
- Prompt umum/lanjutan: `video/docs/prompts/prompt-gambar-skit.md`

## Yang sudah ada (dipakai / cadangan)

| File | Isi | Dimensi | Status |
|---|---|---|---|
| `hendrik_sheet.jpg` | Character sheet Hendrik **v1**: full body + 6 ekspresi | 1752×2336 | **Cadangan** — diganti `hendrik_v2_sheet.jpg` yang mengacu foto asli |
| `pakmul_sheet.jpg` | Character sheet Pak Mul: full body + 6 ekspresi (netral/tegas, kecewa, menegur, berpikir, ide, hangat) | 1752×2336 | **Dipakai** — latar polos; memegang clipboard; batik navy motif grid teal |
| `lab_sister_bg.jpg` | Latar Lab Sister: pintu kaca + interior lab, rak 6 slot, papan nama **kosong**, jendela pagi, tanaman | 2720×1530 (16:9) | **Dipakai** |

## Yang akan digenerate (dari foto asli — belum ada)

| File target | Karakter | Foto acuan (taruh di `video/assets/photos/`) | Status |
|---|---|---|---|
| `hendrik_v2_sheet.jpg` | Hendrik | `hendrik.jpg` | **Belum digenerate** |
| `riel_sheet.jpg` | Riel | `riel.jpg` | **Belum digenerate** |
| `raffi_sheet.jpg` | Raffi | `raffi.jpg` | **Belum digenerate** |

**Cara generate (tool image AI milik user, mode edit/reference photo):**
1. Taruh foto `hendrik.jpg`, `riel.jpg`, `raffi.jpg` di `video/assets/photos/` (lihat `video/assets/photos/README.md`).
2. Lampirkan foto + salin prompt per karakter dari `video/docs/prompts/prompt-karakter-dari-foto.md`.
3. Simpan hasil dengan nama di tabel atas, langsung di folder ini (`video/assets/concepts/`).
4. Cek: wajah mirip foto, gaya flat vector konsisten dengan `pakmul_sheet.jpg` & `lab_sister_bg.jpg`, tanpa teks/logo/watermark.

**Aturan:** jangan bake teks/logo/UI ke gambar (papan nama "LAB SISTER", chat, mission card, HUD, jam, sticky note tulisan, label slot dibuat di Remotion/SVG). Setelah sheet lengkap: crop full body + 6 headshot ekspresi ke `video/public/skit/characters/{hendrik,riel,raffi,pakmul}/` (lihat `task.md` Fase 1.2).
