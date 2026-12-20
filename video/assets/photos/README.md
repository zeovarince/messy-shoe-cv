# Foto Referensi Karakter — Penempatan & Cara Pakai

Folder ini untuk **foto asli** yang menjadi acuan wajah karakter skit `S01B_Skit`:
**Hendrik, Riel, Raffi**. Pak Mul tidak butuh foto (tokoh fiktif, sudah ada `../concepts/pakmul_sheet.jpg`).

Foto **bukan footage** — tidak ditampilkan di video. Hanya dipakai sebagai referensi saat membuat character sheet animasi 2D flat vector via image AI, agar wajah karakter mirip aslinya.

## Taruh di sini

```text
video/assets/photos/
├── hendrik.jpg
├── riel.jpg
└── raffi.jpg
```

| File | Status | Keterangan |
|---|---|---|
| `hendrik.jpg` | **Belum ada** | Foto asli Hendrik |
| `riel.jpg` | **Belum ada** | Foto asli Riel |
| `raffi.jpg` | **Belum ada** | Foto asli Raffi |

## Syarat foto
- **1 foto per orang** sudah cukup; tambah 1 foto samping/3/4 bila ada (simpan `*_2.jpg`, sebutkan di prompt).
- Wajah terlihat jelas, menghadap depan atau sedikit serong, cahaya cukup, tanpa masker/kacamata hitam, rambut terlihat.
- Resolusi wajar (mis. ≥ 600×800), tidak blur/terlalu jauh.
- Hanya pakai foto yang sudah **disetujui pemiliknya**; jangan unggah ke layanan yang tidak jelas. Jangan commit data pribadi lain di luar foto ini.

## Langkah membuat character sheet
1. Salin foto ke folder ini dengan nama di atas.
2. Buka **tool image AI milik user** (mode edit / image-to-image + upload foto referensi).
3. Salin **prompt universal lalu prompt karakter** dari `video/docs/prompts/prompt-karakter-dari-foto.md` (Hendrik / Riel / Raffi). Lampirkan foto sebagai referensi.
4. Simpan hasil ke **`video/assets/concepts/`** dengan nama:
   - `hendrik_v2_sheet.jpg`
   - `riel_sheet.jpg`
   - `raffi_sheet.jpg`
5. Cek: wajah mirip foto, ada full body + 6 ekspresi, gaya konsisten dengan `pakmul_sheet.jpg` & `lab_sister_bg.jpg`, tanpa teks/logo/watermark. Jika belum mirip, ulangi dengan menambah ciri spesifik dari foto (lihat bagian perbaikan di prompt).
6. Setelah disetujui, crop full body + 6 headshot ekspresi ke `video/public/skit/characters/{hendrik,riel,raffi}/` (lihat `task.md` Fase 1.2).
