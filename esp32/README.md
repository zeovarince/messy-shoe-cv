# ShoeSense — ESP32-S3 CAM Universal (Mode Multi-Kelompok / Flash 1x)

Firmware ini dirancang agar **cukup di-flash SEKALI saja** ke ESP32-S3 CAM. Saat praktek di kelas, setiap kelompok **tidak perlu mengedit kode ESP32 atau membuka Arduino IDE** — semua penyesuaian dilakukan langsung dari **Web UI ShoeSense di laptop masing-masing**.

## Arsitektur Pull Mode + Auto-Discovery

```text
+-----------------------------------+      GET /capture (JPEG)      +-------------------------------+
|  Laptop Kelompok (Web UI + Model) | ----------------------------> |  ESP32-S3 CAM (Flash 1x)      |
|  - Klik "Cari Otomatis" (UDP)     | <---------------------------- |  - Hotspot AP: ShoeSense-CAM  |
|  - Model 2.0 (YOLOv8 + LR, 100%)  |      GET /led?state=messy     |    IP Tetap: 192.168.4.1      |
|  - Berjalan 100% lokal / offline  | ----------------------------> |  - mDNS: shoesense-cam.local  |
+-----------------------------------+                               |  - UDP Discovery (port 4210)  |
                                                                    +-------------------------------+
```

---

## Cara Menemukan IP ESP32 Saat Praktek (Meski Jaringan/IP Berubah)

Anda punya **3 cara praktis** tanpa perlu menebak IP atau membuka Serial Monitor:

1. **Hotspot Bawaan ESP32 (Paling Anti-Gagal di Kelas):**
   - Begitu ESP32 dinyalakan (cukup colok ke powerbank/charger/USB), ESP32 memancarkan Wi-Fi **`ShoeSense-CAM`** (password: **`shoesense`**).
   - Alamat IP-nya **SELALU TETAP `http://192.168.4.1`** hari ini maupun di hari praktek, kebal dari *Client Isolation* Wi-Fi kampus dan tidak perlu izin Windows Firewall!
2. **Tombol "Cari Otomatis" di Web UI ShoeSense (UDP Broadcast Discovery):**
   - Jika ESP32 dan laptop kelompok berada di **Wi-Fi kelas yang sama**, kelompok cukup klik tombol **Cari Otomatis** di tab **ESP32-CAM**.
   - Backend akan mencari semua ESP32 yang aktif lewat UDP broadcast (`port 4210`) + mDNS + AP IP, lalu menampilkan tombol perangkat beserta IP terbarunya secara otomatis.
3. **Hostname Tetap mDNS (`http://shoesense-cam.local`):**
   - Selama di Wi-Fi yang sama, alamat `http://shoesense-cam.local` bisa dipakai langsung tanpa peduli angka IP DHCP-nya berubah.

---

## 1. Persiapan Awal (Cukup 1x Sebelum Kelas — oleh Penanggung Jawab/Dosen)

Firmware ini **tidak membutuhkan library pihak ketiga** (hanya paket board **esp32** resmi Espressif).

1. Buka [`shoe_sense_esp32s3/config.h`](shoe_sense_esp32s3/config.h) dan pastikan `#define CAMERA_MODEL_*` sesuai board Anda:
   - `CAMERA_MODEL_ESP32S3_EYE` *(default — Freenove ESP32-S3-WROOM CAM / ESP32-S3-EYE / N16R8 CAM)*
   - `CAMERA_MODEL_XIAO_ESP32S3` *(Seeed Studio XIAO ESP32S3 Sense)*
   - `CAMERA_MODEL_AI_THINKER` *(ESP32-CAM AI-Thinker non-S3)*
   - *(Opsional)* Jika ada **lebih dari 1 unit ESP32** di kelas secara bersamaan, ubah `#define AP_APPEND_MAC_SUFFIX true` agar nama hotspot tiap unit unik (mis. `ShoeSense-CAM-A1B2`).
2. **Upload via Arduino IDE:**
   - Buka [`shoe_sense_esp32s3/shoe_sense_esp32s3.ino`](shoe_sense_esp32s3/shoe_sense_esp32s3.ino).
   - Pengaturan menu **Tools**:
     - **Board**: `ESP32S3 Dev Module` (atau `XIAO_ESP32S3`)
     - **USB CDC On Boot**: `Enabled`
     - **PSRAM**: `OPI PSRAM` *(wajib aktif agar kamera VGA 640×480 berjalan mulus)*
     - **Flash Size**: `8MB` atau `16MB`
     - **Partition Scheme**: `Huge APP (3MB No OTA/1MB SPIFFS)`
   - Klik **Upload**. Selesai — setelah ini **ESP32 tidak perlu di-flash lagi!**
3. *(Alternatif PlatformIO)* Dari folder `esp32/`:
   ```powershell
   pio run -e esp32s3_cam -t upload
   ```

---

## 2. Langkah Praktek untuk Setiap Kelompok (Cuma di Laptop, < 30 Detik!)

1. **Jalankan Web UI ShoeSense di laptop kelompok:**
   ```powershell
   & .\venv\Scripts\Activate.ps1
   pip install -r webapp/requirements.txt
   python -m uvicorn webapp.app:app --port 8000
   ```
   *(Tidak perlu setting Firewall Windows karena laptop yang menarik foto dari ESP32!)*
2. **Hubungkan Wi-Fi laptop ke ESP32:**
   - **Cara A (Hotspot ESP32 — paling cepat):** Konekkan Wi-Fi laptop ke **`ShoeSense-CAM`** (password: **`shoesense`**). *(Model 2.0 berjalan 100% lokal di laptop, jadi tidak butuh internet).*
   - **Cara B (Pakai Wi-Fi Kelas Bersama):** Hubungkan dulu 1 HP/laptop ke hotspot `ShoeSense-CAM` → buka **`http://192.168.4.1/`** di browser → masukkan SSID & password Wi-Fi kelas (2.4 GHz) → klik **Simpan & Hubungkan Wi-Fi**. Pengaturan tersimpan permanen di memori ESP32 tanpa flash ulang! Setelah itu, semua laptop kelompok di Wi-Fi kelas tersebut bisa langsung mengakses ESP32.
3. **Buka <http://127.0.0.1:8000> → pilih tab `ESP32-CAM`:**
   - Klik **Cari Otomatis** (alamat IP/URL ESP32 otomatis terisi).
   - Klik **Jepret & Analisis** (atau centang **Otomatis** untuk pemantauan tiap 5 detik).
   - Hasil prediksi **Berantakan / Rapi** muncul di Web UI sekaligus menyalakan LED indikator di ESP32 jika terdeteksi **Berantakan**.

---

## 3. Daftar Endpoint

### Endpoint pada ESP32-S3 CAM (Port 80 + Stream Port 81 + UDP 4210)
| Protocol / Path | Fungsi |
| :--- | :--- |
| `GET /` | Halaman info IP + pratinjau kamera + form ganti Wi-Fi kelas (disimpan ke NVS) |
| `GET /status` | JSON status perangkat (device_id, IP STA, IP AP, RSSI, hostname, stream_port, kamera) |
| `GET /capture` | Ambil 1 foto JPEG segar (anti-stale frame) dari kamera OV2640/OV3660 |
| `GET :81/stream` | MJPEG Live Stream terpisah (`esp_http_server`) untuk pratinjau real-time tanpa memblokir port 80 |
| `GET /led?state=messy\|clean` | Nyalakan/matikan LED peringatan (dan buzzer non-blocking opsional) berdasarkan prediksi |
| `UDP :4210` (`SHOESENSE_DISCOVER`) | Balas informasi perangkat untuk fitur **Cari Otomatis** |

### Endpoint pada Backend FastAPI Laptop (`webapp/app.py`)
| Method | Endpoint | Fungsi |
| :--- | :--- | :--- |
| `GET` | `/api/esp32/discover` | Mencari ESP32 aktif via UDP broadcast, AP `192.168.4.1`, dan `shoesense-cam.local` |
| `GET` | `/api/esp32/camera/status?url=...` | Cek status & telemetri kamera ESP32 |
| `GET` | `/api/esp32/camera/stream?url=...` | Proxy live MJPEG stream (`:81/stream` + fallback `/capture`) sekaligus cache frame di RAM |
| `GET` | `/api/esp32/camera/snapshot?url=...` | Proxy pratinjau foto JPEG langsung dari ESP32 |
| `POST` | `/api/esp32/camera/analyze` | Analisis frame ESP32 (0 ms dari cache live stream / fallback `/capture`) + update LED non-blocking |

---

## 4. Troubleshooting Umum

| Gejala | Solusi |
| :--- | :--- |
| `Cari Otomatis` tidak menemukan ESP32 di Wi-Fi kampus | Wi-Fi kampus kemungkinan mengaktifkan *Client Isolation*. Gunakan **Cara A**: konekkan laptop langsung ke Hotspot **`ShoeSense-CAM`** (password `shoesense`), lalu klik **Cek** pada `http://192.168.4.1`. |
| `Gagal inisialisasi kamera! Error: 0x105 / 0x20001` | Pastikan `CAMERA_MODEL_*` di `config.h` cocok, pita kamera terpasang rapat, dan **PSRAM: OPI PSRAM** aktif saat upload. |
| Gambar terbalik / miring | Ubah `CAMERA_FLIP_VERTICAL` atau `CAMERA_MIRROR_HORIZ` ke `true` di `config.h` sebelum flash awal. |
| Ingin cek IP atau reset Wi-Fi lewat USB | Colok USB → buka Serial Monitor `115200` → ketik `s` (cek IP & status), `w SSID PASS` (atur Wi-Fi), atau `r` (hapus Wi-Fi tersimpan). |
