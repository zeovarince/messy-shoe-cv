# 09 — Timeline Revisi & Integrasi Skit

> **FULL AI:** skit memakai karakter hasil image AI (wajah **Hendrik, Riel, Raffi** mengacu foto asli) + suara TTS AI. Pipeline, prompt, dan provider ada di [`11-pipeline-full-ai-tts-karakter.md`](./11-pipeline-full-ai-tts-karakter.md). Setelah skit: footage asli yang tersedia hanya **video pembukaan**, **video latar belakang Raffi**, dan **video webcam demo**; scene lain (S03–S07, S09) berupa animasi Remotion + VO (TTS AI atau rekaman susulan). Detail realitas aset: [`12-demo-vo-dan-improvisasi-aset.md`](./12-demo-vo-dan-improvisasi-aset.md).

Dokumen ini adalah **acuan resmi urutan & durasi**. [`03-shotlist-timeline-remotion.md`](./03-shotlist-timeline-remotion.md) sudah disinkronkan dengan timeline ini dan tetap menjadi rujukan detail animasi tiap scene (S00–S09).

**Target baru:** **5:14.90** (314,90 detik, **9.447 frame** @30fps), dengan skit aktual **63,90 dtk / 1.917 frame**. Masih dalam toleransi QA 4:50–5:15; cara memangkas ke **4:55** ada di bagian 5.

---

## 1. Timeline Baru

| ID | Scene | From (frame) | Durasi (frame) | Detik / Timecode | Pemilik / Isi |
|---|---|---:|---:|---|---|
| S00 | `S00_ColdOpen` | 0 | 360 | 0:00–0:12 | Video pembukaan + HUD/teks (VO Raffi) |
| S01 | `S01_Title` | 360 | 240 | 0:12–0:20 | Animasi judul |
| **S01B** | **`S01B_Skit`** | **600** | **1917** | **0:20.00–1:23.90** | **Skit animasi AI: Hendrik, Riel, Raffi, Pak Mul, dosen lain (TTS AI)** |
| S02 | `S02_LatarMasalah` | 2517 | 540 | 1:23.90–1:41.90 | Raffi — jembatan & refleksi (video latar belakang Raffi + animasi; versi pendek) |
| S03 | `S03_Tujuan` | 3057 | 600 | 1:41.90–2:01.90 | Raffi — 3 tujuan (VO + animasi; cutaway Raffi bila cocok) |
| S04 | `S04_Dataset` | 3657 | 1020 | 2:01.90–2:35.90 | Hendrik — dataset 194 → 1.128 (VO + animasi; tanpa A-roll) |
| S05 | `S05_DataUnderstanding` | 4677 | 1110 | 2:35.90–3:12.90 | Hendrik — 5 kondisi kamera (VO + animasi) |
| S06 | `S06_ArsitekturYOLO` | 5787 | 1290 | 3:12.90–3:55.90 | Riel — arsitektur YOLO (VO + animasi) |
| S07 | `S07_Benchmark` | 7077 | 930 | 3:55.90–4:26.90 | Riel — hasil benchmark (VO + animasi bar chart) |
| S08 | `S08_DemoSistem` | 8007 | 960 | 4:26.90–4:58.90 | Riel — demo webcam (siang, 13 dtk pertama) + simulasi ESP/malam (`SIMULASI`) |
| S09 | `S09_Penutup` | 8967 | 480 | 4:58.90–5:14.90 | Raffi — penutup + kredit (VO + animasi callback) |
| — | **TOTAL** | — | **9447** | **5:14.90** | — |

> Timecode setelah skit bergeser **+3,90 detik** dibanding rencana skit 60 dtk awal (karena skit aktual 63,90 dtk). Durasi scene S02–S09 tetap sesuai rencana revisi.

**Perubahan dibanding timeline lama (sebelum skit, 4:50 / 8.700 frame):**
- **+63,90 detik** skit baru (1.917 frame; dihitung dari TTS aktual 16 baris / 51,28 dtk suara efektif).
- Raffi S02 dipangkas **35s → 18s** karena masalah sudah diperlihatkan skit.
- S03 **25s → 20s**, S04 **38s → 34s**, S05 **40s → 37s**, S06 **47s → 43s**, S07 **33s → 31s**, S08 **34s → 32s**, S09 **18s → 16s** (total −39s).
- Hasil akhir: 290 + 63,90 − 39 = **314,90 detik (5:14.90)** → **9.447 frame**.

**Breakdown skit relatif (dari `skitTimings.ts`):**

| Beat | Key | From (dtk) | To (dtk) | Durasi | Frame rel | Line ID |
|---|---|---:|---:|---:|---:|---|
| B1 | `establishing` | 0,00 | 4,50 | 4,50 | 0–135 | — |
| B2 | `hendrikEnter` | 4,50 | 11,00 | 6,50 | 135–330 | `hendrik_b2_l1` |
| B3 | `pakMulEnter` | 11,00 | 19,71 | 8,71 | 330–591 | `dosenlain_b3_l1`, `pakmul_b3_l1` |
| B4 | `teguran` | 19,71 | 34,86 | 15,15 | 591–1046 | `pakmul_b4_l1`, `hendrik_b4_l1`, `pakmul_b4_l2`, `pakmul_b4_l3` |
| B5 | `penugasan` | 34,86 | 60,40 | 25,54 | 1046–1812 | `pakmul_b5_l1`, `riel_b5_l1`, `pakmul_b5_l2`, `raffi_b5_l1`, `pakmul_b5_l3`, `hendrik_b5_l2`, `pakmul_b5_l4`, `raffi_b5_l2` |
| B6 | `transisi` | 60,40 | 63,90 | 3,50 | 1812–1917 | `raffi_b6_l1` |
| — | **TOTAL** | — | — | **63,90** | **1917** | 16 baris |

---

## 2. Skrip Baru Raffi Setelah Skit (S02, 18 detik)

Gunakan ini untuk menggantikan bagian awal S02 di `02-script-lengkap.md` (bagian tujuan S03 tetap, dengan penyesuaian durasi).

**Visual:** Match cut dari grid dataset (akhir skit) ke Raffi on-camera — footage **video latar belakang Raffi** — di depan rak/lab. Lower-third `Latar Belakang` muncul. Cutaway animasi singkat rak berantakan/rapi.

**Raffi [ON-CAM] (1:23.90–1:35.90 / rel S02 0:00–0:12):**
> "Kami mulai berpikir: kenapa masalah sesederhana ini sulit dijaga konsisten? Jawabannya bukan cuma soal disiplin—tapi sistem."

**Raffi [VO di atas animasi/HUD] (1:35.90–1:41.90 / rel S02 0:12–0:18):**
> "Di sinilah computer vision masuk: kamera dan AI yang bisa menilai rak secara otomatis."

**Teks layar:** `Masalah berulang` → `Butuh sistem, bukan cuma teguran` → `Computer Vision`.

**Catatan:** Kalimat "Dan dari satu rak yang berantakan, dimulailah proyek ini" sudah diucapkan Raffi di akhir skit (P17). Jangan ulangi; mulai S02 dengan "kami mulai berpikir..." agar tidak redundan. Sesuaikan dengan isi *video latar belakang Raffi*: kalau kalimat di footage berbeda, ambil potongan yang cocok dan lengkapi dengan VO Raffi (rekaman susulan atau TTS placeholder) — jangan biarkan audio footage bertabrakan dengan teks ini.

---

## 3. Penyesuaian S03 (Tujuan, 20 detik)

Skrip lama 25 detik dipangkas ±5 detik. Versi baru:

**Raffi [ON-CAM / cutaway footage] (1:41.90–1:45.90):**
> "Makanya, tujuan proyek ini ada tiga."

**Raffi [VO + kartu animasi] (1:45.90–1:58.90):**
> "Pertama, model yang akurat membedakan rapi dan berantakan. Kedua, tetap tangguh di kamera sederhana—resolusi rendah, blur, sampai gelap. Ketiga, terintegrasi ke sistem pemantauan lab: dari kamera sampai notifikasi."

**Raffi [HANDOFF] (1:58.90–2:01.90):**
> "Kita mulai dari datanya. Hendrik, silakan."

Kartu tujuan tetap sama (`01 Akurasi`, `02 Tangguh`, `03 Terintegrasi`), hanya durasi tampil yang lebih singkat. Jika *video latar belakang Raffi* tidak memuat bagian on-camera S03, pakai VO Raffi di atas animasi/kartu (atau cutaway footage yang sama).

**Handoff ke S04:** karena tidak ada A-roll Hendrik, kalimat "Hendrik, silakan." langsung dijawab VO Hendrik di atas animasi dataset (boleh dengan kartu nama `Hendrik — Dataset`).

---

## 4. Perubahan Teknis `src/timings.ts`

Ganti isi `TIMINGS` dengan nilai baru (lihat `05-rencana-teknis-remotion.md` untuk helper):

```ts
export const TIMINGS = [
  { id: 'S00_ColdOpen',           from: 0,    duration: 360  }, // 0:00–0:12
  { id: 'S01_Title',              from: 360,  duration: 240  }, // 0:12–0:20
  { id: 'S01B_Skit',              from: 600,  duration: 1917 }, // 0:20.00–1:23.90 (63,90 dtk)
  { id: 'S02_LatarMasalah',       from: 2517, duration: 540  }, // 1:23.90–1:41.90
  { id: 'S03_Tujuan',             from: 3057, duration: 600  }, // 1:41.90–2:01.90
  { id: 'S04_Dataset',            from: 3657, duration: 1020 }, // 2:01.90–2:35.90
  { id: 'S05_DataUnderstanding',  from: 4677, duration: 1110 }, // 2:35.90–3:12.90
  { id: 'S06_ArsitekturYOLO',     from: 5787, duration: 1290 }, // 3:12.90–3:55.90
  { id: 'S07_Benchmark',          from: 7077, duration: 930  }, // 3:55.90–4:26.90
  { id: 'S08_DemoSistem',         from: 8007, duration: 960  }, // 4:26.90–4:58.90
  { id: 'S09_Penutup',            from: 8967, duration: 480  }, // 4:58.90–5:14.90
] as const;
// total 9447 frame = 314,90 detik (5:14.90)
```

**Catatan:** `S01B_Skit` memakai `duration = SKIT_TIMELINE.totalFrames` (**1.917**) dari `src/data/skitTimings.ts`. Setelah audio VO S02–S09 final (rekaman/TTS) tersedia, sesuaikan durasi scene S02–S09; **jangan** ubah durasi skit tanpa regenerate TTS + manifest, karena animasinya frame-based dan semua cue dialog dihitung dari manifest.

---

## 5. Opsi Durasi

### Opsi A — 5:14.90 (rekomendasi, konten utuh)
Semua beat skit & penjelasan dipertahankan. Skit aktual 63,90 dtk (16 baris TTS Edge). Cocok untuk presentasi yang butuh cerita lengkap; total masih dalam rentang QA 4:50–5:15.

### Opsi B — 4:55 (kalau harus ≤5 menit)
Pangkas total ±19,9 detik dari 314,90 dtk:
- Skit 63,9s → **52s** (−11,9s): potong/ringkas 1–2 baris (mis. hapus echo Raffi "Mulai dari data." / `raffi_b5_l2`, dan/atau ringkas B3), lalu regenerate TTS + hitung ulang `SKIT_TIMELINE`.
- S02 Raffi 18s → **15s** (−3s).
- S07 Benchmark 31s → **29s** (−2s).
- S09 Penutup 16s → **13s** (−3s).
- Total: 314,90 − 19,9 ≈ **295 detik (4:55)**.

### Opsi C — 4:40 (versi ringkas untuk sosial media)
Skit ±45s + penjelasan lebih padat; cocok untuk Reels/YouTube Shorts versi 16:9 atau potongan highlight. Tidak disarankan untuk presentasi utama.

---

## 6. Dampak pada Aset & Produksi

### File baru yang dibutuhkan (FULL AI)

> Karakter & latar digenerate **image AI** (wajah Hendrik/Riel/Raffi dari foto), suara skit digenerate **TTS AI**. Tidak ada syuting/rekaman suara tim untuk skit. Lihat `prompts/prompt-karakter-dari-foto.md`.

```text
video/public/skit/
├── characters/hendrik/...        # aset AI (dari foto; rig & ekspresi)
├── characters/riel/...           # aset AI (dari foto)
├── characters/raffi/...          # aset AI (dari foto)
├── characters/pakmul/...         # aset AI (konsep)
├── backgrounds/lab_wide.png      # latar AI (papan nama/teks dibuat di Remotion)
├── backgrounds/lab_rack_closeup.png
├── props/rack.png, shoes_white_pair.png, phone_chat.png, mission_card.png, sticky_note.png
└── fx/speed_lines.svg, sparkle.svg, sweat_drop.svg, dust_puff.svg

video/public/audio/skit/          # hasil TTS AI, per kalimat (16 file)
├── skit_hendrik_b2_l1.mp3, skit_hendrik_b4_l1.mp3, skit_hendrik_b5_l2.mp3
├── skit_dosenlain_b3_l1.mp3
├── skit_pakmul_b3_l1.mp3, skit_pakmul_b4_l1..l3.mp3, skit_pakmul_b5_l1..l4.mp3
├── skit_riel_b5_l1.mp3
└── skit_raffi_b5_l1.mp3, skit_raffi_b5_l2.mp3, skit_raffi_b6_l1.mp3

video/public/music/sfx/
├── door.wav, steps.wav, shoe_drop.wav, phone_buzz.wav, chat_pop.wav,
├── ui_card.wav, sparkle.wav, whoosh_scan.wav, riser.wav
```

### Scene baru di kode
- `src/scenes/S01B_Skit.tsx` (induk)
- `src/scenes/skit/` (sub-komponen: `LabBackground`, `ShoeRack`, `CharacterHendrik`, `CharacterRiel`, `CharacterRaffi`, `CharacterPakMul`, `ChatBubble`, `MissionCard`, `SkitSfx`)
- `src/data/skitTimings.ts` (beat & dialog frame, membaca `skitAudioManifest.json`)
- `src/data/skitAudioManifest.json` (durasi file + jendela suara `speechStartSec`/`speechDurationSec` dari TTS; 16 entri)
- `src/data/voiceProfiles.ts` (profil TTS per karakter; termasuk `riel` & `raffi`)
- `src/data/skitScript.ts` (opsional: dialog per frame untuk subtitle)

### Perubahan audio & produksi (realitas aset 20 Des)
- **Skit:** 16 file TTS AI per kalimat sudah digenerate (Hendrik, Riel, Raffi, Pak Mul, dosen lain). Cek pelafalan istilah teknis, ukur durasi tiap file → `skitAudioManifest.json` → kunci timing skit (saat ini 63,90 dtk).
- **S00:** pakai **video pembukaan**; sesuaikan VO/HUD dengan isinya (VO Raffi rekam/TTS bila perlu).
- **S02:** pakai **video latar belakang Raffi** — potong 18 dtk sesuai skrip di bagian 2; kalau audio aslinya belum sesuai, rekam VO Raffi versi pendek (jangan pakai audio lama 35s).
- **S03:** VO Raffi 20 dtk (potong dari footage yang sama atau rekam ulang/TTS) + animasi kartu tujuan.
- **S04–S07:** **tidak ada A-roll** Hendrik/Riel. VO Hendrik (S04–S05) & Riel (S06–S07) — TTS AI placeholder atau rekaman — di atas animasi penuh.
- **S08:** demo webcam asli 13 dtk pertama + simulasi ESP/malam; VO Riel 65 kata (naskah `13`, atau TTS placeholder).
- **S09:** VO Raffi + animasi callback (potongan *video latar belakang Raffi* boleh dipakai ulang bila cocok).
- **Musik:** satu cue lo-fi/komedi untuk skit yang menyambung ke tema utama.

---

## 7. QA Kontinuitas

- [ ] Papan nama & rak di S00, S01B, S09 identik (bentuk, warna, posisi).
- [ ] Sepatu Hendrik putih-sol-coral muncul di S00/S09 sebagai callback (opsional).
- [ ] Warna coral/teal konsisten: coral = berantakan/konflik, teal = rapi/solusi.
- [ ] **Wajah Hendrik, Riel, Raffi di skit dikenali mirip foto asli** (bentuk wajah, rambut, kacamata/jidat/kumis bila ada).
- [ ] Skit → Raffi tidak mengulang kalimat; kalimat "dimulailah proyek ini" diucapkan Raffi di akhir skit, S02 mulai dengan "kami mulai berpikir...".
- [ ] S02 benar-benar menyambung dari match cut grid → Raffi on-camera (footage *video latar belakang Raffi*), tanpa lompatan suara/audio dobel.
- [ ] Handoff Raffi → Hendrik (S03 → S04) tetap mulus meski S04 berupa VO + animasi.
- [ ] Durasi total setelah audio final tetap 4:50–5:15.
- [ ] Tidak ada nama/logo nyata yang belum diizinkan.
- [ ] **Skit tidak menampilkan hukuman/kekerasan/ejekan**; penugasan terasa kepercayaan/kesempatan. Riel & Raffi tampil antusias sebagai anggota kelompok, bukan ikut dihukum/dipermalukan.
