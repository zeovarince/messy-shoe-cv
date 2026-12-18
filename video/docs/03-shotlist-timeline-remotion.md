# 03 — Shotlist & Timeline Remotion

> **REVISI:** dokumen ini ditulis **sebelum skit ditambahkan**. Urutan & durasi resmi kini ada di [`09-timeline-dan-integrasi-skit.md`](./09-timeline-dan-integrasi-skit.md) (target **5:14**, ada skit `S01B_Skit` 63,36 detik setelah title card; semua scene setelah skit bergeser +101 frame). Detail animasi scene S04–S09 di bawah tetap dipakai; abaikan timecode lamanya.

**Komposisi:** `MataKeduaUntukLab` • 1920×1080 • 30 fps • 8.700 frame (4:50 — **lama**)
Semua timecode = `detik × 30`. Setelah audio asli direkam, ukur durasi tiap segmen dan update `src/timings.ts`; geser `from` scene berikutnya secara berantai.

## Ringkasan Timeline

| ID | Scene | From (frame) | Durasi (frame) | Detik | Sumber visual | Audio |
|---|---|---:|---:|---:|---|---|
| S00 | `S00_ColdOpen` | 0 | 360 | 0:00–0:12 | Footage B-roll + HUD | `audio/raffi_s00.wav` (+ ambient footage) |
| S01 | `S01_Title` | 360 | 240 | 0:12–0:20 | Animasi penuh | Musik |
| S02 | `S02_LatarMasalah` | 600 | 1050 | 0:20–0:55 | A-roll Raffi + cutaway B-roll | `audio/raffi_s02.wav` |
| S03 | `S03_Tujuan` | 1650 | 750 | 0:55–1:20 | A-roll Raffi → 3 kartu animasi | `audio/raffi_s03.wav` |
| S04 | `S04_Dataset` | 2400 | 1140 | 1:20–1:58 | A-roll Hendrik → animasi data | `audio/hendrik_s04.wav` |
| S05 | `S05_DataUnderstanding` | 3540 | 1200 | 1:58–2:38 | A-roll 6s → transformasi foto | `audio/hendrik_s05.wav` |
| S06 | `S06_ArsitekturYOLO` | 4740 | 1410 | 2:38–3:25 | A-roll Riel → diagram arsitektur | `audio/riel_s06.wav` |
| S07 | `S07_Benchmark` | 6150 | 990 | 3:25–3:58 | Animasi bar chart | `audio/riel_s07.wav` |
| S08 | `S08_DemoSistem` | 7140 | 1020 | 3:58–4:32 | Footage demo + overlay | `audio/riel_s08.wav` (+ audio demo 1–2s) |
| S09 | `S09_Penutup` | 8160 | 540 | 4:32–4:50 | Footage callback + animasi kredit | `audio/raffi_s09.wav` (+ musik fade) |
| — | **TOTAL** | — | **8700** | **4:50** | — | Musik latar penuh, ducking -18 dB di bawah suara |

**Transisi default antar scene:** 12–18 frame. Gunakan salah satu dari:
- `fade` (opacity) untuk perpindahan lembut A-roll ↔ animasi;
- `scanWipe` — garis scan line vertikal menyapu dari kiri (khusus masuk/keluar scene animasi & match cut, biar konsisten dengan motif HUD);
- hard cut untuk cutaway B-roll di dalam S02.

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
- **Layers:** `<OffthreadVideo src={footage/rak_berantakan_1.mp4} muted />` full-bleed (object-fit cover, mungkin scale 1.05 + slow drift), vignette gelap di tepi, lalu `<HudOverlay />`.
- **HUD:** bracket viewfinder 4 sudut (stroke putih 70%), titik REC merah berkedip (`Math.floor(frame/15) % 2`), teks `CAM 01 · LAB SEPATU · 00:00:0X` (monospace), scan line horizontal bergerak pelan.
- **Teks:** di frame 270–360 muncul `RAPI` (teal) dan `BERANTAKAN` (coral) bergantian setiap 15 frame di tengah, dengan sedikit scale spring.
- **Transisi keluar:** freeze frame di frame 345–360 → zoom-in halus ke tengah → masuk S01.

### S01 — Title Card (360–600)
- **Layers:** background `theme.colors.bg`; `<RackGrid />` 5×4 tile dengan perspektif tipis (rotateX 8deg), tiap tile flip `scaleY`/rotateY berdasarkan `spring` dengan delay `index * 2` frame; tile acak berubah warna `messy`/`neat`, lalu sebagian memudar jadi gelap.
- **Judul:** `MATA KEDUA UNTUK LAB` muncul per kata (stagger 6 frame, slide-up + opacity), ukuran ~128px bold. Subjudul ~40px muted. Kredit kecil `Raffi · Hendrik · Riel` di bawah.
- **Scan wipe keluar** 18 frame.

### S02 — Latar Belakang & Masalah (600–1650)
- **Blok A (frame 600–1260 = 22s):** A-roll Raffi full-bleed dalam frame rounded (border 2px subtle) di atas background `bg` + grid tipis bergerak pelan; atau full screen dengan lower-third.
  - `<LowerThird title="Latar Belakang" subtitle="Raffi" />` slide-in frame 615.
  - Tiga chip masalah muncul sinkron kalimat: `Manual` (fr 780), `Tidak konsisten` (fr 900), `Terlewat` (fr 1020), masuk dari kiri dengan spring.
- **Blok B (frame 1260–1600 = ~11s):** cutaway B-roll rak berantakan/rapi split-screen atau cut cepat 3 potongan (3–4 detik each), overlay label `BERANTAKAN` coral / `RAPI` teal pojok kiri atas; muncul ikon `Kamera + AI` dengan lens ring berputar (frame 1440).
- **Blok C (frame 1600–1650):** cut-tipis ke wajah Raffi atau animasi teks pertanyaan "Bisakah komputer menilai otomatis?" sebelum masuk S03 (opsional, cukup 1 detik).

### S03 — Tujuan (1650–2400)
- **A-roll tipis (1650–1770 = 4s):** Raffi on-camera full-bleed dengan lower-third tetap.
- **Kartu tujuan (1770–2250):** background gelap, 3 kartu horizontal (`1600/3` lebar masing-masing ~480px, gap 40) slide-up spring stagger 12 frame:
  - `01 Akurasi` (target icon, aksen teal)
  - `02 Tangguh` (kamera/low-light icon, aksen kuning)
  - `03 Terintegrasi` (monitor/notification icon, aksen coral)
  - Tiap kartu aktif disorot saat disebut: border glow + scale 1.03 (pakai timing manual dari audio: kartu 1 mulai ±fr 1790, kartu 2 ±fr 1960, kartu 3 ±fr 2090).
- **A-roll handoff (2250–2400):** Raffi on-camera lagi, atau PiP card di kiri bawah sambil 3 kartu tetap tampil redup.

### S04 — Dataset (2400–3540)
- **A-roll Hendrik (2400–2700 = 10s):** full-bleed/framed + lower-third `Dataset`.
- **Animasi data (2700–3480):**
  1. **Mosaik 194 (2700–2940):** grid thumbnail 6×4 berganti-ganti dari 24–30 foto kurasi (bukan 194 file; cycle index) muncul acak; counter besar di tengah/kanan naik dari 0 → 194 dengan easing. Di frame ~2820 counter berhenti di **194** lalu terpecah jadi **97 Berantakan** (coral) dan **97 Rapi** (teal) pada dua donut/bar.
  2. **× 6 skenario (2940–3150):** label `158 foto latih × 6 skenario`; counter melompat dari 158 → **948**. Enam chip skenario muncul: `orig`, `lowres`, `blur_gray`, `esp32_combo`, `night_dark`, `esp32_night`.
  3. **5 kondisi uji (3150–3330):** 5 kartu kecil `val_orig`, `val_lowres`, `val_esp32`, `val_night`, `val_esp32_night`, masing-masing `× 36`; lalu angka total raksasa `1.128` muncul (scale spring, aksen kuning).
  4. **Anti-leakage (3330–3480):** animasi 4 grup foto berlabel `group_id` (mis. `24-003`, `24-006`, `24-026`, `24-031`) bergerak ke dua kotak `TRAIN` dan `HOLDOUT`; semua varian dari grup yang sama masuk kotak yang sama; muncul badge `✓ split per group_id`.
- **Transisi keluar:** scan wipe.

### S05 — Data Understanding (3540–4740) — SCENE ANDALAN
- **A-roll Hendrik (3540–3720 = 6s):** on-camera dengan lower-third `Data Understanding`.
- **Transformasi foto (3720–4480):**
  - **Layout:** kartu foto besar di tengah (mis. 900×620, rounded 28, shadow), di atas background gelap dengan grid tipis. Kiri atas: label kondisi besar (`KAMERA HP` → `LOW-RES` → `ESP32-CAM` → `MALAM` → `ESP32 + MALAM`). Bawah foto: 4–5 chip parameter yang berubah.
  - **Cara ganti gambar:** cross-fade + efek CSS filter bertahap (jangan andalkan CSS filter saja untuk hasil akhir; gunakan **file hasil simulasi asli** dari `model2.1/dataset_simulasi/val_*` untuk tiap kondisi agar autentik, lalu tambahkan efek visual halus di atasnya):
    - Tahap 1 `orig` — gambar asli (frame 3720–3850)
    - Tahap 2 `lowres` — pixelate revelation: overlay `backdrop-filter: blur`/grid pixel blocks yang mengecil, chip `140–260 px`, `JPEG q22–42` (3850–3990)
    - Tahap 3 `esp32_combo` — blur + desaturasi, chip `blur 1.8–4.0`, `saturasi 0.20–0.55`, `noise + flip` (3990–4130)
    - Tahap 4 `night_dark` — darkening overlay + grain/noise SVG, chip `gamma 1.85–2.85`, `brightness 0.28–0.56`, `contrast 0.55–0.85` (4130–4270)
    - Tahap 5 `esp32_night` — semua efek, shutter flash 3 frame, chip `low-res + blur + noise tinggi` (4270–4410)
  - **Scan line shutter transition** 10–14 frame tiap ganti kondisi.
- **5 panel holdout (4480–4620):** kelima foto kondisi tampil berdampingan (masing-masing ~300×210), label di bawah: `Asli`, `Low-res`, `ESP32`, `Malam`, `ESP32 Malam`, dan `× 36 citra uji`.
- **Handoff (4620–4740):** Hendrik on-camera atau PiP + teks "Model harus tetap kenal →".

### S06 — Arsitektur YOLO (4740–6150)
- **A-roll Riel (4740–5040 = 10s):** on-camera + lower-third `Arsitektur YOLO`.
- **Diagram (5040–6000):**
  - **Alur horizontal (kiri → kanan):**
    1. Kartu foto input `224×224` (thumbnail sepatu), label `Input 224×224`.
    2. Panah data (titik-titik bergerak) ke blok **Backbone CNN — YOLOv8n-cls**: 3–4 layer bertumpuk dengan mini-grid konvolusi & feature map (kotak-kotak kecil yang highlight bergantian); label `Ekstraksi ciri visual`.
    3. **Vektor fitur:** deretan 32–48 batang vertikal dengan tinggi acak-stabil, label `Feature vector`.
    4. **Classifier head:** blok `Linear → Softmax` → dua bar probabilitas: `Rapi 99.2%` (teal) dan `Berantakan 0.8%` (coral).
  - **Badge fine-tune (frame ~5600):** `Pretrained → Fine-tune` dengan 3 chip `948 citra`, `8 epoch`, `batch 16`, `dropout 0.15`, `imgsz 224`.
  - **Split pembanding (frame ~5820):** dua jalur bercabang dari blok embedding: jalur atas `Pure YOLO v2` (end-to-end, aksen teal) dan jalur bawah `Model 2.1 ML` (`Embedding YOLO → SVM RBF`, aksen kuning).
- **Transisi (6000–6150):** Riel on-camera/VO "Sekarang, apakah ini benar-benar bikin modelnya lebih tahan?" — scan wipe ke bar chart.

### S07 — Benchmark (6150–7140)
- **Layout:** 5 grup kondisi di sumbu X: `Asli`, `Low-res`, `ESP32`, `Malam`, `ESP32 Malam`. Tiap grup 2–4 batang model; tampilkan 4 model sekaligus atau animasi 2 babak:
  - **Babak 1 (frame 6150–6570):** batang model lama (Pure YOLO v1 & Model 2.0 ML) tumbuh; yang turun di bawah 70% dianimasikan berkedip coral. Angka persen muncul di puncak batang. Callout muncul saat disebut: `58.33%`, `50.0%`, `44.44%`, `52.78%`, `47.22%`.
  - **Babak 2 (frame 6570–7020):** batang Pure YOLO v2 & Model 2.1 ML tumbuh teal/kuning, menutupi/berdampingan; highlight khusus batang `97.22%` (ESP32 Malam) dengan ring pulse. Muncul kartu ringkasan: **Pure YOLO v2 — rata-rata 99.44%** (teal) dan **Model 2.1 ML — 95.00%** (kuning).
  - **Footer kecil:** `Sumber: model2.1/outputs/evaluations/benchmark_summary.csv`.
- **Catatan data (satu sumber: `src/data/projectData.ts`):**

```ts
export const BENCHMARK = [
  { model: 'Pure YOLO v2',       values: [100, 100, 100, 100, 97.22], avg: 99.44, highlight: true },
  { model: 'Model 2.1 ML',       values: [100, 100, 100, 91.67, 83.33], avg: 95.0 },
  { model: 'Pure YOLO v1 (Lama)', values: [100, 91.67, 58.33, 50.0, 44.44], avg: 68.89, old: true },
  { model: 'Model 2.0 ML (Lama)', values: [100, 86.11, 52.78, 52.78, 47.22], avg: 67.78, old: true },
] as const;
export const CONDITIONS = ['Asli', 'Low-res', 'ESP32', 'Malam', 'ESP32 Malam'] as const;
```

### S08 — Demo Sistem (7140–8160)
- **Footage utama:** screen recording `footage/demo_webapp.mp4` (upload → hasil prediksi) dan `footage/demo_jaga_lab.mp4` (ESP32-CAM + alarm/notifikasi/LED). Layout: footage full-bleed dalam frame rounded di atas background gelap, atau full-screen.
- **Overlay Remotion:**
  - Stepper 4 langkah di atas layar (muncul progresif sinkron narasi): `1 Deteksi orang & sepatu` → `2 Tunggu rak kosong & stabil` → `3 Klasifikasi rapi/berantakan` → `4 Alarm + notifikasi + LED`.
  - Kotak deteksi simulasi (overlay, bukan gambar asli): oranye `Orang 92%`, biru `Sepatu ×4`.
  - Kartu prediksi: `BERANTAKAN 96%` coral / `RAPI 94%` teal (pakai angka aktual dari rekaman demo jika ada).
  - Callout kecil: `Tab Kamera`, `Tab ESP32-CAM`, `Cari Otomatis`, `Export CSV`.
- **Handoff (8040–8160):** Riel on-camera/PiP "Jadi, sejauh mana ini menjawab masalah awal kita?" → cut ke S09.

### S09 — Penutup (8160–8700)
- **Latar:** footage callback rak sepatu (bisa shot sama dengan S00) dengan overlay grid slot yang menyapu dan "merapikan" tampilan (tile berubah ke teal).
- **Punch numbers (muncul berurutan fr 8220, 8280, 8340):** `194 foto asli` → `1.128 citra multi-skenario` → `99,44% rata-rata`.
- **Judul & kredit (frame 8400+):** `MATA KEDUA UNTUK LAB`, `Raffi · Hendrik · Riel`, `Terima kasih`. Fade out 30 frame terakhir, musik fade out.

---

## Pemetaan Komponen → File (ringkas)

| Komponen | File (rencana) | Dipakai di |
|---|---|---|
| `HudOverlay` | `src/components/HudOverlay.tsx` | S00, S02, S08 |
| `LowerThird` | `src/components/LowerThird.tsx` | S02, S03, S04, S05, S06, S07 |
| `RackGrid` | `src/components/RackGrid.tsx` | S01, S09 |
| `ScanWipe` | `src/components/ScanWipe.tsx` | Transisi antar scene animasi |
| `Counter` | `src/components/Counter.tsx` | S04, S09 |
| `CalloutChip` | `src/components/CalloutChip.tsx` | S02, S04, S05, S06, S08 |
| `PhotoTransform` | `src/scenes/S05_DataUnderstanding.tsx` (internal) | S05 |
| `YoloDiagram` | `src/scenes/S06_ArsitekturYOLO.tsx` (internal) | S06 |
| `BenchmarkChart` | `src/scenes/S07_Benchmark.tsx` (internal) | S07 |
| Data konstanta | `src/data/projectData.ts` | S04, S05, S07, S09 |
