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
  esp32OverlayCanvas: document.getElementById("esp32OverlayCanvas"),
  esp32Empty: document.getElementById("esp32Empty"),
  esp32CaptureMeta: document.getElementById("esp32CaptureMeta"),
  esp32EndpointHint: document.getElementById("esp32EndpointHint"),
  esp32HistoryList: document.getElementById("esp32HistoryList"),
  guardBanner: document.getElementById("guardBanner"),
  guardPhaseBadge: document.getElementById("guardPhaseBadge"),
  guardBannerText: document.getElementById("guardBannerText"),
  guardDetailMeta: document.getElementById("guardDetailMeta"),
  adminAlertBanner: document.getElementById("adminAlertBanner"),
  adminAlertTitle: document.getElementById("adminAlertTitle"),
  adminAlertDesc: document.getElementById("adminAlertDesc"),
  adminAlertDismissBtn: document.getElementById("adminAlertDismissBtn"),
  audioBadgeMini: document.getElementById("audioBadgeMini"),
  alertAudioStatus: document.getElementById("alertAudioStatus"),
  testAlertAudioBtn: document.getElementById("testAlertAudioBtn"),
  soundEnabledToggle: document.getElementById("soundEnabledToggle"),
  desktopNotifToggle: document.getElementById("desktopNotifToggle"),
  guardPollSelect: document.getElementById("guardPollSelect"),
  guardSettleSelect: document.getElementById("guardSettleSelect"),
  guardCooldownSelect: document.getElementById("guardCooldownSelect"),
  guardConfSelect: document.getElementById("guardConfSelect"),
  statTotalToday: document.getElementById("statTotalToday"),
  statCleanToday: document.getElementById("statCleanToday"),
  statMessyToday: document.getElementById("statMessyToday"),
  statNeatnessRate: document.getElementById("statNeatnessRate"),
  clearHistoryBtn: document.getElementById("clearHistoryBtn"),
  cameraVideo: document.getElementById("cameraVideo"),
  cameraLoading: document.getElementById("cameraLoading"),
  cameraOverlayCanvas: document.getElementById("cameraOverlayCanvas"),
  cameraAnalyzeBtn: document.getElementById("cameraAnalyzeBtn"),
  cameraGuardStatus: document.getElementById("cameraGuardStatus"),
  cameraError: document.getElementById("cameraError"),
  cameraErrorText: document.getElementById("cameraErrorText"),
  cameraControls: document.getElementById("cameraControls"),
  captureBtn: document.getElementById("captureBtn"),
  switchCameraBtn: document.getElementById("switchCameraBtn"),
  closeCameraBtn: document.getElementById("closeCameraBtn"),
  retryCameraBtn: document.getElementById("retryCameraBtn"),
  modelSelect: document.getElementById("modelSelect"),
  labGuardPanel: document.getElementById("labGuardPanel"),
  qualityWarning: document.getElementById("qualityWarning"),
  resultPreviewWrap: document.getElementById("resultPreviewWrap"),
  resultPreviewImg: document.getElementById("resultPreviewImg"),
  resultDetectionMeta: document.getElementById("resultDetectionMeta"),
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

const DEFAULT_ALERT_AUDIO_URL = "/static/alrm.mp3";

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
    guardRunning: false,
    guardTimer: null,
    guardController: null,
    guardPhase: "off", // off | standby | person_detected | settling | analyze | cooldown
    absentSince: 0,
    cooldownUntil: 0,
    cooldownTimer: null,
    consecutiveErrors: 0,
    busy: false,
  },
  esp32: {
    active: false,
    cameraUrl: localStorage.getItem("shoesense_esp32_url") || "http://192.168.4.1",
    connected: false,
    streamPort: 81,
    streaming: false,
    autoEnabled: false,
    autoTimer: null,
    discovering: false,
    busy: false,
    lastCaptureId: null,
  },
  guard: {
    running: false,
    phase: "off", // off | standby | person_detected | settling | analyze | cooldown
    timer: null,
    autoTimer: null,
    cooldownTimer: null,
    absentSince: 0,
    cooldownUntil: 0,
    lastAlertAt: 0,
    consecutiveErrors: 0,
    lastBoxes: [],
  },
  audio: {
    ctx: null,
    player: null,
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
  stopCameraGuardMode();
  state.camera.requestId += 1;
  state.camera.starting = false;
  stopStream();
  clearCameraOverlay();
  els.cameraControls.hidden = true;
  if (els.cameraAnalyzeBtn) els.cameraAnalyzeBtn.disabled = true;
  els.cameraError.hidden = true;
  els.cameraLoading.hidden = false;
  els.cameraVideo.style.visibility = "hidden";
}

function showCameraError(message) {
  els.cameraLoading.hidden = true;
  els.cameraError.hidden = false;
  els.cameraErrorText.textContent = message;
  els.cameraControls.hidden = true;
  if (els.cameraAnalyzeBtn) els.cameraAnalyzeBtn.disabled = true;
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
    if (els.cameraAnalyzeBtn) els.cameraAnalyzeBtn.disabled = false;
    await refreshCameraDevices();

    // Mode Jaga Webcam berjalan otomatis setelah kamera siap.
    if (!state.camera.guardRunning && !els.cameraPane.hidden) {
      startCameraGuardMode();
    }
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
  stopCameraGuardMode("Mode Jaga Webcam dihentikan karena kamera diganti.");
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

function captureCameraFrame(maxSide = 960, quality = 0.82) {
  const video = els.cameraVideo;
  if (!video.videoWidth || !video.videoHeight) {
    return Promise.reject(new Error("Kamera belum siap mengambil frame."));
  }

  const scale = Math.min(1, maxSide / Math.max(video.videoWidth, video.videoHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
  canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
  canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Gagal mengambil frame dari webcam."))),
      "image/jpeg",
      quality
    );
  });
}

function setCameraGuardStatus(message) {
  if (!els.cameraGuardStatus) return;
  els.cameraGuardStatus.textContent = message;
  els.cameraGuardStatus.classList.toggle("is-active", state.camera.guardRunning);
}

function setCameraGuardPhase(phase, text, detail) {
  state.camera.guardPhase = phase;
  setCameraGuardStatus(text);
  setGuardPhaseUI(phase, text, detail);
}

function startCameraGuardMode() {
  if (!state.camera.stream || !els.cameraVideo.videoWidth) {
    setCameraGuardStatus("Webcam belum siap — Mode Jaga Webcam menyala otomatis setelah kamera aktif.");
    return;
  }

  if (state.guard.running) stopGuardMode();

  ensureAudioContext();
  requestDesktopNotifPermission();
  clearError();

  if (state.camera.guardTimer) {
    window.clearTimeout(state.camera.guardTimer);
    state.camera.guardTimer = null;
  }
  if (state.camera.cooldownTimer) {
    window.clearInterval(state.camera.cooldownTimer);
    state.camera.cooldownTimer = null;
  }

  state.camera.guardRunning = true;
  state.camera.absentSince = 0;
  state.camera.cooldownUntil = 0;
  state.camera.consecutiveErrors = 0;
  state.camera.busy = false;
  setCameraGuardPhase(
    "standby",
    "Mode Jaga Webcam aktif — memantau orang & sepatu di depan kamera…",
    "Tahap 1: Pure YOLO mendeteksi orang dan sepatu setiap 1 detik. Tahap 2: klasifikasi dijalankan setelah area kosong."
  );
  runCameraGuardTick();
}

function stopCameraGuardMode(reasonText) {
  const wasRunning = state.camera.guardRunning;
  state.camera.guardRunning = false;
  state.camera.guardPhase = "off";
  if (state.camera.guardTimer) {
    window.clearTimeout(state.camera.guardTimer);
    state.camera.guardTimer = null;
  }
  if (state.camera.cooldownTimer) {
    window.clearInterval(state.camera.cooldownTimer);
    state.camera.cooldownTimer = null;
  }
  if (state.camera.guardController) {
    state.camera.guardController.abort();
    state.camera.guardController = null;
  }
  state.camera.absentSince = 0;
  state.camera.cooldownUntil = 0;
  state.camera.consecutiveErrors = 0;
  clearCameraOverlay();
  setCameraGuardStatus(reasonText || "Mode Jaga Webcam dijeda.");

  if (wasRunning && !state.guard.running) {
    setGuardPhaseUI(
      "off",
      reasonText || "Mode Jaga Webcam dijeda saat berpindah tab.",
      "Buka kembali tab Kamera untuk menjalankan Mode Jaga Webcam otomatis, atau tab ESP32-CAM untuk kamera ESP32."
    );
  }
}

function scheduleCameraGuardTick(delayMs) {
  if (!state.camera.guardRunning) return;
  if (state.camera.guardTimer) {
    window.clearTimeout(state.camera.guardTimer);
  }
  state.camera.guardTimer = window.setTimeout(runCameraGuardTick, Math.max(300, delayMs));
}

function enterCameraGuardCooldown(lastPayload) {
  const cooldownSec = Number(els.guardCooldownSelect?.value || 15);
  state.camera.cooldownUntil = Date.now() + cooldownSec * 1000;

  const statusWord = lastPayload?.is_messy
    ? "BERANTAKAN — peringatan suara & notifikasi admin dikirim"
    : "RAPI — kondisi sepatu tertata baik";

  const updateCountdown = () => {
    if (!state.camera.guardRunning) return;
    const remSec = Math.ceil((state.camera.cooldownUntil - Date.now()) / 1000);
    if (remSec <= 0) {
      window.clearInterval(state.camera.cooldownTimer);
      state.camera.cooldownTimer = null;
      setCameraGuardPhase(
        "standby",
        "Siaga memantau webcam (cek tiap 1 dtk) — menunggu orang berikutnya…",
        "Menunggu orang masuk area rak sepatu di depan kamera."
      );
      scheduleCameraGuardTick(700);
      return;
    }
    setCameraGuardPhase(
      "cooldown",
      `Selesai diperiksa (${statusWord}). Siaga kembali dalam ${remSec} dtk…`,
      "Jeda pendinginan mencegah alarm & foto berulang terlalu cepat."
    );
  };

  if (state.camera.cooldownTimer) window.clearInterval(state.camera.cooldownTimer);
  updateCountdown();
  state.camera.cooldownTimer = window.setInterval(updateCountdown, 1000);
}

async function analyzeFromCamera(triggerMode = "manual") {
  if (state.camera.busy) return null;
  const isManual = triggerMode !== "guard_auto";

  if (state.camera.guardController) {
    state.camera.guardController.abort();
    state.camera.guardController = null;
  }

  state.camera.busy = true;
  if (isManual) {
    clearError();
    if (els.cameraAnalyzeBtn) {
      els.cameraAnalyzeBtn.disabled = true;
      els.cameraAnalyzeBtn.textContent = "Mengambil & Analisis…";
    }
  }

  try {
    const frame = await captureCameraFrame(960, 0.82);
    const form = new FormData();
    form.append("file", frame, `webcam-${Date.now()}.jpg`);

    const conf = Number(els.guardConfSelect?.value || 0.35);
    const modelParam = encodeURIComponent(getSelectedModel());
    const response = await fetch(
      `/api/guard/analyze?model=${modelParam}&trigger=${encodeURIComponent(triggerMode)}&conf=${encodeURIComponent(conf)}`,
      { method: "POST", body: form }
    );
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.detail || "Gagal menganalisis frame webcam.");
    }

    renderResult(payload);
    if (payload.stats) renderLabStats(payload.stats);
    loadEsp32History();

    if (isManual) {
      const label = payload.prediction?.label || "Hasil tersedia";
      setCameraGuardStatus(
        `Hasil webcam #${payload.capture_id}: ${label} (${formatPercent(payload.confidence)}).`
      );
    }

    if (payload.is_messy) {
      triggerMessyAlert(
        { ...payload, timestamp: payload.timestamp || new Date().toISOString() },
        { respectCooldown: !isManual }
      );
    } else if (els.adminAlertBanner) {
      els.adminAlertBanner.hidden = true;
    }

    return payload;
  } catch (error) {
    showError(error.message || "Gagal menganalisis frame webcam.");
    return null;
  } finally {
    state.camera.busy = false;
    if (els.cameraAnalyzeBtn) {
      els.cameraAnalyzeBtn.disabled = !state.camera.stream;
      els.cameraAnalyzeBtn.textContent = "Jepret & Analisis Webcam";
    }
  }
}

async function runCameraGuardTick() {
  if (!state.camera.guardRunning || els.cameraPane.hidden) return;
  state.camera.guardTimer = null;

  const controller = new AbortController();
  state.camera.guardController = controller;

  const pollMs = 1000;
  const settleSec = Number(els.guardSettleSelect?.value || 3);
  const conf = Number(els.guardConfSelect?.value || 0.35);

  try {
    const frame = await captureCameraFrame(720, 0.8);
    const form = new FormData();
    form.append("file", frame, "webcam-pantau.jpg");

    const response = await fetch(`/api/guard/detect?conf=${encodeURIComponent(conf)}`, {
      method: "POST",
      body: form,
      signal: controller.signal,
    });
    const detection = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(detection.detail || "Gagal mendeteksi objek pada frame webcam.");
    }
    if (!state.camera.guardRunning || controller.signal.aborted) return;

    state.camera.consecutiveErrors = 0;
    clearError();
    drawCameraOverlay(detection.boxes || []);

    const hasPerson = Boolean(detection.person_detected);
    const personCount = Number(detection.person_count || 0);
    const shoeCount = Number(detection.shoe_count || 0);
    const maxConf = detection.max_confidence ?? 0;

    if (state.camera.guardPhase === "standby") {
      if (hasPerson) {
        state.camera.absentSince = 0;
        setCameraGuardPhase(
          "person_detected",
          `Orang terdeteksi (${personCount} orang · ${shoeCount} sepatu) — menunggu orang masuk lab…`,
          `Pure YOLO ${maxConf}% · Belum memotret agar rak tidak terhalang.`
        );
      } else {
        setCameraGuardPhase(
          "standby",
          "Siaga memantau webcam (cek tiap 1 dtk) — menunggu orang masuk area rak…",
          `${shoeCount} sepatu terlihat · tidak ada orang di depan kamera.`
        );
      }
      scheduleCameraGuardTick(pollMs);
      return;
    }

    if (state.camera.guardPhase === "person_detected") {
      if (hasPerson) {
        setCameraGuardPhase(
          "person_detected",
          `Orang masih di depan kamera (${personCount} orang · ${shoeCount} sepatu) — menunggu masuk lab…`,
          `Pure YOLO ${maxConf}% · Klasifikasi dimulai setelah area kosong.`
        );
        scheduleCameraGuardTick(pollMs);
      } else {
        state.camera.absentSince = Date.now();
        setCameraGuardPhase(
          "settling",
          `Orang sudah masuk lab — memotret sepatu dalam ${settleSec} detik…`,
          "Memastikan area rak benar-benar kosong sebelum capture resmi."
        );
        scheduleCameraGuardTick(Math.min(pollMs, Math.max(700, settleSec * 1000)));
      }
      return;
    }

    if (state.camera.guardPhase === "settling") {
      if (hasPerson) {
        state.camera.absentSince = 0;
        setCameraGuardPhase(
          "person_detected",
          `Orang muncul kembali (${personCount} orang) — menunggu lagi sampai masuk lab…`,
          "Timer capture direset otomatis agar foto rak tetap bersih."
        );
        scheduleCameraGuardTick(pollMs);
        return;
      }

      const elapsedSec = (Date.now() - state.camera.absentSince) / 1000;
      const remainingSec = Math.max(0, settleSec - elapsedSec);

      if (remainingSec > 0.35) {
        setCameraGuardPhase(
          "settling",
          `Area kosong — memotret & menganalisis sepatu dalam ${Math.ceil(remainingSec)} detik…`,
          "Menunggu stabil sebelum menjalankan model klasifikasi sepatu."
        );
        scheduleCameraGuardTick(Math.min(pollMs, remainingSec * 1000));
        return;
      }

      setCameraGuardPhase(
        "analyze",
        "Mengambil foto bersih & mengklasifikasikan susunan sepatu…",
        "Tahap 2: Menjalankan model klasifikasi sepatu pada frame rak yang kosong."
      );
      clearCameraOverlay();
      const result = await analyzeFromCamera("guard_auto");
      if (!state.camera.guardRunning) return;
      if (result) {
        enterCameraGuardCooldown(result);
      } else {
        setCameraGuardPhase(
          "standby",
          "Analisis otomatis gagal — kembali siaga memantau webcam…",
          "Periksa pesan kesalahan, lalu Mode Jaga akan mencoba lagi otomatis."
        );
        scheduleCameraGuardTick(1500);
      }
      return;
    }

    scheduleCameraGuardTick(pollMs);
  } catch (error) {
    if (controller.signal.aborted) return;
    state.camera.consecutiveErrors += 1;
    const message = error.message || "Mode Jaga Webcam gagal mengambil frame.";
    if (state.camera.consecutiveErrors >= 3) {
      setCameraGuardStatus(`Koneksi deteksi terganggu (${message}) — mencoba ulang otomatis…`);
      scheduleCameraGuardTick(3000);
    } else {
      setCameraGuardStatus(`Gagal memproses frame (${state.camera.consecutiveErrors}/3): ${message}`);
      scheduleCameraGuardTick(pollMs + 600);
    }
  } finally {
    if (state.camera.guardController === controller) {
      state.camera.guardController = null;
    }
  }
}

function setSourceTab(mode) {
  if (state.analyzing) return;

  const isCamera = mode === "camera";
  const isEsp32 = mode === "esp32";
  const isUpload = !isCamera && !isEsp32;
  if (!isEsp32) {
    stopEsp32Stream();
    stopEsp32Auto();
  }

  els.tabUpload.classList.toggle("is-active", isUpload);
  els.tabCamera.classList.toggle("is-active", isCamera);
  els.tabEsp32.classList.toggle("is-active", isEsp32);
  els.tabUpload.setAttribute("aria-selected", String(isUpload));
  els.tabCamera.setAttribute("aria-selected", String(isCamera));
  els.tabEsp32.setAttribute("aria-selected", String(isEsp32));
  els.uploadPane.hidden = !isUpload;
  els.cameraPane.hidden = !isCamera;
  els.esp32Pane.hidden = !isEsp32;
  els.labGuardPanel.hidden = isUpload;
  state.esp32.active = isEsp32;

  if (isCamera) {
    if (state.guard.running) stopGuardMode();
    els.analyzeBtn.disabled = true;
    els.hint.textContent = "Mode Jaga Webcam otomatis berjalan. Gunakan Jepret & Analisis hanya untuk capture manual.";
    els.esp32EndpointHint.textContent = "Webcam PC";
    if (els.cameraAnalyzeBtn) els.cameraAnalyzeBtn.disabled = !state.camera.stream;
    if (!state.camera.guardRunning) {
      setGuardPhaseUI(
        "off",
        "Mode Jaga Webcam otomatis — kamera sedang disiapkan…",
        "Kotak oranye = orang, kotak biru = sepatu (Pure YOLO). Mode Jaga menyala sendiri tanpa tombol Mulai."
      );
    }
    if (!state.camera.stream && !state.camera.starting) startCamera();
  } else if (isEsp32) {
    stopCameraGuardMode();
    stopCamera();
    els.analyzeBtn.disabled = true;
    els.hint.textContent = "Mode Jaga Lab otomatis aktif. Klik Cari Otomatis jika ESP32-CAM belum terhubung.";
    els.esp32EndpointHint.textContent = els.esp32UrlInput.value.trim() || state.esp32.cameraUrl;
    if (!state.guard.running) {
      setGuardPhaseUI(
        "off",
        "Mode Jaga Lab ESP32 menyala otomatis — menunggu koneksi ESP32-CAM…",
        "Tahap 1: Pure YOLO orang + sepatu di PC Server · Tahap 2: klasifikasi setelah area kosong."
      );
    }
    loadEsp32History();
    scheduleAutoStartGuard();
  } else {
    stopCameraGuardMode();
    stopCamera();
    stopGuardMode();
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

if (els.cameraAnalyzeBtn) {
  els.cameraAnalyzeBtn.addEventListener("click", () => {
    ensureAudioContext();
    requestDesktopNotifPermission();
    analyzeFromCamera("manual");
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !els.cameraPane.hidden) setSourceTab("upload");
});

window.addEventListener("pagehide", () => {
  stopCameraGuardMode();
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

  renderDetectionPreview(result);

  els.resultEmpty.hidden = true;
  els.resultContent.hidden = false;
  els.resultContent.style.animation = "none";
  void els.resultContent.offsetWidth;
  els.resultContent.style.animation = "";
}

function renderDetectionPreview(result) {
  if (!els.resultPreviewWrap || !els.resultPreviewImg) return;

  const detection = result.detection || null;
  const source =
    result.annotated_image ||
    result.annotated_image_url ||
    (result.capture_id ? `/api/capture/${result.capture_id}/annotated` : null);

  if (!source) {
    els.resultPreviewWrap.hidden = true;
    els.resultPreviewImg.removeAttribute("src");
    return;
  }

  els.resultPreviewImg.src = source;
  els.resultPreviewWrap.hidden = false;

  if (els.resultDetectionMeta) {
    const personCount = Number(detection?.person_count ?? 0);
    const shoeCount = Number(detection?.shoe_count ?? 0);
    const groupCount = Number(detection?.shoe_group_count ?? 0);
    const sourceLabel = result.source === "webcam" ? "Webcam" : result.source === "esp32" ? "ESP32-CAM" : null;
    const shoeText = groupCount > 0 && groupCount !== shoeCount
      ? `${shoeCount} sepatu (${groupCount} kelompok)`
      : `${shoeCount} sepatu`;
    const parts = [`Pure YOLO: ${personCount} orang`, shoeText];
    if (sourceLabel) parts.unshift(sourceLabel);
    if (result.capture_id) parts.push(`#${result.capture_id}`);
    els.resultDetectionMeta.textContent = parts.join(" · ");
  }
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

function renderLabStats(stats) {
  if (!stats || !els.statTotalToday) return;
  els.statTotalToday.textContent = String(stats.total_today ?? 0);
  els.statCleanToday.textContent = String(stats.clean_today ?? 0);
  els.statMessyToday.textContent = String(stats.messy_today ?? 0);
  els.statNeatnessRate.textContent =
    stats.neatness_rate === null || stats.neatness_rate === undefined
      ? "—"
      : `${stats.neatness_rate.toFixed(0)}%`;
}

function renderEsp32History(history) {
  els.esp32HistoryList.innerHTML = "";
  if (!history || !history.length) {
    els.esp32HistoryList.innerHTML = '<li class="esp32-history-empty">Belum ada riwayat tangkapan.</li>';
    return;
  }
  history.slice(0, 8).forEach((item) => {
    const li = document.createElement("li");
    li.className = "esp32-history-item";

    const badge = document.createElement("span");
    badge.className = `esp32-history-badge ${item.is_messy ? "is-messy" : "is-clean"}`;
    badge.textContent = item.label_display;

    const sourceTag = document.createElement("span");
    const isWebcam = (item.source || "esp32") === "webcam";
    sourceTag.className = `esp32-trigger-tag ${isWebcam ? "is-webcam" : ""}`.trim();
    sourceTag.textContent = isWebcam ? "Webcam" : "ESP32";

    const triggerTag = document.createElement("span");
    const isAuto = item.trigger === "guard_auto";
    triggerTag.className = `esp32-trigger-tag ${isAuto ? "" : "is-manual"}`;
    triggerTag.textContent = isAuto ? "Jaga Auto" : "Manual";

    const info = document.createElement("span");
    info.className = "esp32-history-info";
    const personCount = Number(item.person_count ?? 0);
    const shoeCount = Number(item.shoe_count ?? 0);
    info.textContent = `${formatPercent(item.confidence)} · ${personCount} orang · ${shoeCount} sepatu`;

    const timeEl = document.createElement("span");
    timeEl.className = "esp32-history-time";
    timeEl.textContent = formatShortTime(item.timestamp);

    li.append(badge, sourceTag, triggerTag, info, timeEl);
    els.esp32HistoryList.appendChild(li);
  });
}

const ESP32_AUTO_DELAY_MS = 1500;

function startEsp32Stream(urlOverride, portOverride) {
  const url = urlOverride || getEsp32Url();
  const streamPort = Number(portOverride || state.esp32.streamPort || 81);
  state.esp32.streamPort = streamPort;
  state.esp32.streaming = true;
  els.esp32Preview.src = "/api/esp32/camera/stream?url=" + encodeURIComponent(url)
    + "&stream_port=" + encodeURIComponent(streamPort) + "&t=" + Date.now();
  els.esp32Preview.hidden = false;
  els.esp32Empty.hidden = true;
  if (els.esp32LivePill) els.esp32LivePill.hidden = false;
  if (els.esp32LiveBtn) els.esp32LiveBtn.textContent = "Jeda Live";
  els.esp32CaptureMeta.hidden = false;
  els.esp32CaptureMeta.textContent = "Live stream aktif · " + url;
}

function stopEsp32Stream() {
  if (state.esp32.streaming) {
    state.esp32.streaming = false;
    els.esp32Preview.src = "";
    els.esp32Preview.removeAttribute("src");
  }
  if (els.esp32LivePill) els.esp32LivePill.hidden = true;
  if (els.esp32LiveBtn) els.esp32LiveBtn.textContent = "Live";
}

function scheduleNextEsp32Auto() {
  if (state.esp32.autoTimer) {
    window.clearTimeout(state.esp32.autoTimer);
    state.esp32.autoTimer = null;
  }
  if (!state.esp32.autoEnabled || !state.esp32.active) return;
  state.esp32.autoTimer = window.setTimeout(() => {
    state.esp32.autoTimer = null;
    if (state.esp32.autoEnabled && state.esp32.active && !state.esp32.busy) {
      analyzeFromEsp32("manual");
    }
  }, ESP32_AUTO_DELAY_MS);
}

function stopEsp32Auto() {
  state.esp32.autoEnabled = false;
  if (state.esp32.autoTimer) {
    window.clearTimeout(state.esp32.autoTimer);
    state.esp32.autoTimer = null;
  }
  if (els.esp32AutoToggle) els.esp32AutoToggle.checked = false;
}

els.esp32Preview.addEventListener("error", () => {
  if (!state.esp32.streaming) return;
  stopEsp32Stream();
  setEsp32ConnectionUI(false, "Live stream terputus - cek koneksi ESP32");
});

async function loadEsp32History() {
  try {
    const response = await fetch("/api/esp32/latest", { cache: "no-store" });
    if (!response.ok) return;
    const data = await response.json();
    const history = data.history || [];
    renderEsp32History(history);
    if (data.stats) renderLabStats(data.stats);

    // Only refresh the ESP32-CAM preview while its tab is visible, and only with
    // captures that really came from the ESP32 (webcam captures use another stage).
    if (els.esp32Pane.hidden) return;
    const latestEsp = history.find((item) => (item.source || "esp32") === "esp32");
    if (!state.esp32.streaming && latestEsp && latestEsp.capture_id !== state.esp32.lastCaptureId) {
      state.esp32.lastCaptureId = latestEsp.capture_id;
      els.esp32Preview.src = `/api/capture/${latestEsp.capture_id}/image?v=${latestEsp.capture_id}`;
      els.esp32Preview.hidden = false;
      els.esp32Empty.hidden = true;
      els.esp32CaptureMeta.hidden = false;
      els.esp32CaptureMeta.textContent = `#${latestEsp.capture_id} · ${latestEsp.device_id} · ${formatShortTime(latestEsp.timestamp)} · ${Number(latestEsp.shoe_count ?? 0)} sepatu`;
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
    if (!response.ok) throw new Error(data.detail || "Pencarian ESP32 gagal.");
    const devices = data.devices || [];
    renderDiscoveredDevices(devices);
    if (devices.length) {
      const first = devices[0];
      els.esp32UrlInput.value = first.url;
      getEsp32Url();
      if (first.stream_port) state.esp32.streamPort = Number(first.stream_port);
      const parts = [first.device_id || "ESP32-CAM", first.ip || first.url];
      if (first.rssi) parts.push(first.rssi + " dBm");
      setEsp32ConnectionUI(true, parts.join(" · "));
      if (first.camera_ready !== false) startEsp32Stream(first.url, state.esp32.streamPort);
      els.hint.textContent = "Ditemukan " + devices.length + " perangkat ESP32-CAM. Live stream dan Mode Jaga Lab aktif.";
      scheduleAutoStartGuard();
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
    const response = await fetch("/api/esp32/camera/status?url=" + encodeURIComponent(url), { cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.detail || "ESP32 tidak merespons.");
    if (data.stream_port) state.esp32.streamPort = Number(data.stream_port);
    const parts = [data.device_id || "ESP32-CAM", data.ip || url];
    if (data.wifi_connected && data.rssi) parts.push(data.rssi + " dBm");
    parts.push(data.camera_ready ? "Kamera siap" : "Kamera belum siap");
    setEsp32ConnectionUI(true, parts.join(" · "));
    els.hint.textContent = "ESP32-CAM terhubung! Live stream siap · klik Jepret & Analisis.";
    scheduleAutoStartGuard();
    if (showSnapshot && data.camera_ready) startEsp32Stream(url, state.esp32.streamPort);
  } catch (error) {
    setEsp32ConnectionUI(false, "Gagal terhubung ke alamat tersebut");
    showError(error.message || "Tidak dapat terhubung ke ESP32.");
  } finally {
    els.esp32CheckBtn.disabled = false;
    els.esp32CheckBtn.textContent = "Cek";
  }
}

/* ------------------------------------------------------------------ */
/* Admin PC Audio Alert (alrm.mp3 bawaan) & Notif                       */
/* ------------------------------------------------------------------ */

function ensureAudioContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!state.audio.ctx) {
    state.audio.ctx = new AudioCtx();
  }
  if (state.audio.ctx.state === "suspended") {
    state.audio.ctx.resume().catch(() => {});
  }
  return state.audio.ctx;
}

function playFallbackChime() {
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [
    { freq: 880, start: 0, dur: 0.18 },
    { freq: 659.25, start: 0.2, dur: 0.28 },
    { freq: 880, start: 0.55, dur: 0.18 },
    { freq: 659.25, start: 0.75, dur: 0.32 },
  ];

  notes.forEach(({ freq, start, dur }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now + start);
    gain.gain.setValueAtTime(0.001, now + start);
    gain.gain.exponentialRampToValueAtTime(0.24, now + start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + start);
    osc.stop(now + start + dur + 0.02);
  });
}

async function playAlertSound() {
  ensureAudioContext();
  try {
    if (state.audio.player) {
      state.audio.player.pause();
      state.audio.player.currentTime = 0;
    }
    const player = new Audio(DEFAULT_ALERT_AUDIO_URL);
    player.volume = 1.0;
    state.audio.player = player;
    await player.play();
    return;
  } catch {
    // Use the built-in chime if alrm.mp3 cannot play.
  }
  playFallbackChime();
}

function requestDesktopNotifPermission() {
  if (!els.desktopNotifToggle?.checked) return;
  if (!("Notification" in window)) return;
  if (Notification.permission === "default") {
    Notification.requestPermission().catch(() => {});
  }
}

function sendDesktopNotification(payload) {
  if (!els.desktopNotifToggle?.checked) return;
  if (!("Notification" in window) || Notification.permission !== "granted") return;

  const conf = formatPercent(payload.confidence);
  const timeStr = formatShortTime(payload.timestamp);
  try {
    new Notification("Peringatan ShoeSense: Sepatu Berantakan!", {
      body: `Terdeteksi sepatu tidak rapi (${conf}) pada ${timeStr}. Mohon ingatkan pengunjung lab untuk merapikan sepatu.`,
      tag: "shoesense-messy-alert",
      renotify: true,
    });
  } catch {
    // Ignore browser notification restrictions
  }
}

function showAdminAlertBanner(payload) {
  if (!els.adminAlertBanner) return;
  const conf = formatPercent(payload.confidence);
  const timeStr = formatShortTime(payload.timestamp);
  els.adminAlertTitle.textContent = `Sepatu Terdeteksi Berantakan (${conf}) · ${timeStr}`;
  els.adminAlertDesc.textContent = `Memutar alarm "alrm.mp3" di PC Admin. Tolong sepatu dirapikan terlebih dahulu.`;
  els.adminAlertBanner.hidden = false;
}

function triggerMessyAlert(payload, { respectCooldown = true } = {}) {
  const cooldownMs = Number(els.guardCooldownSelect?.value || 15) * 1000;
  const now = Date.now();
  if (respectCooldown && now - state.guard.lastAlertAt < cooldownMs) {
    return;
  }
  state.guard.lastAlertAt = now;

  showAdminAlertBanner(payload);
  if (els.soundEnabledToggle?.checked) {
    playAlertSound();
  }
  sendDesktopNotification(payload);
}

/* ------------------------------------------------------------------ */
/* Person Detection Overlay & Lab Guard State Machine                  */
/* ------------------------------------------------------------------ */

const DETECTION_STYLES = {
  person: { stroke: "#f59e0b", fill: "rgba(245, 158, 11, 0.92)", text: "#111827", fallback: "Orang" },
  shoe: { stroke: "#38bdf8", fill: "rgba(56, 189, 248, 0.92)", text: "#082f49", fallback: "Sepatu" },
};

function clearOverlayCanvas(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  canvas.hidden = true;
}

function clearPersonOverlay() {
  state.guard.lastBoxes = [];
  clearOverlayCanvas(els.esp32OverlayCanvas);
}

function clearCameraOverlay() {
  clearOverlayCanvas(els.cameraOverlayCanvas);
}

function drawDetectionBoxes(canvas, media, boxes, fit = "contain") {
  if (!canvas || !media) return;

  const mediaWidth = media.naturalWidth || media.videoWidth || 0;
  const mediaHeight = media.naturalHeight || media.videoHeight || 0;
  const stage = media.parentElement;

  if (!boxes || !boxes.length || !mediaWidth || !mediaHeight || !stage) {
    clearOverlayCanvas(canvas);
    return;
  }

  const stageRect = stage.getBoundingClientRect();
  if (!stageRect.width || !stageRect.height) {
    clearOverlayCanvas(canvas);
    return;
  }

  canvas.width = Math.max(1, Math.round(stageRect.width));
  canvas.height = Math.max(1, Math.round(stageRect.height));
  canvas.hidden = false;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Map normalized boxes onto the rendered media area for object-fit: contain/cover.
  const scale =
    fit === "cover"
      ? Math.max(canvas.width / mediaWidth, canvas.height / mediaHeight)
      : Math.min(canvas.width / mediaWidth, canvas.height / mediaHeight);
  const drawW = mediaWidth * scale;
  const drawH = mediaHeight * scale;
  const offsetX = (canvas.width - drawW) / 2;
  const offsetY = (canvas.height - drawH) / 2;

  ctx.lineWidth = 2.5;
  ctx.font = "700 12px system-ui, sans-serif";
  ctx.textBaseline = "alphabetic";

  boxes.forEach((box) => {
    if (!box || box.x2 <= box.x1 || box.y2 <= box.y1) return;

    const kind = box.class === "shoe" || String(box.label || "").includes("Sepatu") ? "shoe" : "person";
    const style = DETECTION_STYLES[kind] || DETECTION_STYLES.person;

    const x = offsetX + box.x1 * drawW;
    const y = offsetY + box.y1 * drawH;
    const w = Math.max(8, (box.x2 - box.x1) * drawW);
    const h = Math.max(8, (box.y2 - box.y1) * drawH);

    ctx.strokeStyle = style.stroke;
    ctx.strokeRect(x, y, w, h);

    const conf = Number.isFinite(Number(box.conf)) ? Math.round(Number(box.conf)) : null;
    const label = `${box.label || style.fallback}${conf === null ? "" : ` ${conf}%`}`;
    const textW = ctx.measureText(label).width + 12;
    const tagH = 20;
    const tagX = Math.min(Math.max(2, x), Math.max(2, canvas.width - textW - 2));
    const tagY = y - tagH - 2 < 0 ? y + 2 : y - tagH - 2;

    ctx.fillStyle = style.fill;
    ctx.fillRect(tagX, tagY, textW, tagH);
    ctx.fillStyle = style.text;
    ctx.fillText(label, tagX + 6, tagY + 14);
  });
}

function drawPersonOverlay(boxes) {
  state.guard.lastBoxes = boxes || [];
  drawDetectionBoxes(els.esp32OverlayCanvas, els.esp32Preview, boxes, "contain");
}

function drawCameraOverlay(boxes) {
  drawDetectionBoxes(els.cameraOverlayCanvas, els.cameraVideo, boxes, "cover");
}

function setGuardPhaseUI(phase, text, detail) {
  state.guard.phase = phase;
  if (!els.guardBanner) return;

  const classMap = {
    off: "is-off",
    standby: "is-standby",
    person_detected: "is-person",
    settling: "is-settling",
    analyze: "is-analyze",
    cooldown: "is-cooldown",
  };
  const badgeMap = {
    off: "NONAKTIF",
    standby: "SIAGA",
    person_detected: "ORANG TERDETEKSI",
    settling: "MENUNGGU MASUK",
    analyze: "MENGANALISIS",
    cooldown: "PENDINGINAN",
  };

  els.guardBanner.className = `guard-banner ${classMap[phase] || "is-off"}`;
  els.guardPhaseBadge.textContent = badgeMap[phase] || "SIAGA";
  if (text) els.guardBannerText.textContent = text;
  if (detail) els.guardDetailMeta.textContent = detail;
}

async function analyzeFromEsp32(triggerMode = "manual") {
  if (state.esp32.busy) return null;
  const url = getEsp32Url();
  state.esp32.busy = true;
  els.esp32AnalyzeBtn.disabled = true;
  els.esp32AnalyzeBtn.textContent = "Mengambil & Analisis…";
  clearError();
  clearPersonOverlay();
  try {
    const response = await fetch("/api/esp32/camera/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url,
        notify_led: true,
        trigger: triggerMode,
        prefer_live: state.esp32.streaming,
        conf: Number(els.guardConfSelect?.value || 0.35),
        model: getSelectedModel(),
      }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.detail || "Gagal mengambil foto & menganalisis dari ESP32.");
    state.esp32.lastCaptureId = payload.capture_id;
    if (!state.esp32.streaming) {
      els.esp32Preview.onload = () => drawPersonOverlay(payload.detection?.boxes || []);
      els.esp32Preview.src = payload.image_url;
      els.esp32Preview.hidden = false;
      els.esp32Empty.hidden = true;
    }
    els.esp32CaptureMeta.hidden = false;
    const sourceTag = payload.frame_source === "live_stream" ? "Live" : "Capture";
    els.esp32CaptureMeta.textContent = "#" + payload.capture_id + " (" + sourceTag + ") · "
      + payload.device_id + " · " + formatShortTime(payload.timestamp) + " · " + formatBytes(payload.image_size_bytes);
    setEsp32ConnectionUI(true, payload.device_id + " · " + payload.camera_url);
    renderResult(payload);
    if (payload.stats) renderLabStats(payload.stats);
    loadEsp32History();
    if (payload.is_messy) {
      triggerMessyAlert(payload, { respectCooldown: triggerMode === "guard_auto" });
    } else if (els.adminAlertBanner) {
      els.adminAlertBanner.hidden = true;
    }
    return payload;
  } catch (error) {
    setEsp32ConnectionUI(false, "Gagal mengambil foto dari ESP32");
    showError(error.message || "Gagal mengambil foto dari ESP32.");
    if (state.esp32.autoEnabled) stopEsp32Auto();
    return null;
  } finally {
    state.esp32.busy = false;
    els.esp32AnalyzeBtn.disabled = false;
    els.esp32AnalyzeBtn.textContent = "Jepret & Analisis";
    if (state.esp32.autoEnabled) scheduleNextEsp32Auto();
  }
}

function scheduleNextGuardTick(delayMs) {
  if (!state.guard.running) return;
  if (state.guard.timer) {
    window.clearTimeout(state.guard.timer);
  }
  state.guard.timer = window.setTimeout(runGuardTick, Math.max(300, delayMs));
}

function enterGuardCooldown(lastPayload) {
  const cooldownSec = Number(els.guardCooldownSelect?.value || 15);
  state.guard.cooldownUntil = Date.now() + cooldownSec * 1000;

  const statusWord = lastPayload?.is_messy
    ? "BERANTAKAN — peringatan suara & notif admin telah dikirim"
    : "RAPI — kondisi sepatu tertata baik";

  const updateCountdown = () => {
    if (!state.guard.running) return;
    const remSec = Math.ceil((state.guard.cooldownUntil - Date.now()) / 1000);
    if (remSec <= 0) {
      window.clearInterval(state.guard.cooldownTimer);
      state.guard.cooldownTimer = null;
      const pollSec = (Number(els.guardPollSelect?.value || 2000) / 1000).toFixed(1).replace(".0", "");
      setGuardPhaseUI(
        "standby",
        `Siaga memantau pintu lab (cek tiap ${pollSec} dtk · aman untuk ESP32)…`,
        "Menunggu orang terdeteksi di area rak sepatu."
      );
      scheduleNextGuardTick(500);
      return;
    }
    setGuardPhaseUI(
      "cooldown",
      `Selesai diperiksa (${statusWord}). Kembali siaga dalam ${remSec} dtk…`,
      "Jeda pendinginan mencegah suara & foto berulang terlalu cepat."
    );
  };

  if (state.guard.cooldownTimer) window.clearInterval(state.guard.cooldownTimer);
  updateCountdown();
  state.guard.cooldownTimer = window.setInterval(updateCountdown, 1000);
}

async function runGuardTick() {
  if (!state.guard.running || !state.esp32.active) {
    stopGuardMode();
    return;
  }
  if (state.esp32.busy) {
    scheduleNextGuardTick(600);
    return;
  }

  const pollMs = Number(els.guardPollSelect?.value || 2000);
  const settleSec = Number(els.guardSettleSelect?.value || 3);
  const conf = Number(els.guardConfSelect?.value || 0.35);
  const url = getEsp32Url();

  try {
    const response = await fetch("/api/esp32/guard/tick", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, conf }),
    });
    const tick = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(tick.detail || "Gagal mengambil frame pantau dari ESP32.");
    }

    state.guard.consecutiveErrors = 0;
    clearError();
    setEsp32ConnectionUI(true, `${tick.device_id} · ${tick.camera_url}`);

    // Update live preview using the same frame (no extra ESP32 capture)
    els.esp32Preview.onload = () => {
      drawPersonOverlay(tick.boxes || []);
    };
    els.esp32Preview.src = tick.frame_url;
    els.esp32Preview.hidden = false;
    els.esp32Empty.hidden = true;
    els.esp32CaptureMeta.hidden = false;
    els.esp32CaptureMeta.textContent = `Pantau #${tick.frame_id} · ${formatShortTime(tick.timestamp)} · Orang: ${tick.person_count} · Sepatu: ${tick.shoe_count ?? 0} (${tick.detect_latency_ms} ms)`;

    const hasPerson = Boolean(tick.person_detected);

    if (state.guard.phase === "standby") {
      if (hasPerson) {
        state.guard.absentSince = 0;
        setGuardPhaseUI(
          "person_detected",
          `Orang terdeteksi (${tick.person_count} orang · ${tick.shoe_count ?? 0} sepatu) — menunggu selesai melepas sepatu & masuk lab…`,
          `Deteksi Pure YOLO ${tick.max_confidence}% · Belum memotret agar rak tidak terhalang.`
        );
      } else {
        const pollSec = (pollMs / 1000).toFixed(1).replace(".0", "");
        setGuardPhaseUI(
          "standby",
          `Siaga memantau pintu lab (cek tiap ${pollSec} dtk · aman untuk ESP32)…`,
          `Terakhir dicek ${formatShortTime(tick.timestamp)} · Tidak ada orang di depan rak.`
        );
      }
      scheduleNextGuardTick(pollMs);
      return;
    }

    if (state.guard.phase === "person_detected") {
      if (hasPerson) {
        setGuardPhaseUI(
          "person_detected",
          `Orang masih di depan rak (${tick.person_count} orang · ${tick.shoe_count ?? 0} sepatu) — menunggu masuk ke dalam lab…`,
          `Deteksi Pure YOLO ${tick.max_confidence}% · Klasifikasi dimulai setelah area kosong.`
        );
        scheduleNextGuardTick(pollMs);
      } else {
        state.guard.absentSince = Date.now();
        setGuardPhaseUI(
          "settling",
          `Orang sudah masuk lab — memotret sepatu dalam ${settleSec} detik…`,
          "Memastikan area rak benar-benar kosong sebelum capture resmi."
        );
        scheduleNextGuardTick(Math.min(pollMs, Math.max(900, settleSec * 1000)));
      }
      return;
    }

    if (state.guard.phase === "settling") {
      if (hasPerson) {
        state.guard.absentSince = 0;
        setGuardPhaseUI(
          "person_detected",
          `Orang muncul kembali (${tick.person_count} orang · ${tick.shoe_count ?? 0} sepatu) — menunggu lagi sampai masuk lab…`,
          "Timer capture direset otomatis agar foto rak tetap bersih."
        );
        scheduleNextGuardTick(pollMs);
        return;
      }

      const elapsedSec = (Date.now() - state.guard.absentSince) / 1000;
      const remainingSec = Math.max(0, settleSec - elapsedSec);

      if (remainingSec > 0.35) {
        setGuardPhaseUI(
          "settling",
          `Area kosong — memotret & menganalisis sepatu dalam ${Math.ceil(remainingSec)} detik…`,
          "Menunggu stabil sebelum menjalankan model klasifikasi sepatu."
        );
        scheduleNextGuardTick(Math.min(pollMs, remainingSec * 1000));
        return;
      }

      // Person has entered the lab and area is settled -> capture & classify shoes!
      setGuardPhaseUI(
        "analyze",
        "Mengambil foto bersih & mengklasifikasikan susunan sepatu…",
        "Tahap 2: Menjalankan model klasifikasi sepatu pada foto rak yang kosong."
      );
      clearPersonOverlay();
      const result = await analyzeFromEsp32("guard_auto");
      if (state.guard.running) {
        enterGuardCooldown(result);
      }
      return;
    }

    scheduleNextGuardTick(pollMs);
  } catch (error) {
    state.guard.consecutiveErrors += 1;
    setEsp32ConnectionUI(false, "Koneksi ESP32 terganggu");
    showError(error.message || "Gagal mengambil frame pantau dari ESP32.");

    if (state.guard.consecutiveErrors >= 3) {
      stopGuardMode("Koneksi ESP32 terganggu — mencoba menghubungkan kembali otomatis…");
      scheduleAutoStartGuard(3000);
    } else {
      scheduleNextGuardTick(Math.max(pollMs, 2500));
    }
  }
}

function scheduleAutoStartGuard(delayMs = 600) {
  if (state.guard.autoTimer) {
    window.clearTimeout(state.guard.autoTimer);
    state.guard.autoTimer = null;
  }
  if (state.guard.running || els.esp32Pane.hidden) return;
  state.guard.autoTimer = window.setTimeout(() => {
    state.guard.autoTimer = null;
    autoStartEsp32Guard();
  }, Math.max(0, delayMs));
}

async function autoStartEsp32Guard() {
  if (state.guard.running || els.esp32Pane.hidden) return;

  if (!state.esp32.connected) {
    setGuardPhaseUI(
      "off",
      "Mode Jaga Lab aktif otomatis — mencari koneksi ESP32-CAM…",
      "Pastikan PC Admin terhubung ke hotspot ShoeSense-CAM (192.168.4.1) atau Wi-Fi lab yang sama."
    );
    try {
      const url = getEsp32Url();
      const response = await fetch(`/api/esp32/camera/status?url=${encodeURIComponent(url)}`, {
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.detail || "ESP32 tidak merespons.");
      }
      const parts = [data.device_id || "ESP32-S3 CAM", data.ip || url];
      if (data.wifi_connected && data.rssi) parts.push(`${data.rssi} dBm`);
      setEsp32ConnectionUI(true, parts.join(" · "));
    } catch {
      setEsp32ConnectionUI(false, "Mode Jaga Lab otomatis — menunggu ESP32-CAM terhubung");
      setGuardPhaseUI(
        "off",
        "Mode Jaga Lab otomatis aktif — menunggu ESP32-CAM terhubung…",
        "Konek PC ke hotspot ShoeSense-CAM atau klik Cari Otomatis; Mode Jaga Lab langsung berjalan otomatis."
      );
      scheduleAutoStartGuard(3000);
      return;
    }
  }

  if (state.guard.running || els.esp32Pane.hidden) return;
  startGuardMode();
}

function startGuardMode() {
  if (state.guard.running) return;
  if (state.camera.guardRunning) stopCameraGuardMode();
  ensureAudioContext();
  requestDesktopNotifPermission();
  clearError();

  state.guard.running = true;
  state.guard.consecutiveErrors = 0;
  state.guard.absentSince = 0;

  const pollSec = (Number(els.guardPollSelect?.value || 2000) / 1000).toFixed(1).replace(".0", "");
  setGuardPhaseUI(
    "standby",
    `Siaga memantau pintu lab (cek tiap ${pollSec} dtk · aman untuk ESP32)…`,
    "Mengambil frame pantau pertama dari ESP32-CAM…"
  );
  runGuardTick();
}

function stopGuardMode(reasonText) {
  state.guard.running = false;
  if (state.guard.autoTimer) {
    window.clearTimeout(state.guard.autoTimer);
    state.guard.autoTimer = null;
  }
  if (state.guard.timer) {
    window.clearTimeout(state.guard.timer);
    state.guard.timer = null;
  }
  if (state.guard.cooldownTimer) {
    window.clearInterval(state.guard.cooldownTimer);
    state.guard.cooldownTimer = null;
  }
  clearPersonOverlay();

  setGuardPhaseUI(
    "off",
    reasonText || "Mode Jaga Lab dijeda saat berpindah tab.",
    "Mode Jaga Lab berjalan otomatis saat tab ESP32-CAM dibuka dan kamera terhubung."
  );
}

els.esp32UrlInput.value = state.esp32.cameraUrl;
els.esp32EndpointHint.textContent = state.esp32.cameraUrl;

els.esp32UrlInput.addEventListener("change", () => {
  const url = getEsp32Url();
  if (state.esp32.streaming) startEsp32Stream(url, state.esp32.streamPort);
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
    if (state.esp32.streaming) stopEsp32Stream();
    else startEsp32Stream(getEsp32Url(), state.esp32.streamPort);
  });
}
if (els.esp32AutoToggle) {
  els.esp32AutoToggle.addEventListener("change", () => {
    if (els.esp32AutoToggle.checked) {
      state.esp32.autoEnabled = true;
      if (!state.esp32.streaming) startEsp32Stream(getEsp32Url(), state.esp32.streamPort);
      analyzeFromEsp32("manual");
    } else {
      stopEsp32Auto();
    }
  });
}
els.esp32AnalyzeBtn.addEventListener("click", () => {
  ensureAudioContext();
  requestDesktopNotifPermission();
  analyzeFromEsp32("manual");
});

if (els.adminAlertDismissBtn) {
  els.adminAlertDismissBtn.addEventListener("click", () => {
    els.adminAlertBanner.hidden = true;
  });
}

if (els.testAlertAudioBtn) {
  els.testAlertAudioBtn.addEventListener("click", () => {
    requestDesktopNotifPermission();
    playAlertSound();
  });
}

if (els.desktopNotifToggle) {
  els.desktopNotifToggle.addEventListener("change", () => {
    if (els.desktopNotifToggle.checked) {
      requestDesktopNotifPermission();
    }
  });
}

if (els.clearHistoryBtn) {
  els.clearHistoryBtn.addEventListener("click", async () => {
    if (!window.confirm("Hapus seluruh riwayat ketertiban lab yang tersimpan?")) return;
    try {
      const response = await fetch("/api/esp32/history", { method: "DELETE" });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        renderEsp32History([]);
        if (data.stats) renderLabStats(data.stats);
      }
    } catch {
      showError("Gagal menghapus riwayat.");
    }
  });
}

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
loadEsp32History();
loadSamples();
