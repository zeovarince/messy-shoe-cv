# Messy Shoe CV — Klasifikasi Kondisi Susunan Sepatu

Proyek Computer Vision untuk mendeteksi dan mengklasifikasikan kondisi susunan rak sepatu menjadi dua kelas:
1. **`berantakan`** (sepatu berserakan, tidak tertata pada slot rak)
2. **`tidak_berantakan` / rapi** (sepatu tersusun rapi atau slot rak kosong tertata)

---

## 📌 Ringkasan Eksekutif & Hasil Akurasi

Pada iterasi **Model 2.0**, pendekatan *handcrafted features* tradisional (RGB & GLCM) dari Model 1.0 ditinggalkan sepenuhnya dan digantikan oleh arsitektur representasi **YOLOv8**. Kami membangun dan mengevaluasi 2 pendekatan model utama:

| Model | Arsitektur | 5-Fold CV Accuracy | Holdout Test Accuracy | Precision | Recall | F1-Score | Ukuran File | Latensi Inferensi (CPU) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Model 2.0** | **YOLO Deep Embeddings + Logistic Regression** | **94.29%** | **100.00%** | **100%** | **100%** | **100%** | **~9.5 KB** | ~454 ms |
| **Pure YOLO** | **End-to-End YOLOv8n-cls** | **97.2% – 100%** | **100.00%** | **100%** | **100%** | **100%** | **~14.5 MB** | ~457 ms |

> [!NOTE]
> Kedua model berhasil mencapai **akurasi 100%** pada data holdout test independen (36 citra uji yang dipisahkan secara ketat menggunakan *Stratified Group Split* untuk mencegah kebocoran data / *data leakage*).

---

## 🏗️ Dua Pendekatan Model yang Tersedia

### 1. Model 2.0 (YOLO Deep Features + Machine Learning)
* **File Model:** `model2.0/outputs/models/best_model2_ml.pkl`
* **Cara Kerja:** Citra diekstraksi menggunakan backbone convolutional pretrained YOLOv8 menjadi representasi laten berdimensi 256 (*deep latent embeddings*). Vektor fitur kemudian dinormalisasi dengan `StandardScaler` dan diklasifikasikan menggunakan `LogisticRegression`.
* **Kandidat Model ML yang Diuji (5-Fold CV):**
  * **Logistic Regression (Terbaik):** **94.29%** (±3.12%)
  * Extra Trees: 94.29% (±4.63%)
  * Random Forest: 93.65% (±5.32%)
  * SVM (RBF): 92.40% (±5.51%)
  * K-NN (k=5): 91.15% (±3.63%)
  * Gradient Boosting: 87.98% (±3.62%)
* **Kelebihan:** Ukuran file model classifier sangat kecil (~9.5 KB), training ulang sangat instan (< 5 detik) saat menambah data baru tanpa perlu melatih ulang neural network.

### 2. Pure YOLO (End-to-End Deep Learning Classification)
* **File Model:** `model2.0/outputs/models/pure_yolo_best.pt`
* **Cara Kerja:** Model arsitektur `yolov8n-cls` dilatih secara murni *end-to-end* langsung dari piksel citra masukan berukuran 256×256 menuju probabilitas label kelas tanpa pipeline tabular perantara.
* **Kelebihan:** Implementasi inferensi sangat ringkas (*single file deployment*), langsung mengembalikan probabilitas / *confidence score* bawaan Ultralytics, dan representasi visual dioptimalkan langsung untuk domain citra rak sepatu.

---

## 📊 Matriks Konfusi (Holdout Test — 36 Citra)

Kedua model menghasilkan matriks konfusi sempurna pada data uji independen:

```text
               Prediksi Berantakan   Prediksi Tidak Berantakan
Aktual Berantakan            20                          0
Aktual Tidak Berantakan       0                         16
```
* **Akurasi**: 36 / 36 (100.00%)
* **False Positive (FP)**: 0
* **False Negative (FN)**: 0

---

## 📁 Struktur Direktori & Artefak Proyek

```text
messy-shoe-cv/
├── dataset/                         # Dataset citra mentah (194 citra)
│   ├── berantakan/                  # 97 citra sepatu berantakan
│   └── rapi/                        # 97 citra sepatu rapi / slot rak kosong
├── model2.0/                        # Ruang kerja Model 2.0
│   ├── citra-sepatu.ipynb           # Notebook utama (seluruh pipeline tereksekusi)
│   ├── dataset_yolo_cls/            # Dataset berformat klasifikasi YOLO (train & val)
│   ├── yolov8n-cls.pt               # Bobot dasar YOLOv8-cls
│   └── outputs/
│       ├── features/
│       │   ├── dataset_splits.csv   # Pembagian data Train vs Holdout Test (anti-leakage)
│       │   └── yolo_features.csv    # 256 deep feature embeddings dari seluruh citra
│       └── models/
│           ├── best_model2_ml.pkl   # Model Machine Learning terbaik (.pkl)
│           ├── pure_yolo_best.pt    # Bobot model Pure YOLOv8n-cls (.pt)
│           └── yolo_runs/           # Log pelatihan YOLO per epoch
├── venv/                            # Virtual environment Python (Torch + Ultralytics)
├── README.md                        # Dokumentasi resmi proyek (file ini)
└── yolov8n-cls.pt                   # Salinan root pretrained YOLO
```

---

## 🚀 Panduan Penggunaan untuk Tim (Quickstart)

### 1. Aktivasi Virtual Environment
Pastikan menggunakan virtual environment proyek di PowerShell:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
& d:\laragon\www\messy-shoe-cv\venv\Scripts\Activate.ps1
```

---

### 2. Inferensi Menggunakan Model 2.0 (`.pkl`)
Gunakan kombinasi ekstraktor YOLO dan model Scikit-Learn:

```python
import joblib
from pathlib import Path
from ultralytics import YOLO

# 1. Muat ekstraktor dan model classifier
extractor = YOLO("model2.0/yolov8n-cls.pt")
classifier = joblib.load("model2.0/outputs/models/best_model2_ml.pkl")

# 2. Ekstraksi feature embedding dari citra uji
image_path = "dataset/berantakan/24-006 Berantakan 1.jpg"
embedding = extractor.embed(image_path, verbose=False)[0].cpu().numpy().reshape(1, -1)

# 3. Prediksi
class_names = ["berantakan", "tidak_berantakan"]
pred_idx = classifier.predict(embedding)[0]
pred_proba = classifier.predict_proba(embedding)[0]

print(f"Hasil Prediksi : {class_names[pred_idx]}")
print(f"Probabilitas   : Berantakan ({pred_proba[0]*100:.2f}%) | Rapi ({pred_proba[1]*100:.2f}%)")
```

---

### 3. Inferensi Menggunakan Pure YOLO (`.pt`)
Implementasi paling ringkas (cukup 1 library `ultralytics`):

```python
from ultralytics import YOLO

# 1. Muat model YOLO hasil training
model = YOLO("model2.0/outputs/models/pure_yolo_best.pt")

# 2. Prediksi langsung dari citra
image_path = "dataset/berantakan/24-006 Berantakan 1.jpg"
result = model.predict(image_path, verbose=False)[0]

label = result.names[result.probs.top1]
confidence = result.probs.top1conf.item()

print(f"Hasil Prediksi : {label}")
print(f"Confidence     : {confidence * 100:.2f}%")
```

---

### 4. Menjalankan Ulang Notebook `citra-sepatu.ipynb`
Seluruh cell notebook telah teroptimasi dengan *caching* fitur dan bobot terlatih sehingga dapat dijalankan ulang dalam waktu kurang dari 30 detik:

```powershell
python -m nbconvert --to notebook --execute "model2.0/citra-sepatu.ipynb" --inplace --ExecutePreprocessor.kernel_name=shoe_venv --ExecutePreprocessor.timeout=600
```

---

## 💡 Rekomendasi Deployment untuk Tim

1. **Gunakan Pure YOLO (`pure_yolo_best.pt`) jika:**
   - Aplikasi backend / API berbasis Flask/FastAPI/NodeJS membutuhkan implementasi paling sederhana tanpa dependensi `joblib` / `scikit-learn`.
   - Memerlukan nilai *confidence score* instan untuk antarmuka pengguna.
2. **Gunakan Model 2.0 (`best_model2_ml.pkl`) jika:**
   - Ingin menambahkan data citra baru secara dinamis dan melatih ulang model secara instan (*incremental retraining*) tanpa beban GPU/CPU tinggi.

---

## 🖥️ Web UI Demo (Model 2.0 & Model 2.1)

Tampilan web sederhana (FastAPI + HTML/CSS/JS) tersedia di folder `webapp/`:

```powershell
pip install -r requirements.txt
python -m uvicorn webapp.app:app --reload --port 8087
```

Buka <http://127.0.0.1:8087>, unggah foto rak sepatu (atau pilih contoh dari dataset),
lalu lihat hasil prediksi beserta probabilitas tiap kelas. Dokumentasi lengkap ada di
[`webapp/README.md`](webapp/README.md).

---

## 🐳 Deployment dengan Docker & Docker Compose (Port 8087)

Proyek ini sudah dilengkapi `Dockerfile`, `docker-compose.yml`, dan `requirements.txt` di root proyek agar mudah di-build dan dijalankan dalam satu container pada port **8087**.

### 1. Menjalankan dengan Docker Compose (Direkomendasikan)

```bash
docker compose up -d --build
```

Akses aplikasi melalui browser di:
- <http://localhost:8087>
- Health check API: <http://localhost:8087/api/health>

Untuk melihat log atau menghentikan container:

```bash
docker compose logs -f
docker compose down
```

### 2. Menjalankan Manual dengan Docker CLI

```bash
# Build Docker image
docker build -t messy-shoe-cv:latest .

# Jalankan container pada port 8087
docker run -d --name messy-shoe-cv -p 8087:8087 messy-shoe-cv:latest
```

---

## 📷 Integrasi Mikrokontroler & Mode Jaga Lab (ESP32-CAM)

Adaptasi perangkat keras menggunakan **ESP32-CAM / ESP32-S3 CAM** tersedia di folder `esp32/` dengan arsitektur **Pull Mode + Auto-Discovery** (cukup di-flash **1x**):
- Firmware Universal (Arduino IDE & PlatformIO): [`esp32/shoe_sense_esp32s3/shoe_sense_esp32s3.ino`](esp32/shoe_sense_esp32s3/shoe_sense_esp32s3.ino)
- Konfigurasi board & hotspot bawaan: [`esp32/shoe_sense_esp32s3/config.h`](esp32/shoe_sense_esp32s3/config.h)
- Panduan lengkap setup & pemakaian multi-kelompok di kelas: [`esp32/README.md`](esp32/README.md)

### Mode Jaga Lab (Two-Stage CV + Notifikasi Suara PC Admin)
Mode Jaga Lab tersedia di **dua sumber kamera** dengan alur yang sama, plus kotak deteksi **Pure YOLO** untuk orang dan sepatu:

- **Tab Kamera (webcam laptop/HP):** klik **Jepret & Analisis Webcam** untuk capture manual, atau **Mulai Mode Jaga Webcam**.
- **Tab ESP32-CAM:** klik **Cari Otomatis**, lalu **Mulai Mode Jaga Lab** (firmware ESP32 tidak perlu di-flash ulang).

1. **Tahap 1 — Deteksi Orang + Sepatu (`webapp/models/yolov8n.pt` + `shoe_yolov8n.pt` di PC Server):** Pure YOLO memeriksa frame secara ringan (tiap 1 detik di webcam, tiap 2 detik di ESP32; tanpa video streaming dan 100% offline). Kotak **oranye = orang**, **biru = sepatu**. Saat orang terdeteksi di depan rak, sistem **menunggu sampai orang selesai masuk lab** terlebih dahulu.
2. **Tahap 2 — Klasifikasi Sepatu (`Pure YOLO v2` / `Model 2.1`):** Setelah area rak kosong & stabil (default 3 detik), sistem mengambil 1 foto bersih dan mengklasifikasikan apakah susunan sepatu **Rapi** atau **Berantakan**.
3. **Notifikasi PC Admin:** Jika terdeteksi **Berantakan**, PC Admin otomatis memutar **file audio rekaman sendiri (`.mp3`/`.wav`)** (atau `alrm.mp3` bawaan) serta memunculkan **Desktop Notification** dan menyalakan LED ESP32.
4. **Statistik & Laporan Ketertiban Lab:** Panel Jaga Lab bersama menampilkan total kunjungan hari ini, skor kerapian (%), riwayat persisten (bertanda **Webcam**/ESP32 + jumlah orang/sepatu), dan tombol **Export CSV**.

### Kredit Detektor Bounding Box
- `webapp/models/yolov8n.pt` — YOLOv8n COCO (kelas `person`) untuk kotak **orang**.
- `webapp/models/shoe_yolov8n.pt` — detektor khusus sepatu (kelas `shoes`), berasal dari proyek [jmaloney95/Shoe-ObjectDetection-and-ImageClassification](https://github.com/jmaloney95/Shoe-ObjectDetection-and-ImageClassification) (`model.pt`, lisensi MIT). Dijalankan pada frame penuh + crop tiap orang agar sepatu yang dipakai/dipegang tetap terdeteksi.


