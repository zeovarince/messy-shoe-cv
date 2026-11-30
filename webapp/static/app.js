/* ShoeSense — frontend logic for Model 2.0 */

const els = {
  dropzone: document.getElementById("dropzone"),
  fileInput: document.getElementById("fileInput"),
  dropEmpty: document.getElementById("dropEmpty"),
  previewWrap: document.getElementById("previewWrap"),
  preview: document.getElementById("preview"),
  previewMeta: document.getElementById("previewMeta"),
  removeBtn: document.getElementById("removeBtn"),
  sampleGrid: document.getElementById("sampleGrid"),
  refreshSamples: document.getElementById("refreshSamples"),
  analyzeBtn: document.getElementById("analyzeBtn"),
  btnLabel: document.querySelector("#analyzeBtn .btn-label"),
  hint: document.getElementById("hint"),
  errorBox: document.getElementById("errorBox"),
  tabUpload: document.getElementById("tabUpload"),
  tabCamera: document.getElementById("tabCamera"),
  uploadPane: document.getElementById("uploadPane"),
  cameraPane: document.getElementById("cameraPane"),
  cameraVideo: document.getElementById("cameraVideo"),
  cameraLoading: document.getElementById("cameraLoading"),
  cameraError: document.getElementById("cameraError"),
  cameraErrorText: document.getElementById("cameraErrorText"),
  cameraControls: document.getElementById("cameraControls"),
  captureBtn: document.getElementById("captureBtn"),
  switchCameraBtn: document.getElementById("switchCameraBtn"),
  closeCameraBtn: document.getElementById("closeCameraBtn"),
  retryCameraBtn: document.getElementById("retryCameraBtn"),
  resultCard: document.getElementById("resultCard"),
  resultEmpty: document.getElementById("resultEmpty"),
  resultContent: document.getElementById("resultContent"),
  latencyBadge: document.getElementById("latencyBadge"),
  verdict: document.getElementById("verdict"),
  verdictIcon: document.getElementById("verdictIcon"),
  verdictLabel: document.getElementById("verdictLabel"),
  verdictDesc: document.getElementById("verdictDesc"),
  confidenceValue: document.getElementById("confidenceValue"),
  probBerantakan: document.getElementById("probBerantakan"),
  probRapi: document.getElementById("probRapi"),
  fillBerantakan: document.getElementById("fillBerantakan"),
  fillRapi: document.getElementById("fillRapi"),
  metaResolution: document.getElementById("metaResolution"),
  metaLatency: document.getElementById("metaLatency"),
  metaModel: document.getElementById("metaModel"),
};

const state = {
  file: null,
  previewUrl: null,
  analyzing: false,
  activeSample: null,
  samples: [],
  camera: {
    stream: null,
    starting: false,
    requestId: 0,
    devices: [],
    deviceIndex: 0,
    facingMode: "environment",
  },
};

const ICONS = {
  messy: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
      <path d="M10.3 3.6 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>`,
  clean: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="m8.2 12.3 2.6 2.6 5-5.2" />
    </svg>`,
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function showError(message) {
  els.errorBox.textContent = message;
  els.errorBox.hidden = false;
}

function clearError() {
  els.errorBox.hidden = true;
  els.errorBox.textContent = "";
}

function formatBytes(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

function formatPercent(value) {
  return `${Number(value).toFixed(2)}%`;
}

function setBusy(busy) {
  state.analyzing = busy;
  els.analyzeBtn.classList.toggle("loading", busy);
  els.analyzeBtn.disabled = busy || !state.file;
  els.btnLabel.textContent = busy ? "Menganalisis…" : "Analisis Gambar";
  els.dropzone.style.pointerEvents = busy ? "none" : "";
  els.refreshSamples.disabled = busy;
  els.tabUpload.disabled = busy;
  els.tabCamera.disabled = busy;
  els.captureBtn.disabled = busy;
}

function setSelectedFile(file, previewUrl) {
  if (state.previewUrl && state.previewUrl !== previewUrl) {
    URL.revokeObjectURL(state.previewUrl);
  }

  state.file = file;
  state.previewUrl = previewUrl;

  if (!file) {
    state.activeSample = null;
    els.preview.removeAttribute("src");
    els.previewWrap.hidden = true;
    els.dropEmpty.hidden = false;
    els.dropzone.classList.remove("has-image");
    els.hint.textContent = "Pilih gambar terlebih dahulu untuk memulai analisis.";
    els.analyzeBtn.disabled = true;
    document.querySelectorAll(".sample-item.is-active").forEach((el) => el.classList.remove("is-active"));
    return;
  }

  els.preview.src = previewUrl;
  els.previewWrap.hidden = false;
  els.dropEmpty.hidden = true;
  els.dropzone.classList.add("has-image");
  els.previewMeta.textContent = `${file.name} · ${formatBytes(file.size)}`;
  els.hint.textContent = "Gambar siap dianalisis. Klik tombol di bawah.";
  els.analyzeBtn.disabled = false;
  clearError();
}

function handleFile(file) {
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    showError("File harus berupa gambar (JPG, PNG, atau WEBP).");
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    showError("Ukuran gambar melebihi 10 MB.");
    return;
  }

  clearError();
  state.activeSample = null;
  document.querySelectorAll(".sample-item.is-active").forEach((el) => el.classList.remove("is-active"));
  setSelectedFile(file, URL.createObjectURL(file));
}

/* ------------------------------------------------------------------ */
/* Camera                                                              */
/* ------------------------------------------------------------------ */

function stopStream() {
  if (state.camera.stream) {
    state.camera.stream.getTracks().forEach((track) => track.stop());
    state.camera.stream = null;
  }
  if (els.cameraVideo.srcObject) {
    els.cameraVideo.srcObject = null;
  }
}

function stopCamera() {
  state.camera.requestId += 1;
  state.camera.starting = false;
  stopStream();
  els.cameraControls.hidden = true;
  els.cameraError.hidden = true;
  els.cameraLoading.hidden = false;
  els.cameraVideo.style.visibility = "hidden";
}

function showCameraError(message) {
  els.cameraLoading.hidden = true;
  els.cameraError.hidden = false;
  els.cameraErrorText.textContent = message;
  els.cameraControls.hidden = true;
  els.cameraVideo.style.visibility = "hidden";
}

function cameraErrorMessage(error) {
  switch (error && error.name) {
    case "CameraStartupTimeoutError":
      return "Kamera terhubung, tetapi video tidak merespons. Periksa izin kamera lalu tekan Coba Lagi.";
    case "CameraPlaybackError":
      return "Kamera terhubung, tetapi pratinjau tidak dapat diputar. Tekan Coba Lagi.";
    case "NotAllowedError":
    case "PermissionDeniedError":
      return "Akses kamera ditolak. Izinkan kamera pada pengaturan browser, lalu tekan Coba Lagi.";
    case "NotFoundError":
    case "DevicesNotFoundError":
      return "Tidak ada kamera yang terdeteksi pada perangkat ini.";
    case "NotReadableError":
    case "TrackStartError":
      return "Kamera sedang dipakai aplikasi lain. Tutup aplikasi tersebut lalu coba lagi.";
    case "OverconstrainedError":
      return "Kamera yang diminta tidak tersedia pada perangkat ini.";
    case "SecurityError":
      return "Akses kamera memerlukan HTTPS atau localhost.";
    default:
      return "Kamera tidak dapat diakses. Periksa izin browser lalu coba lagi.";
  }
}

function waitForCameraMetadata(video) {
  return new Promise((resolve, reject) => {
    if (video.readyState >= 1 && video.videoWidth > 0) {
      resolve();
      return;
    }

    const finish = (callback, value) => {
      window.clearTimeout(timeoutId);
      video.removeEventListener("loadedmetadata", onLoaded);
      video.removeEventListener("error", onError);
      callback(value);
    };
    const onLoaded = () => finish(resolve);
    const onError = () => finish(reject, new Error("Video kamera gagal dimuat."));
    const timeoutId = window.setTimeout(() => {
      const error = new Error("Video kamera tidak merespons.");
      error.name = "CameraStartupTimeoutError";
      finish(reject, error);
    }, 10000);

    video.addEventListener("loadedmetadata", onLoaded, { once: true });
    video.addEventListener("error", onError, { once: true });
  });
}

async function refreshCameraDevices() {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    state.camera.devices = devices.filter((device) => device.kind === "videoinput");

    const track = state.camera.stream?.getVideoTracks?.()?.[0];
    const activeId = track?.getSettings?.().deviceId;
    const activeIndex = state.camera.devices.findIndex((device) => device.deviceId === activeId);
    if (activeIndex >= 0) {
      state.camera.deviceIndex = activeIndex;
    }

    els.switchCameraBtn.hidden = state.camera.devices.length < 2;
  } catch {
    els.switchCameraBtn.hidden = true;
  }
}

async function startCamera() {
  if (!window.isSecureContext) {
    showCameraError("Browser hanya mengizinkan kamera melalui HTTPS atau localhost. Buka aplikasi lewat koneksi aman.");
    return;
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showCameraError("Akses kamera tidak tersedia. Gunakan browser terbaru melalui HTTPS atau localhost.");
    return;
  }
  if (state.camera.starting) return;

  const requestId = ++state.camera.requestId;
  state.camera.starting = true;
  els.cameraLoading.hidden = false;
  els.cameraError.hidden = true;
  els.cameraControls.hidden = true;
  els.cameraVideo.style.visibility = "hidden";

  try {
    stopStream();

    const videoConstraints = {
      width: { ideal: 1280 },
      height: { ideal: 960 },
    };
    const selected = state.camera.devices[state.camera.deviceIndex];

    if (selected && selected.deviceId) {
      videoConstraints.deviceId = { exact: selected.deviceId };
    } else {
      videoConstraints.facingMode = { ideal: state.camera.facingMode };
    }

    const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: videoConstraints });
    if (requestId !== state.camera.requestId || els.cameraPane.hidden) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }

    state.camera.stream = stream;
    els.cameraVideo.srcObject = stream;
    await waitForCameraMetadata(els.cameraVideo);
    await els.cameraVideo.play().catch((error) => {
      const playbackError = new Error(error.message);
      playbackError.name = "CameraPlaybackError";
      throw playbackError;
    });

    if (requestId !== state.camera.requestId || els.cameraPane.hidden) {
      stopStream();
      return;
    }

    els.cameraLoading.hidden = true;
    els.cameraVideo.style.visibility = "visible";
    els.cameraControls.hidden = false;
    await refreshCameraDevices();
  } catch (error) {
    if (requestId !== state.camera.requestId) return;
    stopStream();
    showCameraError(cameraErrorMessage(error));
  } finally {
    if (requestId === state.camera.requestId) {
      state.camera.starting = false;
    }
  }
}

async function switchCamera() {
  if (state.camera.devices.length < 2) return;
  state.camera.deviceIndex = (state.camera.deviceIndex + 1) % state.camera.devices.length;
  await startCamera();
}

function capturePhoto() {
  const video = els.cameraVideo;
  if (!video.videoWidth || !video.videoHeight) {
    showError("Kamera belum siap. Tunggu sebentar lalu coba lagi.");
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);

  canvas.toBlob(
    (blob) => {
      if (!blob) {
        showError("Gagal mengambil foto. Coba lagi.");
        return;
      }

      const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
      const file = new File([blob], `kamera-${stamp}.jpg`, { type: "image/jpeg" });

      setSourceTab("upload");
      setSelectedFile(file, URL.createObjectURL(blob));
      clearError();
    },
    "image/jpeg",
    0.92
  );
}

function setSourceTab(mode) {
  if (state.analyzing) return;

  const isCamera = mode === "camera";
  els.tabUpload.classList.toggle("is-active", !isCamera);
  els.tabCamera.classList.toggle("is-active", isCamera);
  els.tabUpload.setAttribute("aria-selected", String(!isCamera));
  els.tabCamera.setAttribute("aria-selected", String(isCamera));
  els.uploadPane.hidden = isCamera;
  els.cameraPane.hidden = !isCamera;

  if (isCamera) {
    els.analyzeBtn.disabled = true;
    els.hint.textContent = "Ambil foto rak sepatu dengan kamera, lalu tekan tombol jepret.";
    startCamera();
  } else {
    stopCamera();
    els.analyzeBtn.disabled = !state.file;
    els.hint.textContent = state.file
      ? "Gambar siap dianalisis. Klik tombol di bawah."
      : "Pilih gambar terlebih dahulu untuk memulai analisis.";
  }
}

/* ------------------------------------------------------------------ */
/* Upload interactions                                                 */
/* ------------------------------------------------------------------ */

els.dropzone.addEventListener("click", (event) => {
  if (els.dropzone.classList.contains("has-image")) return;
  if (event.target.closest("#removeBtn")) return;
  els.fileInput.click();
});

els.dropzone.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    if (!els.dropzone.classList.contains("has-image")) els.fileInput.click();
  }
});

els.fileInput.addEventListener("change", () => {
  handleFile(els.fileInput.files && els.fileInput.files[0]);
  els.fileInput.value = "";
});

["dragenter", "dragover"].forEach((type) => {
  els.dropzone.addEventListener(type, (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!state.analyzing) els.dropzone.classList.add("is-dragover");
  });
});

["dragleave", "drop"].forEach((type) => {
  els.dropzone.addEventListener(type, (event) => {
    event.preventDefault();
    event.stopPropagation();
    els.dropzone.classList.remove("is-dragover");
  });
});

els.dropzone.addEventListener("drop", (event) => {
  if (state.analyzing) return;
  const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
  handleFile(file);
});

els.removeBtn.addEventListener("click", (event) => {
  event.stopPropagation();
  if (state.analyzing) return;
  setSelectedFile(null, null);
});

/* Camera controls --------------------------------------------------- */

els.tabUpload.addEventListener("click", () => setSourceTab("upload"));
els.tabCamera.addEventListener("click", () => setSourceTab("camera"));
els.closeCameraBtn.addEventListener("click", () => setSourceTab("upload"));
els.retryCameraBtn.addEventListener("click", () => startCamera());
els.switchCameraBtn.addEventListener("click", () => switchCamera());
els.captureBtn.addEventListener("click", capturePhoto);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !els.cameraPane.hidden) setSourceTab("upload");
});

window.addEventListener("pagehide", stopStream);

/* ------------------------------------------------------------------ */
/* Samples                                                             */
/* ------------------------------------------------------------------ */

function renderSamples(samples) {
  state.samples = samples;
  els.sampleGrid.innerHTML = "";

  if (!samples.length) {
    els.sampleGrid.innerHTML = '<p class="hint">Contoh gambar tidak tersedia.</p>';
    return;
  }

  samples.forEach((sample) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sample-item";
    button.title = `Gunakan contoh: ${sample.name}`;
    button.dataset.url = sample.url;
    button.dataset.name = sample.name;

    const img = document.createElement("img");
    img.src = sample.url;
    img.alt = `Contoh rak sepatu ${sample.label_display.toLowerCase()}`;
    img.loading = "lazy";

    const tag = document.createElement("span");
    tag.className = "sample-tag";
    tag.textContent = sample.label_display;

    button.append(img, tag);
    button.addEventListener("click", () => loadSample(sample, button));
    els.sampleGrid.appendChild(button);
  });
}

async function loadSamples() {
  els.sampleGrid.innerHTML =
    '<div class="sample-skeleton"></div><div class="sample-skeleton"></div><div class="sample-skeleton"></div>';

  try {
    const response = await fetch("/api/samples", { cache: "no-store" });
    if (!response.ok) throw new Error("Gagal memuat contoh gambar.");
    const data = await response.json();
    renderSamples(data.samples || []);
  } catch (error) {
    els.sampleGrid.innerHTML = '<p class="hint">Contoh gambar tidak tersedia.</p>';
  }
}

async function loadSample(sample, button) {
  if (state.analyzing) return;
  if (!els.cameraPane.hidden) setSourceTab("upload");
  clearError();

  try {
    const response = await fetch(sample.url);
    if (!response.ok) throw new Error("Gagal memuat gambar contoh.");
    const blob = await response.blob();
    const file = new File([blob], sample.name, { type: blob.type || "image/jpeg" });

    document.querySelectorAll(".sample-item.is-active").forEach((el) => el.classList.remove("is-active"));
    button.classList.add("is-active");
    setSelectedFile(file, URL.createObjectURL(blob));
    state.activeSample = sample.url;
  } catch (error) {
    showError(error.message);
  }
}

els.refreshSamples.addEventListener("click", () => {
  if (!state.analyzing) loadSamples();
});

/* ------------------------------------------------------------------ */
/* Prediction                                                          */
/* ------------------------------------------------------------------ */

function renderResult(result) {
  const isMessy = result.prediction.key === "berantakan";

  els.resultCard.classList.remove("is-messy", "is-clean");
  els.resultCard.classList.add(isMessy ? "is-messy" : "is-clean");

  els.verdictIcon.innerHTML = isMessy ? ICONS.messy : ICONS.clean;
  els.verdictLabel.textContent = result.prediction.label;
  els.verdictDesc.textContent = result.prediction.description;
  els.confidenceValue.textContent = formatPercent(result.confidence);

  const probMessy = result.probabilities.berantakan ?? 0;
  const probRapi = result.probabilities.tidak_berantakan ?? 0;

  els.probBerantakan.textContent = formatPercent(probMessy);
  els.probRapi.textContent = formatPercent(probRapi);

  // Animate from the previous width to the new value.
  requestAnimationFrame(() => {
    els.fillBerantakan.style.width = `${probMessy > 0 ? Math.max(probMessy, 0.6) : 0}%`;
    els.fillRapi.style.width = `${probRapi > 0 ? Math.max(probRapi, 0.6) : 0}%`;
  });

  els.metaResolution.textContent = `${result.image.width} × ${result.image.height} px`;
  els.metaLatency.textContent = `${result.latency_ms.toFixed(1)} ms`;
  els.metaModel.textContent = result.model.name;
  els.latencyBadge.textContent = `Inferensi ${result.latency_ms.toFixed(1)} ms`;

  els.resultEmpty.hidden = true;
  els.resultContent.hidden = false;
  els.resultContent.style.animation = "none";
  void els.resultContent.offsetWidth;
  els.resultContent.style.animation = "";
}

async function analyze() {
  if (!state.file || state.analyzing) return;

  clearError();
  setBusy(true);

  try {
    const formData = new FormData();
    formData.append("file", state.file, state.file.name || "upload.jpg");

    const response = await fetch("/api/predict", { method: "POST", body: formData });
    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(payload.detail || "Analisis gagal. Coba lagi.");
    }

    renderResult(payload);
  } catch (error) {
    showError(error.message || "Terjadi kesalahan saat menganalisis gambar.");
  } finally {
    setBusy(false);
  }
}

els.analyzeBtn.addEventListener("click", analyze);

/* ------------------------------------------------------------------ */
/* Init                                                                */
/* ------------------------------------------------------------------ */

loadSamples();
