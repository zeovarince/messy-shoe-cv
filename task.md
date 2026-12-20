# task.md — Alur Produksi Video "Mata Kedua untuk Lab"

Checklist eksekusi dari kondisi sekarang sampai video final ter-render.
Referensi lengkap: `video/docs/` (terutama `06`–`12`). Jangan commit API key / `.env`.

**Status ringkas saat ini**
- Skit full AI: naskah final **16 baris / 101 kata** (`skitScript.json`, beat 5 `penugasan`), TTS Edge **16 file MP3**, suara efektif **51,28 dtk** (file mentah 65,712 dtk) di `skitAudioManifest.json`
- Timeline skit: **63,90 dtk / 1.917 frame** (`skitTimings.ts`, tanpa warning); total video **5:14.90 / 9.447 frame @30fps**
- Dokumen `video/docs/` sudah sinkron dengan angka & skenario baru; `tsc --noEmit` lolos
- Aset gambar: **3 konsep lama** di `video/assets/concepts/` (`hendrik_sheet.jpg` v1 cadangan, `pakmul_sheet.jpg`, `lab_sister_bg.jpg`); **foto asli Riel/Hendrik/Raffi belum ada** di `video/assets/photos/`; 3 sheet baru dari foto belum digenerate
- Footage: hanya **3 video** — **video pembukaan**, **video latar belakang Raffi**, dan **kandidat video webcam demo (siang, portrait 720×1280)**; ketiganya belum dikonfirmasi/disalin ke `video/public/footage/`. Tidak ada A-roll Hendrik/Riel, B-roll lab, maupun footage fisik ESP32/malam → scene lain VO + animasi, segmen ESP/malam disimulasikan di Remotion dengan label `SIMULASI`
- Skrip scene: S02/S03 sudah versi baru (18 dtk / 20 dtk); S04–S07 & S09 = VO + animasi; S08 = demo webcam 13 dtk pertama + simulasi; VO Riel S08 65 kata siap rekam/TTS placeholder
- Belum ada scaffold Remotion (`video/package.json` belum ada), belum ada render

---

## Fase 1 — Aset Visual Skit

### 1.1 Konsep awal — SELESAI
- [x] Generate character sheet Hendrik v1 (full body + 6 ekspresi) → `hendrik_sheet.jpg` (1752×2336) — kini **cadangan**, akan diganti versi dari foto
- [x] Generate character sheet Pak Mul (full body + 6 ekspresi: netral/tegas, kecewa, menegur, berpikir, ide, hangat) → `pakmul_sheet.jpg` (1752×2336)
- [x] Generate latar Lab Sister (pintu kaca + interior lab, rak 6 slot, papan nama **kosong**, jendela pagi, tanaman, 16:9) → `lab_sister_bg.jpg` (2720×1530)
- [x] Salin ke `video/assets/concepts/` dan dokumentasikan di `video/assets/concepts/README.md`
- [x] Tulis prompt karakter dari foto → `video/docs/prompts/prompt-karakter-dari-foto.md`

### 1.2 Karakter dari foto + aset produksi `video/public/skit/` — BERIKUTNYA
Target **4 karakter**: Hendrik v2, Riel, Raffi (wajah mengacu foto asli) + Pak Mul (konsep). Alur: foto → sheet (tool image AI user) → crop.

**A. Foto referensi & sheet baru**
- [ ] Taruh foto asli di `video/assets/photos/` (lihat `video/assets/photos/README.md`):
      `hendrik.jpg`, `riel.jpg`, `raffi.jpg` — wajah jelas, cahaya cukup, tanpa masker/kacamata hitam
- [ ] Generate sheet dari foto via **tool image AI milik user** (mode edit/reference photo) + prompt `video/docs/prompts/prompt-karakter-dari-foto.md`:
      - `video/assets/concepts/hendrik_v2_sheet.jpg` (full body + 6 ekspresi)
      - `video/assets/concepts/riel_sheet.jpg` (full body + 6 ekspresi)
      - `video/assets/concepts/raffi_sheet.jpg` (full body + 6 ekspresi)
- [ ] Cek likeliness: bentuk wajah, rambut, kacamata/jidat/kumis sesuai foto; tidak ada teks/logo/watermark asing; gaya konsisten dengan `pakmul_sheet.jpg` & `lab_sister_bg.jpg`
- [ ] Iterasi prompt bila wajah kurang mirip (lihat bagian perbaikan di `prompt-karakter-dari-foto.md`)

**B. Aset produksi → `video/public/skit/`** (detail di `video/docs/08-karakter-dan-aset-visual.md` bagian 4–5):
```text
video/public/skit/
├── characters/
│   ├── hendrik/    # full body + 6 headshot ekspresi (dari hendrik_v2_sheet.jpg)
│   ├── riel/       # full body + 6 headshot ekspresi (dari riel_sheet.jpg)
│   ├── raffi/      # full body + 6 headshot ekspresi (dari raffi_sheet.jpg)
│   └── pakmul/     # full body + 6 headshot ekspresi (dari pakmul_sheet.jpg)
├── backgrounds/    # lab_wide.* (dari lab_sister_bg.jpg), close-up rak, meja, koridor
├── props/          # rack, shoes, phone_chat, mission_card, lightbulb, sticky_note
└── fx/             # speed_lines, sparkle, sweat_drop, dust_puff
```
- [ ] **Crop full body** 4 karakter dari sheet → PNG (ideal latar transparan; minimal latar polos seragam `#F4F6FA` agar menyatu dengan scene)
- [ ] **Crop 6 ekspresi** per karakter → PNG headshot (bulat, bisa dipakai langsung sebagai *reaction bubble* / swap ekspresi)
- [ ] **Latar:** salin `lab_sister_bg.jpg` → `backgrounds/lab_wide.jpg` (16:9); jangan bake teks ke gambar
- [ ] **Props SVG** buatan kode/manual: sticky note miring ("TOLONG RAPIKAN SEPATU"), sepatu putih terbang (2 pose), layar HP + chat bubble, mission card HUD, lightbulb, jam dinding 08:10, clipboard/tablet, laptop, es teh, earphone, buku catatan, folder
- [ ] **FX SVG**: speed lines, sparkle, sweat drop, dust puff
- [ ] **Overlay Remotion (bukan bagian gambar):** teks papan nama **"LAB SISTER"**, label slot rak `01`–`06`, chat, HUD/mission card, subtitle
- [ ] Cek visual: tidak ada teks/logo/watermark asing yang ikut ter-crop; palet sesuai `skitTheme` di `08`
- [ ] (Opsional) vector trace / pisah layer untuk rig kalau headshot swap tidak cukup

**Catatan:** karena sheet berupa JPG (bukan layer terpisah), pendekatan paling cepat & aman adalah **cutout + swap ekspresi** (kepala/headshot diganti per ekspresi) dianimasikan dengan CSS/Remotion transform, bukan rig SVG penuh. Rig penuh tetap opsi kalau kualitas butuh.

---

## Fase 2 — Scaffold Proyek Remotion
> Prompt siap-pakai untuk AI coding agent: `video/docs/prompts/prompt-lanjut-remotion.md`.
- [ ] Buat `video/package.json`: dependensi `remotion`, `@remotion/cli`, `react`, `react-dom` (+ opsional `@remotion/google-fonts`, `@remotion/media-utils`); script `studio`, `render` (cek versi Remotion terbaru yang kompatibel dengan Node 22)
- [ ] `video/remotion.config.ts` (webpack override bila perlu, set output)
- [ ] `video/src/index.ts`: `registerRoot(RemotionRoot)`
- [ ] `video/src/Root.tsx`: daftarkan komposisi `MataKeduaUntukLab` — `width 1920`, `height 1080`, `fps 30`, `durationInFrames 9447` (dari `TIMINGS`)
- [ ] `video/src/timings.ts`: salin `TIMINGS` resmi dari `09-timeline-dan-integrasi-skit.md` (S00–S09, total 9.447 frame; S01B durasi diambil dari `SKIT_TIMELINE.totalFrames` = 1917)
- [ ] Pastikan `tsc --noEmit -p video\tsconfig.json` tetap lolos setelah scaffold
- [ ] `npx remotion studio src/index.ts` (atau `npm run studio`) bisa dibuka, komposisi kosong 5:14.90 tampil

---

## Fase 3 — Produksi Skit `S01B_Skit` (1.917 frame / 63,90 dtk)
- [ ] Scene induk `S01B_Skit`: baca `SKIT_TIMELINE` + `getBeatTiming()` + `getLineTiming()` dari `src/data/skitTimings.ts`
- [ ] Audio dialog: untuk tiap `line` di `SKIT_TIMELINE.lines` render
      `<Sequence from={line.audioFromFrame}><Audio src={staticFile(line.audioSrc)} /></Sequence>`
      (mulai dari `audioFromFrame`, bukan `fromFrame`, karena hening awal file TTS)
- [ ] Beat B1–B6 sesuai `SKIT_TIMELINE.beats` (rel frame: B1 0–135, B2 135–330, B3 330–591, B4 591–1046, B5 1046–1812, B6 1812–1917)
- [ ] Background Lab Sister: `lab_wide` + overlay papan nama "LAB SISTER", jam 08:10, sticky note, parallax/push-in halus
- [ ] **4 karakter** (Hendrik, Riel, Raffi, Pak Mul) + dosen lain hanya suara/chat; panel **P01–P17** mengikuti `07-storyboard-skit.md`:
      - P01–P05 (0–330): establishing Lab Sister → Hendrik masuk santai → sepatu ditendang & jatuh → Hendrik duduk di PC → siap bermain HP
      - P06–P08 (330–591): Pak Mul lihat rak → HP bergetar, chat dosen lain masuk → balas chat "Iya, Bu. Saya tangani."
      - P09–P11 (591–1046): ketuk bahu, teguran "Hendrik. Sepatu itu ditaruh di rak, bukan dilempar." → Hendrik malu & minta maaf → nasihat "Buru-buru bukan alasan..." → "Duduk dulu. Dosen lain sering menegur saya."
      - P12–P14 (1046–1665): Pak Mul memanggil Riel & Raffi ("Riel, Raffi, sini. Kelompok PSD-nya Hendrik, kan?" / "Iya, Pak.") → "Ini bukan hukuman. Kelompok kalian yang saya pilih bangun sistemnya." + mission card → "Sistem apa, Pak?" → penjelasan sistem → "Kami sanggup, Pak."
      - P15–P17 (1665–1917): "Bagus. Selesaikan, mulai dari data." / "Mulai dari data." → push-in rak → morph grid thumbnail dataset (P16) → match cut ke Raffi (P17)
- [ ] Ekspresi: ganti headshot/bubble sesuai `expression` di `skitScript.json` (`casual`, `embarrassed`, `shocked`, `determined`, `warm`, `curious`, dll.), timing pakai `line.fromFrame`
- [ ] Subtitle per kalimat (opsional tapi disarankan) dari `line.text`; sinkron `fromFrame`/`toFrame` + jeda
- [ ] SFX manual (`SKIT_SFX` di `10`): `door`, `steps`, `shoe_drop`, `shoe_drop2`, `phone_buzz`, `chat_pop`, `steps_call`, `ui_card`, `sparkle`, `riser`, `whoosh`, `scan`
- [ ] Mission card muncul rel ±45,3 dtk (setelah "Sistem apa, Pak?"), fade out sebelum morph; tanpa ikon hukuman/rantai/push-up
- [ ] Musik latar lo-fi: turun saat dialog, hangat saat penugasan, riser B5→B6
- [ ] Kamera: push-in total 100%→105%, shake di sekitar frame 192–202 (sepatu jatuh)
- [ ] Review animatic skit penuh 63,90 dtk (audio + animasi + subtitle)

---

## Fase 4 — Scene Lain S00–S09
Detail visual & naskah: `01`, `02`, `03`, `05`, `09`, `12` (acuan timecode resmi = `09`). Total 9.447 frame.
> **Aset hanya 3 video:** S00 = video pembukaan; S02 (opsional potongan S03/S09) = video latar belakang Raffi; S08 = video webcam demo portrait 13 dtk pertama. S03–S07 & S09 = VO + animasi tanpa A-roll; segmen ESP32/malam di S08 = simulasi berlabel `SIMULASI`.
- [ ] `S00_ColdOpen` (0–360): video pembukaan + HUD + teks "RAPI atau BERANTAKAN?" + VO Raffi (`raffi_s00.wav`)
- [ ] `S01_Title` (360–600): grid flip + judul "MATA KEDUA UNTUK LAB" (musik)
- [ ] `S02_LatarMasalah` (2517–3057, 18 dtk): video latar belakang Raffi + VO Raffi versi baru ("Kami mulai berpikir...") + animasi/HUD
- [ ] `S03_Tujuan` (3057–3657, 20 dtk): VO Raffi + 3 kartu tujuan (Akurasi, Tangguh, Terintegrasi) + handoff "Hendrik, silakan."
- [ ] `S04_Dataset` (3657–4677, 34 dtk): VO Hendrik + animasi counter 194 → 97:97 → 158×6=948 → 1.128 + anti-leakage per `group_id`
- [ ] `S05_DataUnderstanding` (4677–5787, 37 dtk): VO Hendrik + animasi transformasi 5 kondisi + 5 panel holdout + handoff ke Riel
- [ ] `S06_ArsitekturYOLO` (5787–7077, 43 dtk): VO Riel + diagram YOLOv8n-cls + fine-tuning + pembanding Model 2.1 ML
- [ ] `S07_Benchmark` (7077–8007, 31 dtk): VO Riel + bar chart 99,44% / 95,00% / 68,89% / 67,78%; `esp32_night` 97,22%
- [ ] `S08_DemoSistem` (8007–8967, 32 dtk): demo webcam portrait 13 dtk pertama sebagai kartu kiri + panel HUD kanan → Mode Jaga Lab (simulasi) → alarm/notif/LED/CSV (simulasi) → split-screen demo siang + simulasi ESP32/malam berlabel `SIMULASI`; VO Riel 65 kata (`riel_s08.wav`, lihat `13`)
- [ ] `S09_Penutup` (8967–9447, 16 dtk): VO Raffi + animasi callback, 194 / 1.128 / 99,44%, kredit

Jika belum ada footage/audio asli: buat placeholder (warna + label + teks VO) agar timeline 9.447 frame bisa dites utuh.

---

## Fase 5 — Integrasi Aset (hanya 3 video + VO/TTS)
> **Tempat menaruh file + penamaan lengkap:** `video/public/README.md` (video → `video/public/footage/`, audio → `video/public/audio/`). Minta file asli via Drive/zip, bukan WhatsApp.
> **Realitas:** hanya 3 video (pembukaan, latar belakang Raffi, demo webcam siang). Tidak ada A-roll Hendrik/Riel, B-roll lab, maupun footage fisik ESP32/malam. Detail: `video/docs/12-demo-vo-dan-improvisasi-aset.md`.
- [ ] Konfirmasi & salin **3 video** ke `video/public/footage/`:
      - `pembukaan.mp4` (S00)
      - `raffi_latar_belakang.mp4` (S02; opsional potongan S03/S09)
      - `demo_webapp.mp4` — pilih kandidat portrait 720×1280: 2 file identik 34,04 dtk/25 fps/±16 MB **atau** 32,97 dtk/30 fps/±6,9 MB; hanya 13 dtk pertama dipakai
- [ ] Audio VO per segmen (9 file, rekam atau TTS placeholder): `raffi_s00.wav`, `raffi_s02.wav`, `raffi_s03.wav`, `raffi_s09.wav`, `hendrik_s04.wav`, `hendrik_s05.wav`, `riel_s06.wav`, `riel_s07.wav`
- [ ] Rekam VO demo Riel S08 (65 kata / 32 dtk) → `audio/riel_s08.wav` — naskah siap baca: `video/docs/13-teleprompter-vo-s08.md`; atau pakai TTS placeholder profil `riel` sementara
- [ ] **Tidak perlu** merekam A-roll Hendrik/Riel, B-roll rak/lab, footage ESP32-CAM, atau kondisi malam
- [ ] Salin gambar dataset kurasi ke `video/public/dataset/` dan screenshots bila perlu
- [ ] Pilih & masukkan musik latar bebas royalti + SFX ke `video/public/music/`
- [ ] Ganti placeholder `<Audio>`/`<OffthreadVideo>` dengan file asli; ukur durasi aktual
- [ ] Sesuaikan `TIMINGS` S02–S09 ke durasi audio asli (jaga total 4:50–5:15); catat setiap perubahan
- [ ] (Opsional, final) Ganti voice TTS Edge Hendrik/Riel/Raffi/Pak Mul ke voice pria berbeda per karakter (ElevenLabs/Azure/Google) lalu regenerate manifest + hitung ulang `SKIT_TIMELINE`

---

## Fase 6 — QA & Render Final
- [ ] Cek durasi total (target 5:14.90, boleh 4:50–5:15), 1920×1080, 30 fps, H.264 MP4
- [ ] Cek sinkron audio–animasi di skit (tidak ada dialog terpotong/tertumpuk); total 16 baris/101 kata, suara efektif 51,28 dtk
- [ ] Cek kontinuitas skit → Raffi S02: "dimulailah proyek ini" diucapkan Raffi di akhir skit; S02 mulai "Kami mulai berpikir..." — tidak ada kalimat berulang/tertinggal
- [ ] Cek tidak ada framing hukuman/push-up/permalukan; penugasan terasa kepercayaan; Riel & Raffi antusias
- [ ] Cek wajah Hendrik, Riel, Raffi di skit dikenali mirip foto asli
- [ ] Cek label `SIMULASI` terlihat di segmen ESP32/malam S08; demo webcam tampil sebagai kartu portrait (bukan full-bleed)
- [ ] Cek angka proyek: 194 (97+97), 158/36, 948, 5×36, 1.128, 99,44%, 95,00%, 68,89%, 67,78%, 97,22%
- [ ] Cek ejaan/lafal istilah ("YOLOv8n-cls", "ESP32-CAM", "PSD", "Lab Sister", "Riel", "Raffi") dan subtitle
- [ ] Review bareng tim; perbaiki temuan
- [ ] Render final → `video/out/mata-kedua-untuk-lab.mp4`
- [ ] Cek file output bisa diputar di player standar & ukuran wajar

---

## Langkah Berikutnya Sekarang (urut prioritas)
1. **Taruh foto & 3 video** (Fase 1.2 A + Fase 5): foto Hendrik/Riel/Raffi → `video/assets/photos/`; `pembukaan.mp4`, `raffi_latar_belakang.mp4`, pilih kandidat `demo_webapp.mp4` → `video/public/footage/`
2. **Generate 3 sheet dari foto** via tool image AI user + `prompt-karakter-dari-foto.md` → simpan di `video/assets/concepts/` → crop 4 karakter ke `video/public/skit/` + props/FX SVG
3. **Scaffold Remotion** (Fase 2): `package.json`, `Root.tsx`, `timings.ts`, komposisi kosong 9.447 frame (S01B = 1.917 frame)
4. **Bangun skit `S01B_Skit`** (Fase 3): background + audio 16 TTS dari `SKIT_TIMELINE` + 4 karakter + ekspresi/props → animatic 63,90 dtk
5. **Scene animasi S01, S04–S07, S09** + integrasi 3 video di S00/S02/S03/S08 (Fase 4)

## Perintah Cek Cepat
```powershell
# daftar baris naskah skit
python video\scripts\tts\generate_tts.py --list

# regenerate TTS (jika naskah/rate berubah) — lalu cek manifest & SKIT_TIMELINE
python video\scripts\tts\generate_tts.py --provider edge --force

# verifikasi angka & timeline yang tertulis di kode
node -e "const m=JSON.parse(require('fs').readFileSync('video/src/data/skitAudioManifest.json','utf8')); console.log(Object.keys(m.lines).length, m.totalSpeechSec, m.totalFileDurationSec)"

# cek TypeScript
npx -y -p typescript@5.6.3 tsc --noEmit -p video\tsconfig.json

# nanti setelah Remotion terpasang
cd video; npm install; npm run studio
```
