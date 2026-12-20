# TTS Skit — Otomasi Suara AI

Script: [`generate_tts.py`](./generate_tts.py)

Membaca `video/src/data/skitScript.json` + `voiceProfiles.json` + `pronunciation.json`, lalu:

1. Generate dialog per kalimat dengan TTS AI.
2. Simpan MP3 ke `video/public/audio/skit/skit_<line_id>.mp3`.
3. Mengukur durasi tiap file (`ffprobe` bila ada, fallback `mutagen`) **dan** menganalisis jendela suara dengan RMS (`soundfile` + `numpy`) untuk membuang hening awal/ekor dari timeline.
4. Menulis `video/src/data/skitAudioManifest.json` berisi `durationSec` (durasi file mentah) serta `speechStartSec`, `speechEndSec`, `speechDurationSec` (jendela suara efektif) + total `totalSpeechSec` / `totalFileDurationSec`.
5. `src/data/skitTimings.ts` membaca manifest untuk menyusun timeline (`fromSec`/`toSec` dari durasi efektif, `audioFromFrame` dari `speechStartSec`).

## Setup

```powershell
cd C:\laragon\www\messy-shoe-cv
python -m pip install -r video\scripts\tts\requirements.txt
```

`requirements.txt` berisi `edge-tts`, `mutagen`, `numpy`, `soundfile`. `ffprobe` opsional; kalau tidak terpasang, durasi diukur dengan `mutagen`. Analisis jendela suara butuh `soundfile` + `numpy`; kalau tidak tersedia atau gagal, script memakai perkiraan durasi suara (`durationSec - 0,2`) dan tetap menulis manifest. Kalau `mutagen`/`ffprobe` sama-sama tidak ada, script memakai estimasi jumlah kata dan memberi peringatan.

Contoh output generate (Edge, 16 baris):

```text
[OK  ] pakmul_b4_l2          4.40s suara (file  5.28s)
Selesai: 16 digenerate, 0 dilewati, 0 gagal. Total durasi suara: 51.28s (durasi file mentah: 65.712s)
Manifest: ...\video\src\data\skitAudioManifest.json
```

Contoh entri manifest:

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

File MP3 Edge punya hening ekor ±0,8–1,0 dtk. Ekor itu tidak dipangkas secara fisik; `speechDurationSec` dipakai untuk durasi efektif dan Remotion memutar `<Audio>` mulai `line.audioFromFrame` = `fromFrame` dikurangi `speechStartSec` (lihat `video/docs/10-teknis-animasi-skit-remotion.md`).

## Pakai (Edge TTS — gratis, prototipe)

```powershell
# Lihat daftar baris
python video\scripts\tts\generate_tts.py --list

# Generate semua baris yang belum ada (skip file yang sudah ada)
python video\scripts\tts\generate_tts.py --provider edge

# Regenerate semua paksa
python video\scripts\tts\generate_tts.py --provider edge --force

# Regenerate hanya karakter tertentu / satu baris
python video\scripts\tts\generate_tts.py --provider edge --only hendrik --force
python video\scripts\tts\generate_tts.py --provider edge --only pakmul_b4_l2 --force
```

## Pakai provider lain (final)

### ElevenLabs

1. Isi `voiceId` di `video/src/data/voiceProfiles.json` (ganti `REPLACE_WITH_...`).
2. Set API key di terminal (jangan commit):

```powershell
$env:ELEVENLABS_API_KEY = "sk_..."
python video\scripts\tts\generate_tts.py --provider elevenlabs --force
```

### OpenAI TTS

```powershell
$env:OPENAI_API_KEY = "sk-..."
python video\scripts\tts\generate_tts.py --provider openai --force
```

## Catatan

- `--only` mempertahankan entri manifest lain; tanpa `--only` manifest ditulis ulang dari baris yang diproses.
- File yang dilewati (`skip`) tetap diukur ulang durasi & jendela suaranya dan masuk manifest.
- Teks yang dikirim ke TTS memakai kamus pelafalan (`pronunciation.json`); subtitle tetap memakai teks asli.
- Transisi Raffi (`raffi_b6_l1`) boleh diganti rekaman suara Raffi asli: generate/letakkan file `public/audio/skit/skit_raffi_b6_l1.mp3` lalu jalankan ulang script (skip) agar durasi & jendela suara di manifest ikut diperbarui.
- Jika menghapus baris dari `skitScript.json`, hapus juga MP3 lamanya di `video/public/audio/skit/` (script belum membersihkan file orphan otomatis).
- Edge TTS tidak resmi; untuk final gunakan ElevenLabs/Azure/Google. Lihat panduan lengkap di `video/docs/11-pipeline-full-ai-tts-karakter.md`.
