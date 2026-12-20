# 11 — Pipeline Full AI: Karakter & Suara (TTS) untuk Skit

> **Keputusan:** skit `S01B_Skit` dibuat **full AI** — karakter digenerate AI (wajah **Hendrik, Riel, Raffi** mengacu foto asli), suara memakai **Text-to-Speech (TTS) AI**, animasi & compositing di Remotion.
>
> **Klarifikasi penting:** Remotion **bukan** generator AI. Remotion adalah *renderer/animator* berbasis React. "Full AI" di sini artinya:
> 1. **Aset karakter & latar** digenerate dengan model image AI (lalu dirapikan/dirig); teks/UI tetap dibuat di Remotion.
> 2. **Suara dialog** digenerate dengan TTS AI (bukan rekaman tim).
> 3. **Animasi, sinkronisasi, teks, SFX, dan render** dilakukan di Remotion.
>
> Dengan pipeline ini, hasilnya tetap deterministik dan bisa diubah kapan saja tanpa syuting ulang.

> **Skenario & aset (20 Des):** Pak Mul menegur Hendrik, lalu memanggil **kelompok Hendrik (Hendrik, Riel, Raffi)** dan menugaskan mereka membangun sistem — **bukan hukuman**, kesannya kepercayaan/kesempatan. Skit kini **16 baris / 101 kata**, TTS efektif **51,28 dtk**, timeline **63,90 dtk / 1.917 frame**; total video **5:14.90 / 9.447 frame**. Aset footage yang tersedia hanya **video pembukaan**, **video latar belakang Raffi**, dan **video webcam demo** (lihat `12`).

---

## 1. Gambaran Pipeline

```text
Naskah (06)
  │
  ├─► Foto asli Hendrik/Riel/Raffi ─► Generate character sheet (image AI) ─► Bersihkan/vektorkan ─► Rig layer
  ├─► Pak Mul & latar dari konsep ─► Bersihkan/vektorkan ─► Rig layer
  │
  ├─► Generate dialog per kalimat (TTS AI) ─► Ukur durasi & jendela suara ─► skitAudioManifest.json
  │
  └─► Animatic (storyboard 07 + audio TTS) ─► Animasi Remotion (10)
                                                  │
                                                  ├─ Lip sync (amplitudo audio)
                                                  ├─ Kamera, ekspresi, SFX, mission card
                                                  └─ Render final MP4
```

**Prinsip:** generate **per kalimat**, bukan satu file panjang. Ini memudahkan revisi, sinkronisasi, dan penggantian voice tanpa mengacaukan timeline.

---

## 2. Pilihan TTS AI untuk Bahasa Indonesia

| Provider | Suara Indonesia | Kualitas | Biaya | Kelebihan | Kekurangan |
|---|---|---|---|---|---|
| **Microsoft Edge TTS** (`edge-tts`, gratis) | `id-ID-ArdiNeural` (pria), `id-ID-GadisNeural` (wanita) | Bagus, natural untuk prototipe | Gratis (tidak resmi) | Tanpa API key, cepat, mendukung rate/pitch | Tidak resmi; kuota/TOU bisa berubah; pilihan suara terbatas |
| **Azure AI Speech** | Sama dengan Edge + SSML lengkap | Bagus–sangat bagus | Free tier bulanan; berbayar per karakter | Resmi, SSML, word boundary (timing), stabil | Perlu akun Azure; pria Indonesia hanya Ardi (mirip dengan Hendrik) |
| **Google Cloud TTS** | `id-ID-Wavenet-*`, `id-ID-Standard-*` | Sangat bagus (WaveNet) | Free tier bulanan; berbayar | Banyak pilihan pria/wanita, stabil | Perlu akun GCP; perlu cek nama voice terbaru |
| **ElevenLabs** | Banyak voice Indonesia di library; bisa clone suara sendiri | Sangat natural, emosional | Free tier terbatas; berbayar mulai ±$5/bulan | Akting & emosi terbaik, konsisten via voice ID | Perlu API key; cek lisensi penggunaan komersial |
| **OpenAI TTS** (`gpt-4o-mini-tts`) | Mendukung bahasa Indonesia | Bagus, ekspresif | Berbayar per karakter/menit | Instruksi gaya (tenang, tegas, dll.), mudah | Aksen bisa terasa sedikit asing; cek harga terbaru |
| **Piper / XTTS lokal** | Tergantung model | Cukup–bagus | Gratis (lokal) | Offline, privasi | Setup teknis, kualitas & kontrol terbatas |

**Rekomendasi:**
- **Prototipe/animatic:** **Edge TTS** (gratis, cepat) dengan `id-ID-ArdiNeural` & `id-ID-GadisNeural`.
- **Final:** **ElevenLabs** (akting terbaik) atau **Azure/Google** (resmi, stabil, murah) — pilih satu penyedia untuk semua karakter agar tone konsisten.
- **Empat suara pria (Hendrik, Riel, Raffi, Pak Mul) tidak boleh memakai satu voice ID yang sama di produksi final.** Di Edge belum ada cukup voice pria Indonesia, sehingga prototipe memakai `id-ID-ArdiNeural` untuk keempatnya dan membedakannya lewat **rate/pitch**. Untuk final, pakai voice pria berbeda per karakter (ElevenLabs/Google/Azure).

---

## 3. Profil Suara Karakter

Simpan konfigurasi di `video/src/data/voiceProfiles.json` + `voiceProfiles.ts` (dibaca juga oleh `scripts/tts/generate_tts.py`; jangan hardcode di banyak tempat). Profil Edge di bawah adalah setelan yang dipakai untuk generate aktual:

| Karakter | Provider (prototipe) | Voice | Rate | Pitch | Style / arahan |
|---|---|---|---|---:|---|
| **Hendrik** | Edge | `id-ID-ArdiNeural` | `+10%` | `+2Hz` | Santai, agak cepat, seperti mahasiswa bicara ke teman; menyesal saat ditegur; tegas di akhir |
| **Riel** | Edge | `id-ID-ArdiNeural` | `+8%` | `+5Hz` | Ceria, enerjik, cepat, sopan saat menjawab dosen |
| **Raffi (di skit)** | Edge | `id-ID-ArdiNeural` | `+4%` | `-1Hz` | Penasaran saat bertanya; mantap saat "Mulai dari data."; hangat saat jembatan B6 |
| **Pak Mul** | Edge | `id-ID-ArdiNeural` | `+10%` | `-5Hz` | Tenang, rendah, tempo terkendali, tegas tapi hangat; **tidak membentak** |
| **Dosen lain** | Edge | `id-ID-GadisNeural` | `+12%` | `+0Hz` | Cepat, praktis, sedikit kesal tapi sopan |

> **Catatan prototipe Edge:** belum ada voice pria Indonesia kedua/ketiga di Edge; Hendrik, Riel, Raffi, dan Pak Mul sama-sama memakai `id-ID-ArdiNeural`, dibedakan lewat rate/pitch. File `voiceProfiles.json` juga menyimpan slot `elevenlabs` dan `openai` per karakter untuk produksi final—ganti `voiceId`/`voice` dengan voice pria berbeda, lalu regenerate TTS dan manifest. Untuk Raffi, bila memungkinkan, suara asli Raffi dapat dipakai di transisi agar nyambung ke S02; kalau full AI, pakai profil `raffi`.

```ts
// Ringkasan setelan Edge yang dipakai generate aktual (lihat voiceProfiles.json)
export const EDGE_VOICES = {
  hendrik:   { voice: 'id-ID-ArdiNeural',  rate: '+10%', pitch: '+2Hz'  },
  riel:      { voice: 'id-ID-ArdiNeural',  rate: '+8%',  pitch: '+5Hz'  },
  raffi:     { voice: 'id-ID-ArdiNeural',  rate: '+4%',  pitch: '-1Hz'  },
  pakmul:    { voice: 'id-ID-ArdiNeural',  rate: '+10%', pitch: '-5Hz'  },
  dosenlain: { voice: 'id-ID-GadisNeural', rate: '+12%', pitch: '+0Hz'  },
} as const;
```

### Karakterisasi per kalimat (bukan satu tone untuk semua)

| ID | Kalimat | Arahan TTS |
|---|---|---|
| `hendrik_b2_l1` | "Telat lima menit doang... aman." | Santai, sedikit malas, volume rendah |
| `dosenlain_b3_l1` | "Mul, sepatu di Lab Sister berantakan lagi. Tolong ditertibkan." | Cepat, praktis, sedikit kesal tapi sopan; jeda kecil setelah "Mul," |
| `pakmul_b3_l1` | "Iya, Bu. Saya tangani." | Pelan, lelah, terkendali |
| `pakmul_b4_l1` | "Hendrik. Sepatu itu ditaruh di rak, bukan dilempar." | Tenang, tegas; jeda setelah "Hendrik." |
| `hendrik_b4_l1` | "Maaf, Pak. Saya buru-buru." | Menyesal, tempo cepat, volume turun |
| `pakmul_b4_l2` | "Buru-buru bukan alasan. Satu rak berantakan, semua kena imbas." | Tegas mendidik, bukan bentakan; tekankan "semua kena imbas" |
| `pakmul_b4_l3` | "Duduk dulu. Dosen lain sering menegur saya." | Melunak, tempo melambat; jeda setelah "Duduk dulu." |
| `pakmul_b5_l1` | "Riel, Raffi, sini. Kelompok PSD-nya Hendrik, kan?" | Hangat, mengundang; nada tanya naik di "kan?" |
| `riel_b5_l1` | "Iya, Pak." | Ceria, cepat, sopan |
| `pakmul_b5_l2` | "Ini bukan hukuman. Kelompok kalian yang saya pilih bangun sistemnya." | Hangat & tulus; hening kecil setelah "Ini bukan hukuman."; tekankan "saya pilih" |
| `raffi_b5_l1` | "Sistem apa, Pak?" | Penasaran, nada tanya naik |
| `pakmul_b5_l3` | "Sistem yang bisa lihat rak ini, tahu kapan berantakan. Kamera, AI, notifikasi—terserah kalian." | Bersemangat, tempo stabil; jeda daftar "Kamera, AI, notifikasi"; melunak di "terserah kalian" |
| `hendrik_b5_l2` | "Kami sanggup, Pak." | Tegas, mantap, volume naik sedikit |
| `pakmul_b5_l4` | "Bagus. Selesaikan, mulai dari data." | Hangat/bangga; tekankan "Bagus." lalu mantap di "mulai dari data" |
| `raffi_b5_l2` | "Mulai dari data." | Mantap, pelan, penuh tekad |
| `raffi_b6_l1` | "Dan dari satu rak yang berantakan, dimulailah proyek ini." | Hangat, seperti membuka cerita; tempo santai |

Banyak TTS mendukung **SSML** (Azure/Google) atau **instruksi gaya** (OpenAI `gpt-4o-mini-tts`, ElevenLabs style). Gunakan jeda (`<break time="400ms"/>`) untuk memberi ruang drama—mis. setelah "Ini bukan hukuman." dan sebelum "Bagus."

---

## 4. Kamus Pelafalan Istilah Teknis

TTS Indonesia sering salah melafalkan istilah Inggris/teknis. Ganti teks TTS (bukan subtitle) dengan ejaan fonetik:

| Teks asli | Teks untuk TTS | Catatan |
|---|---|---|
| YOLO | "YOLO" atau "Y-O-L-O" | Cek hasil; jika jadi "yolo" biasa, biarkan |
| YOLOv8n-cls | "YOLO v-eight n, C-L-S" | Atau "YOLO versi delapan n" |
| ESP32 | "E-S-P tiga dua" | Lebih jelas daripada "esp tiga puluh dua" |
| ESP32-CAM | "E-S-P tiga dua cam" | |
| CNN | "C-N-N" | |
| SVM RBF | "S-V-M, R-B-F" | |
| JPEG | "J-PEG" | |
| PSD | "P-S-D" | Nama mata kuliah |
| batch 16 | "batch enam belas" | |
| epoch | "epok" | |
| confidence | "konfidensi" | |
| computer vision | "komputer visi" | |
| dataset | "data set" | |
| notifikasi | "notifikasi" | Pastikan tidak terbaca "notif-kasi" |
| Riel / Raffi | "Riel" / "Raffi" | Cek lafal; jika perlu tulis ejaan fonetik di teks TTS |

Simpan mapping di `src/data/pronunciation.ts`; pipeline TTS memakai versi fonetik, subtitle memakai teks asli.

---

## 5. Generate Suara: Contoh Perintah

### Edge TTS (gratis, cepat)

```powershell
pip install edge-tts

# Hendrik — santai di awal
edge-tts --voice id-ID-ArdiNeural --rate=+10% --pitch=+2Hz `
  --text "Telat lima menit doang... aman." `
  --write-media video/public/audio/skit/skit_hendrik_b2_l1.mp3

# Pak Mul — hangat, "Ini bukan hukuman..."
edge-tts --voice id-ID-ArdiNeural --rate=+10% --pitch=-5Hz `
  --text "Ini bukan hukuman. Kelompok kalian yang saya pilih bangun sistemnya." `
  --write-media video/public/audio/skit/skit_pakmul_b5_l2.mp3

# Riel — ceria, sopan
edge-tts --voice id-ID-ArdiNeural --rate=+8% --pitch=+5Hz `
  --text "Iya, Pak." `
  --write-media video/public/audio/skit/skit_riel_b5_l1.mp3

# Raffi — penasaran
edge-tts --voice id-ID-ArdiNeural --rate=+4% --pitch=-1Hz `
  --text "Sistem apa, Pak?" `
  --write-media video/public/audio/skit/skit_raffi_b5_l1.mp3

# Dosen lain — cepat, sedikit kesal
edge-tts --voice id-ID-GadisNeural --rate=+12% `
  --text "Mul, sepatu di Lab Sister berantakan lagi. Tolong ditertibkan." `
  --write-media video/public/audio/skit/skit_dosenlain_b3_l1.mp3
```

**Cara yang dipakai (otomatis):**
```powershell
python video\scripts\tts\generate_tts.py --list
python video\scripts\tts\generate_tts.py --provider edge --force
```
Script membaca `skitScript.json`, `voiceProfiles.json`, `pronunciation.json`; generate semua baris; mengukur durasi file + jendela suara; lalu menulis `skitAudioManifest.json`. Contoh per baris: `python video\scripts\tts\generate_tts.py --provider edge --only riel_b5_l1 --force`.

### ElevenLabs (final, akting)

```powershell
$body = @{
  text = "Hendrik. Sepatu itu ditaruh di rak, bukan dilempar."
  model_id = "eleven_multilingual_v2"
  voice_settings = @{
    stability = 0.5
    similarity_boost = 0.8
    style = 0.3
    use_speaker_boost = $true
  }
} | ConvertTo-Json -Depth 5

Invoke-RestMethod -Method Post `
  -Uri "https://api.elevenlabs.io/v1/text-to-speech/$env:ELEVENLABS_VOICE_PAKMUL" `
  -Headers @{ "xi-api-key" = $env:ELEVENLABS_API_KEY; "Content-Type" = "application/json" } `
  -Body $body -OutFile "video/public/audio/skit/skit_pakmul_b4_l1.mp3"
```

### OpenAI TTS (alternatif)

```powershell
$body = @{
  model = "gpt-4o-mini-tts"
  voice = "onyx"
  input = "Ini bukan hukuman. Kelompok kalian yang saya pilih bangun sistemnya."
  instructions = "Bicara hangat, tenang, dan tulus seperti dosen yang memberi kepercayaan. Jangan membentak."
} | ConvertTo-Json

Invoke-RestMethod -Method Post -Uri "https://api.openai.com/v1/audio/speech" `
  -Headers @{ Authorization = "Bearer $env:OPENAI_API_KEY"; "Content-Type" = "application/json" } `
  -Body $body -OutFile "video/public/audio/skit/skit_pakmul_b5_l2.mp3"
```

> **Jangan commit API key.** Simpan di `.env` (masuk `.gitignore`) dan gunakan environment variable.

---

## 6. Penamaan & Manifest Audio

```text
video/public/audio/skit/            # 16 file MP3 TTS AI (jangan taruh rekaman teman di sini)
├── skit_hendrik_b2_l1.mp3          # "Telat lima menit doang... aman."
├── skit_dosenlain_b3_l1.mp3        # "Mul, sepatu di Lab Sister berantakan lagi..."
├── skit_pakmul_b3_l1.mp3           # "Iya, Bu. Saya tangani."
├── skit_pakmul_b4_l1.mp3           # "Hendrik. Sepatu itu ditaruh di rak, bukan dilempar."
├── skit_hendrik_b4_l1.mp3          # "Maaf, Pak. Saya buru-buru."
├── skit_pakmul_b4_l2.mp3           # "Buru-buru bukan alasan..."
├── skit_pakmul_b4_l3.mp3           # "Duduk dulu. Dosen lain sering menegur saya."
├── skit_pakmul_b5_l1.mp3           # "Riel, Raffi, sini..."
├── skit_riel_b5_l1.mp3             # "Iya, Pak."
├── skit_pakmul_b5_l2.mp3           # "Ini bukan hukuman..."
├── skit_raffi_b5_l1.mp3            # "Sistem apa, Pak?"
├── skit_pakmul_b5_l3.mp3           # "Sistem yang bisa lihat rak ini..."
├── skit_hendrik_b5_l2.mp3          # "Kami sanggup, Pak."
├── skit_pakmul_b5_l4.mp3           # "Bagus. Selesaikan, mulai dari data."
├── skit_raffi_b5_l2.mp3            # "Mulai dari data."
└── skit_raffi_b6_l1.mp3            # "Dan dari satu rak yang berantakan..."
```

Setelah generate, manifest durasi dibuat otomatis oleh `video/scripts/tts/generate_tts.py`:

```powershell
python video\scripts\tts\generate_tts.py --provider edge --force
```

Contoh entri `video/src/data/skitAudioManifest.json`:
```json
"pakmul_b4_l1": {
  "file": "audio/skit/skit_pakmul_b4_l1.mp3",
  "durationSec": 4.584,
  "speechStartSec": 0.2,
  "speechEndSec": 3.86,
  "speechDurationSec": 3.66,
  "speaker": "pakmul",
  "beat": 4,
  "text": "Hendrik. Sepatu itu ditaruh di rak, bukan dilempar."
}
```

- `durationSec` = panjang file MP3 mentah (ffprobe, fallback mutagen).
- `speechStartSec` / `speechEndSec` / `speechDurationSec` = jendela suara hasil analisis RMS (`soundfile` + `numpy`) untuk membuang hening awal/akhir dari timeline.
- `skitTimings.ts` memakai `speechDurationSec` untuk durasi efektif dan `speechStartSec` untuk menghitung `audioFromFrame` (kapan file mulai diputar).
- Total saat ini: **16 entri**, `totalSpeechSec 51.28`, `totalFileDurationSec 65.712`.

Manifest ini membuat penambahan/pengurangan kalimat otomatis mengubah `SKIT_TIMELINE` tanpa edit manual.

---

## 7. Generate Karakter & Latar dengan Image AI

### Prinsip
- **Konsistensi** lebih penting daripada detail: gunakan satu **character sheet** sebagai referensi untuk semua shot.
- **Wajah Hendrik, Riel, Raffi harus mirip foto asli** — gunakan mode edit/reference photo dan lampirkan foto. Prompt siap pakai: [`prompts/prompt-karakter-dari-foto.md`](./prompts/prompt-karakter-dari-foto.md).
- **Pak Mul** tetap memakai konsep `pakmul_sheet.jpg` (tanpa foto; fiktif). Latar memakai `lab_sister_bg.jpg`.
- **Teks di gambar AI sering rusak** → jangan generate papan nama, chat, mission card, atau HUD lewat image AI. Buat elemen teks/UI di Remotion (HTML/CSS/SVG) agar tajam.
- **Latar** boleh digenerate AI; **karakter** sebaiknya digenerate sebagai *full body* dengan latar polos, lalu dipisah per bagian untuk rig.
- Simpan **prompt + seed + referensi** di `video/docs/prompts/` dan hasil di `video/assets/concepts/` agar bisa direproduksi.

### Status & nama file karakter

| Karakter | Sumber | File hasil (di `video/assets/concepts/`) | Status |
|---|---|---|---|
| **Hendrik** | Foto `video/assets/photos/hendrik.jpg` | `hendrik_v2_sheet.jpg` | **Belum digenerate**; `hendrik_sheet.jpg` lama hanya cadangan |
| **Riel** | Foto `video/assets/photos/riel.jpg` | `riel_sheet.jpg` | **Belum digenerate** |
| **Raffi** | Foto `video/assets/photos/raffi.jpg` | `raffi_sheet.jpg` | **Belum digenerate** |
| **Pak Mul** | Konsep lama (fiktif) | `pakmul_sheet.jpg` | **Ada** (1752×2336) — dipakai |
| **Latar Lab Sister** | Konsep lama | `lab_sister_bg.jpg` | **Ada** (2720×1530, 16:9) — dipakai |

> **Realitas tool (20 Des):** tool image AI internal gagal (`Invalid credential`). Generate 3 sheet baru dari foto memakai tool image AI milik user (mode edit/reference photo), lalu simpan hasilnya di `video/assets/concepts/` dengan nama di atas. `prompt-karakter-dari-foto.md` memuat prompt universal + per karakter + fallback tanpa foto + negative prompt.

### Prompt Pak Mul (tetap dipakai)

```text
Flat vector illustration character sheet of an Indonesian male lecturer, 48 years old,
medium build, neat black hair with gray temples, round glasses, wearing a navy batik
shirt with subtle grid motif in teal and gold, black slacks, brown leather shoes,
holding a clipboard, calm authoritative expression, full body front view,
neutral standing pose, clean plain light background, consistent flat 2D style,
simple rounded shapes, minimal shading, no text, no logo, no watermark, high resolution
```

Variasi ekspresi Pak Mul (sudah ada di `pakmul_sheet.jpg`): netral/tegas, kecewa/lelah, menegur, berpikir, hangat/memberi kepercayaan, bangga.

### Prompt Latar Lab Sister (tetap dipakai)

```text
Flat vector illustration background of an Indonesian university computer lab entrance,
shoe rack with six wooden slots near the door, a sign board above the door (blank),
morning sunlight from a window, desks with monitors, whiteboard, potted plant,
clean minimal flat 2D style, warm and friendly, 16:9 composition, no people, no text,
no logo, no watermark, high resolution
```

> **Papan nama "LAB SISTER"** jangan diminta ke image AI; tambahkan sebagai teks Remotion di atas papan kosong. Hal yang sama berlaku untuk label slot `01`–`06`, sticky note "TOLONG RAPIKAN SEPATU", chat bubble, mission card, dan HUD.

### Dari gambar AI ke rig Remotion
1. **Vector trace** (Illustrator/Figma/Inkscape) → layer per bagian (kepala, mata, mulut, lengan, kaki, tubuh) → ekspor SVG.
2. **Cutout PNG** (Photoshop/GIMP/remove.bg/SAM) → pisahkan bagian → ekspor PNG transparan @2x.
3. Beri pivot di `rig.json` (lihat `10`).
4. Buat **mouth shapes** & **blink frames** manual dari wajah dasar (lebih konsisten daripada generate ulang).
5. Untuk karakter dari foto, alternatif tercepat: cutout full body + headshot ekspresi bulat dari sheet sebagai reaction bubble.

**Tingkat otomatisasi:** AI membuat desain & latar; pemisahan layer dan rig tetap semi-manual. Ini normal—model image AI belum bisa menghasilkan rig siap-animasi yang rapi.

---

## 8. Alternatif: AI Video Generation (jika ingin benar-benar tanpa rig)

| Pendekatan | Cara | Kelebihan | Kekurangan |
|---|---|---|---|
| **A. AI art + Remotion rig** ⭐ | Karakter AI → layer → animasi Remotion | Kontrol penuh, konsisten, teks tajam | Perlu rig manual |
| **B. AI video (image-to-video)** | Generate klip per shot dengan Runway/Kling/Veo dari karakter referensi | Gerakan natural, cepat | Konsistensi karakter antar shot sulit; teks & lip sync terbatas; biaya |
| **C. AI talking-head (HeyGen/D-ID)** | Foto karakter AI → video bicara | Cocok untuk close-up dialog | Kurang cocok untuk full-body skit; gestur terbatas |

**Rekomendasi tetap A** untuk skit ±64 detik ini. Bisa dipakai untuk 1–2 close-up emosional jika ingin variasi.

---

## 9. Sinkronisasi TTS → Animasi

1. Generate TTS **per kalimat**.
2. Ukur durasi + jendela suara (`speechStartSec`, `speechEndSec`, `speechDurationSec`) → isi `skitAudioManifest.json`.
3. Di `skitTimings.ts`, hitung `fromSec` tiap kalimat berurutan (durasi efektif + `gapAfterSec` 0,1–0,3 dtk) dan `audioFromFrame = round((fromSec - speechStartSec) * fps)`.
4. Animasi mengikuti audio:
   - **Audio** diputar di `<Sequence from={line.audioFromFrame}>`; ekspresi/gestur mengacu ke `line.fromFrame` (saat suara mulai terdengar).
   - **Ekspresi** berubah di awal kalimat (mis. `embarrassed` saat `hendrik_b4_l1` "Maaf, Pak...", `warm` saat `pakmul_b5_l2` "Ini bukan hukuman...", `curious` saat `raffi_b5_l1` "Sistem apa, Pak?", `determined` saat `hendrik_b5_l2` "Kami sanggup, Pak.").
   - **Lip sync** dari amplitudo TTS (lihat `10`), dengan smoothing.
   - **Gesture** (mengetuk bahu, memanggil Riel & Raffi, mission card muncul, menunjuk rak) ditempatkan di jeda antar kalimat, bukan saat kata penting.
   - **Beat & panel** mengikuti `SKIT_TIMELINE.beats` (B1 0–4,5; B2 4,5–11,0; B3 11,0–19,71; B4 19,71–34,86; B5 34,86–60,40; B6 60,40–63,90) dan panel `07`.
5. Review: tonton 3–4 kali; perbaiki kalimat yang terlalu cepat/lambat dengan mengubah `rate` TTS, bukan memotong audio.

**Tips:** TTS kadang membaca "..." sebagai jeda panjang. Untuk baris yang terlalu panjang, ringkas teks atau ubah tanda baca di `skitScript.json`, lalu regenerate. File Edge punya hening ekor ±0,7–1,0 dtk; itu wajar dan sudah dikompensasi oleh `speechDurationSec`/`audioFromFrame`.

---

### Status Implementasi Saat Ini

| Item | Status |
|---|---|
| Naskah final (`skitScript.json`) | **16 baris / 101 kata** — skenario penugasan kelompok (Hendrik, Riel, Raffi, Pak Mul, dosen lain); beat 5 `penugasan` |
| Profil suara (`voiceProfiles.json`) | 5 karakter: Hendrik `+10%`/`+2Hz`, Riel `+8%`/`+5Hz`, Raffi `+4%`/`-1Hz`, Pak Mul `+10%`/`-5Hz`, dosen lain `+12%`/`+0Hz` |
| Generate TTS Edge (`generate_tts.py`) | **16/16 file MP3** di `public/audio/skit/`; total suara efektif **51,28 dtk** (file mentah 65,712 dtk) |
| Manifest (`skitAudioManifest.json`) | 16 entri, berisi `durationSec`, `speechStartSec`, `speechEndSec`, `speechDurationSec` |
| Timeline (`skitTimings.ts`) | **63,90 dtk / 1.917 frame**; `overTarget: false`, tanpa warning |
| Integrasi total | **5:14.90 (9.447 frame @30fps)**; semua scene setelah skit berada di frame 2.517–9.447 |
| Verifikasi TS | `npx -y -p typescript@5.6.3 tsc --noEmit -p video\tsconfig.json` lolos |
| Foto referensi | `video/assets/photos/{hendrik,riel,raffi}.jpg` — **belum ada** |
| Aset image AI lama (`assets/concepts/`) | **3 file konsep**: `hendrik_sheet.jpg` (v1, cadangan), `pakmul_sheet.jpg` (dipakai), `lab_sister_bg.jpg` (dipakai) |
| Character sheet baru dari foto | `hendrik_v2_sheet.jpg`, `riel_sheet.jpg`, `raffi_sheet.jpg` — **belum digenerate** (pakai tool image AI user + `prompt-karakter-dari-foto.md`); belum di-crop ke `public/skit/` |
| Alur & checklist produksi | Lihat [`task.md`](../../task.md) di root repo untuk urutan fase berikutnya |

---

## 10. Kualitas & Lisensi

- **Cek pelafalan** semua istilah teknis satu per satu; jangan asumsikan TTS benar.
- **Konsistensi suara:** satu voice ID per karakter untuk seluruh skit; jangan ganti provider di tengah.
- **Emosi:** TTS netral cenderung datar; gunakan instruksi gaya/SSML. Untuk adegan tegang, turunkan rate & volume, bukan menaikkan pitch berlebihan. Pak Mul tidak pernah membentak.
- **Lisensi:** cek TOU provider untuk penggunaan video publik/monetisasi. Edge TTS tidak resmi—aman untuk prototipe, tetapi untuk final sebaiknya gunakan Azure/Google/ElevenLabs yang resmi.
- **Suara orang nyata:** jangan clone suara dosen/individu tanpa izin tertulis. Untuk Pak Mul, gunakan voice fiktif.
- **Foto referensi:** hanya dipakai sebagai acuan ilustrasi karakter yang sudah disetujui pemiliknya; jangan mengunggah data pribadi ke layanan yang tidak jelas.
- **AI image:** cek lisensi model; hindari prompt yang meniru artis/logo/merek; jangan menampilkan logo kampus tanpa izin.

---

## 11. Estimasi Biaya & Waktu

| Tahap | Alat | Estimasi |
|---|---|---|
| TTS prototipe | Edge TTS | Gratis, < 10 menit |
| TTS final | ElevenLabs/Azure/Google | Tergantung paket; puluhan menit |
| Karakter AI dari foto (3 sheet) + Pak Mul | Image model milik user | 1–2 jam generate + seleksi |
| Rig & layer | Figma/Illustrator/Pillow | 1–2 hari |
| Animasi | Remotion | 2–3 hari |
| Total skit | — | ±4–6 hari kerja |

---

## 12. Checklist Full AI

- [ ] Semua 16 dialog skit punya file TTS (per kalimat), volume & tempo konsisten
- [ ] Pelafalan istilah teknis sudah dicek (termasuk "Riel", "Raffi", "PSD", "Lab Sister")
- [ ] Voice ID tiap karakter konsisten; tidak ada suara tertukar; final memakai voice pria berbeda untuk Hendrik/Riel/Raffi/Pak Mul
- [ ] `skitAudioManifest.json` berisi durasi aktual + jendela suara (`speechDurationSec`); total efektif 51,28 dtk
- [ ] Foto Riel/Hendrik/Raffi tersedia di `video/assets/photos/`
- [ ] Tiga sheet baru (`hendrik_v2_sheet.jpg`, `riel_sheet.jpg`, `raffi_sheet.jpg`) digenerate dari foto dengan `prompt-karakter-dari-foto.md`; wajah tidak berbeda jauh dari foto
- [ ] Pak Mul dari `pakmul_sheet.jpg`; latar dari `lab_sister_bg.jpg`
- [ ] Karakter AI punya tampilan konsisten di semua shot (referensi/seed)
- [ ] Layer rig lengkap untuk 4 karakter (kepala, mata, mulut, lengan, kaki, tubuh)
- [ ] Teks/UI (papan nama, chat, mission card, HUD, subtitle) dibuat di Remotion, bukan image AI
- [ ] Lisensi TTS & image AI sesuai penggunaan
- [ ] API key tidak masuk repo
- [ ] Review akhir: tidak ada suara robotik berlebihan, tidak ada gambar cacat/teks rusak, tidak ada framing hukuman
