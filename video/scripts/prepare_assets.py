#!/usr/bin/env python3
"""Siapkan aset publik untuk proyek Remotion.

- Salin & normalisasi dataset simulasi ke video/public/dataset/<kondisi>/img_XX.jpg
- Tulis video/src/data/datasetManifest.json (pasangan citra antar kondisi + label)
- Potong character sheet (body + 6 ekspresi) ke video/public/skit/characters/<karakter>/
"""

from __future__ import annotations

import json
import shutil
from pathlib import Path

import cv2
import numpy as np

VIDEO_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = VIDEO_ROOT.parent

CONCEPT_DIR = VIDEO_ROOT / "assets" / "concepts"
PUBLIC_DIR = VIDEO_ROOT / "public"
DATASET_SRC = REPO_ROOT / "model2.1" / "dataset_simulasi"
DATASET_OUT = PUBLIC_DIR / "dataset"
DATA_DIR = VIDEO_ROOT / "src" / "data"

CONDITIONS = {
    "orig": "val_orig",
    "lowres": "val_lowres",
    "esp32": "val_esp32",
    "night": "val_night",
    "esp32_night": "val_esp32_night",
}

SHEETS = {
    "hendrik": "ch hendrik.jpg",
    "riel": "ch riel.jpg",
    "raffi": "ch raffi.jpg",
    "pakmul": "pakmul_sheet.jpg",
}


def normalize_suffix(name: str) -> str:
    return name.split("__", 1)[1].strip() if "__" in name else name.strip()


def prepare_dataset() -> None:
    print("[dataset] menyalin citra kondisi uji ...")
    per_condition: dict[str, list[Path]] = {}
    for key, src_name in CONDITIONS.items():
        files = list((DATASET_SRC / src_name).rglob("*.jpg"))
        files.sort(key=lambda p: normalize_suffix(p.name).lower())
        per_condition[key] = files

    manifest = []
    for index, orig in enumerate(per_condition["orig"]):
        suffix = normalize_suffix(orig.name)
        lower = suffix.lower()
        if "berantakan" in lower:
            label = "berantakan"
        elif "rapi" in lower:
            label = "rapi"
        elif "kosong" in lower:
            label = "kosong"
        else:
            label = "lain"
        manifest.append({"index": index, "label": label, "name": suffix})

    for key, files in per_condition.items():
        out_dir = DATASET_OUT / key
        if out_dir.exists():
            shutil.rmtree(out_dir)
        out_dir.mkdir(parents=True, exist_ok=True)
        for index, src in enumerate(files):
            shutil.copyfile(src, out_dir / f"img_{index:02d}.jpg")
        print(f"  - {key}: {len(files)} citra")

    out_manifest = DATA_DIR / "datasetManifest.json"
    out_manifest.write_text(
        json.dumps({"count": len(manifest), "images": manifest}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"[dataset] manifest: {out_manifest}")


def remove_background(rgb: np.ndarray, diff_threshold: int = 24) -> np.ndarray:
    """Hapus latar polos terang yang tersambung ke tepi gambar (flood fill)."""
    h, w = rgb.shape[:2]
    # Warna latar: median piksel di keempat sudut.
    corners = np.concatenate(
        [
            rgb[:16, :16].reshape(-1, 3),
            rgb[:16, -16:].reshape(-1, 3),
            rgb[-16:, :16].reshape(-1, 3),
            rgb[-16:, -16:].reshape(-1, 3),
        ]
    )
    bg = np.median(corners, axis=0)
    diff = np.abs(rgb.astype(np.int16) - bg.astype(np.int16)).max(axis=2)
    candidate = (diff <= diff_threshold).astype(np.uint8)

    # Connected components dari kandidat latar; hanya yang menyentuh tepi yang dihapus.
    num, labels = cv2.connectedComponents(candidate, connectivity=4)
    border_labels = set(labels[0, :].tolist()) | set(labels[-1, :].tolist())
    border_labels |= set(labels[:, 0].tolist()) | set(labels[:, -1].tolist())
    border_labels.discard(0)

    alpha = np.full((h, w), 255, dtype=np.uint8)
    for label in border_labels:
        alpha[labels == label] = 0
    # Haluskan tepi transisi.
    alpha = cv2.GaussianBlur(alpha, (3, 3), 0)
    return alpha


def crop_sheet(name: str, filename: str) -> None:
    print(f"[sheet] {name}: {filename}")
    src = CONCEPT_DIR / filename
    bgr = cv2.imread(str(src), cv2.IMREAD_COLOR)
    if bgr is None:
        raise RuntimeError(f"Gagal membaca {src}")
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    h, w = rgb.shape[:2]
    out_dir = PUBLIC_DIR / "skit" / "characters" / name
    out_dir.mkdir(parents=True, exist_ok=True)

    # Latar polos sampel dari sudut kiri atas.
    corners = np.concatenate(
        [
            rgb[:24, :24].reshape(-1, 3),
            rgb[-24:, -24:].reshape(-1, 3),
        ]
    )
    bg = np.median(corners, axis=0)
    diff = np.abs(rgb.astype(np.int16) - bg.astype(np.int16)).max(axis=2)
    content = diff > 26

    portrait = h > w
    split_x = int(w * (0.40 if portrait else 0.46))

    # --- Full body ---
    left = rgb[:, :split_x]
    alpha = remove_background(left)
    mask = alpha > 8
    ys, xs = np.where(mask)
    if len(xs) == 0:
        raise RuntimeError(f"Body {name} tidak terdeteksi")
    pad = 10
    x0, x1 = max(0, xs.min() - pad), min(left.shape[1], xs.max() + pad)
    y0, y1 = max(0, ys.min() - pad), min(left.shape[0], ys.max() + pad)
    body = np.dstack([left[y0:y1, x0:x1], alpha[y0:y1, x0:x1]])
    body_bgra = cv2.cvtColor(body, cv2.COLOR_RGBA2BGRA)
    cv2.imwrite(str(out_dir / "body.png"), body_bgra)
    print(f"  body.png {body.shape[1]}x{body.shape[0]}")

    # --- 6 ekspresi: deteksi siluet via flood fill + connected components ---
    right = rgb[:, split_x:]
    alpha_right = remove_background(right, 22)
    num, labels, stats, centroids = cv2.connectedComponentsWithStats(
        (alpha_right > 200).astype(np.uint8), 8
    )
    comps = [
        (i, stats[i, 0], stats[i, 1], stats[i, 2], stats[i, 3], stats[i, 4], centroids[i])
        for i in range(1, num)
        if stats[i, 4] > 50_000
    ]
    if len(comps) != 6:
        raise RuntimeError(f"Ekspresi {name}: diharapkan 6 siluet, terdeteksi {len(comps)}")
    comps.sort(key=lambda item: item[6][1])
    rows_grouped = [sorted(comps[i : i + 2], key=lambda item: item[6][0]) for i in range(0, 6, 2)]
    thumbs = []
    for r, row_comps in enumerate(rows_grouped):
        for c, (label, x, y, cw, ch, _area, _centroid) in enumerate(row_comps):
            pad = 4
            x0, x1 = max(0, int(x) - pad), min(right.shape[1], int(x + cw) + pad)
            y0, y1 = max(0, int(y) - pad), min(right.shape[0], int(y + ch) + pad)
            shape_alpha = np.zeros(alpha_right.shape, dtype=np.uint8)
            shape_alpha[labels == label] = 255
            rgba = np.dstack([right, shape_alpha])[y0:y1, x0:x1]
            out_path = out_dir / f"expr_r{r+1}c{c+1}.png"
            cv2.imwrite(str(out_path), cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA))
            thumbs.append((f"r{r+1}c{c+1}", rgba))
            print(f"  expr_r{r+1}c{c+1}.png {rgba.shape[1]}x{rgba.shape[0]}")

    # Contact sheet untuk verifikasi cepat (RGBA di atas latar terang).
    preview_dir = CONCEPT_DIR / "_preview"
    preview_dir.mkdir(parents=True, exist_ok=True)
    canvas = np.full((body.shape[0] + 40, 1700, 3), 235, dtype=np.uint8)
    bh = min(body.shape[0], canvas.shape[0] - 40)
    bw = int(body.shape[1] * bh / body.shape[0])
    body_rgb = np.dstack([body[:, :, :3], body[:, :, 3:4] / 255.0])
    bshow = cv2.resize(cv2.cvtColor(body[:, :, :3], cv2.COLOR_RGB2BGR), (bw, bh)).astype(np.float32)
    ba = cv2.resize(body[:, :, 3], (bw, bh)).astype(np.float32)[:, :, None] / 255.0
    region = canvas[20 : 20 + bh, 20 : 20 + bw].astype(np.float32)
    canvas[20 : 20 + bh, 20 : 20 + bw] = (bshow * ba + region * (1 - ba)).astype(np.uint8)
    x_cursor = 20 + bw + 30
    for i, (label_txt, rgba) in enumerate(thumbs):
        th = 260
        tw = int(rgba.shape[1] * th / rgba.shape[0])
        small_rgb = cv2.resize(cv2.cvtColor(rgba[:, :, :3], cv2.COLOR_RGB2BGR), (tw, th)).astype(np.float32)
        small_a = cv2.resize(rgba[:, :, 3], (tw, th)).astype(np.float32)[:, :, None] / 255.0
        col = i % 3
        row = i // 3
        px = x_cursor + col * 310
        py = 20 + row * 300
        if px + tw < 1700:
            dst = canvas[py : py + th, px : px + tw].astype(np.float32)
            canvas[py : py + th, px : px + tw] = (small_rgb * small_a + dst * (1 - small_a)).astype(np.uint8)
    cv2.imwrite(str(preview_dir / f"sheet_check_{name}.jpg"), canvas, [cv2.IMWRITE_JPEG_QUALITY, 82])
    print(f"  preview: _preview/sheet_check_{name}.jpg")


def main() -> None:
    prepare_dataset()
    for name, filename in SHEETS.items():
        crop_sheet(name, filename)


if __name__ == "__main__":
    main()
