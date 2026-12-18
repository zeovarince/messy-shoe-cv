# 07 — Storyboard Skit "Satu Rak, Satu Pelajaran"

**Scene:** `S01B_Skit` • **Global:** 0:20–1:20 (frame 600–2400) • **Durasi:** 60 detik / 1.800 frame @30fps
**Gaya:** animasi 2D flat vector, 16:9, palet & karakter di `08-karakter-dan-aset-visual.md`
**Naskah:** `06-skenario-skit.md`

> **Cara baca:** `Rel` = detik/frame di dalam skit (mulai 0). `Global` = posisi di video utama. Semua panel dirancang bisa dipotong/digeser saat animatic.

---

## Peta Panel

| Panel | Rel time | Global time | Shot | Inti visual |
|---|---|---:|---|---|
| P01 | 0:00–0:03 | 0:20–0:23 | Wide establishing | Pintu & papan nama Lab Sister |
| P02 | 0:03–0:06 | 0:23–0:26 | Push-in | Rak sepatu + sticky note lusuh |
| P03 | 0:06–0:09 | 0:26–0:29 | Medium | Hendrik masuk sambil earphone |
| P04 | 0:09–0:13 | 0:29–0:33 | Low angle / close | Sepatu ditendang, jatuh berantakan |
| P05 | 0:13–0:18 | 0:33–0:38 | Medium wide | Hendrik duduk di PC; rak berantakan di belakang |
| P06 | 0:18–0:21 | 0:38–0:41 | Medium | Pak Mul masuk, berhenti melihat rak |
| P07 | 0:21–0:25 | 0:41–0:45 | Close-up | Sepatu + HP bergetar + chat dosen lain |
| P08 | 0:25–0:28 | 0:45–0:48 | Medium close | Pak Mul menghela napas, balas chat |
| P09 | 0:28–0:33 | 0:48–0:53 | OTS / medium | Pak Mul mengetuk bahu Hendrik; Hendrik kaget |
| P10 | 0:33–0:40 | 0:53–1:00 | Two-shot | Teguran & nasihat; Hendrik menunduk |
| P11 | 0:40–0:44 | 1:00–1:04 | Insert + two-shot | Layar HP berisi chat lama; Pak Mul melunak |
| P12 | 0:44–0:48 | 1:04–1:08 | Close-up | Ide Pak Mul; lightbulb menyala |
| P13 | 0:48–0:53 | 1:08–1:13 | Medium | Mission card muncul; Hendrik gugup lalu tertantang |
| P14 | 0:53–0:56 | 1:13–1:16 | Two-shot / close | "Bukan coba. Selesaikan."; "Mulai dari data..." |
| P15 | 0:56–0:58 | 1:16–1:18 | Push-in | Rak → grid thumbnail dataset |
| P16 | 0:58–1:00 | 1:18–1:20 | Match cut | Raffi on-camera/VO; masuk penjelasan |

---

## Detail Panel

### P01 — Establishing: Pintu Lab Sister
**Rel 0:00–0:03 (frame 0–90) • Global 0:20–0:23**
- **Shot:** Wide, statis dengan slow push-in 5%.
- **Komposisi:** koridor kiri → pintu kanan; papan nama **LAB SISTER** di atas pintu; cahaya pagi dari jendela kanan; tanaman di kiri; jam dinding 08.10 terlihat di dalam.
- **Aksi:** pintu terbuka pelan; bayangan Hendrik masuk.
- **SFX:** langkah kaki, pintu berderit, ambience lab.
- **Animasi:** parallax tipis antara koridor (background) dan pintu (midground); debu halus di cahaya.
- **Transisi masuk:** fade 12 frame dari title card.

```
┌──────────────────────────────────────┐
│  koridor        ┌───────────┐        │
│                 │ LAB SISTER│  jam   │
│      →          │   pintu   │ 08.10  │
│  tanaman        └───────────┘        │
│                        cahaya pagi →  │
└──────────────────────────────────────┘
```

### P02 — Rak Sepatu
**Rel 0:03–0:06 (frame 90–180) • Global 0:23–0:26**
- **Shot:** push-in ke rak 6 slot di dinding dekat pintu.
- **Detail:** slot `01`–`06`; beberapa sepatu rapi, beberapa slot kosong; sticky note miring **"TOLONG RAPIKAN SEPATU"** di sisi rak; debu tipis.
- **Foreshadow:** salah satu slot tampak "menunggu" sepatu Hendrik.
- **SFX:** ambience saja; musik lo-fi masuk.
- **Animasi:** sticky note bergoyang pelan; bayangan dedaunan bergerak.

### P03 — Hendrik Masuk
**Rel 0:06–0:09 (frame 180–270) • Global 0:26–0:29**
- **Shot:** medium dari dalam lab, eye-level.
- **Aksi:** Hendrik masuk sambil memakai earphone, es teh di tangan kiri, tas ransel di bahu kanan. Mata setengah fokus ke HP/laptop, tidak melihat rak.
- **Ekspresi:** santai, sedikit terburu-buru (kening berkerut kecil).
- **SFX:** musik earphone samar (treble), langkah.
- **Animasi:** walk cycle 12 frame; earphone cable bergoyang; tas naik-turun.
- **Teks layar (opsional, kecil):** `Hendrik — Mahasiswa PSD`.

### P04 — Sepatu Ditendang
**Rel 0:09–0:13 (frame 270–390) • Global 0:29–0:33**
- **Shot:** low angle dekat lantai, lalu cut close-up sepatu.
- **Aksi:** sepatu kiri ditendang → `plok!` → mendarat miring di lantai. Sepatu kanan menyusul → menyangkut di tepi rak, lalu jatuh. Debu kecil mengepul.
- **Efek komik:** speed lines kecil, teks `PLOK!`/`DUK!` (opsional, 3 frame), satu "squeak" lucu.
- **HUD Remotion:** label kecil `SLOT 03 — BERANTAKAN` (coral) berkedip 2×.
- **SFX:** sepatu jatuh (2 variasi), squeak, debu.
- **Animasi:** squash-and-stretch pada sepatu; kamera shake 4 frame saat sepatu jatuh.

```
        ┌───────────────┐
        │ 01  02  03 04 │
        │ ▣   ▣   ✗  ▢ │  ← sepatu nyangkut
        └───────────────┘
              👟  👟   ← satu di lantai
```

### P05 — Hendrik di PC
**Rel 0:13–0:18 (frame 390–540) • Global 0:33–0:38**
- **Shot:** medium wide dari samping; rak berantakan terlihat jelas di background.
- **Aksi:** Hendrik duduk, membuka laptop, memakai earphone, mulai main game/membuka tab. Kursi berputar sedikit.
- **Dialog:** Hendrik (menggerutu) "Telat lima menit doang... aman."
- **SFX:** klik mouse, kursi, musik game samar.
- **Animasi:** layar laptop berkedip; ekspresi santai; rak tetap statis sebagai "bukti".
- **Composition note:** tempatkan rak di sepertiga kiri belakang agar penonton terus ingat masalahnya.

### P06 — Pak Mul Masuk
**Rel 0:18–0:21 (frame 540–630) • Global 0:38–0:41**
- **Shot:** medium dari arah rak; Pak Mul masuk membawa clipboard/tablet.
- **Aksi:** ia berhenti mendadak, pandangan jatuh ke rak. Alis turun, mulut menghela napas.
- **Ekspresi:** lelah tapi terkendali (bukan marah meledak).
- **SFX:** pintu, langkah mantap, musik menurun.
- **Animasi:** clipboard sedikit miring; bayangan pintu masuk; beat hening 0,5 detik.
- **Teks layar (opsional):** `Pak Mul — Kepala Lab & Dosen PSD`.

### P07 — Chat Dosen Lain
**Rel 0:21–0:25 (frame 630–750) • Global 0:41–0:45**
- **Shot:** close-up rak/sepatu → cut ke HP Pak Mul.
- **Aksi:** HP bergetar `bzz bzz`; chat bubble melayang:
  > **Dosen lain:** "Mul, sepatu di Lab Sister berantakan lagi 🙏 Tolong ditertibkan."
- **Detail:** bubble chat bergaya UI modern; nama "Dosen lain" (bukan nama nyata); ada 2–3 bubble lama di belakang (blur) untuk menunjukkan sudah berulang.
- **SFX:** getaran, notifikasi chat.
- **Animasi:** bubble pop-in spring; HP sedikit bergetar; Pak Mul menghela napas (dada turun-naik).

### P08 — Pak Mul Menanggapi
**Rel 0:25–0:28 (frame 750–840) • Global 0:45–0:48**
- **Shot:** medium close Pak Mul, latar rak blur.
- **Aksi:** ia mengetik balasan singkat, lalu menyimpan HP. Pandangannya beralih ke Hendrik.
- **Dialog:** "Iya, Bu. Saya tangani."
- **Ekspresi:** tegas, sedikit capek; bukan kesal ke Hendrik secara personal.
- **SFX:** ketikan, musik low.
- **Animasi:** jari mengetik 4 frame; HP masuk kantong; mata bergerak ke kanan (ke arah Hendrik).

### P09 — Mengetuk Bahu
**Rel 0:28–0:33 (frame 840–990) • Global 0:48–0:53**
- **Shot:** over-the-shoulder Pak Mul → Hendrik; lalu medium dua orang.
- **Aksi:** Pak Mul mengetuk bahu Hendrik 2×. Hendrik kaget, earphone terlepas, buru-buru menutup tab game (tab "X" diklik cepat).
- **Ekspresi:** Hendrik kaget → malu; Pak Mul tenang.
- **SFX:** ketukan, earphone jatuh ke meja, klik panik, "eh!" kecil.
- **Animasi:** kamera sedikit handheld; ekspresi kaget (mata membesar, keringat kecil); tab game menutup dengan animasi.

### P10 — Teguran & Nasihat
**Rel 0:33–0:40 (frame 990–1200) • Global 0:53–1:00**
- **Shot:** two-shot sejajar; kamera statis dengan breathing halus.
- **Aksi:** Pak Mul menunjuk rak; Hendrik menunduk, tangan di pangkuan. Ia mulai berdiri, Pak Mul mengisyaratkan duduk.
- **Dialog:** (lihat naskah B4)
- **Ekspresi:** Pak Mul tegas tapi tidak melotot; Hendrik menyesal, bukan takut berlebihan.
- **SFX:** dialog; musik sangat pelan.
- **Animasi:** gestur tangan Pak Mul (point), Hendrik mengangguk 2×; blink cycle natural; mouth flap sinkron audio.

### P11 — Bukti Masalah Berulang
**Rel 0:40–0:44 (frame 1200–1320) • Global 1:00–1:04**
- **Shot:** insert layar HP (3–4 chat lama, blur) → kembali ke two-shot.
- **Aksi:** Pak Mul menunjukkan HP; Hendrik membaca, menunduk lebih dalam. Pak Mul melunak—ekspresinya berubah dari tegas ke berpikir.
- **Dialog:** "Duduk dulu. Ini sudah sering terjadi. Dosen lain sudah berkali-kali menegur saya."
- **SFX:** notifikasi pelan, hening 1 detik di akhir.
- **Animasi:** chat lama muncul bertumpuk; satu bubble berlabel "minggu lalu"; kamera push-in tipis ke wajah Pak Mul saat ide muncul.

### P12 — Ide Pak Mul
**Rel 0:44–0:48 (frame 1320–1440) • Global 1:04–1:08**
- **Shot:** close-up Pak Mul.
- **Aksi:** matanya menyipit, lalu terbuka; lightbulb kecil muncul di atas kepala (`ding!`), mungkin dengan garis-garis ide.
- **Dialog:** "Kamu anak PSD, kan? Bagus. Hukumannya bukan push-up. Kamu yang bikin sistemnya."
- **Ekspresi:** dari lelah → bersemangat.
- **SFX:** lightbulb ding, musik naik sedikit.
- **Animasi:** lightbulb scale spring + glow; sparkle 2–3 titik; kamera zoom 2%.

### P13 — Mission Card
**Rel 0:48–0:53 (frame 1440–1590) • Global 1:08–1:13**
- **Shot:** medium; mission card HUD muncul di samping Pak Mul.
- **Aksi:** Hendrik kaget, menunjuk diri sendiri. Mission card berisi:
  > **PROYEK: Sistem Deteksi Kerapian Rak Sepatu**
  > Input: kamera · Output: Rapi / Berantakan · Bonus: notifikasi
- **Dialog:** "Sistem? Sistem apa, Pak?" / penjelasan Pak Mul.
- **SFX:** UI whoosh, keyboard tick.
- **Animasi:** card slide-in dari kanan, garis scan; ikon kamera/AI kecil; Hendrik sweat drop.

### P14 — Tantangan Diterima
**Rel 0:53–0:56 (frame 1590–1680) • Global 1:13–1:16**
- **Shot:** two-shot lalu close-up Hendrik.
- **Aksi:** Pak Mul menepuk bahu Hendrik, tersenyum tipis. Hendrik menelan ludah, lalu matanya berbinar; ekspresi berubah tegas.
- **Dialog:** "Oke, Pak. Saya coba." / "Bukan coba. Selesaikan. Kamu punya semua yang kamu butuh—mulai dari data." / "Mulai dari data..."
- **SFX:** tepuk bahu, sparkle, riser mulai.
- **Animasi:** ekspresi determined (alis turun, mata fokus); sparkle di mata; musik riser.

### P15 — Push-in ke Rak / Morph Dataset
**Rel 0:56–0:58 (frame 1680–1740) • Global 1:16–1:18**
- **Shot:** POV Hendrik → push-in cepat ke rak → close-up sepatu.
- **Aksi:** sepatu berantakan memudar/terpecah menjadi thumbnail foto dataset (berantakan & rapi) yang tersusun grid; garis scan menyapu; muncul label kecil `194 foto → 1.128 citra`.
- **SFX:** whoosh, scan digital, riser puncak.
- **Animasi:** morph via mask + scale; grid thumbnail stagger; warna coral/teal muncul.

### P16 — Match Cut ke Raffi
**Rel 0:58–1:00 (frame 1740–1800) • Global 1:18–1:20**
- **Shot:** match cut grid → Raffi on-camera (framing sama dengan S02) atau Raffi VO di atas grid yang meredup.
- **Dialog Raffi:** "Dan dari satu rak yang berantakan, dimulailah proyek ini."
- **Teks layar:** `BAB 1 — KENAPA INI PENTING` (2 detik, opsional).
- **Transisi:** scan wipe 12 frame ke scene Raffi (`S02_LatarMasalah` versi pendek).
- **SFX:** whoosh selesai, musik masuk tema utama.

---

## Cue Sheet Musik & SFX

| Waktu (rel) | Cue | Catatan |
|---|---|---|
| 0:00 | Lo-fi ringan | Volume rendah, ada ambience lab |
| 0:06 | Beat komedi | Saat Hendrik masuk |
| 0:18 | Musik turun | Ketegangan saat Pak Mul melihat rak |
| 0:28 | Hampir hening | Fokus dialog teguran |
| 0:44 | Naik sedikit | Ide Pak Mul |
| 0:53 | Riser | Menuju tantangan diterima |
| 0:56 | Whoosh + scan | Morph ke dataset |
| 1:00 | Tema utama | Masuk ke Raffi |

---

## Catatan Animasi & Kontinuitas

- **Arah pandang:** Hendrik menghadap kanan (ke PC), Pak Mul masuk dari kiri (pintu). Jaga konsistensi agar tidak "loncat" arah.
- **Posisi rak:** selalu di dinding dekat pintu, terlihat di background shot P05 dan P10. Jangan pindah-pindah.
- **Sepatu Hendrik:** putih dengan sol coral; setelah P04 selalu dalam kondisi berantakan sampai akhir skit (belum dibereskan — ini yang memicu tugas).
- **Ekspresi:** gunakan minimal 5 ekspresi per karakter (netral, senang, kaget, malu, tegas) + blink & mouth shapes.
- **Lip sync:** prioritaskan 4–6 bentuk mulut; sinkronkan dengan amplitudo audio (panduan di `10-teknis-animasi-skit-remotion.md`).
- **Jangan terlalu banyak gerakan kamera:** cukup push-in, cut, dan 1–2 shake; sisanya biarkan animasi karakter bekerja.
- **Aksesibilitas:** teks layar kontras tinggi; jangan taruh teks penting di area yang tertutup lower-third.

---

## Checklist Produksi Storyboard

- [ ] Storyboard ini disetujui semua pemeran (terutama Hendrik & Pak Mul)
- [ ] Desain karakter final (Hendrik, Pak Mul) + 5 ekspresi masing-masing
- [ ] Layout Lab Sister (background, rak, meja, pintu) versi final
- [ ] Animatic kasar (storyboard + audio sementara) durasi 60 detik
- [ ] Suara final skit: file TTS AI per kalimat sudah digenerate, lafal dicek, durasi masuk manifest (lihat `11`)
- [ ] Animasi final + SFX + musik
- [ ] Review kontinuitas dengan S00 & S09
