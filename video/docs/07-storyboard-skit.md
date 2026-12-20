# 07 — Storyboard Skit "Satu Rak, Satu Pelajaran"

**Scene:** `S01B_Skit` • **Global:** 0:20.00–1:23.90 (frame 600–2517) • **Durasi:** 63,90 detik / 1.917 frame @30fps
**Gaya:** animasi 2D flat vector, 16:9, palet & karakter di `08-karakter-dan-aset-visual.md`
**Naskah:** `06-skenario-skit.md` • **Prompt karakter dari foto:** `prompts/prompt-karakter-dari-foto.md`

> **Cara baca:** `Rel` = detik/frame di dalam skit (mulai 0). `Global` = posisi di video utama (skit mulai 0:20 / frame 600). Semua panel dirancang bisa dipotong/digeser saat animatic; waktu di bawah mengikuti timeline TTS aktual (`skitTimings.ts`).
>
> **Skenario baru (20 Des):** setelah menegur Hendrik, Pak Mul memanggil **kelompok Hendrik (Hendrik, Riel, Raffi)** dan menugaskan mereka membangun sistem — **bukan hukuman**. Panel P12–P15 fokus pada momen kepercayaan ini.

---

## Peta Panel

| Panel | Rel time | Global time | Frame rel | Frame global | Shot | Inti visual |
|---|---|---|---:|---:|---|---|
| P01 | 0:00–0:02.3 | 0:20.00–0:22.30 | 0–69 | 600–669 | Wide establishing | Pintu & papan nama Lab Sister |
| P02 | 0:02.3–0:04.5 | 0:22.30–0:24.50 | 69–135 | 669–735 | Push-in | Rak sepatu + sticky note lusuh |
| P03 | 0:04.5–0:06.2 | 0:24.50–0:26.20 | 135–186 | 735–786 | Medium | Hendrik masuk sambil earphone |
| P04 | 0:06.2–0:08.4 | 0:26.20–0:28.40 | 186–252 | 786–852 | Low angle / close | Sepatu ditendang, jatuh berantakan |
| P05 | 0:08.4–0:11.0 | 0:28.40–0:31.00 | 252–330 | 852–930 | Medium wide | Hendrik duduk di PC; rak berantakan di belakang; "Telat lima menit doang... aman." |
| P06 | 0:11.0–0:13.8 | 0:31.00–0:33.80 | 330–414 | 930–1014 | Medium | Pak Mul masuk, berhenti melihat rak; HP bergetar, chat mulai muncul |
| P07 | 0:13.8–0:17.4 | 0:33.80–0:37.40 | 414–522 | 1014–1122 | Close-up | Sepatu + HP + chat dosen lain (dan bubble lama) |
| P08 | 0:17.4–0:19.7 | 0:37.40–0:39.70 | 522–591 | 1122–1191 | Medium close | Pak Mul menghela napas, balas chat "Iya, Bu. Saya tangani." |
| P09 | 0:19.7–0:24.0 | 0:39.70–0:44.00 | 591–720 | 1191–1320 | OTS / medium | Pak Mul mengetuk bahu Hendrik; Hendrik kaget; teguran pertama |
| P10 | 0:24.0–0:31.5 | 0:44.00–0:51.50 | 720–945 | 1320–1545 | Two-shot | Hendrik malu, nasihat "Buru-buru bukan alasan..."; Hendrik mulai berdiri |
| P11 | 0:31.5–0:34.86 | 0:51.50–0:54.86 | 945–1046 | 1545–1646 | Insert + two-shot | HP berisi chat lama; "Duduk dulu. Dosen lain sering menegur saya." |
| P12 | 0:34.86–0:41.3 | 0:54.86–1:01.30 | 1046–1239 | 1646–1839 | Medium wide | Pak Mul memanggil **Riel & Raffi**; "Kelompok PSD-nya Hendrik, kan?" / Riel: "Iya, Pak." |
| P13 | 0:41.3–0:46.8 | 1:01.30–1:06.80 | 1239–1404 | 1839–2004 | Medium (trio) | "Ini bukan hukuman..." + mission card; Raffi: "Sistem apa, Pak?" |
| P14 | 0:46.8–0:55.5 | 1:06.80–1:15.50 | 1404–1665 | 2004–2265 | Medium close / reactions | Penjelasan sistem; trio bersemangat; "Kami sanggup, Pak." |
| P15 | 0:55.5–1:00.4 | 1:15.50–1:20.40 | 1665–1812 | 2265–2412 | Two-shot / close | "Bagus. Selesaikan, mulai dari data." / Raffi: "Mulai dari data." |
| P16 | 1:00.4–1:01.9 | 1:20.40–1:21.90 | 1812–1857 | 2412–2457 | Push-in | Rak → grid thumbnail dataset |
| P17 | 1:01.9–1:03.9 | 1:21.90–1:23.90 | 1857–1917 | 2457–2517 | Match cut | Raffi on-camera (atau close-up Raffi animasi) + jembatan ke bab 1 |

> **Beat aktual (rel):** B1 0–4,5 • B2 4,5–11,0 • B3 11,0–19,71 • B4 19,71–34,86 • B5 34,86–60,40 • B6 60,40–63,90 (frame 0–135, 135–330, 330–591, 591–1046, 1046–1812, 1812–1917). Panel di atas adalah pembagian kasar untuk animatic; cue dialog presisi ada di `skitTimings.ts` (`audioFromFrame`/`fromFrame`) dan tabel di `06` bagian 4.

---

## Detail Panel

### P01 — Establishing: Pintu Lab Sister
**Rel 0:00–0:02.3 (frame 0–69) • Global 0:20.00–0:22.30**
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
**Rel 0:02.3–0:04.5 (frame 69–135) • Global 0:22.30–0:24.50**
- **Shot:** push-in ke rak 6 slot di dinding dekat pintu.
- **Detail:** slot `01`–`06`; beberapa sepatu rapi, beberapa slot kosong; sticky note miring **"TOLONG RAPIKAN SEPATU"** di sisi rak; debu tipis.
- **Foreshadow:** salah satu slot tampak "menunggu" sepatu Hendrik.
- **SFX:** ambience saja; musik lo-fi masuk.
- **Animasi:** sticky note bergoyang pelan; bayangan dedaunan bergerak.

### P03 — Hendrik Masuk
**Rel 0:04.5–0:06.2 (frame 135–186) • Global 0:24.50–0:26.20**
- **Shot:** medium dari dalam lab, eye-level.
- **Aksi:** Hendrik masuk sambil memakai earphone, es teh di tangan kiri, tas ransel di bahu kanan. Mata setengah fokus ke HP/laptop, tidak melihat rak.
- **Ekspresi:** santai, sedikit terburu-buru (kening berkerut kecil).
- **SFX:** musik earphone samar (treble), langkah.
- **Animasi:** walk cycle 12 frame; earphone cable bergoyang; tas naik-turun.
- **Teks layar (opsional, kecil):** `Hendrik — Mahasiswa PSD`.

### P04 — Sepatu Ditendang
**Rel 0:06.2–0:08.4 (frame 186–252) • Global 0:26.20–0:28.40**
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
**Rel 0:08.4–0:11.0 (frame 252–330) • Global 0:28.40–0:31.00**
- **Shot:** medium wide dari samping; rak berantakan terlihat jelas di background.
- **Aksi:** Hendrik duduk, membuka laptop, memakai earphone, mulai main game/membuka tab. Kursi berputar sedikit.
- **Dialog:** Hendrik (menggerutu, mulai rel 0:08.90 / frame 267) "Telat lima menit doang... aman."
- **SFX:** klik mouse, kursi, musik game samar.
- **Animasi:** layar laptop berkedip; ekspresi santai; rak tetap statis sebagai "bukti".
- **Composition note:** tempatkan rak di sepertiga kiri belakang agar penonton terus ingat masalahnya.

### P06 — Pak Mul Masuk
**Rel 0:11.0–0:13.8 (frame 330–414) • Global 0:31.00–0:33.80**
- **Shot:** medium dari arah rak; Pak Mul masuk membawa clipboard/tablet.
- **Aksi:** ia berhenti mendadak, pandangan jatuh ke rak. Alis turun, mulut menghela napas. HP di sakunya bergetar (chat dosen lain mulai rel 0:11.45 / frame 344).
- **Ekspresi:** lelah tapi terkendali (bukan marah meledak).
- **SFX:** pintu, langkah mantap, getaran HP, notifikasi chat; musik menurun.
- **Animasi:** clipboard sedikit miring; bayangan pintu masuk; beat hening 0,5 detik.
- **Teks layar (opsional):** `Pak Mul — Kepala Lab & Dosen PSD`.

### P07 — Chat Dosen Lain
**Rel 0:13.8–0:17.4 (frame 414–522) • Global 0:33.80–0:37.40**
- **Shot:** close-up rak/sepatu → cut ke HP Pak Mul.
- **Aksi:** chat bubble melayang (mulai rel 0:11.45, teks sampai 0:16.67):
  > **Dosen lain:** "Mul, sepatu di Lab Sister berantakan lagi. Tolong ditertibkan."
- **Detail:** bubble chat bergaya UI modern; nama "Dosen lain" (bukan nama nyata); ada 2–3 bubble lama di belakang (blur) untuk menunjukkan sudah berulang.
- **SFX:** getaran (sudah di P06), notifikasi chat.
- **Animasi:** bubble pop-in spring; HP sedikit bergetar; Pak Mul menghela napas (dada turun-naik).

### P08 — Pak Mul Menanggapi
**Rel 0:17.4–0:19.7 (frame 522–591) • Global 0:37.40–0:39.70**
- **Shot:** medium close Pak Mul, latar rak blur.
- **Aksi:** ia mengetik balasan singkat, lalu menyimpan HP. Pandangannya beralih ke Hendrik. (Baris "Iya, Bu. Saya tangani." mulai rel 0:16.77 / frame 503, berakhir 0:19.61.)
- **Dialog:** "Iya, Bu. Saya tangani."
- **Ekspresi:** tegas, sedikit capek; bukan kesal ke Hendrik secara personal.
- **SFX:** ketikan, musik low.
- **Animasi:** jari mengetik 4 frame; HP masuk kantong; mata bergerak ke kanan (ke arah Hendrik).

### P09 — Mengetuk Bahu
**Rel 0:19.7–0:24.0 (frame 591–720) • Global 0:39.70–0:44.00**
- **Shot:** over-the-shoulder Pak Mul → Hendrik; lalu medium dua orang.
- **Aksi:** Pak Mul mengetuk bahu Hendrik 2×. Hendrik kaget, earphone terlepas, buru-buru menutup tab game (tab "X" diklik cepat).
- **Ekspresi:** Hendrik kaget → malu; Pak Mul tenang.
- **Dialog:** Pak Mul (mulai rel 0:20.16 / frame 605) "Hendrik. Sepatu itu ditaruh di rak, bukan dilempar."; Hendrik (mulai rel 0:23.92 / frame 718) "Maaf, Pak. Saya buru-buru."
- **SFX:** ketukan, earphone jatuh ke meja, klik panik, "eh!" kecil.
- **Animasi:** kamera sedikit handheld; ekspresi kaget (mata membesar, keringat kecil); tab game menutup dengan animasi.

### P10 — Teguran & Nasihat
**Rel 0:24.0–0:31.5 (frame 720–945) • Global 0:44.00–0:51.50**
- **Shot:** two-shot sejajar; kamera statis dengan breathing halus.
- **Aksi:** Hendrik menunduk, tangan di pangkuan. Ia mengangguk menyesal, lalu mulai berdiri; Pak Mul mengangkat tangan mengisyaratkan duduk.
- **Dialog:** (lihat naskah B4) Hendrik "Maaf, Pak. Saya buru-buru." (sampai 0:27.00) → Pak Mul "Buru-buru bukan alasan. Satu rak berantakan, semua kena imbas." (0:27.10–0:31.50).
- **Ekspresi:** Pak Mul tegas tapi tidak melotot; Hendrik menyesal, bukan takut berlebihan.
- **SFX:** dialog; musik sangat pelan.
- **Animasi:** gestur tangan Pak Mul (telapak terbuka, bukan menuding), Hendrik mengangguk 2×; blink cycle natural; mouth flap sinkron audio.

### P11 — Bukti Masalah Berulang
**Rel 0:31.5–0:34.86 (frame 945–1046) • Global 0:51.50–0:54.86**
- **Shot:** insert layar HP (3–4 chat lama, blur) → kembali ke two-shot.
- **Aksi:** Pak Mul menunjukkan HP; Hendrik membaca, menunduk lebih dalam. Pak Mul melunak—ekspresinya berubah dari tegas ke berpikir, lalu menoleh ke arah Riel & Raffi di luar frame.
- **Dialog:** "Duduk dulu. Dosen lain sering menegur saya." (rel 0:31.60–0:34.76 / frame 948–1043).
- **SFX:** notifikasi pelan, hening singkat di akhir.
- **Animasi:** chat lama muncul bertumpuk; satu bubble berlabel "minggu lalu"; kamera push-in tipis ke wajah Pak Mul saat menoleh.

### P12 — Memanggil Riel & Raffi (Penugasan Dimulai)
**Rel 0:34.86–0:41.3 (frame 1046–1239) • Global 0:54.86–1:01.30**
- **Shot:** medium wide; Pak Mul berdiri, Hendrik masih duduk. Di latar kanan (dekat meja PC lain) **Riel** dan **Raffi** berdiri; Riel memegang buku catatan/tablet, Raffi memegang folder.
- **Aksi:** Pak Mul menoleh dan mempersilakan mereka dengan gestur terbuka. Riel & Raffi menghampiri, berdiri di samping Hendrik. Hendrik mengangkat kepala.
- **Dialog:**
  - Pak Mul (0:35.21–0:40.03 / frame 1056–1201): "Riel, Raffi, sini. Kelompok PSD-nya Hendrik, kan?"
  - Riel (0:40.13–0:41.17 / frame 1204–1235): "Iya, Pak."
- **Ekspresi:** Pak Mul hangat & tegas; Riel ceria, sopan; Raffi penasaran; Hendrik masih malu tapi mulai menegakkan badan.
- **SFX:** langkah Riel & Raffi mendekat, musik menghangat.
- **Animasi:** Riel & Raffi masuk frame dari kanan (walk 12 frame), Pak Mul gestur tangan terbuka; **jangan** ada gestur menunjuk menghakimi atau ekspresi takut.
- **Teks layar (opsional, kecil):** `Kelompok PSD — Hendrik · Riel · Raffi` (chip di pojok, muncul 2 dtk).

```
   [rak]                 (Riel)  (Raffi)
                          \      /
   Hendrik (duduk) ── Pak Mul (berdiri, gestur terbuka)
```

### P13 — "Ini Bukan Hukuman" + Mission Card
**Rel 0:41.3–0:46.8 (frame 1239–1404) • Global 1:01.30–1:06.80**
- **Shot:** medium trio menghadap Pak Mul (three-shot Hendrik–Riel–Raffi dari belakang/samping), lalu medium close Pak Mul.
- **Aksi:** Pak Mul menatap ketiganya, tersenyum tipis, lalu bicara hangat. Riel & Raffi bertukar pandang—penasaran, bukan takut. Mission card mulai slide-in dari kanan setelah Raffi bertanya.
- **Dialog:**
  - Pak Mul (0:41.27–0:45.19 / frame 1238–1355): "Ini bukan hukuman. Kelompok kalian yang saya pilih bangun sistemnya."
  - Raffi (0:45.29–0:46.77 / frame 1359–1403): "Sistem apa, Pak?"
- **Ekspresi:** Pak Mul hangat, tulus; Riel senyum kecil; Raffi alis terangkat, penasaran; Hendrik mulai tersenyum tipis/lega.
- **Mission card (HUD, dibuat di Remotion — bukan image AI):** muncul rel 0:45.3–0:46.8 (frame 1360+):
  > **PROYEK: Sistem Deteksi Kerapian Rak Sepatu**
  > Input: kamera · Output: Rapi / Berantakan · Bebas: kamera, AI, notifikasi
- **SFX:** hening kecil setelah "bukan hukuman", musik hangat; UI card whoosh.
- **Animasi:** kartu slide-in spring dari kanan; ikon kamera/AI/notifikasi; hindari framing "hukuman" (tidak ada rantai, push-up, atau simbol menghukum).

### P14 — Sistem & "Kami Sanggup, Pak."
**Rel 0:46.8–0:55.5 (frame 1404–1665) • Global 1:06.80–1:15.50**
- **Shot:** medium close Pak Mul (mission card tetap tampil redup di samping) → reaction shot trio.
- **Aksi:** Pak Mul menunjuk rak dengan telapak terbuka, menjelaskan bebas berkreasi. Riel mengangguk cepat sambil mencatat; Raffi menatap rak lalu kembali ke Pak Mul; Hendrik berdiri/tegak, ekspresi berubah dari malu menjadi tegas. "ting!" + sparkle.
- **Dialog:**
  - Pak Mul (0:46.87–0:53.95 / frame 1406–1618): "Sistem yang bisa lihat rak ini, tahu kapan berantakan. Kamera, AI, notifikasi—terserah kalian."
  - Hendrik (0:54.05–0:55.39 / frame 1622–1662): "Kami sanggup, Pak."
- **Ekspresi:** Pak Mul bersemangat; Riel antusias; Raffi penasaran → yakin; Hendrik determined.
- **SFX:** UI card ticks; "ting!" + sparkle di frame ~1620.
- **Animasi:** teks chip kecil `kamera · AI · notifikasi` di bawah mission card; Riel mencatat (tangan bergerak 4 frame); kamera tanpa gerakan besar saat dialog.

### P15 — "Selesaikan, Mulai dari Data."
**Rel 0:55.5–1:00.4 (frame 1665–1812) • Global 1:15.50–1:20.40**
- **Shot:** two-shot Pak Mul & trio → close-up Raffi.
- **Aksi:** Pak Mul tersenyum, mengangguk mantap. Riel & Raffi mengangguk. Kamera mulai push-in pelan ke arah rak. Raffi menatap rak, mantap.
- **Dialog:**
  - Pak Mul (0:55.49–0:59.03 / frame 1665–1771): "Bagus. Selesaikan, mulai dari data."
  - Raffi (0:59.15–1:00.25 / frame 1775–1808): "Mulai dari data."
- **Ekspresi:** Pak Mul bangga/hangat; Riel & Raffi siap; Hendrik tegas.
- **SFX:** tepuk bahu ringan (opsional), riser mulai masuk di akhir.
- **Animasi:** mission card fade out; push-in perlahan 100%→103%; riser naik.

### P16 — Push-in ke Rak / Morph Dataset
**Rel 1:00.4–1:01.9 (frame 1812–1857) • Global 1:20.40–1:21.90**
- **Shot:** POV Raffi → push-in cepat ke rak → close-up sepatu berantakan.
- **Aksi:** sepatu berantakan memudar/terpecah menjadi thumbnail foto dataset (berantakan & rapi) yang tersusun grid; garis scan menyapu; muncul label kecil `194 foto → 1.128 citra`.
- **Dialog (mulai di sini, rel 1:00.60 / frame 1818):** Raffi "Dan dari satu rak yang berantakan, dimulailah proyek ini." (berlanjut sampai P17, 1:03.68).
- **SFX:** whoosh, scan digital, puncak riser.
- **Animasi:** morph via mask + scale; grid thumbnail stagger 2 frame per tile; warna coral/teal muncul.

### P17 — Match Cut ke Raffi
**Rel 1:01.9–1:03.9 (frame 1857–1917) • Global 1:21.90–1:23.90**
- **Shot:** match cut grid → **Raffi on-camera** (footage *video latar belakang Raffi*, framing sama dengan pembuka S02) — atau jika footage belum siap, close-up Raffi animasi dengan komposisi sama.
- **Dialog:** baris `raffi_b6_l1` selesai di rel 1:03.68 (frame 1910); suara TTS Edge di atas grid/on-cam.
- **Teks layar:** `BAB 1 — KENAPA INI PENTING` (2 detik, opsional).
- **Transisi:** scan wipe 12 frame ke scene Raffi (`S02_LatarMasalah` versi pendek 18 dtk).
- **SFX:** whoosh selesai, musik masuk tema utama.
- **Catatan:** kalau memakai footage Raffi asli di sini, pastikan audio TTS baris jembatan tidak dobel dengan audio asli footage (mute footage, pakai file `skit_raffi_b6_l1.mp3`).

---

## Cue Sheet Musik & SFX

| Waktu (rel) | Cue | Catatan |
|---|---|---|
| 0:00 | Lo-fi ringan | Volume rendah, ada ambience lab |
| 0:04.5 | Beat komedi | Saat Hendrik masuk |
| 0:11.0 | Musik turun | Ketegangan saat Pak Mul melihat rak |
| 0:19.71 | Hampir hening | Fokus dialog teguran |
| 0:34.86 | Menghangat | Riel & Raffi dipanggil; penugasan dimulai |
| 0:41.3 | Hangat, beri ruang | "Ini bukan hukuman..." — hening kecil penegas |
| 0:45.3 | UI whoosh | Mission card muncul |
| 0:54.0 | Sparkle | "Kami sanggup, Pak." |
| 0:55.5 | Riser | Menuju "Mulai dari data." |
| 1:00.4 | Whoosh + scan | Morph ke dataset |
| 1:01.9–1:03.9 | Tema utama | Match cut ke Raffi |

**Cue SFX manual (contoh, mulai frame rel):** `door` 9 (0.3s), `steps` 36 (1.2s), `shoe_drop` 192 (6.4s), `shoe_drop2` 228 (7.6s), `phone_buzz` 348 (11.6s), `chat_pop` 360 (12.0s), `steps_call` 1060 (35.3s), `ui_card` 1360 (45.3s), `sparkle` 1620 (54.0s), `riser` 1785 (59.5s), `whoosh` 1815 (60.5s), `scan` 1848 (61.6s). Sesuaikan dengan `SKIT_TIMELINE`.

---

## Catatan Animasi & Kontinuitas

- **Empat karakter animasi:** Hendrik, Riel, Raffi, Pak Mul (+ chat dosen lain off-screen / HP). Desain & ekspresi di `08`.
- **Arah pandang:** Hendrik menghadap kanan (ke PC), Pak Mul masuk dari kiri (pintu). Riel & Raffi masuk dari kanan (area meja PC lain) saat dipanggil, lalu berdiri di samping Hendrik. Jaga konsistensi agar tidak "loncat" arah.
- **Posisi rak:** selalu di dinding dekat pintu, terlihat di background shot P05, P10, dan P16. Jangan pindah-pindah.
- **Sepatu Hendrik:** putih dengan sol coral; setelah P04 selalu dalam kondisi berantakan sampai akhir skit (belum dibereskan — ini yang memicu tugas).
- **Ekspresi:** gunakan minimal 6 ekspresi per karakter (netral, senang/hangat, kaget, malu/gugup, tegas, berpikir/penasaran) + blink & mouth shapes. Ekspresi sesuai field `expression` di `skitScript.json` (`casual`, `annoyed`, `tired`, `firm`, `embarrassed`, `thinking`, `neutral`, `warm`, `curious`, `inspired`, `determined`).
- **Lip sync:** prioritaskan 4–6 bentuk mulut; sinkronkan dengan amplitudo audio (panduan di `10-teknis-animasi-skit-remotion.md`).
- **Jangan terlalu banyak gerakan kamera:** cukup push-in, cut, dan 1–2 shake; sisanya biarkan animasi karakter bekerja.
- **Nada visual P12–P15:** hangat, terbuka, penuh semangat — **bukan** adegan hukuman. Tidak ada push-up, hukuman fisik, ketakutan berlebihan, atau ekspresi dipermalukan.
- **Teks/UI di Remotion:** papan nama "LAB SISTER", label slot, sticky note, chat bubble, mission card, HUD, subtitle — semua dibuat di Remotion/SVG, bukan di image AI.
- **Aksesibilitas:** teks layar kontras tinggi; jangan taruh teks penting di area yang tertutup lower-third.

---

## Checklist Produksi Storyboard

- [ ] Storyboard ini disetujui semua pemeran (terutama Hendrik, Riel, Raffi & Pak Mul)
- [ ] Desain karakter final (Hendrik, Riel, Raffi dari foto + Pak Mul) + 6 ekspresi masing-masing
- [ ] Layout Lab Sister (background, rak, meja, pintu) versi final
- [ ] Animatic kasar (storyboard + audio TTS) durasi 63,9 detik
- [ ] Suara final skit: 16 file TTS AI per kalimat sudah digenerate, lafal dicek, durasi masuk manifest (lihat `11`)
- [ ] Animasi final + SFX + musik
- [ ] Review kontinuitas dengan S00, S02 (Raffi asli), & S09
