"""FastAPI backend for the Messy Shoe CV web UI.

Model 2.0 = YOLOv8n-cls deep embeddings + Logistic Regression.
Run from the project root:

    python -m uvicorn webapp.app:app --reload --port 8000
"""

from __future__ import annotations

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
# ESP32-CAM state & helpers
# ---------------------------------------------------------------------------

ESP32_API_KEY = os.getenv("ESP32_API_KEY", "").strip()
ESP32_ONLINE_TTL_SEC = 35.0
ESP32_HISTORY_LIMIT = 20

_esp32_lock = Lock()
_esp32_capture_seq = 0
_esp32_global_trigger = False
_esp32_devices: dict[str, dict] = {}
_esp32_latest: dict | None = None
_esp32_history: deque[dict] = deque(maxlen=ESP32_HISTORY_LIMIT)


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
    ready = "extractor" in _models and "classifier" in _models
    with _esp32_lock:
        devices = _serialize_esp32_devices()
    return {
        "status": "ok",
        "models_loaded": ready,
        "model_error": _model_error,
        "extractor_exists": EXTRACTOR_PATH.exists(),
        "classifier_exists": CLASSIFIER_PATH.exists(),
        "server_lan_ip": _detect_lan_ip(),
        "esp32_devices_online": sum(1 for d in devices if d["online"]),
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

    try:
        result = _predict(image)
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
                "label": pred_key,
                "label_display": result["prediction"]["label"],
                "is_messy": is_messy,
                "confidence": result["confidence"],
                "latency_ms": result["latency_ms"],
            }
        )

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
        "server_port": request.url.port or 8000,
        "api_key_required": bool(ESP32_API_KEY),
        "pending_trigger": pending,
        "devices": devices,
        "latest": latest_payload,
        "history": history,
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
        result = _predict(image)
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
                "label": pred_key,
                "label_display": result["prediction"]["label"],
                "is_messy": is_messy,
                "confidence": result["confidence"],
                "latency_ms": result["latency_ms"],
            }
        )

    return {
        "capture_id": capture_id,
        "device_id": device_id,
        "camera_url": base_url,
        "timestamp": now_iso,
        "is_messy": is_messy,
        "label": pred_key,
        "label_display": result["prediction"]["label"],
        "image_url": f"/api/esp32/latest/image?v={capture_id}",
        "image_size_bytes": len(normalized_jpeg),
        **result,
    }


@app.get("/")
def index() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html")


app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")
