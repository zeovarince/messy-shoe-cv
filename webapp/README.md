# ShoeSense — Web UI Model 2.0

Tampilan web sederhana untuk mengklasifikasikan kondisi susunan rak sepatu menjadi
**berantakan** atau **rapi (tidak_berantakan)** menggunakan **Model 2.0**:

> YOLOv8n-cls deep embeddings (256 dimensi) → StandardScaler → Logistic Regression

## Menjalankan

Dari root proyek (`messy-shoe-cv`):

```powershell
pip install -r webapp/requirements.txt
python -m uvicorn webapp.app:app --reload --port 8000
```

> Untuk koneksi dari **ESP32-S3 CAM** di jaringan Wi-Fi LAN yang sama, jalankan dengan `--host 0.0.0.0`:
> ```powershell
> python -m uvicorn webapp.app:app --host 0.0.0.0 --port 8000
> ```

Buka <http://127.0.0.1:8000>.

Model dimuat otomatis saat prediksi pertama (bisa memakan beberapa detik).

## Fitur

- Unggah gambar (drag & drop) atau **ambil foto langsung dari kamera** (webcam / kamera HP).
- Pratinjau live, tombol jepret, ganti kamera (jika perangkat punya lebih dari satu kamera).
- **Tab ESP32-CAM (Universal Multi-Kelompok)**: cari perangkat ESP32-S3 CAM otomatis (`Cari Otomatis`), cek status & pratinjau, klik **Jepret & Analisis** (atau mode pantau otomatis 5 detik) tanpa perlu flash ulang ESP32 per kelompok.
- Contoh gambar dataset yang bisa langsung diklik.
- Hasil prediksi + confidence + probabilitas tiap kelas.
- Responsive untuk desktop dan mobile.

> Akses kamera browser hanya berjalan pada **localhost** atau **HTTPS**.
> Jika membuka dari perangkat lain lewat IP LAN, gunakan HTTPS atau tunnel (mis. ngrok).

## Struktur

```text
webapp/
├── app.py              # Backend FastAPI + inferensi Model 2.0
├── requirements.txt
├── README.md
└── static/
    ├── index.html      # Halaman UI
    ├── style.css       # Styling
    └── app.js          # Upload, contoh gambar, dan pemanggilan API
```

## Endpoint

| Method | Path | Keterangan |
| :--- | :--- | :--- |
| `GET` | `/` | Halaman web |
| `GET` | `/api/health` | Status model & file artefak |
| `GET` | `/api/info` | Metadata model (akurasi, arsitektur, dll.) |
| `GET` | `/api/samples` | 6 contoh acak dari data validasi |
| `GET` | `/api/samples/{label}/{filename}` | Serve gambar contoh |
| `POST` | `/api/predict` | Unggah gambar (`multipart/form-data`, field `file`) |
| `GET` | `/api/esp32/discover` | Cari ESP32-S3 CAM otomatis (UDP broadcast, AP `192.168.4.1`, mDNS) |
| `GET` | `/api/esp32/camera/status` | Cek status & telemetri kamera ESP32 (`?url=http://...`) |
| `GET` | `/api/esp32/camera/stream` | Proxy MJPEG live stream real-time dari ESP32 (`?url=http://...`) |
| `GET` | `/api/esp32/camera/snapshot` | Ambil pratinjau JPEG langsung dari ESP32 (`?url=http://...`) |
| `POST` | `/api/esp32/camera/analyze` | Analisis frame terbaru dari ESP32 (0 ms dari live stream cache / `/capture`) & update LED non-blocking |
| `POST` | `/api/esp32/predict` | Terima raw `image/jpeg` (atau multipart) untuk mode Push opsional |
| `GET` | `/api/esp32/latest` | Status perangkat, prediksi terakhir, dan riwayat ESP32 |
| `GET` | `/api/esp32/latest/image` | Serve foto JPEG terakhir dari ESP32 |

Contoh respons `/api/predict`:

```json
{
  "prediction": {
    "key": "berantakan",
    "label": "Berantakan",
    "description": "Sepatu terdeteksi berserakan / tidak tertata pada slot rak."
  },
  "confidence": 99.87,
  "probabilities": {
    "berantakan": 99.87,
    "tidak_berantakan": 0.13
  },
  "latency_ms": 454.2,
  "image": { "width": 1200, "height": 900 },
  "model": {
    "name": "Model 2.0",
    "architecture": "YOLOv8 Deep Embeddings + Logistic Regression"
  }
}
```

## Catatan

- Artefak model dibaca dari `model2.0/yolov8n-cls.pt` dan
  `model2.0/outputs/models/best_model2_ml.pkl`.
- Contoh gambar diambil dari `model2.0/dataset_yolo_cls/val`.
- Batas unggah 10 MB; gambar diperkecil maksimal 1600 px pada sisi terpanjang.
- Inferensi berjalan di CPU dan membutuhkan `torch` + `ultralytics`.
