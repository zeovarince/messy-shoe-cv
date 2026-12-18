# 11 — Pipeline Full AI: Karakter & Suara (TTS) untuk Skit

> **Keputusan:** skit `S01B_Skit` dibuat **full AI** — karakter digenerate AI, suara memakai **Text-to-Speech (TTS) AI**, animasi & compositing di Remotion.
>
> **Klarifikasi penting:** Remotion **bukan** generator AI. Remotion adalah *renderer/animator* berbasis React. "Full AI" di sini artinya:
> 1. **Aset karakter & latar** digenerate dengan model image AI (lalu dirapikan/dirig).
> 2. **Suara dialog** digenerate dengan TTS AI (bukan rekaman tim).
> 3. **Animasi, sinkronisasi, teks, SFX, dan render** dilakukan di Remotion.
>
> Dengan pipeline ini, hasilnya tetap deterministik dan bisa diubah kapan saja tanpa syuting ulang.

---

## 1. Gambaran Pipeline

```text
Naskah (06)
   │
   ├─► Generate karakter & latar (image AI)  ─►  Bersihkan/vektorkan  ─►  Rig layer
   │
   ├─► Generate dialog per kalimat (TTS AI)  ─►  Cek durasi (ffprobe)  ─►  skitAudioManifest.json
   │
   └─► Animatic (storyboard 07 + audio TTS)  ─►  Animasi Remotion (10)
                                                   │
                                                   ├─ Lip sync (amplitudo audio)
                                                   ├─ Kamera, ekspresi, SFX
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
- **Final:** **ElevenLabs** (akting terbaik) atau **Azure** (resmi, stabil, murah) — pilih satu penyedia untuk semua karakter agar tone konsisten.
- **Hindari memakai satu suara pria yang sama untuk Hendrik & Pak Mul** (Ardi dipakai dua karakter akan terdengar identik). Solusi: Hendrik = Ardi/Edge, Pak Mul = ElevenLabs/Google voice pria berbeda, atau pitch/rate berbeda + karakterisasi akting.

---

## 3. Profil Suara Karakter

Simpan konfigurasi ini di `video/src/data/voiceProfiles.ts` (jangan hardcode di banyak tempat):

```ts
export const VOICE_PROFILES = {
  hendrik: {
    provider: 'edge',
    voice: 'id-ID-ArdiNeural',
    rate: '+6%',
    pitch: '+2Hz',
    style: 'Santai, agak cepat, seperti mahasiswa bicara ke teman.',
  },
  pakMul: {
    provider: 'elevenlabs', // atau google/azure voice pria lain
    voice: 'GANTI_DENGAN_VOICE_ID_PRIYA_DEWASA',
    stability: 0.5,
    similarity: 0.8,
    style: 'Tenang, rendah, tempo lambat, tegas tapi hangat. Tidak membentak.',
  },
  dosenLain: {
    provider: 'edge',
    voice: 'id-ID-GadisNeural',
    rate: '+4%',
    pitch: '+0Hz',
    style: 'Cepat, praktis, sedikit kesal tapi sopan.',
  },
  raffiTransisi: {
    provider: 'edge',
    voice: 'id-ID-ArdiNeural',
    rate: '-2%',
    pitch: '-1Hz',
    style: 'Hangat, seperti membuka cerita.',
  },
} as const;
```

> **Catatan:** untuk Raffi transisi, lebih baik tetap memakai **suara Raffi asli** agar nyambung dengan penjelasan setelah skit. Kalau ingin full AI, gunakan profil `raffiTransisi` di atas—tetapi penonton akan mendengar pergantian suara saat masuk S02.

### Karakterisasi per kalimat (bukan satu tone untuk semua)

| Kalimat | Arahan TTS |
|---|---|
| "Telat lima menit doang... aman." | Santai, sedikit malas, volume rendah |
| "Maaf, Pak. Saya buru-buru." | Menyesal, tempo cepat, volume turun |
| "Sistem? Sistem apa, Pak?" | Kaget, nada naik |
| "Oke, Pak. Saya coba." | Ragu → mulai yakin |
| "Mulai dari data..." | Pelan, penuh tekad |
| "Hendrik. Sepatu itu ditaruh di rak, bukan dilempar." | Tenang, tegas, jeda setelah "Hendrik." |
| "Bukan coba. Selesaikan." | Tegas, tempo lambat, penekanan di "Selesaikan" |

Banyak TTS mendukung **SSML** (Azure/Google) atau **instruksi gaya** (OpenAI `gpt-4o-mini-tts`, ElevenLabs style). Gunakan jeda (`<break time="400ms"/>`) untuk memberi ruang drama.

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

Simpan mapping di `src/data/pronunciation.ts`; pipeline TTS memakai versi fonetik, subtitle memakai teks asli.

---

## 5. Generate Suara: Contoh Perintah

### Edge TTS (gratis, cepat)

```powershell
pip install edge-tts

edge-tts --voice id-ID-ArdiNeural --rate=+6% --pitch=+2Hz `
  --text "Telat lima menit doang... aman." `
  --write-media video/public/audio/skit_hendrik_b2_l1.mp3

edge-tts --voice id-ID-GadisNeural --rate=+4% `
  --text "Mul, sepatu di Lab Sister berantakan lagi." `
  --write-media video/public/audio/skit_dosenlain_b3_l1.mp3
```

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
  -Body $body -OutFile "video/public/audio/skit_pakmul_b4_l1.mp3"
```

### OpenAI TTS (alternatif)

```powershell
$body = @{
  model = "gpt-4o-mini-tts"
  voice = "onyx"
  input = "Hendrik. Sepatu itu ditaruh di rak, bukan dilempar."
  instructions = "Bicara tenang, tegas, seperti dosen menasihati mahasiswa. Jangan membentak."
} | ConvertTo-Json

Invoke-RestMethod -Method Post -Uri "https://api.openai.com/v1/audio/speech" `
  -Headers @{ Authorization = "Bearer $env:OPENAI_API_KEY"; "Content-Type" = "application/json" } `
  -Body $body -OutFile "video/public/audio/skit_pakmul_b4_l1.mp3"
```

> **Jangan commit API key.** Simpan di `.env` (masuk `.gitignore`) dan gunakan environment variable.

---

## 6. Penamaan & Manifest Audio

```text
video/public/audio/skit/
├── skit_hendrik_b2_l1.mp3      # beat 2, line 1
├── skit_dosenlain_b3_l1.mp3
├── skit_pakmul_b3_l1.mp3
├── skit_pakmul_b4_l1.mp3
├── skit_hendrik_b4_l1.mp3
├── ...
└── skit_raffi_transisi_b6_l1.mp3
```

Setelah generate, buat manifest durasi otomatis:

```powershell
# Contoh: ambil durasi semua file TTS
Get-ChildItem video/public/audio/skit -Filter *.mp3 | ForEach-Object {
  $d = ffprobe -v error -show_entries format=duration -of csv=p=0 $_.FullName
  [pscustomobject]@{ file = $_.Name; seconds = [double]$d }
} | ConvertTo-Json | Set-Content video/src/data/skitAudioManifest.json
```

Lalu `skitTimings.ts` membaca manifest ini untuk menempatkan `<Audio>` dan menghitung durasi scene. Ini membuat penambahan/pengurangan kalimat tidak merusak sinkronisasi.

---

## 7. Generate Karakter & Latar dengan Image AI

### Prinsip
- **Konsistensi** lebih penting daripada detail: gunakan satu **character sheet** sebagai referensi untuk semua shot.
- **Teks di gambar AI sering rusak** → jangan generate papan nama, chat, mission card, atau HUD lewat image AI. Buat elemen teks/UI di Remotion (HTML/CSS/SVG) agar tajam.
- **Latar** boleh digenerate AI; **karakter** sebaiknya digenerate sebagai *full body* dengan latar polos, lalu dipisah per bagian untuk rig.
- Simpan **prompt + seed + referensi** di `video/docs/prompts/` agar bisa direproduksi.

### Prompt Hendrik (contoh)

```text
Flat vector illustration character sheet of an Indonesian male university student,
21 years old, slim build, slightly messy black hair, wearing a navy hoodie with white
drawstrings, gray chinos, white sneakers with coral soles, mustard yellow backpack,
white earphones around neck, friendly casual expression, full body front view,
neutral standing pose, clean plain light background, consistent flat 2D style,
simple rounded shapes, minimal shading, no text, no logo, no watermark, high resolution
```

Variasi ekspresi (generate terpisah atau dalam satu sheet):
```text
same character, expression sheet: neutral, surprised, embarrassed, nervous,
determined, thinking, six headshots, consistent design, flat vector style
```

### Prompt Pak Mul (contoh)

```text
Flat vector illustration character sheet of an Indonesian male lecturer, 48 years old,
medium build, neat black hair with gray temples, round glasses, wearing a navy batik
shirt with subtle grid motif in teal and gold, black slacks, brown leather shoes,
holding a clipboard, calm authoritative expression, full body front view,
neutral standing pose, clean plain light background, consistent flat 2D style,
simple rounded shapes, minimal shading, no text, no logo, no watermark, high resolution
```

### Prompt Latar Lab Sister (contoh)

```text
Flat vector illustration background of an Indonesian university computer lab entrance,
shoe rack with six wooden slots near the door, a sign board above the door (blank),
morning sunlight from a window, desks with monitors, whiteboard, potted plant,
clean minimal flat 2D style, warm and friendly, 16:9 composition, no people, no text,
no logo, no watermark, high resolution
```

> **Papan nama "LAB SISTER"** jangan diminta ke image AI; tambahkan sebagai teks Remotion di atas papan kosong.

### Dari gambar AI ke rig Remotion
1. **Vector trace** (Illustrator/Figma/Inkscape) → layer per bagian (kepala, mata, mulut, lengan, kaki, tubuh) → ekspor SVG.
2. **Cutout PNG** (Photoshop/GIMP/remove.bg/SAM) → pisahkan bagian → ekspor PNG transparan @2x.
3. Beri pivot di `rig.json` (lihat `10`).
4. Buat **mouth shapes** & **blink frames** manual dari wajah dasar (lebih konsisten daripada generate ulang).

**Tingkat otomatisasi:** AI membuat desain & latar; pemisahan layer dan rig tetap semi-manual. Ini normal—model image AI belum bisa menghasilkan rig siap-animasi yang rapi.

---

## 8. Alternatif: AI Video Generation (jika ingin benar-benar tanpa rig)

| Pendekatan | Cara | Kelebihan | Kekurangan |
|---|---|---|---|
| **A. AI art + Remotion rig** ⭐ | Karakter AI → layer → animasi Remotion | Kontrol penuh, konsisten, teks tajam | Perlu rig manual |
| **B. AI video (image-to-video)** | Generate klip per shot dengan Runway/Kling/Veo dari karakter referensi | Gerakan natural, cepat | Konsistensi karakter antar shot sulit; teks & lip sync terbatas; biaya |
| **C. AI talking-head (HeyGen/D-ID)** | Foto karakter AI → video bicara | Cocok untuk close-up dialog | Kurang cocok untuk full-body skit; gestur terbatas |

**Rekomendasi tetap A** untuk skit 60 detik ini. Bisa dipakai untuk 1–2 close-up emosional jika ingin variasi.

---

## 9. Sinkronisasi TTS → Animasi

1. Generate TTS **per kalimat**.
2. Ukur durasi (`ffprobe`) → isi `skitAudioManifest.json`.
3. Di `skitTimings.ts`, hitung `from` tiap kalimat berurutan + jeda (`gap`) 0,3–0,8 detik.
4. Animasi mengikuti audio:
   - **Ekspresi** berubah di awal kalimat (mis. `embarrassed` saat "Maaf, Pak...").
   - **Lip sync** dari amplitudo TTS (lihat `10`), dengan smoothing.
   - **Gesture** (menunjuk, menepuk bahu) ditempatkan di jeda antar kalimat, bukan saat kata penting.
5. Review: tonton 3–4 kali; perbaiki kalimat yang terlalu cepat/lambat dengan mengubah `rate` TTS, bukan memotong audio.

**Tips:** TTS kadang membaca "..." sebagai jeda panjang. Gunakan `<break>` eksplisit atau hapus elipsis jika jeda terlalu lama.

---

## 10. Kualitas & Lisensi

- **Cek pelafalan** semua istilah teknis satu per satu; jangan asumsikan TTS benar.
- **Konsistensi suara:** satu voice ID per karakter untuk seluruh skit; jangan ganti provider di tengah.
- **Emosi:** TTS netral cenderung datar; gunakan instruksi gaya/SSML. Untuk adegan tegang, turunkan rate & volume, bukan menaikkan pitch berlebihan.
- **Lisensi:** cek TOU provider untuk penggunaan video publik/monetisasi. Edge TTS tidak resmi—aman untuk prototipe, tetapi untuk final sebaiknya gunakan Azure/Google/ElevenLabs yang resmi.
- **Suara orang nyata:** jangan clone suara dosen/individu tanpa izin tertulis. Untuk Pak Mul, gunakan voice fiktif.
- **Privasi:** jangan mengunggah data pribadi ke layanan TTS.
- **AI image:** cek lisensi model; hindari prompt yang meniru artis/logo/merek; jangan menampilkan logo kampus tanpa izin.

---

## 11. Estimasi Biaya & Waktu

| Tahap | Alat | Estimasi |
|---|---|---|
| TTS prototipe | Edge TTS | Gratis, < 10 menit |
| TTS final | ElevenLabs/Azure | Tergantung paket; puluhan menit |
| Karakter AI | Image model | 1–2 jam generate + seleksi |
| Rig & layer | Figma/Illustrator | 1–2 hari |
| Animasi | Remotion | 2–3 hari |
| Total skit | — | ±4–6 hari kerja |

---

## 12. Checklist Full AI

- [ ] Semua dialog skit punya file TTS (per kalimat), volume & tempo konsisten
- [ ] Pelafalan istilah teknis sudah dicek
- [ ] Voice ID tiap karakter konsisten; tidak ada suara tertukar
- [ ] `skitAudioManifest.json` berisi durasi aktual
- [ ] Karakter AI punya tampilan konsisten di semua shot (referensi/seed)
- [ ] Layer rig lengkap (kepala, mata, mulut, lengan, kaki, tubuh)
- [ ] Teks/UI (papan nama, chat, mission card) dibuat di Remotion, bukan image AI
- [ ] Lisensi TTS & image AI sesuai penggunaan
- [ ] API key tidak masuk repo
- [ ] Review akhir: tidak ada suara robotik berlebihan, tidak ada gambar cacat/teks rusak
