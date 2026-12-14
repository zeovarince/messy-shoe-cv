"""FastAPI backend for the Messy Shoe CV web UI.

Model 2.0 = YOLOv8n-cls deep embeddings + Logistic Regression.
Run from the project root:

    python -m uvicorn webapp.app:app --reload --port 8000
"""

from __future__ import annotations

import csv
import io
import json
import mimetypes
import os
import random
import socket
import time
import urllib.error
import urllib.parse
import urllib.request
from collections import deque
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock
from typing import Optional

import joblib
import numpy as np
from fastapi import FastAPI, File, HTTPException, Request, Response, UploadFile
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from PIL import Image, ImageOps

# ---------------------------------------------------------------------------
# Paths & constants
# ---------------------------------------------------------------------------

WEBAPP_DIR = Path(__file__).resolve().parent
BASE_DIR = WEBAPP_DIR.parent
MODEL2_DIR = BASE_DIR / "model2.0"
MODEL21_DIR = BASE_DIR / "model2.1"
EXTRACTOR_PATH = MODEL2_DIR / "yolov8n-cls.pt"
CLASSIFIER_PATH = MODEL2_DIR / "outputs" / "models" / "best_model2_ml.pkl"
MODEL21_ML_PATH = MODEL21_DIR / "outputs" / "models" / "best_model21_ml.pkl"
PURE_YOLO_V2_PATH = MODEL21_DIR / "outputs" / "models" / "pure_yolo_v2_best.pt"
SAMPLE_DIR = MODEL2_DIR / "dataset_yolo_cls" / "val"
STATIC_DIR = WEBAPP_DIR / "static"
PERSON_DETECTOR_PATH = WEBAPP_DIR / "models" / "yolov8n.pt"
DATA_DIR = Path(os.getenv("SHOESENSE_DATA_DIR", str(WEBAPP_DIR / "data")))
GUARD_LOG_PATH = DATA_DIR / "guard_log.json"
ALERT_AUDIO_META_PATH = DATA_DIR / "alert_audio.json"

ALLOWED_AUDIO_EXTS = {
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".ogg": "audio/ogg",
    ".m4a": "audio/mp4",
    ".webm": "audio/webm",
}
MAX_AUDIO_BYTES = 5 * 1024 * 1024  # 5 MB

CLASS_LABELS = ["berantakan", "tidak_berantakan"]
DISPLAY_LABELS = {
    "berantakan": "Berantakan",
    "tidak_berantakan": "Rapi",
}
MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB
MAX_IMAGE_SIDE = 1600
BLUR_SHARPNESS_THRESHOLD = 45.0

MODEL_REGISTRY = {
    "pure_yolo_v2": {
        "key": "pure_yolo_v2",
        "kind": "yolo",
        "name": "Pure YOLO v2 (ESP32-Ready)",
        "short_name": "Pure YOLO v2",
        "architecture": "End-to-End YOLOv8n-cls · Multi-Skenario ESP32",
        "weights_path": PURE_YOLO_V2_PATH,
        "holdout_orig": 100.0,
        "holdout_lowres": 100.0,
        "holdout_esp32": 100.0,
        "dataset_size": 632,
    },
    "model21_ml": {
        "key": "model21_ml",
        "kind": "ml",
        "name": "Model 2.1 ML (SVM RBF)",
        "short_name": "Model 2.1 ML",
        "architecture": "YOLOv8 Deep Embeddings + SVM RBF · Multi-Skenario ESP32",
        "extractor_path": EXTRACTOR_PATH,
        "classifier_path": MODEL21_ML_PATH,
        "holdout_orig": 100.0,
        "holdout_lowres": 100.0,
        "holdout_esp32": 100.0,
        "dataset_size": 632,
    },
    "model20_ml": {
        "key": "model20_ml",
        "kind": "ml",
        "name": "Model 2.0 (Lama)",
        "short_name": "Model 2.0",
        "architecture": "YOLOv8 Deep Embeddings + Logistic Regression",
        "extractor_path": EXTRACTOR_PATH,
        "classifier_path": CLASSIFIER_PATH,
        "holdout_orig": 100.0,
        "holdout_lowres": 88.89,
        "holdout_esp32": 58.33,
        "dataset_size": 194,
    },
}


def _model_artifact_available(spec: dict) -> bool:
    if spec["kind"] == "yolo":
        return Path(spec["weights_path"]).exists()
    return Path(spec["extractor_path"]).exists() and Path(spec["classifier_path"]).exists()


def _default_model_key() -> str:
    for key in ("pure_yolo_v2", "model21_ml", "model20_ml"):
        if _model_artifact_available(MODEL_REGISTRY[key]):
            return key
    return "model20_ml"


def _list_available_models() -> list[dict]:
    items: list[dict] = []
    for key, spec in MODEL_REGISTRY.items():
        if not _model_artifact_available(spec):
            continue
        items.append(
            {
                "key": key,
                "name": spec["name"],
                "short_name": spec["short_name"],
                "architecture": spec["architecture"],
                "holdout_orig": spec["holdout_orig"],
                "holdout_lowres": spec["holdout_lowres"],
                "holdout_esp32": spec["holdout_esp32"],
                "dataset_size": spec["dataset_size"],
            }
        )
    return items


MODEL_INFO = {
    "name": "Pure YOLO v2 (ESP32-Ready)",
    "architecture": "End-to-End YOLOv8n-cls · Multi-Skenario ESP32",
    "extractor": "End-to-End YOLOv8n-cls (fine-tuned 632 citra multi-skenario)",
    "classifier": "YOLOv8n-cls / SVM RBF / LogisticRegression",
    "classes": CLASS_LABELS,
    "cv_accuracy": 98.15,
    "holdout_accuracy": 100.0,
    "holdout_esp32_accuracy": 100.0,
    "model_size_kb": 14564.0,
    "dataset_size": 632,
}

# ---------------------------------------------------------------------------
# Lazy model loading
# ---------------------------------------------------------------------------

_models: dict[str, object] = {}
_model_error: Optional[str] = None
_model_lock = Lock()


def _resolve_model_key(requested: Optional[str]) -> str:
    if requested:
        clean = requested.strip().lower()
        if clean not in MODEL_REGISTRY:
            raise HTTPException(
                status_code=400,
                detail=f"Model '{requested}' tidak dikenali. Pilihan: {', '.join(MODEL_REGISTRY.keys())}.",
            )
        if not _model_artifact_available(MODEL_REGISTRY[clean]):
            raise HTTPException(status_code=503, detail=f"File artefak untuk model '{clean}' tidak ditemukan.")
        return clean
    return _default_model_key()


def _load_model_runtime(model_key: str) -> tuple[dict, object, Optional[object]]:
    """Load (and cache) the selected model backend safely."""
    global _model_error
    spec = MODEL_REGISTRY[model_key]

    with _model_lock:
        try:
            from ultralytics import YOLO

            if spec["kind"] == "yolo":
                cache_key = f"yolo:{model_key}"
                if cache_key not in _models:
                    weights = Path(spec["weights_path"])
                    if not weights.exists():
                        raise RuntimeError(f"File bobot YOLO tidak ditemukan: {weights}")
                    _models[cache_key] = YOLO(str(weights))
                _model_error = None
                return spec, _models[cache_key], None

            ext_key = "extractor:base"
            clf_key = f"clf:{model_key}"
            if ext_key not in _models:
                ext_path = Path(spec["extractor_path"])
                if not ext_path.exists():
                    raise RuntimeError(f"File ekstraktor tidak ditemukan: {ext_path}")
                _models[ext_key] = YOLO(str(ext_path))
            if clf_key not in _models:
                clf_path = Path(spec["classifier_path"])
                if not clf_path.exists():
                    raise RuntimeError(f"File classifier tidak ditemukan: {clf_path}")
                _models[clf_key] = joblib.load(clf_path)
            _model_error = None
            return spec, _models[ext_key], _models[clf_key]
        except Exception as exc:  # pragma: no cover - depends on environment
            _model_error = str(exc)
            raise RuntimeError(f"Gagal memuat model '{model_key}': {exc}") from exc


def _measure_sharpness(image: Image.Image) -> dict:
    """Estimate image sharpness via discrete Laplacian variance (pure numpy, <2 ms)."""
    small = image.convert("L")
    small.thumbnail((320, 320), Image.Resampling.BILINEAR)
    arr = np.asarray(small, dtype=np.float32)
    if arr.shape[0] < 3 or arr.shape[1] < 3:
        return {"sharpness": 0.0, "is_blurry": True, "warning": "Resolusi gambar terlalu kecil."}

    lap = (
        arr[:-2, 1:-1]
        + arr[2:, 1:-1]
        + arr[1:-1, :-2]
        + arr[1:-1, 2:]
        - 4.0 * arr[1:-1, 1:-1]
    )
    variance = float(np.var(lap))
    is_blurry = variance < BLUR_SHARPNESS_THRESHOLD
    warning = (
        "Foto terdeteksi cukup buram — fokuskan lensa atau tambah cahaya agar hasil makin akurat."
        if is_blurry
        else None
    )
    return {
        "sharpness": round(variance, 1),
        "is_blurry": is_blurry,
        "warning": warning,
    }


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


def _predict(image: Image.Image, model_key: Optional[str] = None) -> dict:
    active_key = _resolve_model_key(model_key)
    spec, primary, secondary = _load_model_runtime(active_key)
    quality = _measure_sharpness(image)

    started = time.perf_counter()
    if spec["kind"] == "yolo":
        res = primary.predict(source=image, verbose=False)[0]  # type: ignore[attr-defined]
        probs_tensor = res.probs.data
        probs_arr = probs_tensor.cpu().numpy() if hasattr(probs_tensor, "cpu") else np.asarray(probs_tensor)
        name_to_prob = {
            str(res.names[idx]): float(probs_arr[idx])
            for idx in range(len(probs_arr))
        }
        probabilities = {
            label: round(name_to_prob.get(label, 0.0) * 100, 2)
            for label in CLASS_LABELS
        }
        predicted_key = str(res.names[int(res.probs.top1)])
        if predicted_key not in DISPLAY_LABELS:
            predicted_key = max(CLASS_LABELS, key=lambda lbl: probabilities[lbl])
    else:
        embedding = primary.embed(source=image, verbose=False)  # type: ignore[attr-defined]
        if isinstance(embedding, list):
            embedding = embedding[0]
        embedding = embedding.cpu().numpy() if hasattr(embedding, "cpu") else np.asarray(embedding)
        embedding = np.asarray(embedding, dtype=np.float32).reshape(1, -1)

        pred_index = int(secondary.predict(embedding)[0])  # type: ignore[union-attr]
        proba = secondary.predict_proba(embedding)[0]  # type: ignore[union-attr]
        predicted_key = CLASS_LABELS[pred_index]
        probabilities = {
            label: round(float(proba[index]) * 100, 2)
            for index, label in enumerate(CLASS_LABELS)
        }

    latency_ms = (time.perf_counter() - started) * 1000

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
        "quality": quality,
        "model": {
            "key": active_key,
            "name": spec["name"],
            "short_name": spec["short_name"],
            "architecture": spec["architecture"],
        },
    }


def _load_person_detector() -> object:
    """Lazy-load pretrained YOLOv8n COCO object detector for Stage-1 person detection."""
    global _model_error
    cache_key = "detector:person"

    with _model_lock:
        if cache_key in _models:
            return _models[cache_key]
        try:
            from ultralytics import YOLO

            weights = PERSON_DETECTOR_PATH
            if not weights.exists():
                raise RuntimeError(
                    f"File detector orang tidak ditemukan: {weights}. "
                    "Pastikan webapp/models/yolov8n.pt tersedia."
                )
            _models[cache_key] = YOLO(str(weights))
            _model_error = None
            return _models[cache_key]
        except Exception as exc:  # pragma: no cover - depends on environment
            _model_error = str(exc)
            raise RuntimeError(f"Gagal memuat detektor orang (yolov8n): {exc}") from exc


def _detect_persons(image: Image.Image, conf: float = 0.35) -> dict:
    """Detect humans (COCO class 0 = person) in an image quickly on CPU."""
    detector = _load_person_detector()
    started = time.perf_counter()
    res = detector.predict(
        source=image,
        classes=[0],
        conf=max(0.15, min(0.9, float(conf))),
        imgsz=320,
        verbose=False,
    )[0]  # type: ignore[attr-defined]
    elapsed_ms = (time.perf_counter() - started) * 1000

    boxes_out: list[dict] = []
    max_conf = 0.0
    width = max(1, image.width)
    height = max(1, image.height)

    if getattr(res, "boxes", None) is not None and len(res.boxes) > 0:
        xyxy_arr = res.boxes.xyxy.cpu().numpy() if hasattr(res.boxes.xyxy, "cpu") else np.asarray(res.boxes.xyxy)
        conf_arr = res.boxes.conf.cpu().numpy() if hasattr(res.boxes.conf, "cpu") else np.asarray(res.boxes.conf)
        for coords, score in zip(xyxy_arr, conf_arr):
            score_f = float(score)
            max_conf = max(max_conf, score_f)
            x1, y1, x2, y2 = [float(v) for v in coords]
            boxes_out.append(
                {
                    "x1": round(max(0.0, min(1.0, x1 / width)), 4),
                    "y1": round(max(0.0, min(1.0, y1 / height)), 4),
                    "x2": round(max(0.0, min(1.0, x2 / width)), 4),
                    "y2": round(max(0.0, min(1.0, y2 / height)), 4),
                    "conf": round(score_f * 100, 1),
                }
            )

    return {
        "person_detected": len(boxes_out) > 0,
        "person_count": len(boxes_out),
        "max_confidence": round(max_conf * 100, 1),
        "boxes": boxes_out,
        "detect_latency_ms": round(elapsed_ms, 1),
    }


# ---------------------------------------------------------------------------
# ESP32-CAM state, persistent guard log, & custom alert audio helpers
# ---------------------------------------------------------------------------

ESP32_API_KEY = os.getenv("ESP32_API_KEY", "").strip()
ESP32_ONLINE_TTL_SEC = 35.0
ESP32_HISTORY_LIMIT = 500

_esp32_lock = Lock()
_esp32_capture_seq = 0
_esp32_guard_frame_seq = 0
_esp32_guard_frame_bytes: bytes | None = None
_esp32_global_trigger = False
_esp32_devices: dict[str, dict] = {}
_esp32_latest: dict | None = None
_esp32_history: deque[dict] = deque(maxlen=ESP32_HISTORY_LIMIT)


def _ensure_data_dir() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)


def _load_guard_log() -> None:
    global _esp32_capture_seq
    if not GUARD_LOG_PATH.exists():
        return
    try:
        raw = json.loads(GUARD_LOG_PATH.read_text(encoding="utf-8"))
        if not isinstance(raw, list):
            return
        max_id = 0
        for item in raw[:ESP32_HISTORY_LIMIT]:
            if isinstance(item, dict):
                _esp32_history.append(item)
                cid = _parse_optional_int(item.get("capture_id")) or 0
                if cid > max_id:
                    max_id = cid
        _esp32_capture_seq = max_id
    except Exception:
        pass


def _save_guard_log_locked() -> None:
    """Persist capture history to disk (call while holding _esp32_lock)."""
    try:
        _ensure_data_dir()
        tmp_path = GUARD_LOG_PATH.with_suffix(".tmp")
        tmp_path.write_text(
            json.dumps(list(_esp32_history), ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
        tmp_path.replace(GUARD_LOG_PATH)
    except Exception:
        pass


def _compute_daily_stats(items: list[dict]) -> dict:
    today_prefix = datetime.now(timezone.utc).astimezone().date().isoformat()
    today_items = [it for it in items if str(it.get("timestamp") or "").startswith(today_prefix)]
    total_today = len(today_items)
    messy_today = sum(1 for it in today_items if bool(it.get("is_messy")))
    clean_today = total_today - messy_today
    neatness_rate = round((clean_today / total_today) * 100, 1) if total_today > 0 else None
    last_messy = next((it.get("timestamp") for it in today_items if bool(it.get("is_messy"))), None)

    total_all = len(items)
    messy_all = sum(1 for it in items if bool(it.get("is_messy")))
    clean_all = total_all - messy_all

    return {
        "date": today_prefix,
        "total_today": total_today,
        "clean_today": clean_today,
        "messy_today": messy_today,
        "neatness_rate": neatness_rate,
        "last_messy_at": last_messy,
        "total_all": total_all,
        "clean_all": clean_all,
        "messy_all": messy_all,
    }


def _read_alert_audio_meta() -> dict:
    if not ALERT_AUDIO_META_PATH.exists():
        return {"has_custom_audio": False}
    try:
        meta = json.loads(ALERT_AUDIO_META_PATH.read_text(encoding="utf-8"))
        stored_name = str(meta.get("stored_name") or "")
        audio_path = DATA_DIR / stored_name
        if not stored_name or not audio_path.is_file():
            return {"has_custom_audio": False}
        updated_at = str(meta.get("updated_at") or "")
        version = urllib.parse.quote(updated_at or str(audio_path.stat().st_mtime_ns))
        return {
            "has_custom_audio": True,
            "filename": str(meta.get("filename") or stored_name),
            "size_bytes": audio_path.stat().st_size,
            "content_type": str(meta.get("content_type") or "audio/mpeg"),
            "updated_at": updated_at,
            "url": f"/api/admin/alert-audio?v={version}",
        }
    except Exception:
        return {"has_custom_audio": False}


def _resolve_alert_audio_file() -> tuple[Path, str] | None:
    if not ALERT_AUDIO_META_PATH.exists():
        return None
    try:
        meta = json.loads(ALERT_AUDIO_META_PATH.read_text(encoding="utf-8"))
        stored_name = str(meta.get("stored_name") or "")
        audio_path = DATA_DIR / stored_name
        if stored_name and audio_path.is_file():
            return audio_path, str(meta.get("content_type") or "audio/mpeg")
    except Exception:
        pass
    return None


_load_guard_log()


def _detect_lan_ip() -> str:
    """Detect local LAN IPv4 address for ESP32 configuration hints."""
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        sock.connect(("8.8.8.8", 80))
        return sock.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        sock.close()


def _verify_esp32_key(request: Request) -> None:
    if not ESP32_API_KEY:
        return
    provided = request.headers.get("x-api-key") or request.query_params.get("api_key") or ""
    if provided != ESP32_API_KEY:
        raise HTTPException(status_code=401, detail="API key ESP32 tidak valid.")


def _parse_optional_int(value: str | int | None) -> int | None:
    if value is None or value == "":
        return None
    try:
        return int(value)
    except (TypeError, ValueError):
        return None


def _touch_esp32_device(
    device_id: str,
    *,
    ip: str | None = None,
    rssi: int | None = None,
    board: str | None = None,
    consume_trigger: bool = False,
    clear_trigger: bool = False,
) -> tuple[dict, bool]:
    """Update telemetry for an ESP32 device and optionally consume a pending trigger."""
    global _esp32_global_trigger

    now_ts = time.time()
    now_iso = datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")

    with _esp32_lock:
        dev = _esp32_devices.setdefault(
            device_id,
            {
                "device_id": device_id,
                "ip": None,
                "rssi": None,
                "board": "ESP32-S3 CAM",
                "last_seen_ts": now_ts,
                "last_seen": now_iso,
                "capture_count": 0,
                "pending_trigger": False,
            },
        )
        dev["last_seen_ts"] = now_ts
        dev["last_seen"] = now_iso
        if ip:
            dev["ip"] = ip
        if rssi is not None:
            dev["rssi"] = rssi
        if board:
            dev["board"] = board

        triggered = False
        if consume_trigger:
            if dev["pending_trigger"] or _esp32_global_trigger:
                triggered = True
                dev["pending_trigger"] = False
                _esp32_global_trigger = False
        elif clear_trigger:
            dev["pending_trigger"] = False
            _esp32_global_trigger = False

        return dict(dev), triggered


def _serialize_esp32_devices() -> list[dict]:
    now_ts = time.time()
    items: list[dict] = []
    for dev in _esp32_devices.values():
        seconds_ago = max(0.0, now_ts - float(dev["last_seen_ts"]))
        items.append(
            {
                "device_id": dev["device_id"],
                "ip": dev["ip"],
                "rssi": dev["rssi"],
                "board": dev["board"],
                "last_seen": dev["last_seen"],
                "seconds_ago": round(seconds_ago, 1),
                "online": seconds_ago <= ESP32_ONLINE_TTL_SEC,
                "capture_count": dev["capture_count"],
                "pending_trigger": dev["pending_trigger"],
            }
        )
    items.sort(key=lambda item: item["seconds_ago"])
    return items


def _encode_jpeg(image: Image.Image) -> bytes:
    buf = io.BytesIO()
    image.save(buf, format="JPEG", quality=88, optimize=True)
    return buf.getvalue()


async def _extract_esp32_raw_image(request: Request) -> bytes:
    """Accept raw JPEG/image body (ideal for ESP32) OR multipart/form-data (`file`)."""
    content_type = (request.headers.get("content-type") or "").lower()

    if "multipart/form-data" in content_type:
        form = await request.form()
        upload = form.get("file")
        if upload is None:
            for value in form.values():
                if hasattr(value, "read"):
                    upload = value
                    break
        if upload is None or not hasattr(upload, "read"):
            raise HTTPException(status_code=400, detail="Field gambar 'file' tidak ditemukan.")
        return await upload.read()

    return await request.body()


# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------

app = FastAPI(title="ShoeSense — Model 2.0 API", version="2.1.0")


@app.get("/api/health")
def health() -> dict:
    ready = len(_models) > 0
    with _esp32_lock:
        devices = _serialize_esp32_devices()
    return {
        "status": "ok",
        "models_loaded": ready,
        "loaded_keys": sorted(_models.keys()),
        "default_model": _default_model_key(),
        "model_error": _model_error,
        "extractor_exists": EXTRACTOR_PATH.exists(),
        "classifier_exists": CLASSIFIER_PATH.exists(),
        "pure_yolo_v2_exists": PURE_YOLO_V2_PATH.exists(),
        "model21_ml_exists": MODEL21_ML_PATH.exists(),
        "person_detector_exists": PERSON_DETECTOR_PATH.exists(),
        "has_custom_alert_audio": _read_alert_audio_meta().get("has_custom_audio", False),
        "server_lan_ip": _detect_lan_ip(),
        "esp32_devices_online": sum(1 for d in devices if d["online"]),
    }


@app.get("/api/info")
def info() -> dict:
    return {
        **MODEL_INFO,
        "default_model": _default_model_key(),
        "available_models": _list_available_models(),
    }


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
async def predict(file: UploadFile = File(...), model: Optional[str] = None) -> dict:
    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="File gambar kosong.")

    image = _read_upload(raw)

    try:
        return _predict(image, model_key=model)
    except HTTPException:
        raise
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - inference guard
        raise HTTPException(status_code=500, detail=f"Inferensi gagal: {exc}") from exc


# ---------------------------------------------------------------------------
# ESP32-CAM endpoints
# ---------------------------------------------------------------------------


@app.post("/api/esp32/predict")
async def esp32_predict(request: Request) -> dict:
    """Accept raw JPEG body or multipart upload from ESP32-S3 CAM and run Model 2.0."""
    global _esp32_capture_seq, _esp32_latest

    _verify_esp32_key(request)

    raw = await _extract_esp32_raw_image(request)
    if not raw:
        raise HTTPException(status_code=400, detail="Payload gambar dari ESP32 kosong.")

    image = _read_upload(raw)
    normalized_jpeg = _encode_jpeg(image)

    model_key = request.query_params.get("model") or request.headers.get("x-model")
    try:
        result = _predict(image, model_key=model_key)
    except HTTPException:
        raise
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - inference guard
        raise HTTPException(status_code=500, detail=f"Inferensi gagal: {exc}") from exc

    device_id = (
        request.headers.get("x-device-id")
        or request.query_params.get("device_id")
        or "esp32-s3-cam"
    ).strip()[:64] or "esp32-s3-cam"
    client_ip = (
        request.headers.get("x-device-ip")
        or (request.client.host if request.client else None)
    )
    rssi = _parse_optional_int(request.headers.get("x-wifi-rssi") or request.query_params.get("rssi"))
    board = (request.headers.get("x-board") or request.query_params.get("board") or "").strip()[:64] or None

    _touch_esp32_device(
        device_id,
        ip=client_ip,
        rssi=rssi,
        board=board,
        clear_trigger=True,
    )

    now_iso = datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")
    pred_key = result["prediction"]["key"]
    is_messy = pred_key == "berantakan"

    with _esp32_lock:
        _esp32_capture_seq += 1
        capture_id = _esp32_capture_seq
        if device_id in _esp32_devices:
            _esp32_devices[device_id]["capture_count"] += 1

        _esp32_latest = {
            "capture_id": capture_id,
            "device_id": device_id,
            "timestamp": now_iso,
            "image_bytes": normalized_jpeg,
            "image_size_bytes": len(normalized_jpeg),
            "result": result,
        }
        _esp32_history.appendleft(
            {
                "capture_id": capture_id,
                "device_id": device_id,
                "timestamp": now_iso,
                "trigger": "push",
                "model_key": result["model"]["key"],
                "label": pred_key,
                "label_display": result["prediction"]["label"],
                "is_messy": is_messy,
                "confidence": result["confidence"],
                "latency_ms": result["latency_ms"],
            }
        )
        _save_guard_log_locked()

    return {
        "capture_id": capture_id,
        "device_id": device_id,
        "timestamp": now_iso,
        "is_messy": is_messy,
        "label": pred_key,
        "label_display": result["prediction"]["label"],
        **result,
    }


@app.post("/api/esp32/heartbeat")
async def esp32_heartbeat(request: Request) -> dict:
    """Device heartbeat & remote capture trigger check."""
    _verify_esp32_key(request)

    body: dict = {}
    if "application/json" in (request.headers.get("content-type") or "").lower():
        try:
            parsed = await request.json()
            if isinstance(parsed, dict):
                body = parsed
        except Exception:
            body = {}

    device_id = (
        str(body.get("device_id") or "")
        or request.headers.get("x-device-id")
        or request.query_params.get("device_id")
        or "esp32-s3-cam"
    ).strip()[:64] or "esp32-s3-cam"
    client_ip = (
        str(body.get("ip") or "")
        or request.headers.get("x-device-ip")
        or (request.client.host if request.client else None)
    )
    rssi = _parse_optional_int(body.get("rssi") or request.headers.get("x-wifi-rssi") or request.query_params.get("rssi"))
    board = (
        str(body.get("board") or "")
        or request.headers.get("x-board")
        or request.query_params.get("board")
        or ""
    ).strip()[:64] or None

    _, capture_now = _touch_esp32_device(
        device_id,
        ip=client_ip,
        rssi=rssi,
        board=board,
        consume_trigger=True,
    )

    return {
        "status": "ok",
        "device_id": device_id,
        "capture_now": capture_now,
        "server_time": datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds"),
    }


@app.get("/api/esp32/command")
def esp32_command(request: Request, device_id: str = "esp32-s3-cam") -> dict:
    """Lightweight GET endpoint for ESP32 to poll remote capture triggers."""
    _verify_esp32_key(request)

    clean_id = device_id.strip()[:64] or "esp32-s3-cam"
    client_ip = request.headers.get("x-device-ip") or (request.client.host if request.client else None)
    rssi = _parse_optional_int(request.headers.get("x-wifi-rssi") or request.query_params.get("rssi"))
    board = (request.headers.get("x-board") or request.query_params.get("board") or "").strip()[:64] or None

    _, capture_now = _touch_esp32_device(
        clean_id,
        ip=client_ip,
        rssi=rssi,
        board=board,
        consume_trigger=True,
    )
    return {"capture_now": capture_now}


@app.post("/api/esp32/trigger")
def esp32_trigger(device_id: Optional[str] = None) -> dict:
    """Queue a remote capture command from the Web UI to the connected ESP32-CAM."""
    global _esp32_global_trigger

    with _esp32_lock:
        if device_id and device_id in _esp32_devices:
            _esp32_devices[device_id]["pending_trigger"] = True
            target = device_id
        else:
            _esp32_global_trigger = True
            for dev in _esp32_devices.values():
                dev["pending_trigger"] = True
            target = device_id or "all"

    return {
        "status": "queued",
        "target": target,
        "message": "Perintah jepret dikirim. ESP32 akan mengambil foto saat polling berikutnya.",
    }


@app.get("/api/esp32/latest")
def esp32_latest(request: Request) -> dict:
    """Return latest ESP32-CAM capture, device status, and capture history for the Web UI."""
    with _esp32_lock:
        devices = _serialize_esp32_devices()
        pending = _esp32_global_trigger or any(dev["pending_trigger"] for dev in _esp32_devices.values())
        history = list(_esp32_history)
        latest_payload = None
        if _esp32_latest is not None:
            latest_payload = {
                "capture_id": _esp32_latest["capture_id"],
                "device_id": _esp32_latest["device_id"],
                "timestamp": _esp32_latest["timestamp"],
                "image_size_bytes": _esp32_latest["image_size_bytes"],
                "image_url": f"/api/esp32/latest/image?v={_esp32_latest['capture_id']}",
                "result": _esp32_latest["result"],
            }

    return {
        "server_lan_ip": _detect_lan_ip(),
        "server_port": request.url.port or int(os.getenv("PORT", "8087")),
        "api_key_required": bool(ESP32_API_KEY),
        "pending_trigger": pending,
        "devices": devices,
        "latest": latest_payload,
        "history": history[:30],
        "stats": _compute_daily_stats(history),
    }


@app.get("/api/esp32/latest/image")
def esp32_latest_image() -> Response:
    """Serve the most recent image uploaded or pulled from ESP32-S3 CAM."""
    with _esp32_lock:
        if _esp32_latest is None:
            raise HTTPException(status_code=404, detail="Belum ada gambar dari ESP32-CAM.")
        image_bytes = _esp32_latest["image_bytes"]

    return Response(
        content=image_bytes,
        media_type="image/jpeg",
        headers={"Cache-Control": "no-store"},
    )


# ---------------------------------------------------------------------------
# ESP32-CAM Universal Pull Mode & Auto-Discovery
# ---------------------------------------------------------------------------

ESP32_UDP_DISCOVERY_PORT = int(os.getenv("ESP32_UDP_DISCOVERY_PORT", "4210"))
ESP32_DEFAULT_AP_URL = "http://192.168.4.1"
ESP32_DEFAULT_MDNS_URL = "http://shoesense-cam.local"


def _normalize_esp32_url(raw_url: str) -> str:
    cleaned = (raw_url or "").strip()
    if not cleaned:
        raise HTTPException(status_code=400, detail="Alamat IP/URL ESP32 tidak boleh kosong.")
    if "://" not in cleaned:
        cleaned = f"http://{cleaned}"
    parsed = urllib.parse.urlparse(cleaned)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise HTTPException(status_code=400, detail="Format alamat ESP32 tidak valid (contoh: http://192.168.4.1).")
    return f"{parsed.scheme}://{parsed.netloc}".rstrip("/")


def _http_get_bytes(url: str, timeout: float = 5.0) -> tuple[bytes, dict]:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "ShoeSense-FastAPI/2.1", "Cache-Control": "no-cache"},
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        data = resp.read()
        headers = {k.lower(): v for k, v in resp.headers.items()}
        return data, headers


def _probe_esp32_http(base_url: str, timeout: float = 1.2) -> Optional[dict]:
    try:
        raw, _ = _http_get_bytes(f"{base_url}/status", timeout=timeout)
        payload = json.loads(raw.decode("utf-8", errors="ignore"))
        if not isinstance(payload, dict):
            return None
        payload["url"] = base_url
        return payload
    except Exception:
        return None


def _discover_esp32_udp(timeout: float = 0.85, port: int = ESP32_UDP_DISCOVERY_PORT) -> list[dict]:
    """Broadcast UDP discovery packet to find all ShoeSense ESP32 cameras on LAN."""
    found: list[dict] = []
    targets = {("255.255.255.255", port)}

    lan_ip = _detect_lan_ip()
    parts = lan_ip.split(".")
    if len(parts) == 4 and lan_ip != "127.0.0.1":
        targets.add((f"{parts[0]}.{parts[1]}.{parts[2]}.255", port))

    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)
        sock.settimeout(0.15)
        for target in targets:
            try:
                sock.sendto(b"SHOESENSE_DISCOVER", target)
            except OSError:
                continue

        deadline = time.monotonic() + timeout
        while time.monotonic() < deadline:
            try:
                packet, addr = sock.recvfrom(2048)
            except socket.timeout:
                continue
            except OSError:
                break

            try:
                payload = json.loads(packet.decode("utf-8", errors="ignore"))
            except json.JSONDecodeError:
                continue
            if not isinstance(payload, dict) or payload.get("service") != "shoesense-esp32":
                continue

            sender_ip = addr[0]
            http_port = _parse_optional_int(payload.get("port")) or 80
            url = f"http://{sender_ip}" if http_port == 80 else f"http://{sender_ip}:{http_port}"
            payload["ip"] = sender_ip
            payload["url"] = url
            payload["discovered_via"] = "udp"
            found.append(payload)
    finally:
        sock.close()

    return found


def _discover_esp32_all() -> list[dict]:
    probe_urls = [ESP32_DEFAULT_AP_URL, ESP32_DEFAULT_MDNS_URL]
    env_url = os.getenv("ESP32_CAMERA_URL", "").strip()
    if env_url:
        try:
            probe_urls.insert(0, _normalize_esp32_url(env_url))
        except HTTPException:
            pass

    results: list[dict] = []
    with ThreadPoolExecutor(max_workers=4) as pool:
        udp_future = pool.submit(_discover_esp32_udp)
        http_futures = {
            pool.submit(_probe_esp32_http, url, 1.0): url for url in dict.fromkeys(probe_urls)
        }

        try:
            results.extend(udp_future.result())
        except Exception:
            pass

        for fut, url in http_futures.items():
            try:
                info_obj = fut.result()
                if info_obj:
                    info_obj.setdefault("discovered_via", "ap" if "192.168.4.1" in url else "mdns")
                    results.append(info_obj)
            except Exception:
                pass

    dedup: dict[str, dict] = {}
    for item in results:
        key = str(item.get("device_id") or "") + "@" + str(item.get("ip") or item.get("url") or "")
        if key not in dedup or item.get("discovered_via") == "udp":
            dedup[key] = item

    return list(dedup.values())


@app.get("/api/esp32/discover")
def esp32_discover() -> dict:
    """Auto-discover ESP32-S3 CAM devices via UDP broadcast, AP IP (192.168.4.1), and mDNS."""
    devices = _discover_esp32_all()
    return {
        "devices": devices,
        "count": len(devices),
        "default_ap_url": ESP32_DEFAULT_AP_URL,
        "default_mdns_url": ESP32_DEFAULT_MDNS_URL,
    }


@app.get("/api/esp32/camera/status")
def esp32_camera_status(url: str) -> dict:
    """Check connection and telemetry of a universal ESP32-S3 CAM server."""
    base_url = _normalize_esp32_url(url)
    status = _probe_esp32_http(base_url, timeout=3.0)
    if not status:
        raise HTTPException(
            status_code=502,
            detail=f"Tidak dapat terhubung ke ESP32 di {base_url}. Pastikan laptop terhubung ke Wi-Fi yang sama atau hotspot ShoeSense-CAM.",
        )

    device_id = str(status.get("device_id") or base_url)
    _touch_esp32_device(
        device_id,
        ip=str(status.get("ip") or ""),
        rssi=_parse_optional_int(status.get("rssi")),
        board=str(status.get("board") or "ESP32-S3 CAM"),
    )
    return status


@app.get("/api/esp32/camera/snapshot")
def esp32_camera_snapshot(url: str) -> Response:
    """Proxy a fresh JPEG snapshot from the ESP32-S3 CAM server."""
    base_url = _normalize_esp32_url(url)
    try:
        raw, _ = _http_get_bytes(f"{base_url}/capture", timeout=6.0)
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Gagal mengambil foto dari ESP32 ({base_url}): {exc}",
        ) from exc

    if not raw:
        raise HTTPException(status_code=502, detail="ESP32 mengembalikan gambar kosong.")

    return Response(
        content=raw,
        media_type="image/jpeg",
        headers={"Cache-Control": "no-store"},
    )


@app.post("/api/esp32/camera/analyze")
async def esp32_camera_analyze(request: Request, url: Optional[str] = None) -> dict:
    """Pull a fresh JPEG from ESP32-S3 CAM, run Model 2.0, and optionally update ESP32 LED."""
    global _esp32_capture_seq, _esp32_latest

    body: dict = {}
    if "application/json" in (request.headers.get("content-type") or "").lower():
        try:
            parsed = await request.json()
            if isinstance(parsed, dict):
                body = parsed
        except Exception:
            body = {}

    raw_url = url or str(body.get("url") or "")
    notify_led = bool(body.get("notify_led", True))
    trigger_mode = str(body.get("trigger") or "manual").strip()[:32] or "manual"
    model_key = str(body.get("model") or request.query_params.get("model") or "").strip() or None
    base_url = _normalize_esp32_url(raw_url)

    try:
        raw, resp_headers = _http_get_bytes(f"{base_url}/capture", timeout=8.0)
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Gagal mengambil foto dari ESP32 ({base_url}): {exc}",
        ) from exc

    if not raw:
        raise HTTPException(status_code=502, detail="ESP32 mengembalikan gambar kosong.")

    image = _read_upload(raw)
    normalized_jpeg = _encode_jpeg(image)

    try:
        result = _predict(image, model_key=model_key)
    except HTTPException:
        raise
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - inference guard
        raise HTTPException(status_code=500, detail=f"Inferensi gagal: {exc}") from exc

    pred_key = result["prediction"]["key"]
    is_messy = pred_key == "berantakan"
    device_id = (resp_headers.get("x-device-id") or urllib.parse.urlparse(base_url).hostname or "esp32-s3-cam").strip()[:64]

    if notify_led:
        led_state = "messy" if is_messy else "clean"
        try:
            _http_get_bytes(f"{base_url}/led?state={led_state}", timeout=1.2)
        except Exception:
            pass

    parsed_host = urllib.parse.urlparse(base_url).hostname
    _touch_esp32_device(device_id, ip=parsed_host, board="ESP32-S3 CAM (Universal)")

    now_iso = datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")
    with _esp32_lock:
        _esp32_capture_seq += 1
        capture_id = _esp32_capture_seq
        if device_id in _esp32_devices:
            _esp32_devices[device_id]["capture_count"] += 1

        _esp32_latest = {
            "capture_id": capture_id,
            "device_id": device_id,
            "timestamp": now_iso,
            "image_bytes": normalized_jpeg,
            "image_size_bytes": len(normalized_jpeg),
            "result": result,
        }
        _esp32_history.appendleft(
            {
                "capture_id": capture_id,
                "device_id": device_id,
                "timestamp": now_iso,
                "trigger": trigger_mode,
                "model_key": result["model"]["key"],
                "label": pred_key,
                "label_display": result["prediction"]["label"],
                "is_messy": is_messy,
                "confidence": result["confidence"],
                "latency_ms": result["latency_ms"],
            }
        )
        _save_guard_log_locked()
        stats = _compute_daily_stats(list(_esp32_history))

    return {
        "capture_id": capture_id,
        "device_id": device_id,
        "camera_url": base_url,
        "timestamp": now_iso,
        "trigger": trigger_mode,
        "is_messy": is_messy,
        "label": pred_key,
        "label_display": result["prediction"]["label"],
        "image_url": f"/api/esp32/latest/image?v={capture_id}",
        "image_size_bytes": len(normalized_jpeg),
        "stats": stats,
        **result,
    }


# ---------------------------------------------------------------------------
# Lab Guard Mode (Stage-1 Person Detection, Stats, CSV Export, Admin Audio)
# ---------------------------------------------------------------------------


@app.post("/api/esp32/guard/tick")
async def esp32_guard_tick(request: Request, url: Optional[str] = None) -> dict:
    """Pull 1 lightweight JPEG from ESP32-CAM and run YOLOv8n person detection on CPU."""
    global _esp32_guard_frame_seq, _esp32_guard_frame_bytes

    body: dict = {}
    if "application/json" in (request.headers.get("content-type") or "").lower():
        try:
            parsed = await request.json()
            if isinstance(parsed, dict):
                body = parsed
        except Exception:
            body = {}

    raw_url = url or str(body.get("url") or "")
    conf = float(body.get("conf") or 0.35)
    base_url = _normalize_esp32_url(raw_url)

    try:
        raw, resp_headers = _http_get_bytes(f"{base_url}/capture", timeout=6.0)
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Gagal mengambil frame pantau dari ESP32 ({base_url}): {exc}",
        ) from exc

    if not raw:
        raise HTTPException(status_code=502, detail="ESP32 mengembalikan frame kosong.")

    image = _read_upload(raw)
    try:
        detection = _detect_persons(image, conf=conf)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - inference guard
        raise HTTPException(status_code=500, detail=f"Deteksi orang gagal: {exc}") from exc

    device_id = (resp_headers.get("x-device-id") or urllib.parse.urlparse(base_url).hostname or "esp32-s3-cam").strip()[:64]
    parsed_host = urllib.parse.urlparse(base_url).hostname
    _touch_esp32_device(device_id, ip=parsed_host, board="ESP32-S3 CAM (Universal)")

    now_iso = datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")
    with _esp32_lock:
        _esp32_guard_frame_seq += 1
        frame_id = _esp32_guard_frame_seq
        _esp32_guard_frame_bytes = raw

    return {
        "frame_id": frame_id,
        "device_id": device_id,
        "camera_url": base_url,
        "timestamp": now_iso,
        "frame_url": f"/api/esp32/guard/frame?v={frame_id}",
        **detection,
    }


@app.get("/api/esp32/guard/frame")
def esp32_guard_frame() -> Response:
    """Serve the latest lightweight watch frame fetched during Guard Mode (no extra ESP32 hit)."""
    with _esp32_lock:
        if _esp32_guard_frame_bytes is None:
            raise HTTPException(status_code=404, detail="Belum ada frame pantau.")
        frame_bytes = _esp32_guard_frame_bytes

    return Response(
        content=frame_bytes,
        media_type="image/jpeg",
        headers={"Cache-Control": "no-store"},
    )


@app.post("/api/esp32/guard/test-person")
async def esp32_guard_test_person(file: UploadFile = File(...), conf: float = 0.35) -> dict:
    """Test Stage-1 YOLOv8n person detection on an uploaded image."""
    raw = await file.read()
    image = _read_upload(raw)
    try:
        detection = _detect_persons(image, conf=conf)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return {
        "image": {"width": image.width, "height": image.height},
        **detection,
    }


@app.get("/api/esp32/stats")
def esp32_stats() -> dict:
    """Return daily & cumulative lab neatness statistics."""
    with _esp32_lock:
        items = list(_esp32_history)
    return _compute_daily_stats(items)


@app.get("/api/esp32/history/export")
def esp32_history_export() -> Response:
    """Export persistent lab shoe-neatness log as UTF-8 BOM CSV for Excel."""
    with _esp32_lock:
        items = list(_esp32_history)

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(
        [
            "capture_id",
            "timestamp",
            "device_id",
            "trigger",
            "model_key",
            "label",
            "status_display",
            "confidence_pct",
            "latency_ms",
        ]
    )
    for it in items:
        writer.writerow(
            [
                it.get("capture_id", ""),
                it.get("timestamp", ""),
                it.get("device_id", ""),
                it.get("trigger", "manual"),
                it.get("model_key", ""),
                it.get("label", ""),
                it.get("label_display", ""),
                it.get("confidence", ""),
                it.get("latency_ms", ""),
            ]
        )

    today_str = datetime.now(timezone.utc).astimezone().date().isoformat()
    csv_bytes = ("\ufeff" + buf.getvalue()).encode("utf-8")
    return Response(
        content=csv_bytes,
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": f'attachment; filename="laporan-kerapian-sepatu-{today_str}.csv"',
            "Cache-Control": "no-store",
        },
    )


@app.delete("/api/esp32/history")
def esp32_history_clear() -> dict:
    """Clear stored guard/capture history log."""
    with _esp32_lock:
        _esp32_history.clear()
        _save_guard_log_locked()
        stats = _compute_daily_stats([])
    return {"status": "cleared", "stats": stats}


@app.get("/api/admin/alert-audio/meta")
def admin_alert_audio_meta() -> dict:
    """Return metadata of the custom admin alert audio file."""
    return _read_alert_audio_meta()


@app.get("/api/admin/alert-audio")
def admin_alert_audio_get() -> FileResponse:
    """Serve the custom admin alert audio file (MP3/WAV/OGG/M4A)."""
    resolved = _resolve_alert_audio_file()
    if resolved is None:
        raise HTTPException(status_code=404, detail="Belum ada file audio peringatan khusus yang diunggah.")
    audio_path, content_type = resolved
    return FileResponse(
        audio_path,
        media_type=content_type,
        headers={"Cache-Control": "no-store"},
    )


@app.post("/api/admin/alert-audio")
async def admin_alert_audio_upload(file: UploadFile = File(...)) -> dict:
    """Upload custom MP3/WAV alert sound played on the admin PC when messy shoes are detected."""
    orig_name = Path(file.filename or "peringatan.mp3").name
    ext = Path(orig_name).suffix.lower()
    if ext not in ALLOWED_AUDIO_EXTS:
        raise HTTPException(
            status_code=400,
            detail=f"Format audio tidak didukung ({ext or 'tanpa ekstensi'}). Gunakan: {', '.join(sorted(ALLOWED_AUDIO_EXTS))}.",
        )

    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="File audio kosong.")
    if len(raw) > MAX_AUDIO_BYTES:
        raise HTTPException(status_code=413, detail="Ukuran file audio melebihi 5 MB.")

    _ensure_data_dir()
    for old_ext in ALLOWED_AUDIO_EXTS:
        old_file = DATA_DIR / f"alert_audio{old_ext}"
        if old_file.exists():
            try:
                old_file.unlink()
            except OSError:
                pass

    stored_name = f"alert_audio{ext}"
    dest = DATA_DIR / stored_name
    dest.write_bytes(raw)

    now_iso = datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")
    meta = {
        "filename": orig_name[:120],
        "stored_name": stored_name,
        "content_type": ALLOWED_AUDIO_EXTS[ext],
        "updated_at": now_iso,
    }
    ALERT_AUDIO_META_PATH.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    return _read_alert_audio_meta()


@app.delete("/api/admin/alert-audio")
def admin_alert_audio_delete() -> dict:
    """Delete custom alert audio and fall back to built-in chime."""
    if ALERT_AUDIO_META_PATH.exists():
        try:
            ALERT_AUDIO_META_PATH.unlink()
        except OSError:
            pass
    for ext in ALLOWED_AUDIO_EXTS:
        old_file = DATA_DIR / f"alert_audio{ext}"
        if old_file.exists():
            try:
                old_file.unlink()
            except OSError:
                pass
    return {"has_custom_audio": False}


@app.get("/")
def index() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html")


app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")
