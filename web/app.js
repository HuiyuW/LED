const elements = {
  form: document.querySelector("#connectionForm"),
  host: document.querySelector("#hostInput"),
  port: document.querySelector("#portInput"),
  path: document.querySelector("#pathInput"),
  username: document.querySelector("#usernameInput"),
  password: document.querySelector("#passwordInput"),
  remember: document.querySelector("#rememberInput"),
  connect: document.querySelector("#connectButton"),
  disconnect: document.querySelector("#disconnectButton"),
  mqttStatus: document.querySelector("#mqttStatus"),
  ledStatus: document.querySelector("#ledStatus"),
  log: document.querySelector("#logOutput"),
  modeTabs: document.querySelectorAll("[data-mode]"),
  modePanels: document.querySelectorAll("[data-panel]"),
  drawColor: document.querySelector("#drawColorInput"),
  brush: document.querySelector("#brushInput"),
  drawTools: document.querySelectorAll("[data-draw-tool]"),
  fillDraw: document.querySelector("#fillDrawButton"),
  clearDraw: document.querySelector("#clearDrawButton"),
  text: document.querySelector("#textInput"),
  textColor: document.querySelector("#textColorInput"),
  textBg: document.querySelector("#textBgInput"),
  textFont: document.querySelector("#textFontInput"),
  textWeight: document.querySelector("#textWeightInput"),
  textStyle: document.querySelector("#textStyleInput"),
  textAlign: document.querySelector("#textAlignInput"),
  fontSize: document.querySelector("#fontSizeInput"),
  textY: document.querySelector("#textYInput"),
  scrollSpeed: document.querySelector("#scrollSpeedInput"),
  scroll: document.querySelector("#scrollInput"),
  emojiButtons: document.querySelectorAll("[data-emoji]"),
  restartText: document.querySelector("#restartTextButton"),
  stopText: document.querySelector("#stopTextButton"),
  infoLocation: document.querySelector("#infoLocationInput"),
  infoLine1: document.querySelector("#infoLine1Input"),
  infoLine2: document.querySelector("#infoLine2Input"),
  infoLine1Color: document.querySelector("#infoLine1ColorInput"),
  infoLine1Font: document.querySelector("#infoLine1FontInput"),
  infoLine1Weight: document.querySelector("#infoLine1WeightInput"),
  infoLine1Style: document.querySelector("#infoLine1StyleInput"),
  infoLine1Size: document.querySelector("#infoLine1SizeInput"),
  infoLine1X: document.querySelector("#infoLine1XInput"),
  infoLine1Y: document.querySelector("#infoLine1YInput"),
  infoLine2Color: document.querySelector("#infoLine2ColorInput"),
  infoLine2Font: document.querySelector("#infoLine2FontInput"),
  infoLine2Weight: document.querySelector("#infoLine2WeightInput"),
  infoLine2Style: document.querySelector("#infoLine2StyleInput"),
  infoLine2Size: document.querySelector("#infoLine2SizeInput"),
  infoLine2X: document.querySelector("#infoLine2XInput"),
  infoLine2Y: document.querySelector("#infoLine2YInput"),
  infoBg: document.querySelector("#infoBgInput"),
  infoRefresh: document.querySelector("#infoRefreshInput"),
  weatherStatus: document.querySelector("#weatherStatus"),
  image: document.querySelector("#imageInput"),
  orientation: document.querySelector("#orientationInput"),
  fit: document.querySelector("#fitInput"),
  offsetX: document.querySelector("#offsetXInput"),
  offsetY: document.querySelector("#offsetYInput"),
  zoom: document.querySelector("#zoomInput"),
  brightness: document.querySelector("#brightnessInput"),
  center: document.querySelector("#centerButton"),
  resetImage: document.querySelector("#resetImageButton"),
  clearFrame: document.querySelector("#clearFrameButton"),
  sendFrame: document.querySelector("#sendFrameButton"),
  live: document.querySelector("#liveInput"),
  sourceCanvas: document.querySelector("#sourceCanvas"),
  workCanvas: document.querySelector("#workCanvas"),
  preview: document.querySelector("#matrixPreview"),
  modeInfo: document.querySelector("#modeInfo"),
  frameInfo: document.querySelector("#frameInfo"),
  connectionButtons: document.querySelectorAll(".requires-connection"),
};

const STORAGE_KEY = "led-board-web-settings";
const FRAME_TOPIC = "led/frame";
const STATUS_TOPIC = "led/status";
const WIDTH = 64;
const HEIGHT = 32;
const PIXEL_COUNT = WIDTH * HEIGHT;
const BLACK = "#000000";
const PIXELS_PER_PACKET = 80;
const LIVE_DEBOUNCE_MS = 420;
const SCROLL_INTERVAL_MS = 420;
const INFO_CLOCK_MS = 60000;
const WEATHER_REFRESH_MS = 15 * 60 * 1000;
const BERLIN_WEATHER_URL = "https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.405&current=temperature_2m,weather_code,wind_speed_10m&timezone=Europe%2FBerlin";

let client = null;
let activeMode = "draw";
let activeDrawTool = "pencil";
let sourceImage = null;
let sourceName = "";
let previewPixels = [];
let frameBuffer = Array(PIXEL_COUNT).fill(BLACK);
let liveTimer = null;
let scrollTimer = null;
let scrollX = WIDTH;
let textWidth = 0;
let sending = false;
let drawing = false;
let sendQueued = false;
let infoTimer = null;
let weatherTimer = null;
let weatherData = null;

boot();

function boot() {
  buildPreview();
  drawEmptyState();
  loadSettings();
  bindEvents();
  setMqttStatus("idle", "MQTT Disconnected");
  setLedStatus("idle", "LED Unknown");
  setMode("draw", false);
  updateActionStates();
  log("Ready");
}

function bindEvents() {
  elements.form.addEventListener("submit", (event) => {
    event.preventDefault();
    connect();
  });

  elements.disconnect.addEventListener("click", disconnect);

  elements.modeTabs.forEach((button) => {
    button.addEventListener("click", () => setMode(button.dataset.mode));
  });

  elements.drawTools.forEach((button) => {
    button.addEventListener("click", () => setDrawTool(button.dataset.drawTool));
  });

  elements.fillDraw.addEventListener("click", () => {
    fillFrame(normalizeColor(elements.drawColor.value));
    renderSourcePreview();
    maybeLiveSend();
  });

  elements.clearDraw.addEventListener("click", () => {
    clearFrame(false);
    maybeLiveSend();
  });

  elements.preview.addEventListener("pointerdown", (event) => {
    if (activeMode !== "draw") {
      return;
    }

    drawing = true;
    elements.preview.setPointerCapture(event.pointerId);
    paintFromEvent(event);
  });

  elements.preview.addEventListener("pointermove", (event) => {
    if (drawing && activeMode === "draw") {
      paintFromEvent(event);
    }
  });

  elements.preview.addEventListener("pointerup", () => {
    drawing = false;
    maybeLiveSend();
  });

  elements.preview.addEventListener("pointercancel", () => {
    drawing = false;
  });

  [elements.drawColor, elements.brush].forEach((input) => {
    input.addEventListener("input", () => renderSourcePreview());
  });

  elements.emojiButtons.forEach((button) => {
    button.addEventListener("click", () => {
      insertTextAtCursor(elements.text, button.dataset.emoji);
      restartTextScroll();
      setMode("text");
      renderActiveMode(true);
    });
  });
  [elements.text, elements.textColor, elements.textBg, elements.textFont, elements.textWeight, elements.textStyle, elements.textAlign, elements.fontSize, elements.textY, elements.scrollSpeed, elements.scroll].forEach((input) => {
    input.addEventListener("input", () => {
      restartTextScroll();
      renderActiveMode(true);
    });
  });

  elements.restartText.addEventListener("click", () => {
    elements.scroll.checked = true;
    restartTextScroll();
    renderActiveMode(true);
  });

  elements.stopText.addEventListener("click", () => {
    elements.scroll.checked = false;
    stopTextScroll();
    renderActiveMode(true);
  });

  [elements.infoLocation, elements.infoLine1, elements.infoLine2, elements.infoLine1Color, elements.infoLine1Font, elements.infoLine1Weight, elements.infoLine1Style, elements.infoLine1Size, elements.infoLine1X, elements.infoLine1Y, elements.infoLine2Color, elements.infoLine2Font, elements.infoLine2Weight, elements.infoLine2Style, elements.infoLine2Size, elements.infoLine2X, elements.infoLine2Y, elements.infoBg, elements.infoRefresh].forEach((input) => {
    input.addEventListener("input", () => {
      renderActiveMode(true);
      updateInfoTimers();
    });
  });

  elements.image.addEventListener("change", handleImageFile);
  [elements.orientation, elements.fit, elements.offsetX, elements.offsetY, elements.zoom, elements.brightness].forEach((input) => {
    input.addEventListener("input", () => renderActiveMode(true));
  });

  elements.center.addEventListener("click", () => {
    elements.offsetX.value = "0";
    elements.offsetY.value = "0";
    renderActiveMode(true);
  });

  elements.resetImage.addEventListener("click", () => {
    resetImageControls();
    renderActiveMode(true);
  });

  elements.clearFrame.addEventListener("click", () => {
    clearFrame(true);
  });

  elements.sendFrame.addEventListener("click", () => sendCurrentFrame());
}

function buildPreview() {
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < PIXEL_COUNT; index += 1) {
    const pixel = document.createElement("span");
    pixel.className = "pixel";
    previewPixels.push(pixel);
    fragment.append(pixel);
  }

  elements.preview.append(fragment);
}

function insertTextAtCursor(input, value) {
  const start = input.selectionStart || input.value.length;
  const end = input.selectionEnd || input.value.length;
  input.value = `${input.value.slice(0, start)}${value}${input.value.slice(end)}`;
  input.focus();
  const next = start + value.length;
  input.setSelectionRange(next, next);
}
function setMode(mode, allowLive = true) {
  activeMode = mode;
  drawing = false;

  elements.modeTabs.forEach((button) => {
    const active = button.dataset.mode === mode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", active ? "true" : "false");
  });

  elements.modePanels.forEach((panel) => {
    const active = panel.dataset.panel === mode;
    panel.classList.toggle("is-active", active);
    panel.hidden = !active;
  });

  if (mode !== "text") {
    stopTextScroll();
  } else {
    restartTextScroll();
  }

  updateInfoTimers();
  renderActiveMode(allowLive);
}

function setDrawTool(tool) {
  activeDrawTool = tool;

  elements.drawTools.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.drawTool === tool);
  });
}

function paintFromEvent(event) {
  event.preventDefault();
  const point = eventToPixel(event);

  if (!point) {
    return;
  }

  const color = activeDrawTool === "eraser" ? BLACK : normalizeColor(elements.drawColor.value);
  const brushSize = Number(elements.brush.value);
  const radius = Math.floor(brushSize / 2);

  for (let y = point.y - radius; y <= point.y + radius; y += 1) {
    for (let x = point.x - radius; x <= point.x + radius; x += 1) {
      if (x >= 0 && x < WIDTH && y >= 0 && y < HEIGHT) {
        setPixel(x, y, color);
      }
    }
  }

  renderSourcePreview();
}

function eventToPixel(event) {
  const rect = elements.preview.getBoundingClientRect();
  const x = Math.floor(((event.clientX - rect.left) / rect.width) * WIDTH);
  const y = Math.floor(((event.clientY - rect.top) / rect.height) * HEIGHT);

  if (x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT) {
    return null;
  }

  return { x, y };
}

function setPixel(x, y, color) {
  const index = y * WIDTH + x;
  frameBuffer[index] = color;
  previewPixels[index].style.background = color;
}

function fillFrame(color) {
  frameBuffer.fill(color);
  previewPixels.forEach((pixel) => {
    pixel.style.background = color;
  });
  updateFrameInfo();
}

function clearFrame(sendToLed) {
  stopTextScroll();
  frameBuffer.fill(BLACK);
  previewPixels.forEach((pixel) => {
    pixel.style.background = BLACK;
  });
  renderSourcePreview();
  updateFrameInfo();

  if (sendToLed) {
    maybeLiveSend(true);
  }
}

function renderActiveMode(allowLive) {
  if (activeMode === "draw") {
    renderSourcePreview();
    updateFrameInfo("Draw mode");
  }

  if (activeMode === "text") {
    renderTextFrame();
  }

  if (activeMode === "info") {
    renderInfoFrame();
  }

  if (activeMode === "image") {
    renderImageFrame();
  }

  updateActionStates();

  if (allowLive) {
    maybeLiveSend();
  }
}

function renderSourcePreview() {
  frameBufferToWorkCanvas();
  const ctx = elements.sourceCanvas.getContext("2d");
  ctx.fillStyle = "#10161a";
  ctx.fillRect(0, 0, elements.sourceCanvas.width, elements.sourceCanvas.height);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(elements.workCanvas, 0, 0, elements.sourceCanvas.width, elements.sourceCanvas.height);
}

function frameBufferToWorkCanvas() {
  const ctx = elements.workCanvas.getContext("2d");
  const imageData = ctx.createImageData(WIDTH, HEIGHT);

  frameBuffer.forEach((color, index) => {
    const offset = index * 4;
    const red = parseInt(color.slice(1, 3), 16);
    const green = parseInt(color.slice(3, 5), 16);
    const blue = parseInt(color.slice(5, 7), 16);

    imageData.data[offset] = red;
    imageData.data[offset + 1] = green;
    imageData.data[offset + 2] = blue;
    imageData.data[offset + 3] = 255;
  });

  ctx.putImageData(imageData, 0, 0);
}
function renderTextFrame() {
  const text = elements.text.value || "";
  const ctx = elements.workCanvas.getContext("2d", { willReadFrequently: true });
  const sourceCtx = elements.sourceCanvas.getContext("2d");
  const fontSize = Number(elements.fontSize.value);
  const y = Number(elements.textY.value);
  const bg = normalizeColor(elements.textBg.value);
  const color = normalizeColor(elements.textColor.value);

  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.font = fontString(fontSize, elements.textFont.value, elements.textWeight.value, elements.textStyle.value);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = color;

  textWidth = Math.ceil(ctx.measureText(text).width);
  const shouldScroll = elements.scroll.checked && textWidth > WIDTH;
  const x = shouldScroll ? scrollX : alignedTextX(textWidth, elements.textAlign.value);
  ctx.fillText(text, x, y);

  updateFrameFromWorkCanvas();

  sourceCtx.fillStyle = "#10161a";
  sourceCtx.fillRect(0, 0, elements.sourceCanvas.width, elements.sourceCanvas.height);
  sourceCtx.imageSmoothingEnabled = false;
  sourceCtx.drawImage(elements.workCanvas, 0, 0, elements.sourceCanvas.width, elements.sourceCanvas.height);

  updateFrameInfo(shouldScroll ? `Text mode · scrolling · ${textWidth}px wide` : `Text mode · ${textWidth}px wide`);

  if (shouldScroll && !scrollTimer) {
    startTextScroll();
  }

  if (!shouldScroll) {
    stopTextScroll();
  }
}

function startTextScroll() {
  stopTextScroll(false);
  scrollTimer = window.setInterval(() => {
    const speed = Number(elements.scrollSpeed.value);
    scrollX -= speed;

    if (scrollX < -textWidth - 2) {
      scrollX = WIDTH;
    }

    renderTextFrame();

    if (client && elements.live.checked) {
      sendCurrentFrame();
    }
  }, SCROLL_INTERVAL_MS);
}

function stopTextScroll(reset = false) {
  if (scrollTimer) {
    window.clearInterval(scrollTimer);
    scrollTimer = null;
  }

  if (reset) {
    scrollX = WIDTH;
  }
}

function restartTextScroll() {
  stopTextScroll(true);
}

function fontString(size, family = "system", weight = "700", style = "normal") {
  const fontFamily = fontFamilyStack(family);
  const safeStyle = style === "italic" ? "italic" : "normal";
  return `${safeStyle} ${weight} ${size}px ${fontFamily}`;
}

function fontFamilyStack(family) {
  const emojiFallback = `"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji"`;
  if (family === "poster") return `Impact, "Arial Black", Haettenschweiler, ${emojiFallback}, sans-serif`;
  if (family === "condensed") return `"Arial Narrow", "Aptos Narrow", "Bahnschrift Condensed", Impact, ${emojiFallback}, sans-serif`;
  if (family === "serif") return `Georgia, "Times New Roman", ${emojiFallback}, serif`;
  if (family === "mono") return `"Cascadia Mono", Consolas, "Courier New", ${emojiFallback}, monospace`;
  return `"Segoe UI", Arial, ${emojiFallback}, sans-serif`;
}

function alignedTextX(width, align) {
  if (align === "left") return 1;
  if (align === "right") return WIDTH - width - 1;
  return Math.floor((WIDTH - width) / 2);
}

function updateInfoTimers() {
  if (infoTimer) {
    window.clearInterval(infoTimer);
    infoTimer = null;
  }

  if (weatherTimer) {
    window.clearInterval(weatherTimer);
    weatherTimer = null;
  }

  if (activeMode !== "info" || !elements.infoRefresh.checked) {
    return;
  }

  fetchBerlinWeather();
  infoTimer = window.setInterval(() => renderActiveMode(true), INFO_CLOCK_MS);
  weatherTimer = window.setInterval(fetchBerlinWeather, WEATHER_REFRESH_MS);
}

async function fetchBerlinWeather() {
  try {
    const response = await fetch(BERLIN_WEATHER_URL, { cache: "no-store" });

    if (!response.ok) {
      throw new Error(`weather HTTP ${response.status}`);
    }

    const data = await response.json();
    weatherData = data.current || null;
    const temp = weatherData && Math.round(weatherData.temperature_2m);
    const label = weatherData ? weatherLabel(weatherData.weather_code) : "unknown";
    elements.weatherStatus.textContent = weatherData ? `Berlin weather: ${temp}C ${label}` : "Weather unavailable";
    renderActiveMode(true);
  } catch (error) {
    elements.weatherStatus.textContent = `Weather failed: ${error.message}`;
    log(`Weather failed: ${error.message}`);
  }
}

function renderInfoFrame() {
  const ctx = elements.workCanvas.getContext("2d", { willReadFrequently: true });
  const sourceCtx = elements.sourceCanvas.getContext("2d");
  const bg = normalizeColor(elements.infoBg.value);
  const line1Color = normalizeColor(elements.infoLine1Color.value);
  const line2Color = normalizeColor(elements.infoLine2Color.value);
  const timeText = berlinTimeText();
  const tempText = weatherData ? String(Math.round(weatherData.temperature_2m)) : "--";
  const weatherText = weatherData ? weatherLabel(weatherData.weather_code) : "...";
  const windText = weatherData ? String(Math.round(weatherData.wind_speed_10m)) : "--";
  const line1 = fillInfoTemplate(elements.infoLine1.value, timeText, tempText, weatherText, windText);
  const line2 = fillInfoTemplate(elements.infoLine2.value, timeText, tempText, weatherText, windText);

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = line1Color;
  ctx.font = fontString(Number(elements.infoLine1Size.value), elements.infoLine1Font.value, elements.infoLine1Weight.value, elements.infoLine1Style.value);
  ctx.fillText(line1, Number(elements.infoLine1X.value), Number(elements.infoLine1Y.value));
  ctx.fillStyle = line2Color;
  ctx.font = fontString(Number(elements.infoLine2Size.value), elements.infoLine2Font.value, elements.infoLine2Weight.value, elements.infoLine2Style.value);
  ctx.fillText(line2, Number(elements.infoLine2X.value), Number(elements.infoLine2Y.value));

  updateFrameFromWorkCanvas();
  sourceCtx.fillStyle = "#10161a";
  sourceCtx.fillRect(0, 0, elements.sourceCanvas.width, elements.sourceCanvas.height);
  sourceCtx.imageSmoothingEnabled = false;
  sourceCtx.drawImage(elements.workCanvas, 0, 0, elements.sourceCanvas.width, elements.sourceCanvas.height);
  updateFrameInfo("Info mode · Berlin time and weather");
}

function fillInfoTemplate(template, timeText, tempText, weatherText, windText) {
  return template
    .replaceAll("{time}", timeText)
    .replaceAll("{temp}", tempText)
    .replaceAll("{weather}", weatherText)
    .replaceAll("{wind}", windText);
}

function berlinTimeText() {
  return new Intl.DateTimeFormat("de-DE", {
    timeZone: "Europe/Berlin",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

function weatherLabel(code) {
  if (code === 0) return "Sunny";
  if ([1, 2].includes(code)) return "Partly";
  if (code === 3) return "Cloudy";
  if ([45, 48].includes(code)) return "Fog";
  if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
  if ([95, 96, 99].includes(code)) return "Storm";
  return "Weather";
}
async function handleImageFile() {
  const file = elements.image.files && elements.image.files[0];

  if (!file) {
    return;
  }

  try {
    sourceImage = await loadImage(file);
    sourceName = file.name;

    if (sourceImage.naturalHeight > sourceImage.naturalWidth) {
      elements.orientation.value = "portrait";
    } else {
      elements.orientation.value = "landscape";
    }

    resetImageControls(false);
    setMode("image");
    log(`Loaded image: ${file.name}`);
  } catch (error) {
    log(`Image load failed: ${error.message}`);
  }
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);

    image.addEventListener("load", () => {
      URL.revokeObjectURL(url);
      resolve(image);
    });

    image.addEventListener("error", () => {
      URL.revokeObjectURL(url);
      reject(new Error("Unsupported image file"));
    });

    image.src = url;
  });
}

function resetImageControls(resetOrientation = true) {
  if (resetOrientation) {
    elements.orientation.value = "landscape";
  }

  elements.fit.value = "cover";
  elements.offsetX.value = "0";
  elements.offsetY.value = "0";
  elements.zoom.value = "100";
  elements.brightness.value = "100";
}

function renderImageFrame() {
  if (!sourceImage) {
    drawEmptyState("Image mode · no image loaded");
    return;
  }

  drawImageToCanvas(elements.sourceCanvas, 640, 320, false);
  drawImageToCanvas(elements.workCanvas, WIDTH, HEIGHT, true);
  updateFrameFromWorkCanvas(Number(elements.brightness.value) / 100);
  updateFrameInfo(`Image mode · ${sourceName} · ${sourceImage.naturalWidth} x ${sourceImage.naturalHeight}`);
}

function drawImageToCanvas(canvas, width, height, quantizeOutput) {
  const ctx = canvas.getContext("2d", { willReadFrequently: quantizeOutput });
  const orientation = elements.orientation.value;
  const fit = elements.fit.value;
  const sourceWidth = orientation === "portrait" ? sourceImage.naturalHeight : sourceImage.naturalWidth;
  const sourceHeight = orientation === "portrait" ? sourceImage.naturalWidth : sourceImage.naturalHeight;
  const baseScale = fit === "cover"
    ? Math.max(width / sourceWidth, height / sourceHeight)
    : Math.min(width / sourceWidth, height / sourceHeight);
  const scale = baseScale * (Number(elements.zoom.value) / 100);
  const offsetX = (Number(elements.offsetX.value) / 100) * width;
  const offsetY = (Number(elements.offsetY.value) / 100) * height;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = BLACK;
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = quantizeOutput ? "high" : "medium";

  ctx.save();
  ctx.translate(width / 2 + offsetX, height / 2 + offsetY);
  ctx.scale(scale, scale);

  if (orientation === "portrait") {
    ctx.rotate(Math.PI / 2);
  }

  ctx.drawImage(sourceImage, -sourceImage.naturalWidth / 2, -sourceImage.naturalHeight / 2);
  ctx.restore();
}

function updateFrameFromWorkCanvas(brightness = 1) {
  const ctx = elements.workCanvas.getContext("2d", { willReadFrequently: true });
  const imageData = ctx.getImageData(0, 0, WIDTH, HEIGHT);

  for (let index = 0; index < PIXEL_COUNT; index += 1) {
    const offset = index * 4;
    const alpha = imageData.data[offset + 3];
    let color = BLACK;

    if (alpha > 8) {
      const red = imageData.data[offset] * brightness;
      const green = imageData.data[offset + 1] * brightness;
      const blue = imageData.data[offset + 2] * brightness;
      color = quantizeRgb332(red, green, blue);
    }

    frameBuffer[index] = color;
    previewPixels[index].style.background = color;
  }
}

function drawEmptyState(label = "Draw mode") {
  const sourceCtx = elements.sourceCanvas.getContext("2d");
  sourceCtx.fillStyle = "#10161a";
  sourceCtx.fillRect(0, 0, elements.sourceCanvas.width, elements.sourceCanvas.height);

  frameBuffer.fill(BLACK);
  previewPixels.forEach((pixel) => {
    pixel.style.background = BLACK;
  });

  updateFrameInfo(label);
}

function quantizeRgb332(red, green, blue) {
  const r = Math.round(clamp(red, 0, 255) / 255 * 7);
  const g = Math.round(clamp(green, 0, 255) / 255 * 7);
  const b = Math.round(clamp(blue, 0, 255) / 255 * 3);
  const rq = Math.round(r * 255 / 7);
  const gq = Math.round(g * 255 / 7);
  const bq = Math.round(b * 255 / 3);

  if (rq < 5 && gq < 5 && bq < 5) {
    return BLACK;
  }

  return rgbToHex(rq, gq, bq);
}

function rgbToHex(red, green, blue) {
  return `#${toHex(red)}${toHex(green)}${toHex(blue)}`;
}

function toHex(value) {
  return Math.round(clamp(value, 0, 255)).toString(16).padStart(2, "0");
}

function normalizeColor(color) {
  return color.toLowerCase();
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function updateFrameInfo(label = elements.modeInfo.textContent) {
  const colored = frameBuffer.filter((color) => color !== BLACK).length;
  const colors = new Set(frameBuffer).size;
  elements.modeInfo.textContent = label;
  elements.frameInfo.textContent = `${colored} colored pixels · ${colors} colors`;
}

function connect() {
  disconnect();

  const settings = getSettings();
  saveSettings(settings);

  client = new MqttLiteClient({
    host: settings.host,
    port: settings.port,
    path: settings.path,
    username: settings.username,
    password: settings.password,
    clientId: `led-web-${Date.now().toString(16)}`,
  });

  client.addEventListener("connect", () => {
    setMqttStatus("ok", "MQTT Connected");
    elements.connect.disabled = true;
    elements.disconnect.disabled = false;
    client.subscribe(STATUS_TOPIC);
    updateActionStates();
    log(`Connected to ${settings.host}`);
    maybeLiveSend(true);
  });

  client.addEventListener("message", (event) => {
    const { topic, payload } = event.detail;
    log(`${topic} ${payload}`);

    if (topic === STATUS_TOPIC) {
      handleLedStatus(payload);
    }
  });

  client.addEventListener("suback", () => log(`Subscribed ${STATUS_TOPIC}`));

  client.addEventListener("close", () => {
    setMqttStatus("idle", "MQTT Disconnected");
    elements.connect.disabled = false;
    elements.disconnect.disabled = true;
    updateActionStates();
    log("Connection closed");
  });

  client.addEventListener("error", (event) => {
    setMqttStatus("warn", "MQTT Error");
    log(event.detail.message || "MQTT error");
  });

  setMqttStatus("warn", "MQTT Connecting");
  log(`Opening wss://${settings.host}:${settings.port}${settings.path}`);
  client.connect();
}

function disconnect() {
  if (client) {
    client.disconnect();
    client = null;
  }

  setMqttStatus("idle", "MQTT Disconnected");
  elements.connect.disabled = false;
  elements.disconnect.disabled = true;
  updateActionStates();
}

function maybeLiveSend(immediate = false) {
  if (!client || !elements.live.checked) {
    return;
  }

  window.clearTimeout(liveTimer);
  liveTimer = window.setTimeout(sendCurrentFrame, immediate ? 0 : LIVE_DEBOUNCE_MS);
}

async function sendCurrentFrame() {
  if (!client) {
    log("MQTT is not connected");
    return;
  }

  if (sending) {
    sendQueued = true;
    return;
  }

  sending = true;
  sendQueued = false;
  updateActionStates();

  try {
    const pixels = collectColoredPixels();
    publishJson({ command: "fill", color: BLACK });
    await wait(70);

    let packetCount = 0;

    for (let index = 0; index < pixels.length; index += PIXELS_PER_PACKET) {
      publishJson({ command: "pixels", data: pixels.slice(index, index + PIXELS_PER_PACKET) });
      packetCount += 1;
      await wait(30);
    }

    log(`Sent frame: ${pixels.length} pixels in ${packetCount} packet(s)`);
  } catch (error) {
    log(error.message);
    setMqttStatus("warn", "MQTT Error");
  } finally {
    sending = false;
    updateActionStates();

    if (sendQueued) {
      sendCurrentFrame();
    }
  }
}

function collectColoredPixels() {
  const pixels = [];

  frameBuffer.forEach((color, index) => {
    if (color !== BLACK) {
      pixels.push([index % WIDTH, Math.floor(index / WIDTH), color]);
    }
  });

  return pixels;
}

function publishJson(payload) {
  if (!client) {
    throw new Error("MQTT is not connected");
  }

  client.publish(FRAME_TOPIC, JSON.stringify(payload));
}

function handleLedStatus(payload) {
  try {
    const data = JSON.parse(payload);

    if (data.status === "online") {
      setLedStatus("ok", "LED Online");
      return;
    }
  } catch (error) {
    log(`Status parse failed: ${error.message}`);
  }

  setLedStatus("warn", "LED Status Unknown");
}

function getSettings() {
  return {
    host: elements.host.value.trim(),
    port: Number(elements.port.value.trim() || 8084),
    path: normalizePath(elements.path.value.trim()),
    username: elements.username.value.trim(),
    password: elements.password.value,
    remember: elements.remember.checked,
  };
}

function saveSettings(settings) {
  if (!settings.remember) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

function loadSettings() {
  const raw = localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return;
  }

  try {
    const settings = JSON.parse(raw);
    elements.host.value = settings.host || elements.host.value;
    elements.port.value = settings.port || elements.port.value;
    elements.path.value = settings.path || elements.path.value;
    elements.username.value = settings.username || elements.username.value;
    elements.password.value = settings.password || "";
    elements.remember.checked = Boolean(settings.remember);
  } catch (error) {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function normalizePath(path) {
  if (!path) {
    return "/mqtt";
  }

  return path.startsWith("/") ? path : `/${path}`;
}

function setMqttStatus(kind, label) {
  setStatus(elements.mqttStatus, kind, label);
}

function setLedStatus(kind, label) {
  setStatus(elements.ledStatus, kind, label);
}

function setStatus(element, kind, label) {
  const dotClass = kind === "ok" ? "dot-ok" : kind === "warn" ? "dot-warn" : "dot-idle";
  element.innerHTML = `<span class="dot ${dotClass}"></span>${label}`;
}

function updateActionStates() {
  const connected = Boolean(client && client.connected);
  elements.connectionButtons.forEach((button) => {
    button.disabled = !connected || sending;
  });
  elements.sendFrame.textContent = sending ? "Sending" : "Send to LED";
}

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function log(message) {
  const stamp = new Date().toLocaleTimeString();
  const next = `[${stamp}] ${message}\n${elements.log.textContent}`;
  elements.log.textContent = next.slice(0, 6000);
}








