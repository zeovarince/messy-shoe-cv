# Prompt Handoff — Lanjut Implementasi Remotion Setelah Footage & Foto Masuk

Salin prompt ini ke AI coding agent (di repo `C:\laragon\www\messy-shoe-cv`) setelah 3 video, foto referensi, dan sheet karakter ditempatkan sesuai `video/public/README.md` & `video/assets/photos/README.md`.

---

Kamu melanjutkan produksi video **"Mata Kedua untuk Lab"** di repo `C:\laragon\www\messy-shoe-cv`. Baca dulu `task.md`, `video/public/README.md`, `video/docs/README.md`; dokumen acuan utama `06`–`13` + `video/docs/prompts/prompt-karakter-dari-foto.md`.

**Kondisi saat ini:**
- Naskah skit final: `video/src/data/skitScript.json` (**16 baris / 101 kata**; beat terakhir `penugasan`). TTS Edge **16 MP3** di `video/public/audio/skit/`; manifest `skitAudioManifest.json` (total suara efektif **51,28 dtk**, file mentah 65,712 dtk); timeline `video/src/data/skitTimings.ts` (`SKIT_TIMELINE.totalSec = 63.90`, `totalFrames = 1917`; setiap line punya `fromSec`, `toSec`, `audioFromSec`, `audioFromFrame`, `audioFrame`).
- Total video **5:14.90 / 9.447 frame @30fps**; timecode resmi tiap scene ada di `video/docs/09-timeline-dan-integrasi-skit.md`: S00 0–360, S01 360–600, S01B 600–2517 (1917 frame), S02 2517–3057, S03 3057–3657, S04 3657–4677, S05 4677–5787, S06 5787–7077, S07 7077–8007, S08 8007–8967, S09 8967–9447.
- **Skenario skit:** Pak Mul menegur Hendrik dengan tenang ("Hendrik. Sepatu itu ditaruh di rak, bukan dilempar." → "Buru-buru bukan alasan..." → "Duduk dulu..."), lalu memanggil **Riel & Raffi** dan menugaskan **kelompok Hendrik (Hendrik, Riel, Raffi)** membangun sistem — **bukan hukuman**, kesannya kepercayaan/kesempatan. Riel & Raffi adalah tokoh on-screen (bukan sekadar kredit). Ending "Mulai dari data." → transisi ke Raffi.
- **Aset visual:** footage hanya **3 video** (`video/public/footage/pembukaan.mp4`, `raffi_latar_belakang.mp4`, `demo_webapp.mp4` portrait 720×1280 — hanya 13 dtk pertama). Tidak ada A-roll Hendrik/Riel, B-roll lab, maupun footage fisik ESP32/malam. `video/assets/concepts/`: `pakmul_sheet.jpg` & `lab_sister_bg.jpg` **ada/dipakai**; `hendrik_sheet.jpg` v1 cadangan; **3 sheet baru dari foto** (`hendrik_v2_sheet.jpg`, `riel_sheet.jpg`, `raffi_sheet.jpg`) digenerate via tool image AI user + `prompt-karakter-dari-foto.md` dari `video/assets/photos/{hendrik,riel,raffi}.jpg`. Belum ada scaffold Remotion (`video/package.json` belum ada); `video/tsconfig.json` sudah ada.
- Jangan pernah commit `.env` atau API key. Jangan ubah naskah/TTS tanpa regenerate manifest dan hitung ulang timeline. Teks/UI (papan nama "LAB SISTER", chat, mission card, HUD, subtitle) selalu dibuat di Remotion/SVG, bukan image AI.

**Kerjakan berurutan (lihat `task.md`):**
1. **Fase 1.2 — aset produksi skit di `video/public/skit/`:** dari 4 sheet (`hendrik_v2_sheet.jpg`, `riel_sheet.jpg`, `raffi_sheet.jpg`, `pakmul_sheet.jpg`) crop full body + 6 headshot ekspresi per karakter → `characters/{hendrik,riel,raffi,pakmul}/`; salin latar `lab_sister_bg.jpg` → `backgrounds/lab_wide.jpg`; buat props/FX SVG (sticky note, sepatu putih 2 pose, chat/HP, mission card, lightbulb, jam 08:10, speed lines, sparkle, sweat drop, dust puff). Teks/UI di Remotion. Jika wajah belum mirip foto, minta regenerate sheet sebelum crop.
2. **Fase 2 — scaffold Remotion di `video/`:** `package.json` (remotion, @remotion/cli, react, react-dom, opsional @remotion/google-fonts & @remotion/media-utils), `remotion.config.ts`, `src/index.ts`, `src/Root.tsx` (komposisi `MataKeduaUntukLab`, 1920×1080, fps 30, **durationInFrames 9447**), `src/timings.ts` (TIMINGS resmi dari `09`: S00 0/360, S01 360/240, S01B 600/1917, S02 2517/540, S03 3057/600, S04 3657/1020, S05 4677/1110, S06 5787/1290, S07 7077/930, S08 8007/960, S09 8967/480). Pastikan `tsc --noEmit -p video\tsconfig.json` lolos.
3. **Fase 3 — bangun `S01B_Skit` (1.917 frame / 63,90 dtk):** background Lab Sister + overlay "LAB SISTER" / jam 08:10 / sticky note; audio tiap baris `<Sequence from={line.audioFromFrame}><Audio src={staticFile(line.audioSrc)} /></Sequence>` (bukan `fromFrame`); ekspresi mengikuti `line.fromFrame`/`expression`; **4 karakter rig** (Hendrik, Riel, Raffi, Pak Mul) + dosen lain hanya suara/chat; beat B1 0–135, B2 135–330, B3 330–591, B4 591–1046, B5 1046–1812, B6 1812–1917; panel **P01–P17** sesuai `07-storyboard-skit.md`; mission card muncul rel ±45,3 dtk; subtitles; SFX (`door`, `steps`, `shoe_drop`, `shoe_drop2`, `phone_buzz`, `chat_pop`, `steps_call`, `ui_card`, `sparkle`, `riser`, `whoosh`, `scan`); musik lo-fi dengan ducking; kamera push-in 100%→105% + shake frame 192–202; tanpa framing hukuman/push-up/ejekan.
4. **Fase 4 — scene S00–S09 memakai `TIMINGS`:**
   - S00: **video pembukaan** full-bleed + HUD + teks "RAPI atau BERANTAKAN?" + VO Raffi.
   - S01: title card animasi.
   - S02: **video latar belakang Raffi** + VO Raffi versi baru ("Kami mulai berpikir: kenapa masalah sesederhana ini sulit dijaga konsisten? Jawabannya bukan cuma soal disiplin—tapi sistem." → "Di sinilah computer vision masuk...") + animasi/HUD.
   - S03: VO Raffi + 3 kartu tujuan + handoff "Hendrik, silakan."
   - S04–S07: **VO + animasi penuh tanpa A-roll** (data understanding, arsitektur YOLO, benchmark).
   - S08: **demo webcam portrait 13 dtk pertama** sebagai kartu vertikal di kiri + panel HUD/stepper di kanan; rel 0:13–0:32 = simulasi Mode Jaga Lab/ESP32/malam di Remotion dengan label `SIMULASI`; VO Riel 65 kata (`13-teleprompter-vo-s08.md`); audio footage di-mute.
   - S09: VO Raffi + animasi callback (opsional potongan video latar belakang Raffi).
   - Skrip S02/S03 baru ada di `09`; skrip lengkap semua scene di `02`.
5. **Angka proyek akurat (jangan diubah):** 194 foto (97+97), 158 train/36 holdout, 948 train (158×6), 5×36=180 holdout, total 1.128; benchmark Pure YOLO v2 99,44%, Model 2.1 ML 95,00%, Pure YOLO v1 68,89%, Model 2.0 ML 67,78%, `val_esp32_night` 97,22%. Pakai footage dari `video/public/footage/` & audio dari `video/public/audio/`; kalau ada yang belum ada, buat placeholder jelas dan catat di `task.md`. Jangan tampilkan footage/simulasi ESP/malam sebagai rekaman asli.
6. Jalankan `npx -y -p typescript@5.6.3 tsc --noEmit -p video\tsconfig.json`, minimal render uji skit / preview di Remotion Studio. Laporkan progres, file yang dibuat, dan sisa blocker.

**Referensi angka & naskah:** `video/docs/02`, `04`, `06`, `07`, `08`, `09`, `10`, `11`, `12`, `13`, `task.md`.
