# 📘 Panduan Pemakaian ESP32-S3 CAM untuk Semua Kelompok di Kelas

Dokumen ini ditujukan untuk seluruh kelompok di kelas yang akan menggunakan **ESP32-S3 CAM** secara bergantian dengan proyek / model masing-masing di laptop.

> [!CAUTION]
> ### ⛔ PERINGATAN PENTING — JANGAN UBAH ATAU FLASH ULANG KODE DI ESP32!
>
> **Dilarang keras mengubah kode, mengganti setting board, atau meng-upload ulang (flash) firmware ke ESP32-S3 CAM**, **KECUALI memang benar-benar tidak bisa dipakai sama sekali** dan sudah berkoordinasi dengan penanggung jawab alat / dosen.
>
> **Kenapa?**
> - ESP32 ini sudah diisi **firmware universal** yang bisa dipakai oleh **semua kelompok** tanpa perlu flash ulang.
> - Salah setting saat upload (misal lupa aktifkan `OPI PSRAM` atau salah pin board) bisa membuat kamera gagal jalan dan menghambat giliran kelompok lain.
> - Semua penyesuaian cukup dilakukan **di kode/laptop kelompok masing-masing** (< 1 menit langsung jalan!).

---

## 1. Informasi Koneksi ESP32-S3 CAM (Langsung Pakai)

Cukup colokkan ESP32-S3 CAM ke daya (USB laptop / powerbank / charger 5V — **tidak perlu buka Arduino IDE**). Tunggu ±5 detik sampai menyala.

### Cara Koneksi Paling Cepat (Hotspot Bawaan ESP32 — Disarankan)
| Parameter | Nilai |
| :--- | :--- |
| **Nama Wi-Fi (SSID)** | `ShoeSense-CAM` *(jika ada >1 unit, pilih yang berakhiran kode unik)* |
| **Password Wi-Fi** | `shoesense` |
| **Alamat IP ESP32 (Selalu Tetap)** | `http://192.168.4.1` |

> [!TIP]
> Saat laptop terhubung ke Wi-Fi `ShoeSense-CAM`, internet di laptop sementara tidak aktif. **Tidak masalah**, karena model ML/YOLO di laptop berjalan **100% lokal (offline)**. Cara ini juga paling aman karena kebal dari blokir Wi-Fi kampus (*Client Isolation*) dan Windows Firewall!

### Daftar Alamat (Endpoint) yang Disediakan ESP32
Setelah laptop terhubung ke Wi-Fi ESP32 (atau satu Wi-Fi kelas dengan ESP32), semua kelompok bisa langsung memanggil URL berikut:

| URL | Fungsi |
| :--- | :--- |
| `http://192.168.4.1/` | Halaman info status, preview kamera, dan ganti Wi-Fi ruangan (via browser) |
| `http://192.168.4.1/capture` | **Ambil 1 foto JPEG terbaru** langsung dari kamera ESP32 |
| `http://192.168.4.1/status` | Cek status kamera, IP, dan sinyal Wi-Fi (format JSON) |
| `http://192.168.4.1/led?state=on` | Nyalakan LED indikator di ESP32 *(bisa juga `state=messy`)* |
| `http://192.168.4.1/led?state=off` | Matikan LED indikator di ESP32 *(bisa juga `state=clean`)* |

*(Jika ESP32 sedang dihubungkan ke Wi-Fi ruangan kelas, alamatnya juga bisa diakses via `http://shoesense-cam.local` atau lewat fitur **Cari Otomatis**).*

---

## 2. Cara Menjalankan untuk Kelompok Anda

Pilih salah satu jalur sesuai kebutuhan kelompok Anda:

### Jalur A — Jika Memakai Web UI Proyek Ini (`ShoeSense`)
1. Pastikan dependensi web sudah terpasang di laptop Anda (cukup sekali sebelum giliran maju):
   ```powershell
   & .\venv\Scripts\Activate.ps1
   pip install -r webapp/requirements.txt
   ```
2. Jalankan server lokal di laptop Anda:
   ```powershell
   python -m uvicorn webapp.app:app --port 8000
   ```
3. Hubungkan Wi-Fi laptop ke **`ShoeSense-CAM`** (password: **`shoesense`**).
4. Buka browser ke <http://127.0.0.1:8000>, klik tab **`ESP32-CAM`**:
   - Klik **`Cari Otomatis`** (atau langsung klik **`Cek`** pada `http://192.168.4.1`).
   - Arahkan kamera ESP32 ke objek, lalu klik **`Jepret & Analisis`** (atau centang **`Otomatis`** untuk deteksi tiap 5 detik).

---

### Jalur B — Jika Menyesuaikan ke Proyek / Model Kelompok Sendiri (Python / Notebook / Streamlit / Flask / FastAPI)

Kelompok Anda **tidak perlu menyentuh kode ESP32 sama sekali**. Cukup tarik gambar dari `http://192.168.4.1/capture` menggunakan Python, lalu masukkan langsung ke model kelompok Anda!

#### Contoh 1 — Ambil Foto untuk PIL / PyTorch / Ultralytics YOLO / Scikit-Learn
```python
import io
import urllib.request
from PIL import Image

ESP32_URL = "http://192.168.4.1"  # Ganti jika pakai IP Wi-Fi kelas / http://shoesense-cam.local

# 1. Ambil 1 foto JPEG terbaru dari ESP32-S3 CAM
with urllib.request.urlopen(f"{ESP32_URL}/capture", timeout=5) as resp:
    jpeg_bytes = resp.read()

image = Image.open(io.BytesIO(jpeg_bytes)).convert("RGB")
image.save("hasil_esp32.jpg")  # opsional: simpan ke file
print("Foto berhasil diambil:", image.size)

# 2. Masukkan `image` (atau "hasil_esp32.jpg") ke model kelompok kalian di sini!
# contoh: hasil = model.predict(image)

# 3. (Opsional) Nyalakan/matikan LED di ESP32 sesuai hasil prediksi kelompok kalian
kondisi_peringatan = True  # ganti dengan logika prediksi model kalian
led_state = "on" if kondisi_peringatan else "off"
urllib.request.urlopen(f"{ESP32_URL}/led?state={led_state}", timeout=2).read()
```

#### Contoh 2 — Ambil Foto untuk OpenCV (`cv2`)
```python
import urllib.request
import numpy as np
import cv2

ESP32_URL = "http://192.168.4.1"

with urllib.request.urlopen(f"{ESP32_URL}/capture", timeout=5) as resp:
    img_array = np.frombuffer(resp.read(), dtype=np.uint8)

frame = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
print("Resolusi frame OpenCV:", frame.shape)
# Lanjutkan proses OpenCV / ekstraksi fitur / prediksi model kalian dari `frame`
```

#### Contoh 3 — Cari IP ESP32 Otomatis di Python (Jika Pakai Wi-Fi Kelas Bersama)
Jika di hari praktek ESP32 dihubungkan ke Wi-Fi ruangan kelas dan IP-nya berubah, gunakan kode ini untuk menemukan alamat ESP32 otomatis:
```python
import json
import socket

def cari_esp32(timeout=1.0):
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    sock.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)
    sock.settimeout(timeout)
    sock.sendto(b"SHOESENSE_DISCOVER", ("255.255.255.255", 4210))
    try:
        data, addr = sock.recvfrom(2048)
        info = json.loads(data.decode())
        port = info.get("port", 80)
        return f"http://{addr[0]}" if port == 80 else f"http://{addr[0]}:{port}"
    except socket.timeout:
        return "http://192.168.4.1"  # fallback ke IP Hotspot AP
    finally:
        sock.close()

ESP32_URL = cari_esp32()
print("Alamat ESP32 ditemukan:", ESP32_URL)
```

---

## 3. (Opsional) Jika Kelas Ingin Pakai Wi-Fi Ruangan Bersama
*Dilakukan **cukup 1 kali oleh 1 orang saja** di awal sesi, tanpa flash ulang:*
1. Konekkan 1 HP/laptop ke Hotspot **`ShoeSense-CAM`** (password: **`shoesense`**).
2. Buka browser ke **`http://192.168.4.1/`**.
3. Masukkan **Nama Wi-Fi kelas (wajib 2.4 GHz)** dan password-nya → klik **Simpan & Hubungkan Wi-Fi**.
4. Setelah terhubung, halaman `http://192.168.4.1/` akan menampilkan **IP Wi-Fi Kelas** terbaru. Semua kelompok yang terhubung ke Wi-Fi kelas yang sama bisa langsung memakai IP tersebut, `http://shoesense-cam.local`, atau tombol **Cari Otomatis**.

---

## 4. Aturan Pakai & Pergantian Kelompok
1. **Jangan buka Arduino IDE / jangan upload ulang kode ke ESP32.**
2. **Pegang board dari pinggir** — hati-hati dengan **kabel pita kamera** dan **port USB** (jangan ditarik kasar).
3. Tes cepat apakah ESP32 sudah siap cukup dengan membuka **`http://192.168.4.1/capture`** di browser. Jika gambar langsung muncul, berarti kamera 100% siap dipakai kode Anda!
4. Setelah giliran kelompok selesai, **putuskan (Disconnect) Wi-Fi `ShoeSense-CAM`** di laptop Anda supaya kelompok berikutnya bisa langsung tersambung.

---

## 5. Troubleshooting Cepat

| Masalah | Solusi Cepat |
| :--- | :--- |
| Browser/Python gagal akses `http://192.168.4.1/capture` | Pastikan Wi-Fi laptop benar-benar sudah tersambung ke **`ShoeSense-CAM`** (bukan balik otomatis ke Wi-Fi kampus karena tidak ada internet). |
| Wi-Fi `ShoeSense-CAM` tidak muncul | Cek kabel daya USB ESP32 (coba ganti kabel data/port USB atau tekan tombol **RST/RESET** 1x pada board). |
| Tidak ketemu saat pakai Wi-Fi kampus | Wi-Fi kampus biasanya memblokir komunikasi antar perangkat (*Client Isolation*). **Pindah ke Hotspot `ShoeSense-CAM`** (`http://192.168.4.1`) agar langsung lancar. |
| Gambar terlalu gelap / buram | Pastikan pencahayaan cukup, tidak tertutup jari, dan jarak kamera ke objek ideal (±30–100 cm). |
| Error `timeout` saat ambil foto | Pastikan tidak ada 2 laptop/tab lain yang sedang menarik foto bersamaan (tunggu giliran). |

---

## 6. Kondisi Darurat (Hanya Jika Benar-Benar Tidak Bisa Dipakai Sama Sekali)

Jika sudah dicoba restart (tombol `RST`), ganti kabel USB, dan dicek oleh beberapa laptop tetapi ESP32 **tetap tidak memancarkan Wi-Fi / kamera error permanen**:
1. **Lapor dulu ke penanggung jawab alat / dosen** sebelum melakukan perubahan apa pun.
2. Jangan menulis kode baru dari nol — cukup *re-flash* firmware universal resmi yang ada di [`esp32/shoe_sense_esp32s3/shoe_sense_esp32s3.ino`](esp32/shoe_sense_esp32s3/shoe_sense_esp32s3.ino) dengan mengikuti langkah di [`esp32/README.md`](esp32/README.md) (wajib aktifkan **`PSRAM: OPI PSRAM`** di Arduino IDE).
