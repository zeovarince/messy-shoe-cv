FROM python:3.11-slim-bookworm

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    YOLO_CONFIG_DIR=/tmp/Ultralytics \
    MPLCONFIGDIR=/tmp/matplotlib \
    PORT=8087

WORKDIR /app

# System libraries needed by OpenCV and Ultralytics on slim Linux
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgl1 \
    libglib2.0-0 \
    libgomp1 \
    libsm6 \
    libxext6 \
    libxrender1 \
    && rm -rf /var/lib/apt/lists/*

# Install CPU-only PyTorch first to keep the image compact, then project requirements
COPY requirements.txt .
RUN pip install --no-cache-dir --index-url https://download.pytorch.org/whl/cpu \
    torch torchvision \
    && pip install --no-cache-dir -r requirements.txt

# Copy web application (including offline yolov8n.pt person detector), trained models, and validation sample images
COPY webapp ./webapp
COPY model2.0/yolov8n-cls.pt ./model2.0/yolov8n-cls.pt
COPY model2.0/outputs/models/best_model2_ml.pkl ./model2.0/outputs/models/best_model2_ml.pkl
COPY model2.0/dataset_yolo_cls/val ./model2.0/dataset_yolo_cls/val
COPY model2.1/outputs/models/best_model21_ml.pkl ./model2.1/outputs/models/best_model21_ml.pkl
COPY model2.1/outputs/models/pure_yolo_v2_best.pt ./model2.1/outputs/models/pure_yolo_v2_best.pt

RUN mkdir -p /app/webapp/data

EXPOSE 8087

HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8087/api/health', timeout=5)" || exit 1

CMD ["sh", "-c", "uvicorn webapp.app:app --host 0.0.0.0 --port ${PORT:-8087}"]
