"""FastAPI backend for the Messy Shoe CV web UI.

Model 2.0 = YOLOv8n-cls deep embeddings + Logistic Regression.
Run from the project root:

    python -m uvicorn webapp.app:app --reload --port 8000
"""

from __future__ import annotations

import base64
import http.client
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
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock, Thread
from typing import Iterator, Optional

import joblib
import numpy as np
from fastapi import BackgroundTasks, FastAPI, File, HTTPException, Request, Response, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from PIL import Image, ImageDraw, ImageEnhance, ImageFont, ImageOps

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
SHOE_DETECTOR_PATH = WEBAPP_DIR / "models" / "shoe_yolov8n.pt"
DATA_DIR = Path(os.getenv("SHOESENSE_DATA_DIR", str(WEBAPP_DIR / "data")))
GUARD_LOG_PATH = DATA_DIR / "guard_log.json"

CLASS_LABELS = ["berantakan", "tidak_berantakan"]
DISPLAY_LABELS = {
    "berantakan": "Berantakan",
    "tidak_berantakan": "Rapi",
}
MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB
MAX_IMAGE_SIDE = 1600
BLUR_SHARPNESS_THRESHOLD = 45.0

# Pure YOLO object detection (Stage-1 person + shoe bounding boxes)
PERSON_CONF_DEFAULT = 0.35
SHOE_CONF_DEFAULT = 0.25
DETECTION_MAX_SHOES = 40
DETECTION_MAX_PERSONS = 6
PERSON_CROP_LIMIT = 1
SHOE_DETECT_IMGSZ = 640

MODEL_REGISTRY = {
    "pure_yolo_v2": {
        "key": "pure_yolo_v2",
        "kind": "yolo",
        "name": "Pure YOLO v2 (ESP32 & Malam-Ready)",
        "short_name": "Pure YOLO v2",
        "architecture": "End-to-End YOLOv8n-cls · Multi-Skenario ESP32 + Malam",
        "weights_path": PURE_YOLO_V2_PATH,
        "holdout_orig": 100.0,
        "holdout_lowres": 100.0,
        "holdout_esp32": 100.0,
        "holdout_night": 100.0,
        "holdout_esp32_night": 97.22,
        "dataset_size": 948,
    },
    "model21_ml": {
        "key": "model21_ml",
        "kind": "ml",
        "name": "Model 2.1 ML (SVM RBF)",
        "short_name": "Model 2.1 ML",
        "architecture": "YOLOv8 Deep Embeddings + SVM RBF · Multi-Skenario ESP32 + Malam",
        "extractor_path": EXTRACTOR_PATH,
        "classifier_path": MODEL21_ML_PATH,
        "holdout_orig": 100.0,
        "holdout_lowres": 100.0,
        "holdout_esp32": 100.0,
        "holdout_night": 91.67,
        "holdout_esp32_night": 83.33,
        "dataset_size": 948,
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
    "name": "Pure YOLO v2 (ESP32 & Malam-Ready)",
    "architecture": "End-to-End YOLOv8n-cls · Multi-Skenario ESP32 + Malam",
    "extractor": "End-to-End YOLOv8n-cls (fine-tuned 948 citra multi-skenario + malam)",
    "classifier": "YOLOv8n-cls / SVM RBF / LogisticRegression",
    "classes": CLASS_LABELS,
    "cv_accuracy": 89.32,
    "holdout_accuracy": 100.0,
    "holdout_esp32_accuracy": 100.0,
    "holdout_night_accuracy": 100.0,
    "model_size_kb": 2894.0,
    "dataset_size": 948,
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


def _read_upload_with_jpeg(raw: bytes) -> tuple[Image.Image, bytes]:
    """Decode upload bytes and avoid redundant JPEG re-encoding when already clean & compact."""
    if len(raw) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Ukuran gambar melebihi 10 MB.")

    try:
        opened = Image.open(io.BytesIO(raw))
        orig_format = (opened.format or "").upper()
        exif_orientation = 1
        try:
            exif_orientation = int(opened.getexif().get(274, 1))
        except Exception:
            exif_orientation = 1
        orig_mode = opened.mode
        orig_size = opened.size

        image = ImageOps.exif_transpose(opened).convert("RGB")
    except Exception as exc:
        raise HTTPException(status_code=400, detail="File tidak dikenali sebagai gambar.") from exc

    needs_resize = max(image.width, image.height) > MAX_IMAGE_SIDE
    if needs_resize:
        image.thumbnail((MAX_IMAGE_SIDE, MAX_IMAGE_SIDE), Image.Resampling.LANCZOS)

    can_reuse_raw = (
        orig_format == "JPEG"
        and orig_mode == "RGB"
        and exif_orientation == 1
        and not needs_resize
        and orig_size == image.size
    )
    jpeg_bytes = raw if can_reuse_raw else _encode_jpeg(image)
    return image, jpeg_bytes


def _read_upload(raw: bytes) -> Image.Image:
    image, _ = _read_upload_with_jpeg(raw)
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


def _load_shoe_detector() -> object:
    """Lazy-load the pure YOLOv8n shoe detector (single class: shoes)."""
    global _model_error
    cache_key = "detector:shoe"

    with _model_lock:
        if cache_key in _models:
            return _models[cache_key]
        try:
            from ultralytics import YOLO

            weights = SHOE_DETECTOR_PATH
            if not weights.exists():
                raise RuntimeError(
                    f"File detector sepatu tidak ditemukan: {weights}. "
                    "Pastikan webapp/models/shoe_yolov8n.pt tersedia."
                )
            _models[cache_key] = YOLO(str(weights))
            _model_error = None
            return _models[cache_key]
        except Exception as exc:  # pragma: no cover - depends on environment
            _model_error = str(exc)
            raise RuntimeError(f"Gagal memuat detektor sepatu (YOLO): {exc}") from exc


def _iou_xyxy(a: list[float], b: list[float]) -> float:
    """Intersection-over-union for two [x1, y1, x2, y2] boxes."""
    inter_x1 = max(a[0], b[0])
    inter_y1 = max(a[1], b[1])
    inter_x2 = min(a[2], b[2])
    inter_y2 = min(a[3], b[3])
    inter_w = max(0.0, inter_x2 - inter_x1)
    inter_h = max(0.0, inter_y2 - inter_y1)
    inter = inter_w * inter_h
    if inter <= 0:
        return 0.0
    area_a = max(0.0, a[2] - a[0]) * max(0.0, a[3] - a[1])
    area_b = max(0.0, b[2] - b[0]) * max(0.0, b[3] - b[1])
    union = area_a + area_b - inter
    return inter / union if union > 0 else 0.0


def _nms_boxes(boxes: list[list[float]], iou_threshold: float = 0.45) -> list[list[float]]:
    """Greedy non-maximum suppression: boxes are [x1, y1, x2, y2, conf]."""
    ordered = sorted(boxes, key=lambda item: item[4], reverse=True)
    kept: list[list[float]] = []
    for candidate in ordered:
        if all(_iou_xyxy(candidate, existing) < iou_threshold for existing in kept):
            kept.append(candidate)
    return kept


def _tensor_to_numpy(value) -> np.ndarray:
    return value.cpu().numpy() if hasattr(value, "cpu") else np.asarray(value)


def _group_shoe_boxes(
    shoe_boxes: list[list[float]],
    width: int,
    height: int,
) -> list[tuple[float, float, float, float, float, int]]:
    """Cluster nearby or same-row individual shoe detections into group boxes.

    For example, 2 shoes on the left merge into one box ("2 Sepatu") while 10 shoes
    lined up on the right merge into their own box ("10 Sepatu").
    """
    n = len(shoe_boxes)
    if n == 0:
        return []
    if n == 1:
        x1, y1, x2, y2, score = shoe_boxes[0]
        return [(x1, y1, x2, y2, score, 1)]

    parent = list(range(n))

    def _find(idx: int) -> int:
        while parent[idx] != idx:
            parent[idx] = parent[parent[idx]]
            idx = parent[idx]
        return idx

    def _union(a_idx: int, b_idx: int) -> None:
        ra, rb = _find(a_idx), _find(b_idx)
        if ra != rb:
            parent[rb] = ra

    for i in range(n):
        ax1, ay1, ax2, ay2, _ = shoe_boxes[i]
        aw = max(1.0, ax2 - ax1)
        ah = max(1.0, ay2 - ay1)
        acy = (ay1 + ay2) * 0.5
        for j in range(i + 1, n):
            bx1, by1, bx2, by2, _ = shoe_boxes[j]
            bw = max(1.0, bx2 - bx1)
            bh = max(1.0, by2 - by1)
            bcy = (by1 + by2) * 0.5

            dx = max(0.0, max(ax1, bx1) - min(ax2, bx2))
            dy = max(0.0, max(ay1, by1) - min(ay2, by2))
            ref_w = max(aw, bw)
            ref_h = max(ah, bh)

            overlapping = dx <= min(aw, bw) * 0.25 and dy <= min(ah, bh) * 0.25
            same_row_adjacent = (
                dx <= max(ref_w * 1.05, width * 0.055)
                and abs(acy - bcy) <= max(ref_h * 0.75, height * 0.055)
                and dy <= max(ref_h * 0.45, height * 0.035)
            )
            if overlapping or same_row_adjacent:
                _union(i, j)

    clusters: dict[int, list[list[float]]] = {}
    for idx, box in enumerate(shoe_boxes):
        clusters.setdefault(_find(idx), []).append(box)

    grouped: list[tuple[float, float, float, float, float, int]] = []
    for members in clusters.values():
        gx1 = min(b[0] for b in members)
        gy1 = min(b[1] for b in members)
        gx2 = max(b[2] for b in members)
        gy2 = max(b[3] for b in members)
        avg_conf = sum(b[4] for b in members) / len(members)
        grouped.append((gx1, gy1, gx2, gy2, avg_conf, len(members)))

    grouped.sort(key=lambda item: (item[1], item[0]))
    return grouped


def _prepare_detection_image(image: Image.Image) -> Image.Image:
    """Apply lightweight brightness/gamma lift only on dark frames for Stage-1 YOLO boxes."""
    probe = image.convert("L")
    probe.thumbnail((64, 64), Image.Resampling.BILINEAR)
    mean_luma = float(np.asarray(probe, dtype=np.float32).mean())
    if mean_luma >= 75.0:
        return image
    arr = np.asarray(image, dtype=np.float32) / 255.0
    lifted = np.power(np.clip(arr, 0.0, 1.0), 0.65) * 255.0
    out = Image.fromarray(np.clip(lifted, 0, 255).astype(np.uint8), mode="RGB")
    return ImageEnhance.Contrast(out).enhance(1.12)


def _detect_objects(
    image: Image.Image,
    conf: float = PERSON_CONF_DEFAULT,
    shoe_conf: float = SHOE_CONF_DEFAULT,
    include_shoes: bool = True,
    include_person_crops: bool = True,
) -> dict:
    """Pure YOLO detection of people + grouped shoe boxes in one pass."""
    started = time.perf_counter()
    person_detector = _load_person_detector()
    safe_conf = max(0.15, min(0.9, float(conf)))
    safe_shoe_conf = max(0.10, min(0.9, float(shoe_conf)))
    det_image = _prepare_detection_image(image)

    width = max(1, image.width)
    height = max(1, image.height)

    person_res = person_detector.predict(
        source=det_image,
        classes=[0],
        conf=safe_conf,
        imgsz=320,
        max_det=DETECTION_MAX_PERSONS,
        verbose=False,
    )[0]

    person_boxes: list[list[float]] = []
    if getattr(person_res, "boxes", None) is not None and len(person_res.boxes) > 0:
        xyxy = _tensor_to_numpy(person_res.boxes.xyxy)
        scores = _tensor_to_numpy(person_res.boxes.conf)
        for coords, score in zip(xyxy, scores):
            x1, y1, x2, y2 = [float(v) for v in coords]
            person_boxes.append([x1, y1, x2, y2, float(score)])

    shoe_boxes: list[list[float]] = []
    grouped_shoes: list[tuple[float, float, float, float, float, int]] = []
    shoe_error: Optional[str] = None
    if include_shoes:
        try:
            shoe_detector = _load_shoe_detector()

            def _collect(
                source_image: Image.Image,
                offset_x: float = 0.0,
                offset_y: float = 0.0,
                imgsz: int = SHOE_DETECT_IMGSZ,
            ) -> None:
                res = shoe_detector.predict(
                    source=source_image,
                    conf=safe_shoe_conf,
                    imgsz=imgsz,
                    max_det=DETECTION_MAX_SHOES,
                    verbose=False,
                )[0]
                if getattr(res, "boxes", None) is None or len(res.boxes) == 0:
                    return
                local_xyxy = _tensor_to_numpy(res.boxes.xyxy)
                local_scores = _tensor_to_numpy(res.boxes.conf)
                for coords, score in zip(local_xyxy, local_scores):
                    x1, y1, x2, y2 = [float(v) for v in coords]
                    shoe_boxes.append(
                        [
                            x1 + offset_x,
                            y1 + offset_y,
                            x2 + offset_x,
                            y2 + offset_y,
                            float(score),
                        ]
                    )

            # 1) Whole frame (detects shoes on the rack / floor).
            _collect(det_image, imgsz=SHOE_DETECT_IMGSZ)

            # 2) Optional person crop fallback when a person is visible and few shoes found.
            if include_person_crops and person_boxes:
                for px1, py1, px2, py2, _score in person_boxes[:PERSON_CROP_LIMIT]:
                    pad_x = max(8.0, (px2 - px1) * 0.12)
                    pad_y = max(8.0, (py2 - py1) * 0.08)
                    crop_x1 = max(0.0, px1 - pad_x)
                    crop_y1 = max(0.0, py1 - pad_y)
                    crop_x2 = min(float(width), px2 + pad_x)
                    crop_y2 = min(float(height), py2 + pad_y)
                    if crop_x2 - crop_x1 < 24 or crop_y2 - crop_y1 < 24:
                        continue
                    crop = det_image.crop((int(crop_x1), int(crop_y1), int(crop_x2), int(crop_y2)))
                    _collect(crop, crop_x1, crop_y1, imgsz=320)

            shoe_boxes = _nms_boxes(shoe_boxes)[:DETECTION_MAX_SHOES]
            grouped_shoes = _group_shoe_boxes(shoe_boxes, width, height)
        except Exception as exc:  # shoe weights missing/corrupt -> keep person boxes
            shoe_error = str(exc)

    def _normalized(
        x1: float,
        y1: float,
        x2: float,
        y2: float,
        score: float,
        obj_class: str,
        label: str,
        count: int = 1,
    ) -> dict:
        return {
            "x1": round(max(0.0, min(1.0, x1 / width)), 4),
            "y1": round(max(0.0, min(1.0, y1 / height)), 4),
            "x2": round(max(0.0, min(1.0, x2 / width)), 4),
            "y2": round(max(0.0, min(1.0, y2 / height)), 4),
            "conf": round(float(score) * 100, 1),
            "class": obj_class,
            "label": label,
            "count": count,
        }

    boxes_out = [_normalized(*box, "person", "Orang") for box in person_boxes]
    boxes_out += [
        _normalized(
            gx1,
            gy1,
            gx2,
            gy2,
            score,
            "shoe",
            f"{count} Sepatu" if count > 1 else "Sepatu",
            count=count,
        )
        for gx1, gy1, gx2, gy2, score, count in grouped_shoes
    ]
    max_person_conf = max((box[4] for box in person_boxes), default=0.0)

    return {
        "person_detected": len(person_boxes) > 0,
        "person_count": len(person_boxes),
        "shoe_count": len(shoe_boxes),
        "shoe_group_count": len(grouped_shoes),
        "max_confidence": round(max_person_conf * 100, 1),
        "boxes": boxes_out,
        "detection_engine": "Pure YOLO (YOLOv8n person + YOLOv8n shoe group)",
        "shoe_error": shoe_error,
        "detect_latency_ms": round((time.perf_counter() - started) * 1000, 1),
    }


def _detect_persons(image: Image.Image, conf: float = PERSON_CONF_DEFAULT) -> dict:
    """Backward-compatible helper: person-only detection summary."""
    return _detect_objects(image, conf=conf, include_shoes=False)


def _annotation_font(size: int) -> ImageFont.ImageFont:
    for candidate in ("segoeui.ttf", "arial.ttf", "DejaVuSans.ttf"):
        try:
            return ImageFont.truetype(candidate, size)
        except Exception:
            continue
    return ImageFont.load_default()


def _annotate_detection(image: Image.Image, detection: dict) -> bytes:
    """Draw person + shoe bounding boxes on a copy of the image (JPEG bytes)."""
    canvas = image.convert("RGB").copy()
    boxes = detection.get("boxes") or []
    if not boxes:
        return _encode_jpeg(canvas)

    draw = ImageDraw.Draw(canvas)
    base_side = min(canvas.width, canvas.height)
    font = _annotation_font(max(12, min(28, round(base_side * 0.045))))
    stroke = max(2, round(base_side * 0.005))
    palette = {
        "person": ((245, 158, 11), (17, 24, 39)),
        "shoe": ((34, 211, 238), (8, 47, 73)),
    }

    for box in boxes:
        x1 = box["x1"] * canvas.width
        y1 = box["y1"] * canvas.height
        x2 = box["x2"] * canvas.width
        y2 = box["y2"] * canvas.height
        color, text_color = palette.get(box.get("class"), palette["shoe"])
        draw.rectangle([x1, y1, x2, y2], outline=color, width=stroke)

        label = f"{box.get('label', 'Objek')} {box.get('conf', 0)}%"
        try:
            text_box = draw.textbbox((0, 0), label, font=font)
            text_w = text_box[2] - text_box[0]
            text_h = text_box[3] - text_box[1]
        except Exception:
            text_w, text_h = len(label) * 7, 12
        pad = 4
        tag_y = max(0.0, y1 - text_h - pad * 2)
        draw.rectangle([x1, tag_y, x1 + text_w + pad * 2, tag_y + text_h + pad * 2], fill=color)
        draw.text((x1 + pad, tag_y + pad - 1), label, fill=text_color, font=font)

    return _encode_jpeg(canvas)


def _jpeg_data_url(jpeg_bytes: bytes) -> str:
    return "data:image/jpeg;base64," + base64.b64encode(jpeg_bytes).decode("ascii")



# ---------------------------------------------------------------------------
# ESP32-CAM state, persistent guard log, & custom alert audio helpers
# ---------------------------------------------------------------------------

ESP32_API_KEY = os.getenv("ESP32_API_KEY", "").strip()
ESP32_ONLINE_TTL_SEC = 35.0
ESP32_HISTORY_LIMIT = 500
ESP32_LIVE_FRAME_TTL_SEC = 1.5
ESP32_LED_RESEND_SEC = 10.0

_esp32_lock = Lock()
_esp32_capture_seq = 0
_esp32_guard_frame_seq = 0
_esp32_guard_frame_bytes: bytes | None = None
_esp32_global_trigger = False
_esp32_devices: dict[str, dict] = {}
_esp32_latest: dict | None = None
_esp32_history: deque[dict] = deque(maxlen=ESP32_HISTORY_LIMIT)
_esp32_live_frames: dict[str, dict] = {}
_esp32_last_led: dict[str, tuple[str, float]] = {}
_capture_images: dict[int, dict[str, bytes]] = {}
_capture_order: deque[int] = deque()
CAPTURE_IMAGE_LIMIT = 40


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


_log_write_lock = Lock()


def _write_guard_log_snapshot(snapshot: list[dict]) -> None:
    with _log_write_lock:
        try:
            _ensure_data_dir()
            tmp_path = GUARD_LOG_PATH.with_suffix(".tmp")
            tmp_path.write_text(
                json.dumps(snapshot, ensure_ascii=False, separators=(",", ":")),
                encoding="utf-8",
            )
            tmp_path.replace(GUARD_LOG_PATH)
        except Exception:
            pass


def _save_guard_log_locked() -> None:
    """Persist capture history asynchronously (call while holding _esp32_lock)."""
    snapshot = list(_esp32_history)
    Thread(target=_write_guard_log_snapshot, args=(snapshot,), name="shoesense-log-save", daemon=True).start()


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


def _record_capture(
    *,
    source: str,
    device_id: str,
    image: Image.Image,
    result: dict,
    detection: dict,
    trigger: str,
    annotated_jpeg: bytes | None = None,
) -> dict:
    """Store one analyzed capture (webcam or ESP32) + update shared history/stats."""
    global _esp32_capture_seq, _esp32_latest

    now_iso = datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")
    pred_key = result["prediction"]["key"]
    is_messy = pred_key == "berantakan"
    raw_jpeg = _encode_jpeg(image)
    annotated_bytes = annotated_jpeg or _annotate_detection(image, detection)

    with _esp32_lock:
        _esp32_capture_seq += 1
        capture_id = _esp32_capture_seq
        if source == "esp32" and device_id in _esp32_devices:
            _esp32_devices[device_id]["capture_count"] += 1

        payload = {
            "capture_id": capture_id,
            "source": source,
            "device_id": device_id,
            "timestamp": now_iso,
            "trigger": trigger,
            "is_messy": is_messy,
            "label": pred_key,
            "label_display": result["prediction"]["label"],
            "image_url": f"/api/capture/{capture_id}/image?v={capture_id}",
            "annotated_image_url": f"/api/capture/{capture_id}/annotated?v={capture_id}",
            "image_size_bytes": len(raw_jpeg),
            "detection": detection,
            **result,
        }

        _capture_images[capture_id] = {"raw": raw_jpeg, "annotated": annotated_bytes}
        _capture_order.append(capture_id)
        while len(_capture_order) > CAPTURE_IMAGE_LIMIT:
            stale_id = _capture_order.popleft()
            _capture_images.pop(stale_id, None)

        _esp32_latest = {
            "capture_id": capture_id,
            "source": source,
            "device_id": device_id,
            "timestamp": now_iso,
            "image_bytes": raw_jpeg,
            "annotated_bytes": annotated_bytes,
            "image_size_bytes": len(raw_jpeg),
            "result": result,
            "detection": detection,
        }
        _esp32_history.appendleft(
            {
                "capture_id": capture_id,
                "source": source,
                "device_id": device_id,
                "timestamp": now_iso,
                "trigger": trigger,
                "model_key": result["model"]["key"],
                "label": pred_key,
                "label_display": result["prediction"]["label"],
                "is_messy": is_messy,
                "confidence": result["confidence"],
                "latency_ms": result["latency_ms"],
                "person_count": detection.get("person_count", 0),
                "shoe_count": detection.get("shoe_count", 0),
            }
        )
        _save_guard_log_locked()
        payload["stats"] = _compute_daily_stats(list(_esp32_history))

    return payload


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


def _encode_jpeg(image: Image.Image, quality: int = 82) -> bytes:
    buf = io.BytesIO()
    image.save(buf, format="JPEG", quality=quality)
    return buf.getvalue()


def _cache_live_frame(base_url: str, jpeg_bytes: bytes, device_id: Optional[str] = None) -> None:
    with _esp32_lock:
        _esp32_live_frames[base_url] = {"bytes": jpeg_bytes, "ts": time.monotonic(), "device_id": device_id}


def _get_fresh_live_frame(base_url: str, max_age: float = ESP32_LIVE_FRAME_TTL_SEC) -> Optional[tuple[bytes, Optional[str]]]:
    with _esp32_lock:
        entry = _esp32_live_frames.get(base_url)
        if not entry or (time.monotonic() - float(entry["ts"])) > max_age:
            return None
        return entry["bytes"], entry.get("device_id")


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

def _prewarm_detectors() -> None:
    """Load and warm up YOLO detectors + default classifier so requests have no cold-start lag."""
    dummy = Image.new("RGB", (64, 64), (32, 32, 32))
    try:
        person = _load_person_detector()
        person.predict(source=dummy, classes=[0], imgsz=224, verbose=False)
    except Exception as exc:  # pragma: no cover - warmup is best effort
        print(f"[warmup] Gagal memuat detektor person: {exc}")
    try:
        shoe = _load_shoe_detector()
        shoe.predict(source=dummy, imgsz=224, verbose=False)
    except Exception as exc:  # pragma: no cover - warmup is best effort
        print(f"[warmup] Gagal memuat detektor shoe: {exc}")
    try:
        _predict(dummy, model_key=_default_model_key())
    except Exception as exc:  # pragma: no cover - warmup is best effort
        print(f"[warmup] Gagal memuat model klasifikasi default: {exc}")


@asynccontextmanager
async def _lifespan(_app: FastAPI):
    Thread(target=_prewarm_detectors, name="shoesense-warmup", daemon=True).start()
    yield


app = FastAPI(title="ShoeSense - Model 2.0 API", version="2.1.0", lifespan=_lifespan)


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
        "shoe_detector_exists": SHOE_DETECTOR_PATH.exists(),
        "server_lan_ip": _detect_lan_ip(),
        "esp32_devices_online": sum(1 for d in devices if d["online"]),
    }


@app.get("/api/info")
def info() -> dict:
    return {
        **MODEL_INFO,
        "default_model": _default_model_key(),
        "available_models": _list_available_models(),
        "detection": {
            "engine": "Pure YOLO (Ultralytics)",
            "person_model": "YOLOv8n COCO (person)",
            "shoe_model": "YOLOv8n shoe detector (shoes)",
            "person_weights": "webapp/models/yolov8n.pt",
            "shoe_weights": "webapp/models/shoe_yolov8n.pt",
        },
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
async def predict(file: UploadFile = File(...), model: Optional[str] = None, conf: float = PERSON_CONF_DEFAULT) -> dict:
    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="File gambar kosong.")
    image = await run_in_threadpool(_read_upload, raw)
    try:
        result = await run_in_threadpool(_predict, image, model)
        detection = await run_in_threadpool(_detect_objects, image, conf=conf, include_person_crops=False)
    except HTTPException:
        raise
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - inference guard
        raise HTTPException(status_code=500, detail=f"Inferensi gagal: {exc}") from exc
    return {
        **result,
        "detection": detection,
        "annotated_image": _jpeg_data_url(_annotate_detection(image, detection)),
    }

@app.get("/api/capture/{capture_id}/image")
def capture_image(capture_id: int) -> Response:
    """Serve the raw JPEG of a recorded capture (webcam or ESP32)."""
    with _esp32_lock:
        stored = _capture_images.get(capture_id)
        if stored is None:
            raise HTTPException(status_code=404, detail="Capture tidak ditemukan atau sudah kedaluwarsa.")
        image_bytes = stored["raw"]

    return Response(content=image_bytes, media_type="image/jpeg", headers={"Cache-Control": "no-store"})


@app.get("/api/capture/{capture_id}/annotated")
def capture_annotated(capture_id: int) -> Response:
    """Serve the annotated JPEG (person + shoe boxes) of a recorded capture."""
    with _esp32_lock:
        stored = _capture_images.get(capture_id)
        if stored is None:
            raise HTTPException(status_code=404, detail="Capture tidak ditemukan atau sudah kedaluwarsa.")
        image_bytes = stored["annotated"]

    return Response(content=image_bytes, media_type="image/jpeg", headers={"Cache-Control": "no-store"})


# ---------------------------------------------------------------------------
# ESP32-CAM endpoints
# ---------------------------------------------------------------------------


@app.post("/api/esp32/predict")
async def esp32_predict(request: Request) -> dict:
    """Accept raw JPEG body or multipart upload from ESP32 and run inference."""
    _verify_esp32_key(request)
    raw = await _extract_esp32_raw_image(request)
    if not raw:
        raise HTTPException(status_code=400, detail="Payload gambar dari ESP32 kosong.")
    image, _normalized_jpeg = await run_in_threadpool(_read_upload_with_jpeg, raw)
    model_key = request.query_params.get("model") or request.headers.get("x-model")
    try:
        result = await run_in_threadpool(_predict, image, model_key)
        detection = await run_in_threadpool(_detect_objects, image)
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
    client_ip = request.headers.get("x-device-ip") or (request.client.host if request.client else None)
    rssi = _parse_optional_int(request.headers.get("x-wifi-rssi") or request.query_params.get("rssi"))
    board = (request.headers.get("x-board") or request.query_params.get("board") or "").strip()[:64] or None
    _touch_esp32_device(device_id, ip=client_ip, rssi=rssi, board=board, clear_trigger=True)
    payload = _record_capture(
        source="esp32",
        device_id=device_id,
        image=image,
        result=result,
        detection=detection,
        trigger="push",
    )
    return {**payload, "device_id": device_id}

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
                "source": _esp32_latest.get("source", "esp32"),
                "device_id": _esp32_latest["device_id"],
                "timestamp": _esp32_latest["timestamp"],
                "image_size_bytes": _esp32_latest["image_size_bytes"],
                "image_url": f"/api/esp32/latest/image?v={_esp32_latest['capture_id']}",
                "annotated_image_url": f"/api/capture/{_esp32_latest['capture_id']}/annotated",
                "detection": _esp32_latest.get("detection"),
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
ESP32_DEFAULT_STREAM_PORT = 81
MJPEG_BOUNDARY = b"frame"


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


def _make_mjpeg_part(jpeg_bytes: bytes) -> bytes:
    return (
        b"--" + MJPEG_BOUNDARY + b"\r\n"
        b"Content-Type: image/jpeg\r\n"
        b"Content-Length: " + str(len(jpeg_bytes)).encode("ascii") + b"\r\n\r\n"
        + jpeg_bytes + b"\r\n"
    )


def _iter_native_mjpeg(base_url: str, stream_port: int) -> Iterator[bytes]:
    """Relay native ESP32 port-81 MJPEG stream while caching the latest JPEG in RAM."""
    parsed = urllib.parse.urlparse(base_url)
    host = parsed.hostname or ""
    conn_cls = http.client.HTTPSConnection if parsed.scheme == "https" else http.client.HTTPConnection
    conn = conn_cls(host, stream_port, timeout=3.0)
    try:
        conn.request("GET", "/stream", headers={"User-Agent": "ShoeSense-FastAPI/2.1"})
        resp = conn.getresponse()
        if resp.status != 200:
            return

        device_id = resp.getheader("X-Device-Id") or host
        buf = bytearray()
        while True:
            chunk = resp.read(8192)
            if not chunk:
                break
            buf.extend(chunk)

            # Extract complete JPEG frames (SOI 0xFFD8 .. EOI 0xFFD9)
            while True:
                start = buf.find(b"\xff\xd8")
                if start < 0:
                    if len(buf) > 2:
                        del buf[:-2]
                    break
                if start > 0:
                    del buf[:start]
                end = buf.find(b"\xff\xd9", 2)
                if end < 0:
                    if len(buf) > 512 * 1024:
                        buf.clear()
                    break

                frame = bytes(buf[: end + 2])
                del buf[: end + 2]
                _cache_live_frame(base_url, frame, device_id=device_id)
                yield _make_mjpeg_part(frame)
    finally:
        conn.close()


def _iter_snapshot_mjpeg(base_url: str) -> Iterator[bytes]:
    """Fallback lightweight MJPEG relay for legacy ESP32 firmware without port-81 /stream."""
    parsed = urllib.parse.urlparse(base_url)
    host = parsed.hostname or ""
    port = parsed.port or (443 if parsed.scheme == "https" else 80)
    conn_cls = http.client.HTTPSConnection if parsed.scheme == "https" else http.client.HTTPConnection
    conn: Optional[http.client.HTTPConnection] = None
    consecutive_errors = 0

    try:
        while consecutive_errors < 5:
            try:
                if conn is None:
                    conn = conn_cls(host, port, timeout=4.0)
                conn.request(
                    "GET",
                    "/capture",
                    headers={"User-Agent": "ShoeSense-FastAPI/2.1", "Connection": "keep-alive"},
                )
                resp = conn.getresponse()
                data = resp.read()
                if resp.status == 200 and data:
                    consecutive_errors = 0
                    device_id = resp.getheader("X-Device-Id") or host
                    _cache_live_frame(base_url, data, device_id=device_id)
                    yield _make_mjpeg_part(data)
                else:
                    consecutive_errors += 1
                    conn.close()
                    conn = None
            except Exception:
                consecutive_errors += 1
                if conn is not None:
                    try:
                        conn.close()
                    except Exception:
                        pass
                    conn = None
                time.sleep(0.2)
                continue

            time.sleep(0.04)
    finally:
        if conn is not None:
            try:
                conn.close()
            except Exception:
                pass


def _esp32_mjpeg_generator(base_url: str, stream_port: int = ESP32_DEFAULT_STREAM_PORT) -> Iterator[bytes]:
    """Try native ESP32 MJPEG stream first, transparently fall back to fast /capture loop."""
    yielded_any = False
    try:
        for part in _iter_native_mjpeg(base_url, stream_port):
            yielded_any = True
            yield part
    except (GeneratorExit, BrokenPipeError, ConnectionResetError):
        return
    except Exception:
        pass

    if not yielded_any:
        try:
            yield from _iter_snapshot_mjpeg(base_url)
        except (GeneratorExit, BrokenPipeError, ConnectionResetError):
            return


def _notify_esp32_led(base_url: str, is_messy: bool) -> None:
    """Send non-blocking LED update to ESP32, deduplicating identical states within 10s."""
    led_state = "messy" if is_messy else "clean"
    now = time.monotonic()
    with _esp32_lock:
        prev = _esp32_last_led.get(base_url)
        if prev and prev[0] == led_state and (now - prev[1]) < ESP32_LED_RESEND_SEC:
            return
        _esp32_last_led[base_url] = (led_state, now)

    try:
        _http_get_bytes(f"{base_url}/led?state={led_state}", timeout=1.2)
    except Exception:
        with _esp32_lock:
            _esp32_last_led.pop(base_url, None)


@app.get("/api/esp32/camera/stream")
def esp32_camera_stream(url: str, stream_port: int = ESP32_DEFAULT_STREAM_PORT) -> StreamingResponse:
    """Proxy the ESP32 MJPEG stream, falling back to repeated snapshots."""
    base_url = _normalize_esp32_url(url)
    safe_port = stream_port if 1 <= stream_port <= 65535 else ESP32_DEFAULT_STREAM_PORT
    return StreamingResponse(
        _esp32_mjpeg_generator(base_url, safe_port),
        media_type=f"multipart/x-mixed-replace; boundary={MJPEG_BOUNDARY.decode('ascii')}",
        headers={"Cache-Control": "no-store, no-cache, must-revalidate", "X-Accel-Buffering": "no"},
    )


@app.get("/api/esp32/camera/snapshot")
def esp32_camera_snapshot(url: str) -> Response:
    """Proxy a fresh JPEG, reusing a recent frame from the live stream when possible."""
    base_url = _normalize_esp32_url(url)
    cached = _get_fresh_live_frame(base_url, max_age=0.6)
    if cached is not None:
        raw = cached[0]
    else:
        try:
            raw, _ = _http_get_bytes(f"{base_url}/capture", timeout=6.0)
        except Exception as exc:
            raise HTTPException(
                status_code=502,
                detail=f"Gagal mengambil foto dari ESP32 ({base_url}): {exc}",
            ) from exc
    if not raw:
        raise HTTPException(status_code=502, detail="ESP32 mengembalikan gambar kosong.")
    return Response(content=raw, media_type="image/jpeg", headers={"Cache-Control": "no-store"})


@app.post("/api/esp32/camera/analyze")
async def esp32_camera_analyze(
    request: Request,
    background_tasks: BackgroundTasks,
    url: Optional[str] = None,
) -> dict:
    """Analyze the freshest available frame without blocking the event loop."""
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
    prefer_live = bool(body.get("prefer_live", True))
    trigger_mode = str(body.get("trigger") or "manual").strip()[:32] or "manual"
    model_key = str(body.get("model") or request.query_params.get("model") or "").strip() or None
    conf = float(body.get("conf") or PERSON_CONF_DEFAULT)
    base_url = _normalize_esp32_url(raw_url)

    raw: bytes = b""
    device_id_hdr: Optional[str] = None
    frame_source = "capture"
    if prefer_live:
        cached = _get_fresh_live_frame(base_url, max_age=ESP32_LIVE_FRAME_TTL_SEC)
        if cached is not None:
            raw, device_id_hdr = cached
            frame_source = "live_stream"
    if not raw:
        try:
            raw, resp_headers = await run_in_threadpool(_http_get_bytes, f"{base_url}/capture", 8.0)
            device_id_hdr = resp_headers.get("x-device-id")
        except Exception as exc:
            raise HTTPException(
                status_code=502,
                detail=f"Gagal mengambil foto dari ESP32 ({base_url}): {exc}",
            ) from exc
    if not raw:
        raise HTTPException(status_code=502, detail="ESP32 mengembalikan gambar kosong.")
    image, _normalized_jpeg = await run_in_threadpool(_read_upload_with_jpeg, raw)
    try:
        result = await run_in_threadpool(_predict, image, model_key)
        detection = await run_in_threadpool(
            _detect_objects, image, conf=conf, include_person_crops=False
        )
    except HTTPException:
        raise
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - inference guard
        raise HTTPException(status_code=500, detail=f"Inferensi gagal: {exc}") from exc

    parsed_host = urllib.parse.urlparse(base_url).hostname
    device_id = (device_id_hdr or parsed_host or "esp32-s3-cam").strip()[:64]
    _touch_esp32_device(device_id, ip=parsed_host, board="ESP32-CAM (Universal)")
    payload = _record_capture(
        source="esp32",
        device_id=device_id,
        image=image,
        result=result,
        detection=detection,
        trigger=trigger_mode,
    )
    if notify_led:
        background_tasks.add_task(_notify_esp32_led, base_url, payload["is_messy"])
    return {**payload, "camera_url": base_url, "frame_source": frame_source}


# ---------------------------------------------------------------------------
# Lab Guard Mode (Pure YOLO person + shoe boxes, Stats, CSV Export, Admin Audio)
# ---------------------------------------------------------------------------


@app.post("/api/guard/person-detect")
async def guard_person_detect(file: UploadFile = File(...), conf: float = 0.35) -> dict:
    """Detect people in a webcam frame supplied by the browser."""
    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="Frame webcam kosong.")

    image = _read_upload(raw)
    try:
        detection = _detect_persons(image, conf=conf)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - inference guard
        raise HTTPException(status_code=500, detail=f"Deteksi orang gagal: {exc}") from exc

    return {
        "image": {"width": image.width, "height": image.height},
        **detection,
    }


@app.post("/api/guard/detect")
async def guard_detect(
    file: UploadFile = File(...),
    conf: float = PERSON_CONF_DEFAULT,
    shoe_conf: float = SHOE_CONF_DEFAULT,
) -> dict:
    """Pure YOLO person + shoe bounding boxes for a webcam/PC camera frame."""
    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="Frame kamera kosong.")

    image = _read_upload(raw)
    try:
        detection = _detect_objects(image, conf=conf, shoe_conf=shoe_conf)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - inference guard
        raise HTTPException(status_code=500, detail=f"Deteksi objek gagal: {exc}") from exc

    return {
        "image": {"width": image.width, "height": image.height},
        **detection,
    }


@app.post("/api/guard/analyze")
async def guard_analyze(
    file: UploadFile = File(...),
    model: Optional[str] = None,
    trigger: str = "manual",
    conf: float = PERSON_CONF_DEFAULT,
    shoe_conf: float = SHOE_CONF_DEFAULT,
) -> dict:
    """Analyze a webcam frame: Pure YOLO boxes + shoe condition classification + history."""
    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="Frame kamera kosong.")

    image = _read_upload(raw)
    trigger_mode = (trigger or "manual").strip()[:32] or "manual"

    try:
        result = _predict(image, model_key=model)
        detection = _detect_objects(image, conf=conf, shoe_conf=shoe_conf, include_person_crops=False)
    except HTTPException:
        raise
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - inference guard
        raise HTTPException(status_code=500, detail=f"Inferensi gagal: {exc}") from exc

    return _record_capture(
        source="webcam",
        device_id="webcam-pc",
        image=image,
        result=result,
        detection=detection,
        trigger=trigger_mode,
    )


@app.post("/api/esp32/guard/tick")
async def esp32_guard_tick(request: Request, url: Optional[str] = None) -> dict:
    """Pull 1 lightweight JPEG from ESP32-CAM and run Pure YOLO person + shoe detection on CPU."""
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
    conf = float(body.get("conf") or PERSON_CONF_DEFAULT)
    shoe_conf = float(body.get("shoe_conf") or SHOE_CONF_DEFAULT)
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
        detection = _detect_objects(image, conf=conf, shoe_conf=shoe_conf)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - inference guard
        raise HTTPException(status_code=500, detail=f"Deteksi objek gagal: {exc}") from exc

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
    """Test Pure YOLO person + shoe detection on an uploaded image."""
    raw = await file.read()
    image = _read_upload(raw)
    try:
        detection = _detect_objects(image, conf=conf)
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
            "source",
            "device_id",
            "trigger",
            "model_key",
            "label",
            "status_display",
            "confidence_pct",
            "person_count",
            "shoe_count",
            "latency_ms",
        ]
    )
    for it in items:
        writer.writerow(
            [
                it.get("capture_id", ""),
                it.get("timestamp", ""),
                it.get("source", "esp32"),
                it.get("device_id", ""),
                it.get("trigger", "manual"),
                it.get("model_key", ""),
                it.get("label", ""),
                it.get("label_display", ""),
                it.get("confidence", ""),
                it.get("person_count", ""),
                it.get("shoe_count", ""),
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


@app.get("/")
def index() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html", headers={"Cache-Control": "no-store"})


app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")
