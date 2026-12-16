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
  tabEsp32: document.getElementById("tabEsp32"),
  esp32TabDot: document.getElementById("esp32TabDot"),
  uploadPane: document.getElementById("uploadPane"),
  cameraPane: document.getElementById("cameraPane"),
  esp32Pane: document.getElementById("esp32Pane"),
  esp32UrlInput: document.getElementById("esp32UrlInput"),
  esp32DiscoverBtn: document.getElementById("esp32DiscoverBtn"),
  esp32CheckBtn: document.getElementById("esp32CheckBtn"),
  esp32FoundList: document.getElementById("esp32FoundList"),
  esp32StatusBadge: document.getElementById("esp32StatusBadge"),
  esp32DeviceMeta: document.getElementById("esp32DeviceMeta"),
  esp32LiveBtn: document.getElementById("esp32LiveBtn"),
  esp32LivePill: document.getElementById("esp32LivePill"),
  esp32AutoToggle: document.getElementById("esp32AutoToggle"),
  esp32AnalyzeBtn: document.getElementById("esp32AnalyzeBtn"),
  esp32Preview: document.getElementById("esp32Preview"),
  esp32Empty: document.getElementById("esp32Empty"),
  esp32CaptureMeta: document.getElementById("esp32CaptureMeta"),
  esp32EndpointHint: document.getElementById("esp32EndpointHint"),
  esp32HistoryList: document.getElementById("esp32HistoryList"),
  cameraVideo: document.getElementById("cameraVideo"),
  cameraLoading: document.getElementById("cameraLoading"),
  cameraError: document.getElementById("cameraError"),
  cameraErrorText: document.getElementById("cameraErrorText"),
  cameraControls: document.getElementById("cameraControls"),
  captureBtn: document.getElementById("captureBtn"),
  switchCameraBtn: document.getElementById("switchCameraBtn"),
  closeCameraBtn: document.getElementById("closeCameraBtn"),
  retryCameraBtn: document.getElementById("retryCameraBtn"),
  modelSelect: document.getElementById("modelSelect"),
  qualityWarning: document.getElementById("qualityWarning"),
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
  selectedModel: localStorage.getItem("shoesense_model") || "pure_yolo_v2",
  camera: {
    stream: null,
    starting: false,
    requestId: 0,
    devices: [],
    deviceIndex: 0,
    facingMode: "environment",
  },
  esp32: {
    active: false,
    cameraUrl: localStorage.getItem("shoesense_esp32_url") || "http://192.168.4.1",
    streamPort: 81,
    connected: false,
    streaming: false,
    discovering: false,
    busy: false,
    autoEnabled: false,
    autoTimer: null,
    lastCaptureId: null,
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
  els.tabEsp32.disabled = busy;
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
  const isEsp32 = mode === "esp32";
  const isUpload = !isCamera && !isEsp32;

  els.tabUpload.classList.toggle("is-active", isUpload);
  els.tabCamera.classList.toggle("is-active", isCamera);
  els.tabEsp32.classList.toggle("is-active", isEsp32);
  els.tabUpload.setAttribute("aria-selected", String(isUpload));
  els.tabCamera.setAttribute("aria-selected", String(isCamera));
  els.tabEsp32.setAttribute("aria-selected", String(isEsp32));
  els.uploadPane.hidden = !isUpload;
  els.cameraPane.hidden = !isCamera;
  els.esp32Pane.hidden = !isEsp32;
  state.esp32.active = isEsp32;

  if (isCamera) {
    stopEsp32Auto();
    stopEsp32Stream();
    els.analyzeBtn.disabled = true;
    els.hint.textContent = "Ambil foto rak sepatu dengan kamera, lalu tekan tombol jepret.";
    startCamera();
  } else if (isEsp32) {
    stopCamera();
    els.analyzeBtn.disabled = true;
    els.hint.textContent = "Klik Cari Otomatis atau Live untuk melihat pratinjau real-time dari ESP32-CAM.";
    loadEsp32History();
  } else {
    stopCamera();
    stopEsp32Auto();
    stopEsp32Stream();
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
els.tabEsp32.addEventListener("click", () => setSourceTab("esp32"));
els.closeCameraBtn.addEventListener("click", () => setSourceTab("upload"));
els.retryCameraBtn.addEventListener("click", () => startCamera());
els.switchCameraBtn.addEventListener("click", () => switchCamera());
els.captureBtn.addEventListener("click", capturePhoto);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !els.cameraPane.hidden) setSourceTab("upload");
});

window.addEventListener("pagehide", () => {
  stopStream();
  stopEsp32Auto();
  stopEsp32Stream();
});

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
  if (!els.cameraPane.hidden || !els.esp32Pane.hidden) setSourceTab("upload");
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
  els.metaModel.textContent = result.model.short_name || result.model.name;
  els.latencyBadge.textContent = `Inferensi ${result.latency_ms.toFixed(1)} ms`;

  if (els.qualityWarning) {
    const q = result.quality;
    if (q && q.is_blurry && q.warning) {
      els.qualityWarning.textContent = `⚠ ${q.warning} (Skor ketajaman: ${q.sharpness})`;
      els.qualityWarning.hidden = false;
    } else {
      els.qualityWarning.hidden = true;
      els.qualityWarning.textContent = "";
    }
  }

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

    const modelParam = encodeURIComponent(getSelectedModel());
    const response = await fetch(`/api/predict?model=${modelParam}`, { method: "POST", body: formData });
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
/* ESP32-CAM universal discovery & pull-mode analysis                  */
/* ------------------------------------------------------------------ */

function formatShortTime(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function getEsp32Url() {
  const raw = (els.esp32UrlInput.value || "").trim();
  const normalized = raw || "http://192.168.4.1";
  state.esp32.cameraUrl = normalized;
  try {
    localStorage.setItem("shoesense_esp32_url", normalized);
  } catch {
    // Ignore storage errors in private mode
  }
  return normalized;
}

function setEsp32ConnectionUI(connected, metaText) {
  state.esp32.connected = connected;
  els.esp32TabDot.classList.toggle("is-online", connected);
  els.esp32StatusBadge.classList.toggle("is-online", connected);
  els.esp32StatusBadge.classList.toggle("is-offline", !connected);
  els.esp32StatusBadge.textContent = connected ? "Terhubung" : "Belum terhubung";
  if (metaText) {
    els.esp32DeviceMeta.textContent = metaText;
  }
  els.esp32EndpointHint.textContent = els.esp32UrlInput.value.trim();
}

function renderEsp32History(history) {
  els.esp32HistoryList.innerHTML = "";
  if (!history || !history.length) {
    els.esp32HistoryList.innerHTML = '<li class="esp32-history-empty">Belum ada riwayat tangkapan.</li>';
    return;
  }
  history.slice(0, 6).forEach((item) => {
    const li = document.createElement("li");
    li.className = "esp32-history-item";

    const badge = document.createElement("span");
    badge.className = `esp32-history-badge ${item.is_messy ? "is-messy" : "is-clean"}`;
    badge.textContent = item.label_display;

    const info = document.createElement("span");
    info.className = "esp32-history-info";
    info.textContent = `${formatPercent(item.confidence)} · ${item.latency_ms.toFixed(0)} ms`;

    const timeEl = document.createElement("span");
    timeEl.className = "esp32-history-time";
    timeEl.textContent = formatShortTime(item.timestamp);

    li.append(badge, info, timeEl);
    els.esp32HistoryList.appendChild(li);
  });
}

const ESP32_AUTO_DELAY_MS = 1500;

function startEsp32Stream(urlOverride, portOverride) {
  const url = urlOverride || getEsp32Url();
  const streamPort = Number(portOverride || state.esp32.streamPort || 81);
  state.esp32.streamPort = streamPort;
  state.esp32.streaming = true;

  const streamSrc = `/api/esp32/camera/stream?url=${encodeURIComponent(url)}&stream_port=${encodeURIComponent(streamPort)}&t=${Date.now()}`;
  els.esp32Preview.src = streamSrc;
  els.esp32Preview.hidden = false;
  els.esp32Empty.hidden = true;
  if (els.esp32LivePill) els.esp32LivePill.hidden = false;
  if (els.esp32LiveBtn) els.esp32LiveBtn.textContent = "Jeda Live";
  els.esp32CaptureMeta.hidden = false;
  els.esp32CaptureMeta.textContent = `Live stream aktif · ${url}`;
}

function stopEsp32Stream() {
  if (!state.esp32.streaming) return;
  state.esp32.streaming = false;
  // Clear src to immediately abort the browser's MJPEG HTTP connection
  els.esp32Preview.src = "";
  els.esp32Preview.removeAttribute("src");
  if (els.esp32LivePill) els.esp32LivePill.hidden = true;
  if (els.esp32LiveBtn) els.esp32LiveBtn.textContent = "Live";
}

els.esp32Preview.addEventListener("error", () => {
  if (!state.esp32.streaming) return;
  stopEsp32Stream();
  setEsp32ConnectionUI(false, "Live stream terputus — cek koneksi ESP32");
});

function scheduleNextEsp32Auto() {
  if (state.esp32.autoTimer) {
    window.clearTimeout(state.esp32.autoTimer);
    state.esp32.autoTimer = null;
  }
  if (!state.esp32.autoEnabled || !state.esp32.active) return;

  state.esp32.autoTimer = window.setTimeout(() => {
    state.esp32.autoTimer = null;
    if (state.esp32.autoEnabled && state.esp32.active && !state.esp32.busy) {
      analyzeFromEsp32();
    }
  }, ESP32_AUTO_DELAY_MS);
}

async function loadEsp32History() {
  try {
    const response = await fetch("/api/esp32/latest", { cache: "no-store" });
    if (!response.ok) return;
    const data = await response.json();
    renderEsp32History(data.history || []);
    if (!state.esp32.streaming && data.latest && data.latest.capture_id !== state.esp32.lastCaptureId) {
      state.esp32.lastCaptureId = data.latest.capture_id;
      els.esp32Preview.src = data.latest.image_url;
      els.esp32Preview.hidden = false;
      els.esp32Empty.hidden = true;
      els.esp32CaptureMeta.hidden = false;
      els.esp32CaptureMeta.textContent = `#${data.latest.capture_id} · ${data.latest.device_id} · ${formatShortTime(data.latest.timestamp)} · ${formatBytes(data.latest.image_size_bytes)}`;
    }
  } catch {
    // Ignore transient errors
  }
}

function renderDiscoveredDevices(devices) {
  els.esp32FoundList.innerHTML = "";
  if (!devices || !devices.length) {
    els.esp32FoundList.hidden = true;
    return;
  }

  devices.forEach((dev) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "esp32-found-chip";
    const via = dev.discovered_via ? dev.discovered_via.toUpperCase() : "LAN";
    btn.textContent = `${dev.device_id || "ESP32-CAM"} · ${dev.url} (${via})`;
    btn.addEventListener("click", () => {
      els.esp32UrlInput.value = dev.url;
      getEsp32Url();
      checkEsp32Connection(true);
    });
    els.esp32FoundList.appendChild(btn);
  });
  els.esp32FoundList.hidden = false;
}

async function discoverEsp32() {
  if (state.esp32.discovering) return;
  state.esp32.discovering = true;
  els.esp32DiscoverBtn.disabled = true;
  els.esp32DiscoverBtn.textContent = "Mencari…";
  clearError();

  try {
    const response = await fetch("/api/esp32/discover", { cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.detail || "Pencarian ESP32 gagal.");
    }

    const devices = data.devices || [];
    renderDiscoveredDevices(devices);

    if (devices.length > 0) {
      const first = devices[0];
      els.esp32UrlInput.value = first.url;
      getEsp32Url();
      if (first.stream_port) state.esp32.streamPort = Number(first.stream_port);
      const parts = [first.device_id || "ESP32-CAM", first.ip || first.url];
      if (first.rssi) parts.push(`${first.rssi} dBm`);
      setEsp32ConnectionUI(true, parts.join(" · "));
      if (first.camera_ready !== false) {
        startEsp32Stream(first.url, state.esp32.streamPort);
      }
      els.hint.textContent = `Ditemukan ${devices.length} perangkat ESP32-CAM. Live stream aktif — klik Jepret & Analisis atau nyalakan Otomatis.`;
    } else {
      setEsp32ConnectionUI(false, "ESP32 belum ditemukan di jaringan ini");
      showError("Tidak ada ESP32-CAM terdeteksi. Pastikan laptop terhubung ke Wi-Fi ShoeSense-CAM (pass: shoesense) atau Wi-Fi kelas yang sama.");
    }
  } catch (error) {
    showError(error.message || "Gagal mencari perangkat ESP32.");
  } finally {
    state.esp32.discovering = false;
    els.esp32DiscoverBtn.disabled = false;
    els.esp32DiscoverBtn.textContent = "Cari Otomatis";
  }
}

async function checkEsp32Connection(showSnapshot = false) {
  const url = getEsp32Url();
  els.esp32CheckBtn.disabled = true;
  els.esp32CheckBtn.textContent = "Mengecek…";
  clearError();

  try {
    const response = await fetch(`/api/esp32/camera/status?url=${encodeURIComponent(url)}`, { cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.detail || "ESP32 tidak merespons.");
    }

    if (data.stream_port) state.esp32.streamPort = Number(data.stream_port);
    const parts = [data.device_id || "ESP32-CAM", data.ip || url];
    if (data.wifi_connected && data.rssi) parts.push(`${data.rssi} dBm`);
    parts.push(data.camera_ready ? "Kamera siap" : "Kamera belum siap");
    setEsp32ConnectionUI(true, parts.join(" · "));
    els.hint.textContent = "ESP32-CAM terhubung! Live stream aktif — klik Jepret & Analisis.";

    if (showSnapshot && data.camera_ready) {
      startEsp32Stream(url, state.esp32.streamPort);
    }
  } catch (error) {
    setEsp32ConnectionUI(false, "Gagal terhubung ke alamat tersebut");
    showError(error.message || "Tidak dapat terhubung ke ESP32.");
  } finally {
    els.esp32CheckBtn.disabled = false;
    els.esp32CheckBtn.textContent = "Cek";
  }
}

async function analyzeFromEsp32() {
  if (state.esp32.busy) return;
  const url = getEsp32Url();

  state.esp32.busy = true;
  els.esp32AnalyzeBtn.disabled = true;
  els.esp32AnalyzeBtn.textContent = "Mengambil & Analisis…";
  clearError();

  try {
    const response = await fetch("/api/esp32/camera/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url,
        notify_led: true,
        prefer_live: state.esp32.streaming,
        model: getSelectedModel(),
      }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.detail || "Gagal mengambil foto & menganalisis dari ESP32.");
    }

    state.esp32.lastCaptureId = payload.capture_id;
    // Jangan timpa src saat live stream aktif agar video tetap berjalan mulus tanpa jeda
    if (!state.esp32.streaming) {
      els.esp32Preview.src = payload.image_url;
      els.esp32Preview.hidden = false;
      els.esp32Empty.hidden = true;
    }
    els.esp32CaptureMeta.hidden = false;
    const srcTag = payload.frame_source === "live_stream" ? "Live" : "Capture";
    els.esp32CaptureMeta.textContent = `#${payload.capture_id} (${srcTag}) · ${payload.device_id} · ${formatShortTime(payload.timestamp)} · ${formatBytes(payload.image_size_bytes)}`;

    setEsp32ConnectionUI(true, `${payload.device_id} · ${payload.camera_url}`);
    renderResult(payload);
    if (Array.isArray(payload.history)) {
      renderEsp32History(payload.history);
    } else {
      loadEsp32History();
    }
  } catch (error) {
    setEsp32ConnectionUI(false, "Gagal mengambil foto dari ESP32");
    showError(error.message || "Gagal mengambil foto dari ESP32.");
    stopEsp32Auto();
  } finally {
    state.esp32.busy = false;
    els.esp32AnalyzeBtn.disabled = false;
    els.esp32AnalyzeBtn.textContent = "Jepret & Analisis";
    if (state.esp32.autoEnabled) {
      scheduleNextEsp32Auto();
    }
  }
}

function stopEsp32Auto() {
  state.esp32.autoEnabled = false;
  if (state.esp32.autoTimer) {
    window.clearTimeout(state.esp32.autoTimer);
    state.esp32.autoTimer = null;
  }
  if (els.esp32AutoToggle) {
    els.esp32AutoToggle.checked = false;
  }
}

els.esp32UrlInput.value = state.esp32.cameraUrl;
els.esp32EndpointHint.textContent = state.esp32.cameraUrl;

els.esp32UrlInput.addEventListener("change", () => {
  const newUrl = getEsp32Url();
  if (state.esp32.streaming) {
    startEsp32Stream(newUrl, state.esp32.streamPort);
  }
});
els.esp32UrlInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    checkEsp32Connection(true);
  }
});
els.esp32DiscoverBtn.addEventListener("click", discoverEsp32);
els.esp32CheckBtn.addEventListener("click", () => checkEsp32Connection(true));
if (els.esp32LiveBtn) {
  els.esp32LiveBtn.addEventListener("click", () => {
    if (state.esp32.streaming) {
      stopEsp32Stream();
    } else {
      startEsp32Stream(getEsp32Url(), state.esp32.streamPort);
    }
  });
}
els.esp32AnalyzeBtn.addEventListener("click", analyzeFromEsp32);
els.esp32AutoToggle.addEventListener("change", () => {
  if (els.esp32AutoToggle.checked) {
    state.esp32.autoEnabled = true;
    if (!state.esp32.streaming) {
      startEsp32Stream(getEsp32Url(), state.esp32.streamPort);
    }
    analyzeFromEsp32();
  } else {
    stopEsp32Auto();
  }
});

function getSelectedModel() {
  return (els.modelSelect && els.modelSelect.value) || state.selectedModel || "pure_yolo_v2";
}

async function initModelSelector() {
  if (!els.modelSelect) return;
  try {
    const response = await fetch("/api/info", { cache: "no-store" });
    if (!response.ok) return;
    const data = await response.json();
    const models = data.available_models || [];
    if (models.length) {
      els.modelSelect.innerHTML = "";
      models.forEach((m) => {
        const opt = document.createElement("option");
        opt.value = m.key;
        opt.textContent = m.name;
        els.modelSelect.appendChild(opt);
      });
      const validSaved = models.some((m) => m.key === state.selectedModel);
      state.selectedModel = validSaved ? state.selectedModel : data.default_model || models[0].key;
      els.modelSelect.value = state.selectedModel;
    }
  } catch {
    // Keep static HTML options if /api/info fails
  }

  els.modelSelect.addEventListener("change", () => {
    state.selectedModel = els.modelSelect.value;
    try {
      localStorage.setItem("shoesense_model", state.selectedModel);
    } catch {
      // Ignore storage errors
    }
  });
}

/* ------------------------------------------------------------------ */
/* Init                                                                */
/* ------------------------------------------------------------------ */

initModelSelector();
loadSamples();
loadEsp32History();
