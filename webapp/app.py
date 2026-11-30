"""FastAPI backend for the Messy Shoe CV web UI.

Model 2.0 = YOLOv8n-cls deep embeddings + Logistic Regression.
Run from the project root:

    python -m uvicorn webapp.app:app --reload --port 8000
"""

from __future__ import annotations

import io
import mimetypes
import random
import time
from pathlib import Path
from threading import Lock

import joblib
import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from PIL import Image, ImageOps

# ---------------------------------------------------------------------------
# Paths & constants
# ---------------------------------------------------------------------------

WEBAPP_DIR = Path(__file__).resolve().parent
BASE_DIR = WEBAPP_DIR.parent
MODEL2_DIR = BASE_DIR / "model2.0"
EXTRACTOR_PATH = MODEL2_DIR / "yolov8n-cls.pt"
CLASSIFIER_PATH = MODEL2_DIR / "outputs" / "models" / "best_model2_ml.pkl"
SAMPLE_DIR = MODEL2_DIR / "dataset_yolo_cls" / "val"
STATIC_DIR = WEBAPP_DIR / "static"

CLASS_LABELS = ["berantakan", "tidak_berantakan"]
DISPLAY_LABELS = {
    "berantakan": "Berantakan",
    "tidak_berantakan": "Rapi",
}
MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB
MAX_IMAGE_SIDE = 1600

MODEL_INFO = {
    "name": "Model 2.0",
    "architecture": "YOLOv8 Deep Embeddings + Logistic Regression",
    "extractor": "yolov8n-cls (256-dim latent features)",
    "classifier": "StandardScaler + LogisticRegression",
    "classes": CLASS_LABELS,
    "cv_accuracy": 94.29,
    "holdout_accuracy": 100.0,
    "model_size_kb": 9.5,
    "dataset_size": 194,
}

# ---------------------------------------------------------------------------
# Lazy model loading
# ---------------------------------------------------------------------------

_models: dict[str, object] = {}
_model_error: str | None = None
_model_lock = Lock()


def _load_models() -> tuple[object, object]:
    """Load (and cache) the YOLO extractor and the sklearn classifier."""
    global _model_error

    if "extractor" in _models and "classifier" in _models:
        return _models["extractor"], _models["classifier"]  # type: ignore[return-value]

    with _model_lock:
        if "extractor" in _models and "classifier" in _models:
            return _models["extractor"], _models["classifier"]  # type: ignore[return-value]

        if not EXTRACTOR_PATH.exists():
            raise RuntimeError(f"File ekstraktor tidak ditemukan: {EXTRACTOR_PATH}")
        if not CLASSIFIER_PATH.exists():
            raise RuntimeError(f"File classifier tidak ditemukan: {CLASSIFIER_PATH}")

        try:
            from ultralytics import YOLO

            _models["extractor"] = YOLO(str(EXTRACTOR_PATH))
            _models["classifier"] = joblib.load(CLASSIFIER_PATH)
            _model_error = None
        except Exception as exc:  # pragma: no cover - depends on environment
            _model_error = str(exc)
            raise RuntimeError(f"Gagal memuat model: {exc}") from exc

    return _models["extractor"], _models["classifier"]  # type: ignore[return-value]


def _read_upload(raw: bytes) -> Image.Image:
    if len(raw) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Ukuran gambar melebihi 10 MB.")

    try:
        image = Image.open(io.BytesIO(raw))
        image = ImageOps.exif_transpose(image).convert("RGB")
    except Exception as exc:
        raise HTTPException(status_code=400, detail="File tidak dikenali sebagai gambar.") from exc

    image.thumbnail((MAX_IMAGE_SIDE, MAX_IMAGE_SIDE), Image.Resampling.LANCZOS)
    return image


def _predict(image: Image.Image) -> dict:
    extractor, classifier = _load_models()

    started = time.perf_counter()
    embedding = extractor.embed(source=image, verbose=False)
    if isinstance(embedding, list):
        embedding = embedding[0]
    embedding = embedding.cpu().numpy() if hasattr(embedding, "cpu") else np.asarray(embedding)
    embedding = np.asarray(embedding, dtype=np.float32).reshape(1, -1)

    pred_index = int(classifier.predict(embedding)[0])
    proba = classifier.predict_proba(embedding)[0]
    latency_ms = (time.perf_counter() - started) * 1000

    predicted_key = CLASS_LABELS[pred_index]
    probabilities = {
        label: round(float(proba[index]) * 100, 2)
        for index, label in enumerate(CLASS_LABELS)
    }

    return {
        "prediction": {
            "key": predicted_key,
            "label": DISPLAY_LABELS[predicted_key],
            "description": (
                "Sepatu terdeteksi berserakan / tidak tertata pada slot rak."
                if predicted_key == "berantakan"
                else "Sepatu terdeteksi tersusun rapi pada slot rak."
            ),
        },
        "confidence": probabilities[predicted_key],
        "probabilities": probabilities,
        "latency_ms": round(latency_ms, 1),
        "image": {"width": image.width, "height": image.height},
        "model": {
            "name": MODEL_INFO["name"],
            "architecture": MODEL_INFO["architecture"],
        },
    }


# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------

app = FastAPI(title="ShoeSense — Model 2.0 API", version="2.0.0")


@app.get("/api/health")
def health() -> dict:
    ready = "extractor" in _models and "classifier" in _models
    return {
        "status": "ok",
        "models_loaded": ready,
        "model_error": _model_error,
        "extractor_exists": EXTRACTOR_PATH.exists(),
        "classifier_exists": CLASSIFIER_PATH.exists(),
    }


@app.get("/api/info")
def info() -> dict:
    return MODEL_INFO


@app.get("/api/samples")
def samples() -> dict:
    """Return a few balanced validation images to try the UI instantly."""
    items: list[dict] = []

    for label in CLASS_LABELS:
        folder = SAMPLE_DIR / label
        if not folder.is_dir():
            continue
        files = [
            path
            for path in folder.iterdir()
            if path.is_file() and path.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}
        ]
        for path in random.sample(files, min(3, len(files))):
            items.append(
                {
                    "label": label,
                    "label_display": DISPLAY_LABELS[label],
                    "name": path.name,
                    "url": f"/api/samples/{label}/{path.name}",
                }
            )

    return {"samples": items}


@app.get("/api/samples/{label}/{filename}")
def sample_image(label: str, filename: str) -> FileResponse:
    if label not in CLASS_LABELS:
        raise HTTPException(status_code=404, detail="Sampel tidak ditemukan.")

    folder = SAMPLE_DIR / label
    target = (folder / Path(filename).name).resolve()

    if folder.resolve() not in target.parents or not target.is_file():
        raise HTTPException(status_code=404, detail="Sampel tidak ditemukan.")

    media_type = mimetypes.guess_type(target.name)[0] or "image/jpeg"
    return FileResponse(target, media_type=media_type)


@app.post("/api/predict")
async def predict(file: UploadFile = File(...)) -> dict:
    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="File gambar kosong.")

    image = _read_upload(raw)

    try:
        return _predict(image)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - inference guard
        raise HTTPException(status_code=500, detail=f"Inferensi gagal: {exc}") from exc


@app.get("/")
def index() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html")


app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")
