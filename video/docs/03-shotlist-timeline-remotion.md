# 03 — Shotlist & Timeline Remotion

> **REVISI 20 Des:** timeline resmi kini **5:14.90 (314,90 detik / 9.447 frame @30fps)**, dengan **skit animasi full AI `S01B_Skit` 63,90 detik (1.917 frame)** setelah title card. Semua scene setelah skit berada di frame 2.517–9.447. Urutan & durasi resmi ada di [`09-timeline-dan-integrasi-skit.md`](./09-timeline-dan-integrasi-skit.md); detail skit di `06`–`10`.
>
> **Realitas aset:** footage yang tersedia hanya **video pembukaan** (S00), **video latar belakang Raffi** (S02; opsional S03/S09), dan **video webcam demo** (S08, siang, portrait). Tidak ada A-roll Hendrik/Riel, B-roll lab, atau footage ESP32/malam. S03–S07 dan S09 = VO + animasi; S08 = demo webcam + simulasi berlabel `SIMULASI`. Lihat [`12-demo-vo-dan-improvisasi-aset.md`](./12-demo-vo-dan-improvisasi-aset.md).

**Komposisi:** `MataKeduaUntukLab` • 1920×1080 • 30 fps • **9.447 frame (5:14.90)**
Semua timecode = `detik × 30`. Setelah VO final tersedia, ukur durasi tiap segmen dan update `src/timings.ts`; geser `from` scene berikutnya secara berantai—**jangan** ubah durasi `S01B_Skit` tanpa regenerate TTS + manifest.

## Ringkasan Timeline

| ID | Scene | From (frame) | Durasi (frame) | Detik | Sumber visual | Audio |
|---|---|---:|---:|---:|---|---|
| S00 | `S00_ColdOpen` | 0 | 360 | 0:00–0:12 | **Video pembukaan** + HUD | `audio/raffi_s00.wav` (VO rekam/TTS placeholder) |
| S01 | `S01_Title` | 360 | 240 | 0:12–0:20 | Animasi penuh | Musik |
| **S01B** | **`S01B_Skit`** | **600** | **1917** | **0:20.00–1:23.90** | **Skit animasi full AI (4 karakter + dosen lain)** | **16 MP3 TTS AI `audio/skit/`** |
| S02 | `S02_LatarMasalah` | 2517 | 540 | 1:23.90–1:41.90 | **Video latar belakang Raffi** + animasi/HUD | `audio/raffi_s02.wav` (atau audio footage yang cocok) |
| S03 | `S03_Tujuan` | 3057 | 600 | 1:41.90–2:01.90 | VO + 3 kartu animasi (opsional cutaway video Raffi) | `audio/raffi_s03.wav` |
| S04 | `S04_Dataset` | 3657 | 1020 | 2:01.90–2:35.90 | Animasi data penuh + VO (tanpa A-roll) | `audio/hendrik_s04.wav` (TTS/rekaman) |
| S05 | `S05_DataUnderstanding` | 4677 | 1110 | 2:35.90–3:12.90 | Animasi transformasi foto + VO | `audio/hendrik_s05.wav` (TTS/rekaman) |
| S06 | `S06_ArsitekturYOLO` | 5787 | 1290 | 3:12.90–3:55.90 | Animasi diagram YOLO + VO | `audio/riel_s06.wav` (TTS/rekaman) |
| S07 | `S07_Benchmark` | 7077 | 930 | 3:55.90–4:26.90 | Animasi bar chart + VO | `audio/riel_s07.wav` (TTS/rekaman) |
| S08 | `S08_DemoSistem` | 8007 | 960 | 4:26.90–4:58.90 | **Demo webcam portrait** 13 dtk pertama + simulasi Jaga Lab/ESP/malam + HUD | `audio/riel_s08.wav` (+ SFX; audio footage di-mute) |
| S09 | `S09_Penutup` | 8967 | 480 | 4:58.90–5:14.90 | Animasi callback + VO (opsional potongan video Raffi) | `audio/raffi_s09.wav` |
| — | **TOTAL** | — | **9447** | **5:14.90** | — | Musik latar penuh, ducking -18 dB di bawah suara |

**Transisi default antar scene:** 12–18 frame. Gunakan salah satu dari:
- `fade` (opacity) untuk perpindahan lembut footage ↔ animasi;
- `scanWipe` — garis scan line vertikal menyapu dari kiri (khusus masuk/keluar scene animasi & match cut, biar konsisten dengan motif HUD);
- hard cut untuk bagian dalam S08 atau cutaway singkat.

---

## Design Tokens (saran, taruh di `src/theme.ts`)

```ts
export const theme = {
  colors: {
    bg: '#0B1220',
    bgSoft: '#101828',
    text: '#F4F6FA',
    muted: '#94A3B8',
    grid: '#1E293B',
    messy: '#FF5A5F',
    neat: '#2DD4A7',
    accent: '#F5C451',
  },
  font: 'Plus Jakarta Sans',
  radius: 24,
  fps: 30,
  width: 1920,
  height: 1080,
} as const;
```

---

## Detail per Scene

### S00 — Cold Open (0–360)
- **Layers:** `<OffthreadVideo src={staticFile('footage/pembukaan.mp4')} muted />` full-bleed (object-fit cover, mungkin scale 1.05 + slow drift), vignette gelap di tepi, lalu `<HudOverlay />`. *(Nama file footage direncanakan; sesuaikan setelah konfirmasi.)*
- **HUD:** bracket viewfinder 4 sudut (stroke putih 70%), titik REC merah berkedip (`Math.floor(frame/15) % 2`), teks `CAM 01 · LAB SEPATU · 00:00:0X` (monospace), scan line horizontal bergerak pelan.
- **Teks:** di frame 270–360 muncul `RAPI` (teal) dan `BERANTAKAN` (coral) bergantian setiap 15 frame di tengah, dengan sedikit scale spring.
- **Transisi keluar:** freeze frame di frame 345–360 → zoom-in halus ke tengah → masuk S01.

### S01 — Title Card (360–600)
- **Layers:** background `theme.colors.bg`; `<RackGrid />` 5×4 tile dengan perspektif tipis (rotateX 8deg), tiap tile flip `scaleY`/rotateY berdasarkan `spring` dengan delay `index * 2` frame; tile acak berubah warna `messy`/`neat`, lalu sebagian memudar jadi gelap.
- **Judul:** `MATA KEDUA UNTUK LAB` muncul per kata (stagger 6 frame, slide-up + opacity), ukuran ~128px bold. Subjudul ~40px muted. Kredit kecil `Raffi · Hendrik · Riel` di bawah.
- **Scan wipe keluar** 18 frame di akhir.

### S01B — Skit Full AI "Satu Rak, Satu Pelajaran" (600–2517, 1.917 frame)
- **Sumber tunggal timing:** `SKIT_TIMELINE` di `src/data/skitTimings.ts` (dibaca dari `skitScript.json` + `skitAudioManifest.json`). Jangan hardcode dialog/beat.
- **Beat relatif (global = +600):**
  - B1 `establishing` 0–135 → global 600–735
  - B2 `hendrikEnter` 135–330 → 735–930
  - B3 `pakMulEnter` 330–591 → 930–1191
  - B4 `teguran` 591–1046 → 1191–1646
  - B5 `penugasan` 1046–1812 → 1646–2412
  - B6 `transisi` 1812–1917 → 2412–2517
- **Panel P01–P17** mengikuti [`07-storyboard-skit.md`](./07-storyboard-skit.md): establishing Lab Sister → Hendrik masuk & menendang sepatu → Pak Mul lihat rak & chat dosen lain → teguran tenang & nasihat → panggil Riel & Raffi → "Ini bukan hukuman..." + mission card → penjelasan sistem → "Kami sanggup, Pak." → "Bagus. Selesaikan, mulai dari data." / "Mulai dari data." → push-in rak & morph grid dataset → match cut ke Raffi.
- **Empat karakter animasi:** Hendrik, Riel, Raffi (wajah dari foto asli), Pak Mul. Dosen lain hanya suara + chat bubble.
- **UI/teks di Remotion:** papan nama "LAB SISTER", label slot `01`–`06`, sticky note "TOLONG RAPIKAN SEPATU", chat bubble, mission card, HUD, subtitle. Jangan dari image AI.
- **Audio:** 16 file MP3 TTS AI di `audio/skit/`; diputar per baris di `line.audioFromFrame` (bukan `fromFrame`) karena hening awal file. Detail teknis: `10` & `11`.
- **SFX utama:** door, steps, shoe_drop (2×), phone_buzz, chat_pop, steps_call, ui_card, sparkle, riser, whoosh, scan (cue di `07`/`10`).
- **Transisi keluar:** match cut grid dataset → Raffi on-camera (S02) di frame 2517.

### S02 — Latar Belakang & Masalah (2517–3057, 540 frame = 18 detik)
- **Blok A — Raffi on-camera (2517–2877 = 360 frame / 12 detik, rel 0:00–0:12):**
  - `<OffthreadVideo src={staticFile('footage/raffi_latar_belakang.mp4')} muted />` full-bleed atau framed rounded di atas background `bg` + grid tipis; framing medium Raffi di depan rak/lab.
  - `<LowerThird title="Latar Belakang" subtitle="Raffi" />` slide-in di awal blok.
  - Audio: `audio/raffi_s02.wav` (VO rekam/TTS sesuai skrip `02`/`09`) di atas footage yang di-mute. Kalau audio asli **video latar belakang Raffi** sudah cocok dengan kalimat pembuka, boleh dipakai potongannya; pastikan tidak dobel dengan VO dan tidak mengulang kalimat penutup skit.
  - Chip muncul sinkron: `Masalah berulang` (sekitar fr 2580), `Butuh sistem, bukan cuma teguran` (sekitar fr 2700), masuk dari kiri dengan spring.
- **Blok B — VO + animasi/HUD (2877–3057 = 180 frame / 6 detik, rel 0:12–0:18):**
  - Animasi split ilustrasi rak berantakan vs rapi (dari latar `lab_sister_bg.jpg` + close-up/props) atau grid thumbnail dataset; ikon `Kamera + AI` dengan lens ring berputar; chip `Computer Vision`.
  - Audio VO: "Di sinilah computer vision masuk: kamera dan AI yang bisa menilai rak secara otomatis."
  - Scan wipe keluar 12–18 frame di akhir (3045–3057).

### S03 — Tujuan (3057–3657, 600 frame = 20 detik)
- **Blok A — Raffi on-cam/cutaway (3057–3177 = 120 frame / 4 detik):**
  - Potongan footage **video latar belakang Raffi** (bila cocok) atau langsung animasi; lower-third `Tujuan`.
  - VO: "Makanya, tujuan proyek ini ada tiga."
- **Blok B — 3 kartu tujuan (3177–3567 = 390 frame / 13 detik):**
  - Background gelap, 3 kartu horizontal (masing-masing ~480px, gap 40) slide-up spring stagger 12 frame:
    - `01 Akurasi` (target icon, aksen teal) — subteks `Membedakan rapi vs berantakan`
    - `02 Tangguh` (kamera/low-light icon, aksen kuning) — subteks `ESP32-CAM · low-res · blur · gelap`
    - `03 Terintegrasi` (monitor/notification icon, aksen coral/teal) — subteks `Kamera → deteksi → notifikasi`
  - Tiap kartu aktif disorot saat disebut: border glow + scale 1.03 (perkiraan fr 3200, 3320, 3440; sesuaikan dengan timing audio final).
- **Blok C — Transisi (3567–3657 = 90 frame / 3 detik):**
  - Tanpa VO handoff; gunakan kartu nama kecil `Hendrik — Dataset` dan scan wipe ke S04.

### S04 — Dataset (3657–4677, 1020 frame = 34 detik) — TANPA A-ROLL
- **Visual:** animasi penuh di atas background gelap + grid tipis. VO Hendrik (`audio/hendrik_s04.wav`) di atasnya; chip `Hendrik — Dataset` muncul di awal. Tidak ada footage Hendrik.
- **Animasi data:**
  1. **Mosaik 194 (3657–3927 = 270 frame / 9 detik):** grid thumbnail 6×4 berganti-ganti dari 24–30 foto kurasi (bukan 194 file; cycle index) muncul acak; counter besar naik dari 0 → 194 dengan easing. Sekitar fr 3797–3927 counter berhenti di **194** lalu terpecah jadi **97 Berantakan** (coral) dan **97 Rapi** (teal) pada dua donut/bar.
  2. **× 6 skenario (3927–4167 = 240 frame / 8 detik):** label `158 foto latih × 6 skenario`; counter melompat dari 158 → **948**. Enam chip skenario muncul: `orig`, `lowres`, `blur_gray`, `esp32_combo`, `night_dark`, `esp32_night`.
  3. **5 kondisi uji (4167–4377 = 210 frame / 7 detik):** 5 kartu kecil `val_orig`, `val_lowres`, `val_esp32`, `val_night`, `val_esp32_night`, masing-masing `× 36`; total holdout `180`.
  4. **Total 1.128 & anti-leakage (4377–4617 = 240 frame / 8 detik):** angka total raksasa `1.128` muncul (scale spring, aksen kuning); lalu animasi 4 grup foto berlabel `group_id` (mis. `24-003`, `24-006`, `24-026`, `24-031`) bergerak ke dua kotak `TRAIN` dan `HOLDOUT`; semua varian dari grup yang sama masuk kotak yang sama; muncul badge `✓ split per group_id`.
  5. **Hold & transisi (4617–4677 = 60 frame / 2 detik):** angka/chip tetap, lalu scan wipe ke S05.

### S05 — Data Understanding (4677–5787, 1110 frame = 37 detik) — SCENE ANDALAN, TANPA A-ROLL
- **Visual:** animasi penuh; VO Hendrik (`audio/hendrik_s05.wav`) di atasnya. Foto rak sepatu yang sama (dari `dataset/`) tampil di tengah sebagai kartu besar (~900×620, rounded 28, shadow), background gelap dengan grid tipis. Kiri atas: label kondisi besar (`KAMERA HP` → `LOW-RES` → `ESP32-CAM` → `MALAM` → `ESP32 + MALAM`). Bawah foto: 4–5 chip parameter yang berubah.
- **Cara ganti gambar:** cross-fade + efek CSS filter bertahap; untuk hasil akhir gunakan **file hasil simulasi asli** dari `model2.1/dataset_simulasi/val_*` untuk tiap kondisi agar autentik, lalu tambahkan efek visual halus di atasnya. Scan line shutter transition 10–14 frame tiap ganti kondisi.
- **Tahap transformasi:**
  - `orig` — 4677–4857 (180 frame / 6 dtk): gambar asli, label `KAMERA HP`
  - `lowres` — 4857–5007 (150 frame / 5 dtk): pixelate revelation; chip `140–260 px`, `JPEG q22–42`, label `LOW-RES`
  - `esp32_combo` — 5007–5157 (150 frame / 5 dtk): blur + desaturasi; chip `blur 1.8–4.0`, `saturasi 0.20–0.55`, `noise + flip`, label `ESP32-CAM`
  - `night_dark` — 5157–5307 (150 frame / 5 dtk): darkening overlay + grain/noise SVG; chip `gamma 1.85–2.85`, `brightness 0.28–0.56`, `contrast 0.55–0.85`, label `MALAM`
  - `esp32_night` — 5307–5457 (150 frame / 5 dtk): semua efek, shutter flash 3 frame; chip `low-res + blur + noise tinggi`, label `ESP32 + MALAM`
- **5 panel holdout (5457–5607 = 150 frame / 5 dtk):** kelima foto kondisi tampil berdampingan (masing-masing ~300×210), label di bawah: `Asli`, `Low-res`, `ESP32`, `Malam`, `ESP32 Malam`, dan `× 36 citra uji`.
- **Transisi (5607–5787 = 180 frame / 6 dtk):** teks `Model harus tetap kenal →`, chip `Riel — Arsitektur YOLO`; tanpa kalimat VO penghubung; scan wipe ke S06.

### S06 — Arsitektur YOLO (5787–7077, 1290 frame = 43 detik) — TANPA A-ROLL
- **Visual:** animasi penuh; VO Riel (`audio/riel_s06.wav`). Chip `Riel — Arsitektur YOLO` di awal. Tidak ada footage Riel.
- **Alur diagram (5787–6927 = 1140 frame / 38 dtk):**
  - **Input → Backbone → Feature vector (5787–6147 = 360 frame / 12 dtk):**
    1. Kartu foto input `224×224` (thumbnail sepatu), label `Input 224×224`.
    2. Panah data (titik-titik bergerak) ke blok **Backbone CNN — YOLOv8n-cls**: 3–4 layer bertumpuk dengan mini-grid konvolusi & feature map (kotak-kotak kecil highlight bergantian); label `Ekstraksi ciri visual`.
    3. **Vektor fitur:** deretan 32–48 batang vertikal dengan tinggi acak-stabil, label `Feature vector`.
  - **Classifier + fine-tune (6147–6567 = 420 frame / 14 dtk):**
    4. **Classifier head:** blok `Linear → Softmax` → dua bar probabilitas: `Rapi 99.2%` (teal) dan `Berantakan 0.8%` (coral).
    5. Sekitar fr 6387 muncul badge `Pretrained → Fine-tune` dengan chip `948 citra`, `8 epoch`, `batch 16`, `dropout 0.15`, `imgsz 224`.
  - **Split pembanding (6567–6927 = 360 frame / 12 dtk):** dua jalur bercabang dari blok embedding: jalur atas `Pure YOLO v2` (end-to-end, aksen teal) dan jalur bawah `Model 2.1 ML` (`Embedding YOLO → SVM RBF`, aksen kuning).
- **Transisi (6927–7077 = 150 frame / 5 dtk):** teks/pertanyaan "Sekarang, apakah ini benar-benar bikin modelnya lebih tahan?" dengan pulse; scan wipe ke S07.
- **Teks layar:** `Input 224×224` → `Backbone CNN` → `Feature Vector` → `Classifier` → `Rapi / Berantakan`; `Fine-tune: 948 citra · 8 epoch · batch 16 · dropout 0.15`; `Pure YOLO v2 — end-to-end` | `Model 2.1 ML — embedding + SVM RBF`.

### S07 — Benchmark (7077–8007, 930 frame = 31 detik) — TANPA A-ROLL
- **Visual:** animasi bar chart + VO Riel (`audio/riel_s07.wav`), tanpa footage Riel.
- **Layout:** 5 grup kondisi di sumbu X: `Asli`, `Low-res`, `ESP32`, `Malam`, `ESP32 Malam`. Tiap grup 2–4 batang model; tampilkan 4 model sekaligus atau animasi 2 babak:
  - **Babak 1 (7077–7437 = 360 frame / 12 dtk):** batang model lama (Pure YOLO v1 & Model 2.0 ML) tumbuh; yang turun di bawah 70% dianimasikan berkedip coral. Angka persen muncul di puncak batang. Callout saat disebut: `58.33%`, `50.0%`, `44.44%`, `52.78%`, `47.22%`.
  - **Babak 2 (7437–7947 = 510 frame / 17 dtk):** batang Pure YOLO v2 & Model 2.1 ML tumbuh teal/kuning; highlight khusus batang `ESP32 Malam` = `97.22%` dengan ring pulse. Muncul kartu ringkasan: **Pure YOLO v2 — rata-rata 99.44%** (teal) dan **Model 2.1 ML — 95.00%** (kuning).
  - **Closing (7947–8007 = 60 frame / 2 dtk):** footer `Sumber: model2.1/outputs/evaluations/benchmark_summary.csv`; hold lalu cut/fade ke S08.
- **Data akurat (satu sumber: `src/data/projectData.ts`):**

```ts
export const BENCHMARK = [
  { model: 'Pure YOLO v2',       values: [100, 100, 100, 100, 97.22], avg: 99.44, highlight: true },
  { model: 'Model 2.1 ML',       values: [100, 100, 100, 91.67, 83.33], avg: 95.0 },
  { model: 'Pure YOLO v1 (Lama)', values: [100, 91.67, 58.33, 50.0, 44.44], avg: 68.89, old: true },
  { model: 'Model 2.0 ML (Lama)', values: [100, 86.11, 52.78, 52.78, 47.22], avg: 67.78, old: true },
] as const;
export const CONDITIONS = ['Asli', 'Low-res', 'ESP32', 'Malam', 'ESP32 Malam'] as const;
```

### S08 — Demo Sistem (8007–8967, 960 frame = 32 detik)
- **Footage utama:** `footage/demo_webapp.mp4` — screen recording webapp via **webcam, siang**, **portrait 720×1280**, 25–30 fps, ±33–34 dtk *(kandidat belum dipilih/ditempatkan)*. Ambil **13 detik pertama** (rel 0:00–0:13) dan tampilkan sebagai **kartu vertikal rounded** (tinggi ±880 px) di kiri frame, dengan panel stepper + HUD di kanan — **bukan full-bleed 16:9**. **Tidak ada footage ESP32/malam**; segmen itu disimulasikan di Remotion dengan label `SIMULASI`.
- **Timeline internal:**
  - **Rel 0:00–0:08 (8007–8247 = 240 frame):** demo portrait (detik 0–8) — buka webapp → upload/jepret foto → proses; panel kanan menampilkan stepper/HUD; chip `DEMO WEBCAM`.
  - **Rel 0:08–0:13 (8247–8397 = 150 frame):** demo portrait (detik 8–13) — hasil prediksi + confidence; kartu prediksi overlay.
  - **Rel 0:13–0:22 (8397–8667 = 270 frame):** **Mode Jaga Lab (simulasi Remotion):** stepper 4 langkah progresif sinkron narasi: `1 Deteksi orang & sepatu` → `2 Tunggu rak kosong & stabil` → `3 Klasifikasi rapi/berantakan` → `4 Alarm + notifikasi + LED`; kotak deteksi simulasi oranye `Orang 92%` & biru `Sepatu ×4`; panel statistik.
  - **Rel 0:22–0:26 (8667–8787 = 120 frame):** alarm, notifikasi desktop, LED menyala (simulasi), panel statistik + tombol `Export CSV`.
  - **Rel 0:26–0:32 (8787–8967 = 180 frame):** **split-screen:** kiri demo webcam siang (kartu portrait), kanan panel simulasi ESP32-CAM + kondisi malam (low-res, noise, gamma turun, sudut bracket HUD, timestamp), label `SIMULASI` permanen; caption `data uji: ESP32 + malam`; tampilkan sample `val_esp32_night`.
- **Overlay Remotion:** kartu prediksi `BERANTAKAN 96%` coral / `RAPI 94%` teal (pakai angka aktual dari rekaman demo jika ada); callout kecil `Tab Kamera`, `Tab ESP32-CAM`, `Cari Otomatis`, `Export CSV`; chip `SIMULASI` untuk panel ESP/malam.
- **Audio:** VO Riel (`audio/riel_s08.wav`, 65 kata; lihat `13`), audio footage demo di-mute; SFX alarm/notifikasi.
- **Tanpa handoff:** S09 Raffi langsung membuka dengan "Jadi, dari 194 foto asli..." (lihat `02`/`12`).

### S09 — Penutup (8967–9447, 480 frame = 16 detik) — TANPA A-ROLL
- **Latar:** animasi callback rak sepatu/lab — bisa dari `lab_sister_bg.jpg` + close-up rak + thumbnail dataset; boleh memakai ulang potongan **video latar belakang Raffi** bila cocok. Grid slot menyapu dan "merapikan" tampilan (tile berubah ke teal). Tidak perlu B-roll baru.
- **Punch numbers (muncul berurutan sekitar fr 9027, 9087, 9147):** `194 foto asli` → `1.128 citra multi-skenario` → `99,44% rata-rata`.
- **Judul & kredit (fr 9237+):** `MATA KEDUA UNTUK LAB`, `Raffi · Hendrik · Riel`, `Terima kasih`. Fade out 30 frame terakhir (9417–9447), musik fade out.
- **Audio:** VO Raffi (`audio/raffi_s09.wav`).

---

## Pemetaan Komponen → File (ringkas)

| Komponen | File (rencana) | Dipakai di |
|---|---|---|
| `HudOverlay` | `src/components/HudOverlay.tsx` | S00, S08 |
| `LowerThird` | `src/components/LowerThird.tsx` | S02, S03, S04, S05, S06, S07 |
| `RackGrid` | `src/components/RackGrid.tsx` | S01, S09 |
| `ScanWipe` | `src/components/ScanWipe.tsx` | Transisi antar scene animasi |
| `Counter` | `src/components/Counter.tsx` | S04, S09 |
| `CalloutChip` | `src/components/CalloutChip.tsx` | S02, S04, S05, S06, S08 |
| `PhotoTransform` | `src/scenes/S05_DataUnderstanding.tsx` (internal) | S05 |
| `YoloDiagram` | `src/scenes/S06_ArsitekturYOLO.tsx` (internal) | S06 |
| `BenchmarkChart` | `src/scenes/S07_Benchmark.tsx` (internal) | S07 |
| `S01B_Skit` + `skit/*` | `src/scenes/S01B_Skit.tsx`, `src/scenes/skit/` | S01B (detail di `10`) |
| Data konstanta | `src/data/projectData.ts` | S04, S05, S07, S09 |
