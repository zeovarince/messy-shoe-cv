# 07 — Storyboard Skit "Satu Rak, Satu Pelajaran"

**Scene:** `S01B_Skit` • **Global:** 0:20–1:23.37 (frame 600–2501) • **Durasi:** 63,36 detik / 1.901 frame @30fps
**Gaya:** animasi 2D flat vector, 16:9, palet & karakter di `08-karakter-dan-aset-visual.md`
**Naskah:** `06-skenario-skit.md`

> **Cara baca:** `Rel` = detik/frame di dalam skit (mulai 0). `Global` = posisi di video utama (skit mulai 0:20 / frame 600). Semua panel dirancang bisa dipotong/digeser saat animatic; waktu di bawah mengikuti timeline TTS aktual (`skitTimings.ts`).

---

## Peta Panel

| Panel | Rel time | Global time | Frame rel | Shot | Inti visual |
|---|---|---|---:|---|---|
| P01 | 0:00–0:02.3 | 0:20.0–0:22.3 | 0–68 | Wide establishing | Pintu & papan nama Lab Sister |
| P02 | 0:02.3–0:04.5 | 0:22.3–0:24.5 | 68–135 | Push-in | Rak sepatu + sticky note lusuh |
| P03 | 0:04.5–0:06.2 | 0:24.5–0:26.2 | 135–186 | Medium | Hendrik masuk sambil earphone |
| P04 | 0:06.2–0:08.4 | 0:26.2–0:28.4 | 186–252 | Low angle / close | Sepatu ditendang, jatuh berantakan |
| P05 | 0:08.4–0:11.2 | 0:28.4–0:31.2 | 252–337 | Medium wide | Hendrik duduk di PC; rak berantakan di belakang |
| P06 | 0:11.2–0:14.0 | 0:31.2–0:34.0 | 337–420 | Medium | Pak Mul masuk, berhenti melihat rak |
| P07 | 0:14.0–0:17.6 | 0:34.0–0:37.6 | 420–528 | Close-up | Sepatu + HP bergetar + chat dosen lain |
| P08 | 0:17.6–0:20.4 | 0:37.6–0:40.4 | 528–611 | Medium close | Pak Mul menghela napas, balas chat |
| P09 | 0:20.4–0:24.8 | 0:40.4–0:44.8 | 611–744 | OTS / medium | Pak Mul mengetuk bahu Hendrik; Hendrik kaget; teguran pertama |
| P10 | 0:24.8–0:32.8 | 0:44.8–0:52.8 | 744–984 | Two-shot | Hendrik malu, nasihat; Hendrik mulai berdiri |
| P11 | 0:32.8–0:36.2 | 0:52.8–0:56.2 | 984–1087 | Insert + two-shot | Layar HP berisi chat lama; "Duduk dulu..." |
| P12 | 0:36.2–0:43.6 | 0:56.2–1:03.6 | 1087–1308 | Close-up | Ide Pak Mul; lightbulb menyala; "Kamu anak PSD, kan?" |
| P13 | 0:43.6–0:53.8 | 1:03.6–1:13.8 | 1308–1614 | Medium | Mission card muncul; Hendrik gugup lalu tertantang |
| P14 | 0:53.8–0:59.9 | 1:13.8–1:19.9 | 1614–1796 | Two-shot / close | "Bukan coba. Selesaikan. Mulai dari data."; "Mulai dari data..." |
| P15 | 0:59.9–1:01.4 | 1:19.9–1:21.4 | 1796–1842 | Push-in | Rak → grid thumbnail dataset |
| P16 | 1:01.4–1:03.4 | 1:21.4–1:23.4 | 1842–1901 | Match cut | Raffi on-camera/VO; masuk penjelasan |

> **Beat aktual (rel):** B1 0–4,5 • B2 4,5–11,22 • B3 11,22–20,38 • B4 20,38–36,23 • B5 36,23–59,86 • B6 59,86–63,36. Panel di atas adalah pembagian kasar untuk animatic; cue dialog presisi ada di `skitTimings.ts` (`audioFromFrame`/`fromFrame`).

---

## Detail Panel

### P01 — Establishing: Pintu Lab Sister
**Rel 0:00–0:02.3 (frame 0–68) • Global 0:20.0–0:22.3**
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
**Rel 0:02.3–0:04.5 (frame 68–135) • Global 0:22.3–0:24.5**
- **Shot:** push-in ke rak 6 slot di dinding dekat pintu.
- **Detail:** slot `01`–`06`; beberapa sepatu rapi, beberapa slot kosong; sticky note miring **"TOLONG RAPIKAN SEPATU"** di sisi rak; debu tipis.
- **Foreshadow:** salah satu slot tampak "menunggu" sepatu Hendrik.
- **SFX:** ambience saja; musik lo-fi masuk.
- **Animasi:** sticky note bergoyang pelan; bayangan dedaunan bergerak.

### P03 — Hendrik Masuk
**Rel 0:04.5–0:06.2 (frame 135–186) • Global 0:24.5–0:26.2**
- **Shot:** medium dari dalam lab, eye-level.
- **Aksi:** Hendrik masuk sambil memakai earphone, es teh di tangan kiri, tas ransel di bahu kanan. Mata setengah fokus ke HP/laptop, tidak melihat rak.
- **Ekspresi:** santai, sedikit terburu-buru (kening berkerut kecil).
- **SFX:** musik earphone samar (treble), langkah.
- **Animasi:** walk cycle 12 frame; earphone cable bergoyang; tas naik-turun.
- **Teks layar (opsional, kecil):** `Hendrik — Mahasiswa PSD`.

### P04 — Sepatu Ditendang
**Rel 0:06.2–0:08.4 (frame 186–252) • Global 0:26.2–0:28.4**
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
**Rel 0:08.4–0:11.2 (frame 252–337) • Global 0:28.4–0:31.2**
- **Shot:** medium wide dari samping; rak berantakan terlihat jelas di background.
- **Aksi:** Hendrik duduk, membuka laptop, memakai earphone, mulai main game/membuka tab. Kursi berputar sedikit.
- **Dialog:** Hendrik (menggerutu, mulai rel 0:09.3) "Telat lima menit doang... aman."
- **SFX:** klik mouse, kursi, musik game samar.
- **Animasi:** layar laptop berkedip; ekspresi santai; rak tetap statis sebagai "bukti".
- **Composition note:** tempatkan rak di sepertiga kiri belakang agar penonton terus ingat masalahnya.

### P06 — Pak Mul Masuk
**Rel 0:11.2–0:14.0 (frame 337–420) • Global 0:31.2–0:34.0**
- **Shot:** medium dari arah rak; Pak Mul masuk membawa clipboard/tablet.
- **Aksi:** ia berhenti mendadak, pandangan jatuh ke rak. Alis turun, mulut menghela napas.
- **Ekspresi:** lelah tapi terkendali (bukan marah meledak).
- **SFX:** pintu, langkah mantap, musik menurun.
- **Animasi:** clipboard sedikit miring; bayangan pintu masuk; beat hening 0,5 detik.
- **Teks layar (opsional):** `Pak Mul — Kepala Lab & Dosen PSD`.

### P07 — Chat Dosen Lain
**Rel 0:14.0–0:17.6 (frame 420–528) • Global 0:34.0–0:37.6**
- **Shot:** close-up rak/sepatu → cut ke HP Pak Mul.
- **Aksi:** HP bergetar `bzz bzz`; chat bubble melayang:
  > **Dosen lain:** "Mul, sepatu di Lab Sister berantakan lagi 🙏 Tolong ditertibkan."
- **Detail:** bubble chat bergaya UI modern; nama "Dosen lain" (bukan nama nyata); ada 2–3 bubble lama di belakang (blur) untuk menunjukkan sudah berulang.
- **SFX:** getaran, notifikasi chat.
- **Animasi:** bubble pop-in spring; HP sedikit bergetar; Pak Mul menghela napas (dada turun-naik).

### P08 — Pak Mul Menanggapi
**Rel 0:17.6–0:20.4 (frame 528–611) • Global 0:37.6–0:40.4**
- **Shot:** medium close Pak Mul, latar rak blur.
- **Aksi:** ia mengetik balasan singkat, lalu menyimpan HP. Pandangannya beralih ke Hendrik.
- **Dialog:** "Iya, Bu. Saya tangani."
- **Ekspresi:** tegas, sedikit capek; bukan kesal ke Hendrik secara personal.
- **SFX:** ketikan, musik low.
- **Animasi:** jari mengetik 4 frame; HP masuk kantong; mata bergerak ke kanan (ke arah Hendrik).

### P09 — Mengetuk Bahu
**Rel 0:20.4–0:24.8 (frame 611–744) • Global 0:40.4–0:44.8**
- **Shot:** over-the-shoulder Pak Mul → Hendrik; lalu medium dua orang.
- **Aksi:** Pak Mul mengetuk bahu Hendrik 2×. Hendrik kaget, earphone terlepas, buru-buru menutup tab game (tab "X" diklik cepat).
- **Ekspresi:** Hendrik kaget → malu; Pak Mul tenang.
- **SFX:** ketukan, earphone jatuh ke meja, klik panik, "eh!" kecil.
- **Animasi:** kamera sedikit handheld; ekspresi kaget (mata membesar, keringat kecil); tab game menutup dengan animasi.

### P10 — Teguran & Nasihat
**Rel 0:24.8–0:32.8 (frame 744–984) • Global 0:44.8–0:52.8**
- **Shot:** two-shot sejajar; kamera statis dengan breathing halus.
- **Aksi:** Hendrik menunduk, tangan di pangkuan. Ia mengangguk menyesal, lalu mulai berdiri; Pak Mul mengangkat tangan mengisyaratkan duduk.
- **Dialog:** (lihat naskah B4)
- **Ekspresi:** Pak Mul tegas tapi tidak melotot; Hendrik menyesal, bukan takut berlebihan.
- **SFX:** dialog; musik sangat pelan.
- **Animasi:** gestur tangan Pak Mul (point), Hendrik mengangguk 2×; blink cycle natural; mouth flap sinkron audio.

### P11 — Bukti Masalah Berulang
**Rel 0:32.8–0:36.2 (frame 984–1087) • Global 0:52.8–0:56.2**
- **Shot:** insert layar HP (3–4 chat lama, blur) → kembali ke two-shot.
- **Aksi:** Pak Mul menunjukkan HP; Hendrik membaca, menunduk lebih dalam. Pak Mul melunak—ekspresinya berubah dari tegas ke berpikir.
- **Dialog:** "Duduk dulu. Dosen lain sering menegur saya."
- **SFX:** notifikasi pelan, hening 1 detik di akhir.
- **Animasi:** chat lama muncul bertumpuk; satu bubble berlabel "minggu lalu"; kamera push-in tipis ke wajah Pak Mul saat ide muncul.

### P12 — Ide Pak Mul
**Rel 0:36.2–0:43.6 (frame 1087–1308) • Global 0:56.2–1:03.6**
- **Shot:** close-up Pak Mul.
- **Aksi:** matanya menyipit, lalu terbuka; lightbulb kecil muncul di atas kepala (`ding!`), mungkin dengan garis-garis ide. Pak Mul menunjuk Hendrik.
- **Dialog:** "Kamu anak PSD, kan? Hukumannya bukan push-up, kamu yang bikin sistemnya."
- **Ekspresi:** dari lelah → bersemangat.
- **SFX:** lightbulb ding, musik naik sedikit.
- **Animasi:** lightbulb scale spring + glow; sparkle 2–3 titik; kamera zoom 2%.

### P13 — Mission Card
**Rel 0:43.6–0:53.8 (frame 1308–1614) • Global 1:03.6–1:13.8**
- **Shot:** medium; mission card HUD muncul di samping Pak Mul.
- **Aksi:** Hendrik kaget, menunjuk diri sendiri. Mission card berisi:
  > **PROYEK: Sistem Deteksi Kerapian Rak Sepatu**
  > Input: kamera · Output: Rapi / Berantakan · Bonus: notifikasi
- **Dialog:** "Sistem apa, Pak?" / "Sistem yang bisa lihat rak ini, tahu kapan berantakan. Kamera, AI, notifikasi, terserah kamu." / "Oke, Pak. Saya coba."
- **SFX:** UI whoosh, keyboard tick.
- **Animasi:** card slide-in dari kanan, garis scan; ikon kamera/AI kecil; Hendrik sweat drop.

### P14 — Tantangan Diterima
**Rel 0:53.8–0:59.9 (frame 1614–1796) • Global 1:13.8–1:19.9**
- **Shot:** two-shot lalu close-up Hendrik.
- **Aksi:** Pak Mul menepuk bahu Hendrik, tersenyum tipis. Hendrik menelan ludah, lalu matanya berbinar; ekspresi berubah tegas. Ia menoleh ke rak.
- **Dialog:** "Bukan coba. Selesaikan. Mulai dari data." / "Mulai dari data..."
- **SFX:** tepuk bahu, sparkle, riser mulai.
- **Animasi:** ekspresi determined (alis turun, mata fokus); sparkle di mata; musik riser.

### P15 — Push-in ke Rak / Morph Dataset
**Rel 0:59.9–1:01.4 (frame 1796–1842) • Global 1:19.9–1:21.4**
- **Shot:** POV Hendrik → push-in cepat ke rak → close-up sepatu.
- **Aksi:** sepatu berantakan memudar/terpecah menjadi thumbnail foto dataset (berantakan & rapi) yang tersusun grid; garis scan menyapu; muncul label kecil `194 foto → 1.128 citra`.
- **SFX:** whoosh, scan digital, riser puncak.
- **Animasi:** morph via mask + scale; grid thumbnail stagger; warna coral/teal muncul.

### P16 — Match Cut ke Raffi
**Rel 1:01.4–1:03.4 (frame 1842–1901) • Global 1:21.4–1:23.4**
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
| 0:04.5 | Beat komedi | Saat Hendrik masuk |
| 0:11.2 | Musik turun | Ketegangan saat Pak Mul melihat rak |
| 0:20.4 | Hampir hening | Fokus dialog teguran |
| 0:36.2 | Naik sedikit | Ide Pak Mul |
| 0:53.8 | Riser | Menuju tantangan diterima |
| 0:59.9 | Whoosh + scan | Morph ke dataset |
| 1:03.4 | Tema utama | Masuk ke Raffi |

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
- [ ] Animatic kasar (storyboard + audio TTS) durasi 63,4 detik
- [ ] Suara final skit: file TTS AI per kalimat sudah digenerate, lafal dicek, durasi masuk manifest (lihat `11`)
- [ ] Animasi final + SFX + musik
- [ ] Review kontinuitas dengan S00 & S09
