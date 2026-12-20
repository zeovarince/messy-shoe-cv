# 13 — Teleprompter VO S08 (Demo Sistem)

Buka file ini di HP/tablet/laptop saat merekam. Naskah di bawah **bersih tanpa timecode** — cukup baca pelan.

- **Durasi target:** 32 detik (**4:26.90–4:58.90** di video final; frame 8007–8967)
- **Jumlah kata:** 65 kata → tempo ±2,0 kata/detik (santai, jangan buru-buru)
- **Simpan ke:** `video/public/audio/riel_s08.wav` (WAV 48 kHz/16-bit, atau MP3 kualitas tinggi)
- **Nada:** tenang, seperti sedang menjelaskan ke teman. Bukan iklan, bukan presentasi formal.
- **Konteks aset:** hanya ada **video pembukaan**, **video latar belakang Raffi**, dan **video webcam demo** (siang). Tidak ada footage ESP32/malam; bagian itu disimulasikan di Remotion dengan label `SIMULASI`. VO ini boleh direkam Riel atau memakai TTS placeholder.

---

## NASKAH — versi baca (tanda `/` = jeda pendek, `//` = jeda agak panjang)

Sekarang, / kita lihat sistemnya. //
Pengguna cukup mengunggah foto, / atau menjepret langsung dari kamera. //

Model langsung memberi label / rapi atau berantakan, / lengkap dengan confidence-nya. //

Mode Jaga Lab bekerja dua tahap: / deteksi orang dan sepatu; / setelah rak kosong dan stabil, / sistem memotret / lalu mengklasifikasikannya. //

Kalau berantakan, / alarm, notifikasi, dan LED aktif — / statistiknya tercatat otomatis. //

Bahkan di kamera ESP32 / dan kondisi malam, / model tetap membaca rak dengan baik.

---

## NASKAH — versi bersih (untuk dibaca lurus)

Sekarang, kita lihat sistemnya. Pengguna cukup mengunggah foto, atau menjepret langsung dari kamera.

Model langsung memberi label rapi atau berantakan, lengkap dengan confidence-nya.

Mode Jaga Lab bekerja dua tahap: deteksi orang dan sepatu; setelah rak kosong dan stabil, sistem memotret lalu mengklasifikasikannya.

Kalau berantakan, alarm, notifikasi, dan LED aktif—statistiknya tercatat otomatis.

Bahkan di kamera ESP32 dan kondisi malam, model tetap membaca rak dengan baik.

---

## Panduan per bagian (untuk latihan, bukan untuk dibaca)

| Bagian | Waktu (rel) | Waktu global | Kalimat | Yang muncul di layar saat itu |
|---|---|---|---|---|
| 1 | 0:00–0:08 | 4:26.90–4:34.90 | "Sekarang, kita lihat sistemnya. Pengguna cukup mengunggah foto, atau menjepret langsung dari kamera." | Demo webcam: kartu portrait di kiri, upload / jepret foto |
| 2 | 0:08–0:13 | 4:34.90–4:39.90 | "Model langsung memberi label rapi atau berantakan, lengkap dengan confidence-nya." | Hasil prediksi + confidence di panel kanan |
| 3 | 0:13–0:22 | 4:39.90–4:48.90 | "Mode Jaga Lab bekerja dua tahap: deteksi orang dan sepatu; setelah rak kosong dan stabil, sistem memotret lalu mengklasifikasikannya." | Stepper 4 langkah + kotak deteksi (simulasi) |
| 4 | 0:22–0:26 | 4:48.90–4:52.90 | "Kalau berantakan, alarm, notifikasi, dan LED aktif—statistiknya tercatat otomatis." | Alarm, notifikasi, LED, panel statistik + Export CSV (simulasi) |
| 5 | 0:26–0:32 | 4:52.90–4:58.90 | "Bahkan di kamera ESP32 dan kondisi malam, model tetap membaca rak dengan baik." | Split-screen: demo siang + simulasi ESP/malam, label `SIMULASI` |

---

## Cara rekam

1. Ruangan sunyi, jangan pakai kipas/AC dekat mikrofon. Pakai headset kalau ada.
2. Mulai rekam, **diam 2 detik**, baru bicara. Setelah selesai, **diam 2 detik** lagi.
3. Baca satu paragraf = satu take kalau memungkinkan. Salah? Ulang paragraf itu saja, nanti saya potong.
4. Jangan mengikuti video demo secara real-time. Rekam santai; nanti saya yang menyusun visual mengikuti suara kamu.
5. Kalau ada kata yang salah ucap, ulangi kalimatnya sekali lagi di take yang sama — nanti saya pilih yang terbaik.

## Kalau waktu terasa mepet

Boleh buang frasa ini tanpa merusak makna (total jadi ±55 kata / ±27 dtk):
- "Sekarang," → langsung "Kita lihat sistemnya."
- "lengkap dengan confidence-nya" → "beserta confidence-nya"
- "setelah rak kosong dan stabil" → "saat rak kosong"

## Kalau belum sempat rekam

Placeholder TTS memakai profil `riel` (Edge `id-ID-ArdiNeural`, rate `+8%`, pitch `+5Hz`) dengan teks yang sama persis. Ganti dengan suara asli Riel sebelum render final.

---

## Catatan teknis untuk editor (bukan untuk Riel)

- **Aset demo:** kandidat file webcam yang ada berformat **portrait 720×1280**, 25–30 fps, ±33–34 dtk (2 kandidat 25 fps ±34,04 dtk; 1 kandidat 30 fps ±32,97 dtk) — **belum dipilih/dikonfirmasi**. Setelah dipilih, salin ke `video/public/footage/demo_webapp.mp4`.
- **Penempatan S08 (frame global 8007–8967):** hanya butuh **13 detik pertama** dari demo (rel 0:00–0:13 / frame 8007–8397). Tampilkan sebagai **kartu vertikal rounded** di kiri frame (tinggi ±880 px), dengan panel stepper/HUD di kanan — bukan full-bleed 16:9.
- **Sisa S08 (rel 0:13–0:32 / frame 8397–8967):** diisi simulasi Mode Jaga Lab + ESP32/malam di Remotion dengan label `SIMULASI`; split-screen demo siang vs simulasi di rel 0:26–0:32.
- **Audio footage demo di-mute**; hanya VO Riel + SFX alarm/notifikasi yang berbunyi.
- Skrip lengkap S08 & dampak aset: `video/docs/12-demo-vo-dan-improvisasi-aset.md`.
