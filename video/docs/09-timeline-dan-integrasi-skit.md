# 09 — Timeline Revisi & Integrasi Skit

> **FULL AI:** skit memakai karakter hasil image AI + suara TTS AI. Pipeline, prompt, dan provider ada di [`11-pipeline-full-ai-tts-karakter.md`](./11-pipeline-full-ai-tts-karakter.md). Bagian Raffi/Hendrik/Riel setelah skit tetap footage & suara asli tim.

Dokumen ini **menggantikan timeline di `03-shotlist-timeline-remotion.md`** setelah skit ditambahkan. Timeline lama tetap disimpan sebagai referensi scene animasi (S04–S09), tetapi urutan & durasi mengikuti dokumen ini.

**Target baru:** **5:14** (314,37 detik, 9.431 frame @30fps), dengan skit aktual **63,36 dtk / 1.901 frame**. Masih dalam toleransi QA 4:50–5:15; cara memangkas ke **4:55** ada di bagian 5.

---

## 1. Timeline Baru

| ID | Scene | From (frame) | Durasi (frame) | Detik / Timecode | Pemilik / Isi |
|---|---|---:|---:|---|---|
| S00 | `S00_ColdOpen` | 0 | 360 | 0:00–0:12 | Raffi VO + B-roll rak |
| S01 | `S01_Title` | 360 | 240 | 0:12–0:20 | Animasi judul |
| **S01B** | **`S01B_Skit`** | **600** | **1901** | **0:20.00–1:23.37** | **Skit animasi AI: Hendrik, Pak Mul, dosen lain** |
| S02 | `S02_LatarMasalah` | 2501 | 540 | 1:23.37–1:41.37 | Raffi — jembatan & refleksi (versi pendek) |
| S03 | `S03_Tujuan` | 3041 | 600 | 1:41.37–2:01.37 | Raffi — 3 tujuan |
| S04 | `S04_Dataset` | 3641 | 1020 | 2:01.37–2:35.37 | Hendrik — dataset 194 → 1.128 |
| S05 | `S05_DataUnderstanding` | 4661 | 1110 | 2:35.37–3:12.37 | Hendrik — 5 kondisi kamera |
| S06 | `S06_ArsitekturYOLO` | 5771 | 1290 | 3:12.37–3:55.37 | Riel — arsitektur YOLO |
| S07 | `S07_Benchmark` | 7061 | 930 | 3:55.37–4:26.37 | Riel — hasil benchmark |
| S08 | `S08_DemoSistem` | 7991 | 960 | 4:26.37–4:58.37 | Riel — demo webapp/ESP32/Jaga Lab |
| S09 | `S09_Penutup` | 8951 | 480 | 4:58.37–5:14.37 | Raffi — penutup + kredit |
| — | **TOTAL** | — | **9431** | **5:14.37** | — |

> Timecode setelah skit bergeser +3,37 detik dibanding rencana awal (karena skit aktual 63,36 dtk, bukan 60 dtk). Durasi scene S02–S09 tidak berubah.

**Perubahan dibanding timeline lama (sebelum skit):**
- **+63,36 detik** skit baru (1.901 frame; dihitung dari TTS aktual).
- Raffi S02 dipangkas **35s → 18s** karena masalah sudah diperlihatkan skit.
- S03 **25s → 20s**, S04 **38s → 34s**, S05 **40s → 37s**, S06 **47s → 43s**, S07 **33s → 31s**, S08 **34s → 32s**, S09 **18s → 16s** (total -29s).
- Hasil akhir: 290 + 63,36 − 39 = **314,36 detik (5:14)** → dibulatkan 9.431 frame.

---

## 2. Skrip Baru Raffi Setelah Skit (S02, 18 detik)

Gunakan ini untuk menggantikan bagian awal S02 di `02-script-lengkap.md` (bagian tujuan S03 tetap, dengan penyesuaian durasi).

**Visual:** Match cut dari grid dataset (akhir skit) ke Raffi on-camera di depan rak/lab. Lower-third `Latar Belakang` muncul. B-roll singkat rak berantakan/rapi.

**Raffi [ON-CAM] (1:23.37–1:35.37 / rel S02 0:00–0:12):**
> "Dan dari satu rak yang berantakan, kami mulai berpikir: kenapa masalah sesederhana ini sulit dijaga konsisten? Jawabannya bukan cuma soal disiplin—tapi sistem."

**Raffi [VO di atas B-roll/HUD] (1:35.37–1:41.37 / rel S02 0:12–0:18):**
> "Di sinilah computer vision masuk: kamera dan AI yang bisa menilai rak secara otomatis."

**Teks layar:** `Masalah berulang` → `Butuh sistem, bukan cuma teguran` → `Computer Vision`.

**Catatan:** Kalimat "Dan dari satu rak yang berantakan, dimulailah proyek ini" sudah diucapkan Raffi di akhir skit (P16). Jangan ulangi; mulai S02 dengan "kami mulai berpikir..." agar tidak redundan.

---

## 3. Penyesuaian S03 (Tujuan, 20 detik)

Skrip lama 25 detik dipangkas ±5 detik. Versi baru:

**Raffi [ON-CAM] (1:41.37–1:45.37):**
> "Makanya, tujuan proyek ini ada tiga."

**Raffi [VO + kartu animasi] (1:45.37–1:58.37):**
> "Pertama, model yang akurat membedakan rapi dan berantakan. Kedua, tetap tangguh di kamera sederhana—resolusi rendah, blur, sampai gelap. Ketiga, terintegrasi ke sistem pemantauan lab: dari kamera sampai notifikasi."

**Raffi [HANDOFF] (1:58.37–2:01.37):**
> "Kita mulai dari datanya. Hendrik, silakan."

Kartu tujuan tetap sama (`01 Akurasi`, `02 Tangguh`, `03 Terintegrasi`), hanya durasi tampil yang lebih singkat.

---

## 4. Perubahan Teknis `src/timings.ts`

Ganti isi `TIMINGS` dengan nilai baru (lihat `05-rencana-teknis-remotion.md` untuk helper):

```ts
export const TIMINGS = [
  { id: 'S00_ColdOpen',           from: 0,    duration: 360  }, // 0:00–0:12
  { id: 'S01_Title',              from: 360,  duration: 240  }, // 0:12–0:20
  { id: 'S01B_Skit',              from: 600,  duration: 1901 }, // 0:20–1:23.37 (63,36 dtk)
  { id: 'S02_LatarMasalah',       from: 2501, duration: 540  }, // 1:23.37–1:41.37
  { id: 'S03_Tujuan',             from: 3041, duration: 600  }, // 1:41.37–2:01.37
  { id: 'S04_Dataset',            from: 3641, duration: 1020 }, // 2:01.37–2:35.37
  { id: 'S05_DataUnderstanding',  from: 4661, duration: 1110 }, // 2:35.37–3:12.37
  { id: 'S06_ArsitekturYOLO',     from: 5771, duration: 1290 }, // 3:12.37–3:55.37
  { id: 'S07_Benchmark',          from: 7061, duration: 930  }, // 3:55.37–4:26.37
  { id: 'S08_DemoSistem',         from: 7991, duration: 960  }, // 4:26.37–4:58.37
  { id: 'S09_Penutup',            from: 8951, duration: 480  }, // 4:58.37–5:14.37
] as const;
// total 9431 frame = 314,37 detik (5:14.37)
```

**Catatan:** `S01B_Skit` memakai `duration = SKIT_TIMELINE.totalFrames` (1.901) dari `src/data/skitTimings.ts`. Setelah audio asli Raffi/Hendrik/Riel direkam, sesuaikan durasi scene S02–S09; **jangan** ubah durasi skit tanpa regenerate TTS + manifest, karena animasinya frame-based dan semua cue dialog dihitung dari manifest.

---

## 5. Opsi Durasi

### Opsi A — 5:14 (rekomendasi, konten utuh)
Semua beat skit & penjelasan dipertahankan. Skit aktual 63,36 dtk (14 baris TTS Edge). Cocok untuk presentasi yang butuh cerita lengkap; total masih dalam rentang QA 4:50–5:15.

### Opsi B — 4:55 (kalau harus ≤5 menit)
Pangkas total ±19,4 detik dari 314,37 dtk:
- Skit 63,4s → **52s** (-11,4s): potong/hapus 1–2 baris (mis. "Oke, Pak. Saya coba." dan/atau ringkas B3), lalu regenerate TTS + hitung ulang `SKIT_TIMELINE`.
- S02 Raffi 18s → **15s** (-3s).
- S07 Benchmark 31s → **29s** (-2s).
- S09 Penutup 16s → **13s** (-3s).
- Total: 314,37 − 19,4 ≈ **295 detik (4:55)**.

### Opsi C — 4:40 (versi ringkas untuk sosial media)
Skit ±45s + penjelasan lebih padat; cocok untuk Reels/YouTube Shorts versi 16:9 atau potongan highlight. Tidak disarankan untuk presentasi utama.

---

## 6. Dampak pada Aset & Produksi

### File baru yang dibutuhkan (FULL AI)

> Karakter & latar digenerate **image AI** (lihat prompt di `11`), suara skit digenerate **TTS AI**. Tidak ada syuting/rekaman suara tim untuk skit.

```text
video/public/skit/
├── characters/hendrik/...        # aset AI (rig & ekspresi hasil olahan)
├── characters/pakmul/...         # aset AI
├── backgrounds/lab_wide.svg      # latar AI (papan nama/teks dibuat di Remotion)
├── backgrounds/lab_rack_closeup.svg
├── props/rack.svg, shoes_white_pair.svg, phone_chat.svg, mission_card.svg, lightbulb.svg
└── fx/speed_lines.svg, sparkle.svg, sweat_drop.svg, dust_puff.svg

video/public/audio/skit/          # hasil TTS AI, per kalimat
├── skit_hendrik_b2_l1.mp3
├── skit_dosenlain_b3_l1.mp3
├── skit_pakmul_b3_l1.mp3
├── skit_pakmul_b4_l1.mp3
├── skit_hendrik_b4_l1.mp3
├── ... (semua kalimat, lihat 06)
└── skit_raffi_transisi_b6_l1.mp3 # Raffi asli atau TTS AI

video/public/music/sfx/
├── door.wav, steps.wav, shoe_drop.wav, phone_buzz.wav,
├── chat_pop.wav, lightbulb.wav, whoosh_scan.wav, riser.wav
```

### Scene baru di kode
- `src/scenes/S01B_Skit.tsx` (induk)
- `src/scenes/skit/` (sub-komponen: `LabBackground`, `ShoeRack`, `CharacterHendrik`, `CharacterPakMul`, `ChatBubble`, `MissionCard`, `SkitSfx`)
- `src/data/skitTimings.ts` (beat & dialog frame, membaca `skitAudioManifest.json`)
- `src/data/skitAudioManifest.json` (durasi file + jendela suara `speechStartSec`/`speechDurationSec` dari TTS)
- `src/data/voiceProfiles.ts` (profil TTS per karakter)
- `src/data/skitScript.ts` (opsional: dialog per frame untuk subtitle)

### Perubahan audio & produksi
- **Skit:** generate TTS AI per kalimat untuk Hendrik, Pak Mul, dosen lain (+ transisi Raffi jika full AI). Cek pelafalan istilah teknis, ukur durasi tiap file → `skitAudioManifest.json` → kunci timing skit (saat ini 63,36 dtk).
- S02 Raffi: rekam ulang versi pendek (18s) — **jangan** pakai audio lama 35s (Raffi tetap rekaman asli, bukan TTS).
- S03 Raffi: rekam ulang versi 20s.
- Musik: butuh satu cue lo-fi/komedi untuk skit yang menyambung ke tema utama.

---

## 7. QA Kontinuitas

- [ ] Papan nama & rak di S00, S01B, S09 identik (bentuk, warna, posisi).
- [ ] Sepatu Hendrik putih-sol-coral muncul di S00/S09 sebagai callback (opsional).
- [ ] Warna coral/teal konsisten: coral = berantakan/konflik, teal = rapi/solusi.
- [ ] Skit → Raffi tidak mengulang kalimat; kalimat "dimulailah proyek ini" diucapkan Raffi di akhir skit, S02 mulai dengan "kami mulai berpikir...".
- [ ] Handoff Raffi → Hendrik (S03 → S04) tetap mulus.
- [ ] Durasi total setelah audio asli tetap 4:50–5:15.
- [ ] Tidak ada nama/logo nyata yang belum diizinkan.
- [ ] Skit tidak menampilkan kekerasan/ejekan; nada tetap ringan & mendidik.
