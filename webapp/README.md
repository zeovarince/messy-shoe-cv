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
- **Kotak deteksi Pure YOLO**: orang (oranye, COCO YOLOv8n) dan sepatu (biru, YOLOv8n khusus sepatu) pada webcam maupun ESP32-CAM, plus pratinjau hasil beranotasi di kartu Hasil Analisis.
- **Mode Jaga Lab dua tahap (webcam & ESP32)**: tahap 1 mendeteksi orang, tahap 2 memotret rak setelah area kosong lalu mengklasifikasikan kerapian sepatu. Jika hasilnya **Berantakan**, PC Admin memutar alarm `alrm.mp3` + notifikasi desktop; unggahan audio MP3/WAV lain bersifat opsional.
- **Panel Jaga Lab bersama**: status fase, pengaturan alarm/notifikasi, statistik harian, dan riwayat tangkapan (webcam + ESP32) tersimpan di satu panel yang sama.
- Contoh gambar dataset yang bisa langsung diklik.
- Hasil prediksi + confidence + probabilitas tiap kelas.
- Responsive untuk desktop dan mobile.

> Akses kamera browser hanya berjalan pada **localhost** atau **HTTPS**.
> Jika membuka dari perangkat lain lewat IP LAN, gunakan HTTPS atau tunnel (mis. ngrok).

## Struktur

```text
webapp/
├── app.py              # Backend FastAPI + inferensi Model 2.0 + Pure YOLO
├── requirements.txt
├── README.md
├── models/
│   ├── yolov8n.pt      # Detektor orang (COCO, kelas person)
│   └── shoe_yolov8n.pt # Detektor sepatu (kelas shoes)
└── static/
    ├── index.html      # Halaman UI
    ├── style.css       # Styling
    ├── app.js          # Upload, webcam, mode jaga, contoh gambar, API
    └── alrm.mp3        # Suara alarm bawaan untuk hasil Berantakan
```

## Endpoint

| Method | Path | Keterangan |
| :--- | :--- | :--- |
| `GET` | `/` | Halaman web |
| `GET` | `/api/health` | Status model & file artefak |
| `GET` | `/api/info` | Metadata model (akurasi, arsitektur, dll.) |
| `GET` | `/api/samples` | 6 contoh acak dari data validasi |
| `GET` | `/api/samples/{label}/{filename}` | Serve gambar contoh |
| `POST` | `/api/predict` | Unggah gambar (`multipart/form-data`, field `file`); respons menyertakan `detection` + `annotated_image` |
| `POST` | `/api/guard/detect` | Deteksi orang + sepatu (Pure YOLO) pada frame webcam dari browser |
| `POST` | `/api/guard/analyze` | Klasifikasi frame webcam + deteksi, simpan ke riwayat/statistik bersama |
| `GET` | `/api/capture/{capture_id}/image` | Serve JPEG asli dari tangkapan (webcam/ESP32) |
| `GET` | `/api/capture/{capture_id}/annotated` | Serve JPEG beranotasi (kotak orang + sepatu) |
| `GET` | `/api/esp32/discover` | Cari ESP32-S3 CAM otomatis (UDP broadcast, AP `192.168.4.1`, mDNS) |
| `GET` | `/api/esp32/camera/status` | Cek status & telemetri kamera ESP32 (`?url=http://...`) |
| `GET` | `/api/esp32/camera/stream` | Proxy MJPEG live stream real-time dari ESP32 (`?url=http://...`) |
| `GET` | `/api/esp32/camera/snapshot` | Ambil pratinjau JPEG langsung dari ESP32 (`?url=http://...`) |
| `POST` | `/api/esp32/camera/analyze` | Analisis frame terbaru dari ESP32 (0 ms dari live stream cache / `/capture`) & update LED non-blocking |
| `POST` | `/api/esp32/predict` | Terima raw `image/jpeg` (atau multipart) untuk mode Push opsional |
| `POST` | `/api/esp32/guard/tick` | Ambil 1 frame pantau ESP32 + deteksi orang/sepatu (tanpa klasifikasi) |
| `GET` | `/api/esp32/guard/frame` | Serve frame pantau terakhir (tanpa hit tambahan ke ESP32) |
| `GET` | `/api/esp32/latest` | Status perangkat, prediksi terakhir, dan riwayat bersama |
| `GET` | `/api/esp32/latest/image` | Serve foto JPEG terakhir dari ESP32 |
| `GET` | `/api/esp32/stats` | Statistik ketertiban harian & kumulatif |
| `GET` | `/api/esp32/history/export` | Unduh riwayat sebagai CSV (UTF-8 BOM, siap Excel) |
| `DELETE` | `/api/esp32/history` | Hapus seluruh riwayat tangkapan |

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
  },
  "detection": {
    "person_detected": true,
    "person_count": 1,
    "shoe_count": 4,
    "max_confidence": 87.4,
    "boxes": [
      {
        "x1": 0.41, "y1": 0.18, "x2": 0.63, "y2": 0.92,
        "conf": 87.4, "class": "person", "label": "Orang"
      }
    ],
    "detection_engine": "Pure YOLO (YOLOv8n person + YOLOv8n shoe)",
    "detect_latency_ms": 512.7
  },
  "annotated_image": "data:image/jpeg;base64,..."
}
```

## Catatan

- Artefak model dibaca dari `model2.0/yolov8n-cls.pt` dan
  `model2.0/outputs/models/best_model2_ml.pkl`.
- Contoh gambar diambil dari `model2.0/dataset_yolo_cls/val`.
- Batas unggah 10 MB; gambar diperkecil maksimal 1600 px pada sisi terpanjang.
- Inferensi berjalan di CPU dan membutuhkan `torch` + `ultralytics`.
- Deteksi kotak memakai **Pure YOLO** (tanpa heuristik CV klasik):
  `webapp/models/yolov8n.pt` (COCO, kelas `person`) untuk orang dan
  `webapp/models/shoe_yolov8n.pt` (kelas `shoes`) untuk sepatu.
- Bobot `shoe_yolov8n.pt` berasal dari proyek
  [jmaloney95/Shoe-ObjectDetection-and-ImageClassification](https://github.com/jmaloney95/Shoe-ObjectDetection-and-ImageClassification)
  (`model.pt`, lisensi MIT). Detektor sepatu dijalankan pada frame penuh dan
  crop tiap orang agar sepatu yang dipakai/dipegang tetap terdeteksi.
- Riwayat & statistik disimpan di `webapp/data/guard_log.json` dan dipakai
  bersama oleh tangkapan webcam (`source=webcam`) maupun ESP32 (`source=esp32`).
- Firmware ESP32 tidak perlu di-flash ulang: seluruh deteksi/klasifikasi berjalan
  di PC server.
