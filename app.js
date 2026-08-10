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
  saveDrawing: document.querySelector("#saveDrawingButton"),
  drawingFile: document.querySelector("#drawingFileInput"),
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
  emojiSelect: document.querySelector("#emojiSelect"),
  insertEmoji: document.querySelector("#insertEmojiButton"),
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
  presetSelect: document.querySelector("#presetSelect"),
  presetSpeed: document.querySelector("#presetSpeedInput"),
  presetPlay: document.querySelector("#presetPlayButton"),
  presetPause: document.querySelector("#presetPauseButton"),
  presetRestart: document.querySelector("#presetRestartButton"),
  presetApply: document.querySelector("#presetApplyButton"),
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
const PRESET_DEFAULT_MS = 1200;
const BERLIN_WEATHER_URL = "https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.405&current=temperature_2m,weather_code,wind_speed_10m&timezone=Europe%2FBerlin";
const PRESETS = [
  { id: "dino", label: "Animated tiny dinosaur - walking in neon grass", animated: true, draw: drawPresetDino },
  { id: "seaside", label: "Animated seaside sunset - waves and sun", animated: true, draw: drawPresetSeaside },
  { id: "atom", label: "Animated chemistry atom - orbiting electrons", animated: true, draw: drawPresetAtom },
  { id: "elements", label: "Chemistry elements - H He Li tiles", animated: false, draw: drawPresetElements },
  { id: "galaxy", label: "Animated galaxy spiral - deep space", animated: true, draw: drawPresetGalaxy },
  { id: "solar", label: "Animated solar system - orbit dots", animated: true, draw: drawPresetSolar },
  { id: "rocket", label: "Animated rocket launch - flame plume", animated: true, draw: drawPresetRocket },
  { id: "rain", label: "Animated rainy window - blue droplets", animated: true, draw: drawPresetRain },
  { id: "storm", label: "Animated thunder cloud - lightning", animated: true, draw: drawPresetStorm },
  { id: "aurora", label: "Animated aurora sky - green ribbons", animated: true, draw: drawPresetAurora },
  { id: "city", label: "Night city skyline - lit windows", animated: true, draw: drawPresetCity },
  { id: "mountain", label: "Mountain dawn - warm sunrise", animated: false, draw: drawPresetMountain },
  { id: "fireflies", label: "Animated fireflies - warm glowing dots", animated: true, draw: drawPresetFireflies },
  { id: "heartbeat", label: "Animated heartbeat - pulsing heart line", animated: true, draw: drawPresetHeartbeat },
  { id: "coffee", label: "Animated coffee steam - cozy cup", animated: true, draw: drawPresetCoffee },
  { id: "equalizer", label: "Animated music equalizer - rainbow bars", animated: true, draw: drawPresetEqualizer },
  { id: "matrix", label: "Animated digital rain - code columns", animated: true, draw: drawPresetMatrixRain },
  { id: "sakura", label: "Animated sakura petals - pink drift", animated: true, draw: drawPresetSakura },
  { id: "circuit", label: "Circuit board - glowing traces", animated: true, draw: drawPresetCircuit },
  { id: "lighthouse", label: "Animated ocean lighthouse - sweeping beam", animated: true, draw: drawPresetLighthouse },
  { id: "moon", label: "Moon phases - quiet night", animated: true, draw: drawPresetMoon },
  { id: "dna", label: "Animated DNA helix - science loop", animated: true, draw: drawPresetDna },
  { id: "constellation", label: "Animated constellation - twinkling stars", animated: true, draw: drawPresetConstellation },
  { id: "rainbow", label: "Animated rainbow wave - color bands", animated: true, draw: drawPresetRainbow },
  { id: "robot", label: "Tiny robot face - blinking eyes", animated: true, draw: drawPresetRobot },
  { id: "garden", label: "Mini flower garden - pixel meadow", animated: true, draw: drawPresetGarden },
  { id: "blocks", label: "Retro falling blocks - arcade puzzle stack", animated: true, draw: drawPresetBlocks },
  { id: "plumber", label: "Retro platform hero - pipes coins and bricks", animated: true, draw: drawPresetPlumber },
  { id: "jungleRun", label: "Run-and-gun jungle - heroic pixel commando", animated: true, draw: drawPresetJungleRun },
  { id: "metalMission", label: "Metal arcade mission - tank and explosions", animated: true, draw: drawPresetMetalMission },
  { id: "blockWorld", label: "Block world mining - voxel cave and torch", animated: true, draw: drawPresetBlockWorld },
  { id: "mazeChase", label: "Classic maze chase - dots and ghost lights", animated: true, draw: drawPresetMazeChase },
  { id: "spaceFleet", label: "Space invader fleet - descending arcade aliens", animated: true, draw: drawPresetSpaceFleet },
  { id: "paddleDuel", label: "Paddle duel - old school table tennis", animated: true, draw: drawPresetPaddleDuel },
  { id: "snakeByte", label: "Snake byte - growing neon trail", animated: true, draw: drawPresetSnakeByte },
  { id: "brickBreaker", label: "Brick breaker - bouncing ball and rainbow wall", animated: true, draw: drawPresetBrickBreaker },
  { id: "pixelRacer", label: "Pixel racer - night road speed lines", animated: true, draw: drawPresetPixelRacer },
  { id: "dungeonHero", label: "Dungeon hero - torchlit treasure room", animated: true, draw: drawPresetDungeonHero },
  { id: "cyberNinja", label: "Cyber ninja - neon rooftop dash", animated: true, draw: drawPresetCyberNinja },
  { id: "castleQuest", label: "Castle quest - tiny fantasy fortress", animated: true, draw: drawPresetCastleQuest },
  { id: "missYouPoster", label: "Poster: I MISS YOU - soft neon longing", animated: true, draw: drawPresetMissYouPoster },
  { id: "loveYouPoster", label: "Poster: LOVE YOU - glowing heart typography", animated: true, draw: drawPresetLoveYouPoster },
  { id: "hugPoster", label: "Poster: BIG HUG - warm comfort lights", animated: true, draw: drawPresetHugPoster },
  { id: "starPoster", label: "Poster: MY STAR - cosmic affection", animated: true, draw: drawPresetStarPoster },
  { id: "dreamPoster", label: "Poster: SWEET DREAMS - moonlit type", animated: true, draw: drawPresetDreamPoster },
  { id: "soonPoster", label: "Poster: SEE YOU SOON - sunrise message", animated: true, draw: drawPresetSoonPoster },];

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
let presetTimer = null;
let presetFrame = 0;

boot();

function boot() {
  buildPreview();
  buildPresetOptions();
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

  elements.saveDrawing.addEventListener("click", saveDrawingFile);
  elements.drawingFile.addEventListener("change", handleDrawingFile);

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

  elements.insertEmoji.addEventListener("click", () => {
    insertTextAtCursor(elements.text, elements.emojiSelect.value);
    restartTextScroll();
    setMode("text");
    renderActiveMode(true);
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

  elements.presetSelect.addEventListener("input", () => {
    presetFrame = 0;
    renderActiveMode(true);
  });

  elements.presetSpeed.addEventListener("input", () => {
    if (presetTimer) {
      startPresetAnimation();
    }
  });

  elements.presetPlay.addEventListener("click", () => {
    setMode("preset");
    startPresetAnimation();
  });

  elements.presetPause.addEventListener("click", () => stopPresetAnimation());

  elements.presetRestart.addEventListener("click", () => {
    presetFrame = 0;
    renderActiveMode(true);
    if (presetTimer) {
      startPresetAnimation();
    }
  });

  elements.presetApply.addEventListener("click", () => {
    setMode("preset");
    renderActiveMode(true);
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

function buildPresetOptions() {
  elements.presetSelect.innerHTML = PRESETS.map((preset) => `<option value="${preset.id}">${preset.label}</option>`).join("");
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

async function saveDrawingFile() {
  const payload = {
    type: "led-studio-drawing",
    version: 1,
    width: WIDTH,
    height: HEIGHT,
    savedAt: new Date().toISOString(),
    pixels: [...frameBuffer],
  };
  const stamp = payload.savedAt.replace(/[:.]/g, "-");
  const fileName = `led-drawing-${stamp}.json`;
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });

  try {
    if (window.showSaveFilePicker) {
      const handle = await window.showSaveFilePicker({
        suggestedName: fileName,
        types: [
          {
            description: "LED Studio Drawing",
            accept: { "application/json": [".json"] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      log(`Saved drawing file: ${fileName}`);
      return;
    }
  } catch (error) {
    if (error.name === "AbortError") {
      log("Save drawing canceled");
      return;
    }

    log(`Save dialog failed, using browser download: ${error.message}`);
  }

  downloadBlob(blob, fileName);
  log(`Downloaded drawing file: ${fileName}`);
}

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function handleDrawingFile() {
  const file = elements.drawingFile.files && elements.drawingFile.files[0];

  if (!file) {
    return;
  }

  try {
    const payload = JSON.parse(await file.text());
    loadDrawingPayload(payload);
    setMode("draw", false);
    renderSourcePreview();
    updateFrameInfo(`Draw mode · loaded ${file.name}`);
    if (client && client.connected) {
      await sendCurrentFrame();
    } else {
      maybeLiveSend(true);
    }
    log(`Loaded drawing file: ${file.name}`);
  } catch (error) {
    log(`Drawing load failed: ${error.message}`);
  } finally {
    elements.drawingFile.value = "";
  }
}

function loadDrawingPayload(payload) {
  if (!payload || payload.width !== WIDTH || payload.height !== HEIGHT || !Array.isArray(payload.pixels)) {
    throw new Error("Expected a 64 x 32 LED Studio drawing file");
  }

  if (payload.pixels.length !== PIXEL_COUNT) {
    throw new Error(`Expected ${PIXEL_COUNT} pixels, found ${payload.pixels.length}`);
  }

  frameBuffer = payload.pixels.map((color) => normalizeDrawingColor(color));
  previewPixels.forEach((pixel, index) => {
    pixel.style.background = frameBuffer[index];
  });
}

function normalizeDrawingColor(color) {
  if (typeof color !== "string" || !/^#[0-9a-fA-F]{6}$/.test(color)) {
    return BLACK;
  }

  return color.toLowerCase();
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

  if (activeMode === "preset") {
    renderPresetFrame();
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
function selectedPreset() {
  return PRESETS.find((preset) => preset.id === elements.presetSelect.value) || PRESETS[0];
}

function renderPresetFrame() {
  const preset = selectedPreset();
  const ctx = elements.workCanvas.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  clearPresetCanvas(ctx, BLACK);
  preset.draw(ctx, presetFrame);
  updateFrameFromWorkCanvas();
  renderSourcePreview();
  updateFrameInfo(`Preset mode · ${preset.label}${preset.animated ? " · animated" : ""}`);
}

function startPresetAnimation() {
  stopPresetAnimation();
  if (activeMode !== "preset") {
    setMode("preset", false);
  }

  presetTimer = window.setInterval(() => {
    presetFrame += 1;
    renderPresetFrame();
    if (client && elements.live.checked) {
      sendCurrentFrame();
    }
  }, Number(elements.presetSpeed.value) || PRESET_DEFAULT_MS);
}

function stopPresetAnimation() {
  if (presetTimer) {
    window.clearInterval(presetTimer);
    presetTimer = null;
  }
}

function clearPresetCanvas(ctx, color) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

function px(ctx, x, y, color) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix >= 0 && ix < WIDTH && iy >= 0 && iy < HEIGHT) {
    ctx.fillStyle = color;
    ctx.fillRect(ix, iy, 1, 1);
  }
}

function block(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function dotCircle(ctx, cx, cy, radius, color) {
  const r2 = radius * radius;
  for (let y = Math.floor(cy - radius); y <= Math.ceil(cy + radius); y += 1) {
    for (let x = Math.floor(cx - radius); x <= Math.ceil(cx + radius); x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r2) {
        px(ctx, x, y, color);
      }
    }
  }
}

function drawLine(ctx, x0, y0, x1, y1, color) {
  let x = Math.round(x0);
  let y = Math.round(y0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const dx = Math.abs(tx - x);
  const sx = x < tx ? 1 : -1;
  const dy = -Math.abs(ty - y);
  const sy = y < ty ? 1 : -1;
  let err = dx + dy;

  while (true) {
    px(ctx, x, y, color);
    if (x === tx && y === ty) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
  }
}

function tinyText(ctx, text, x, y, size, color, family = "mono", weight = "700") {
  ctx.fillStyle = color;
  ctx.font = fontString(size, family, weight);
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, x, y);
}

function pseudo(index, salt = 0) {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function skyRows(ctx, top, bottom) {
  const rows = [top, "#001a33", "#00284d", bottom];
  for (let y = 0; y < HEIGHT; y += 1) {
    const color = rows[Math.floor(y / 8)] || bottom;
    block(ctx, 0, y, WIDTH, 1, color);
  }
}

function drawPresetDino(ctx, t) {
  skyRows(ctx, "#000014", "#06202a");
  for (let i = 0; i < 22; i += 1) px(ctx, pseudo(i, 2) * WIDTH, pseudo(i, 8) * 14, i % 3 ? "#ffffff" : "#66ffff");
  const bob = t % 2;
  block(ctx, 0, 28, WIDTH, 4, "#003300");
  for (let x = 0; x < WIDTH; x += 4) px(ctx, x, 27 + ((x + t) % 3 === 0 ? 0 : 1), "#33cc33");
  block(ctx, 22, 18 - bob, 15, 7, "#33cc66");
  block(ctx, 35, 15 - bob, 8, 6, "#66ff66");
  block(ctx, 41, 17 - bob, 3, 3, "#66ff66");
  px(ctx, 41, 16 - bob, "#000000");
  drawLine(ctx, 22, 20 - bob, 15, 17 + (t % 3), "#33cc66");
  drawLine(ctx, 25, 24 - bob, 24 - (t % 2), 29, "#33cc66");
  drawLine(ctx, 34, 24 - bob, 37 + (t % 2), 29, "#33cc66");
  block(ctx, 28, 16 - bob, 2, 2, "#99ff99");
}

function drawPresetSeaside(ctx, t) {
  for (let y = 0; y < 18; y += 1) block(ctx, 0, y, WIDTH, 1, y < 8 ? "#003366" : "#004d80");
  dotCircle(ctx, 48, 10, 6, "#ffcc33");
  block(ctx, 0, 18, WIDTH, 4, "#cc6633");
  for (let y = 22; y < 32; y += 1) block(ctx, 0, y, WIDTH, 1, y % 2 ? "#0033aa" : "#0066cc");
  for (let x = -8; x < WIDTH + 8; x += 8) {
    const waveY = 24 + ((x + t) % 6 > 2 ? 1 : 0);
    drawLine(ctx, x + (t % 8), waveY, x + 5 + (t % 8), waveY - 1, "#66ffff");
  }
  block(ctx, 7, 16, 9, 7, "#663300");
  block(ctx, 5, 15, 13, 2, "#00aa55");
}

function drawPresetAtom(ctx, t) {
  clearPresetCanvas(ctx, "#02020d");
  for (let i = 0; i < 28; i += 1) px(ctx, pseudo(i, 1) * WIDTH, pseudo(i, 4) * HEIGHT, "#333366");
  dotCircle(ctx, 32, 16, 3, "#ff3366");
  for (let a = 0; a < 360; a += 8) {
    const rad = a * Math.PI / 180;
    px(ctx, 32 + Math.cos(rad) * 22, 16 + Math.sin(rad) * 7, "#2266ff");
    px(ctx, 32 + Math.cos(rad) * 14, 16 + Math.sin(rad) * 12, "#22cccc");
  }
  for (let i = 0; i < 3; i += 1) {
    const rad = (t * 18 + i * 120) * Math.PI / 180;
    dotCircle(ctx, 32 + Math.cos(rad) * (i === 1 ? 14 : 22), 16 + Math.sin(rad) * (i === 1 ? 12 : 7), 2, "#ffff66");
  }
}

function drawPresetElements(ctx) {
  clearPresetCanvas(ctx, "#071116");
  const tiles = [["H", "#66ffff"], ["He", "#ff99cc"], ["Li", "#ffcc33"], ["Be", "#66ff99"], ["C", "#ffffff"], ["O", "#ff6666"]];
  tiles.forEach((tile, i) => {
    const x = 2 + (i % 3) * 21;
    const y = 2 + Math.floor(i / 3) * 15;
    block(ctx, x, y, 18, 12, "#102832");
    block(ctx, x, y, 18, 1, tile[1]);
    tinyText(ctx, tile[0], x + 4, y + 9, tile[0].length > 1 ? 7 : 9, tile[1], "mono", "900");
  });
}

function drawPresetGalaxy(ctx, t) {
  clearPresetCanvas(ctx, "#000010");
  for (let i = 0; i < 50; i += 1) px(ctx, pseudo(i, 5) * WIDTH, pseudo(i, 9) * HEIGHT, i % 5 ? "#9999ff" : "#ffffff");
  for (let i = 0; i < 120; i += 1) {
    const a = i * 0.42 + t * 0.08;
    const r = i * 0.12;
    const x = 32 + Math.cos(a) * r;
    const y = 16 + Math.sin(a) * r * 0.55;
    px(ctx, x, y, i % 3 ? "#cc66ff" : "#66ccff");
  }
  dotCircle(ctx, 32, 16, 2, "#ffffff");
}

function drawPresetSolar(ctx, t) {
  clearPresetCanvas(ctx, "#000008");
  dotCircle(ctx, 12, 16, 5, "#ffcc33");
  const planets = [[12, 2, "#66ccff"], [20, 3, "#ff9966"], [28, 2, "#99ccff"], [38, 3, "#cc9966"]];
  planets.forEach((planet, i) => {
    for (let a = 0; a < 360; a += 18) px(ctx, 12 + Math.cos(a * Math.PI / 180) * planet[0], 16 + Math.sin(a * Math.PI / 180) * planet[0] * 0.35, "#1a2540");
    const rad = (t * (8 - i) + i * 80) * Math.PI / 180;
    dotCircle(ctx, 12 + Math.cos(rad) * planet[0], 16 + Math.sin(rad) * planet[0] * 0.35, planet[1], planet[2]);
  });
}

function drawPresetRocket(ctx, t) {
  clearPresetCanvas(ctx, "#010116");
  for (let i = 0; i < 24; i += 1) px(ctx, pseudo(i, 3) * WIDTH, pseudo(i, 6) * HEIGHT, "#ffffff");
  const y = 12 - (t % 8 > 4 ? 1 : 0);
  block(ctx, 30, y, 5, 12, "#eeeeee");
  block(ctx, 31, y - 3, 3, 3, "#ff3333");
  px(ctx, 32, y + 4, "#66ccff");
  drawLine(ctx, 30, y + 8, 25, y + 13, "#ff3333");
  drawLine(ctx, 34, y + 8, 39, y + 13, "#ff3333");
  block(ctx, 31, y + 12, 3, 4 + (t % 3), "#ffcc33");
  block(ctx, 30, y + 15, 5, 3, "#ff6633");
}

function drawPresetRain(ctx, t) {
  clearPresetCanvas(ctx, "#06131f");
  for (let i = 0; i < 46; i += 1) {
    const x = Math.floor(pseudo(i, 2) * WIDTH);
    const y = Math.floor((pseudo(i, 7) * HEIGHT + t * (1 + i % 3)) % HEIGHT);
    drawLine(ctx, x, y, x - 1, y + 3, i % 2 ? "#3399ff" : "#66ccff");
  }
  block(ctx, 0, 24, WIDTH, 8, "#091a25");
  for (let x = 0; x < WIDTH; x += 8) drawLine(ctx, x, 24, x + 4, 24 + (t % 2), "#223344");
}

function drawPresetStorm(ctx, t) {
  clearPresetCanvas(ctx, "#050712");
  dotCircle(ctx, 22, 13, 6, "#555577");
  dotCircle(ctx, 31, 11, 8, "#666688");
  dotCircle(ctx, 41, 14, 6, "#555577");
  block(ctx, 20, 13, 24, 6, "#666688");
  if (t % 4 < 2) {
    drawLine(ctx, 33, 18, 29, 24, "#ffff66");
    drawLine(ctx, 29, 24, 35, 24, "#ffff66");
    drawLine(ctx, 35, 24, 30, 31, "#ffff66");
  }
  for (let i = 0; i < 10; i += 1) px(ctx, 12 + i * 4, 24 + ((i + t) % 5), "#3399ff");
}

function drawPresetAurora(ctx, t) {
  clearPresetCanvas(ctx, "#000919");
  for (let i = 0; i < 28; i += 1) px(ctx, pseudo(i, 4) * WIDTH, pseudo(i, 12) * 14, "#ffffff");
  for (let x = 0; x < WIDTH; x += 1) {
    const y = 11 + Math.sin((x + t * 2) * 0.22) * 4;
    block(ctx, x, y, 1, 7, "#00cc66");
    px(ctx, x, y + 7, "#3366ff");
  }
  block(ctx, 0, 27, WIDTH, 5, "#06120b");
}

function drawPresetCity(ctx, t) {
  clearPresetCanvas(ctx, "#030618");
  for (let i = 0; i < 20; i += 1) px(ctx, pseudo(i, 1) * WIDTH, pseudo(i, 2) * 10, "#eeeeff");
  for (let x = 0; x < WIDTH; x += 7) {
    const h = 8 + Math.floor(pseudo(x, 8) * 12);
    block(ctx, x, 32 - h, 6, h, "#101927");
    for (let yy = 32 - h + 2; yy < 30; yy += 3) for (let xx = x + 1; xx < x + 5; xx += 2) if ((xx + yy + t) % 5) px(ctx, xx, yy, "#ffcc66");
  }
}

function drawPresetMountain(ctx) {
  skyRows(ctx, "#1a1b4d", "#ff9966");
  dotCircle(ctx, 50, 10, 5, "#ffcc66");
  drawLine(ctx, 0, 28, 18, 12, "#335566");
  drawLine(ctx, 18, 12, 35, 28, "#335566");
  drawLine(ctx, 20, 28, 43, 9, "#223344");
  drawLine(ctx, 43, 9, 64, 28, "#223344");
  block(ctx, 0, 28, WIDTH, 4, "#123319");
}

function drawPresetFireflies(ctx, t) {
  clearPresetCanvas(ctx, "#021006");
  block(ctx, 0, 26, WIDTH, 6, "#05230b");
  for (let i = 0; i < 22; i += 1) {
    const x = pseudo(i, 3) * WIDTH + Math.sin((t + i) * 0.4) * 2;
    const y = 6 + pseudo(i, 9) * 20 + Math.cos((t + i) * 0.3) * 2;
    dotCircle(ctx, x, y, i % 4 === t % 4 ? 2 : 1, "#ffff66");
  }
}

function drawPresetHeartbeat(ctx, t) {
  clearPresetCanvas(ctx, "#0a0005");
  const pulse = t % 6 < 2;
  dotCircle(ctx, 29, 12, pulse ? 6 : 5, "#ff3366");
  dotCircle(ctx, 36, 12, pulse ? 6 : 5, "#ff3366");
  drawLine(ctx, 23, 15, 32, 25, "#ff3366");
  drawLine(ctx, 42, 15, 32, 25, "#ff3366");
  drawLine(ctx, 1, 17, 10, 17, "#ff6699");
  drawLine(ctx, 10, 17, 14, 12, "#ff6699");
  drawLine(ctx, 14, 12, 18, 22, "#ff6699");
  drawLine(ctx, 18, 22, 23, 17, "#ff6699");
  drawLine(ctx, 43, 17, 63, 17, "#ff6699");
}

function drawPresetCoffee(ctx, t) {
  clearPresetCanvas(ctx, "#140b05");
  block(ctx, 20, 18, 22, 9, "#663300");
  block(ctx, 22, 16, 18, 3, "#cc9966");
  drawLine(ctx, 42, 20, 48, 20, "#cc9966");
  drawLine(ctx, 48, 20, 48, 25, "#cc9966");
  drawLine(ctx, 48, 25, 42, 25, "#cc9966");
  for (let i = 0; i < 3; i += 1) {
    const x = 24 + i * 6 + Math.sin((t + i) * 0.6) * 2;
    drawLine(ctx, x, 14, x + 2, 8, "#ddddcc");
  }
}

function drawPresetEqualizer(ctx, t) {
  clearPresetCanvas(ctx, "#050508");
  const colors = ["#ff3333", "#ffcc33", "#66ff66", "#33ccff", "#9966ff", "#ff66cc"];
  for (let i = 0; i < 16; i += 1) {
    const h = 3 + Math.floor((Math.sin((t + i) * 0.55) + 1) * 10);
    block(ctx, 2 + i * 4, 31 - h, 2, h, colors[i % colors.length]);
  }
}

function drawPresetMatrixRain(ctx, t) {
  clearPresetCanvas(ctx, "#000500");
  for (let x = 0; x < WIDTH; x += 4) {
    for (let k = 0; k < 5; k += 1) {
      const y = Math.floor((pseudo(x, k) * HEIGHT + t * (1 + (x % 3)) + k * 6) % HEIGHT);
      px(ctx, x, y, k === 0 ? "#ccffcc" : "#00cc33");
    }
  }
}

function drawPresetSakura(ctx, t) {
  skyRows(ctx, "#201040", "#553366");
  block(ctx, 0, 27, WIDTH, 5, "#301515");
  drawLine(ctx, 8, 27, 22, 7, "#663300");
  drawLine(ctx, 22, 10, 40, 6, "#663300");
  for (let i = 0; i < 36; i += 1) {
    const x = (pseudo(i, 2) * WIDTH + t * (1 + i % 3)) % WIDTH;
    const y = (pseudo(i, 5) * HEIGHT + Math.sin((t + i) * 0.3) * 2) % HEIGHT;
    px(ctx, x, y, i % 2 ? "#ff99cc" : "#ffccdd");
  }
}

function drawPresetCircuit(ctx, t) {
  clearPresetCanvas(ctx, "#02120f");
  for (let y = 5; y < HEIGHT; y += 7) drawLine(ctx, 2, y, 62, y + ((y / 7) % 2 ? 2 : -2), "#00aa88");
  for (let x = 7; x < WIDTH; x += 9) drawLine(ctx, x, 2, x + ((x / 9) % 2 ? 3 : -3), 30, "#006655");
  for (let i = 0; i < 10; i += 1) dotCircle(ctx, 6 + i * 6, 6 + ((i * 7) % 22), (i + t) % 4 === 0 ? 2 : 1, "#66ffcc");
}

function drawPresetLighthouse(ctx, t) {
  skyRows(ctx, "#00051c", "#00335c");
  block(ctx, 0, 24, WIDTH, 8, "#003366");
  block(ctx, 8, 13, 7, 16, "#eeeeee");
  block(ctx, 7, 11, 9, 3, "#cc3333");
  block(ctx, 9, 8, 5, 3, "#ffff99");
  const dir = Math.sin(t * 0.35);
  drawLine(ctx, 12, 9, 12 + dir * 45, 2 + Math.abs(dir) * 10, "#ffff99");
  for (let x = 20; x < WIDTH; x += 8) drawLine(ctx, x, 26 + (t + x) % 3, x + 5, 25, "#66ccff");
}

function drawPresetMoon(ctx, t) {
  clearPresetCanvas(ctx, "#000818");
  for (let i = 0; i < 24; i += 1) px(ctx, pseudo(i, 2) * WIDTH, pseudo(i, 4) * HEIGHT, "#ccccff");
  for (let i = 0; i < 8; i += 1) {
    const x = 6 + i * 7;
    dotCircle(ctx, x, 16, 4, "#ddddcc");
    block(ctx, x - 4 + ((i + t) % 8), 12, 8, 9, "#000818");
  }
}

function drawPresetDna(ctx, t) {
  clearPresetCanvas(ctx, "#020514");
  for (let x = 2; x < WIDTH - 2; x += 3) {
    const y1 = 16 + Math.sin((x + t * 2) * 0.35) * 10;
    const y2 = 16 - Math.sin((x + t * 2) * 0.35) * 10;
    px(ctx, x, y1, "#66ccff");
    px(ctx, x, y2, "#ff66cc");
    if (x % 6 === 2) drawLine(ctx, x, y1, x, y2, "#6655aa");
  }
}

function drawPresetConstellation(ctx, t) {
  clearPresetCanvas(ctx, "#000014");
  const pts = [[8, 7], [17, 12], [27, 9], [34, 16], [45, 11], [56, 18], [51, 25], [38, 23]];
  pts.forEach((pt, i) => dotCircle(ctx, pt[0], pt[1], (i + t) % 5 === 0 ? 2 : 1, "#ffffff"));
  for (let i = 0; i < pts.length - 1; i += 1) drawLine(ctx, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], "#3366aa");
}

function drawPresetRainbow(ctx, t) {
  const colors = ["#ff3333", "#ff9933", "#ffff33", "#33cc66", "#33ccff", "#6633ff", "#cc66ff"];
  clearPresetCanvas(ctx, "#001018");
  colors.forEach((color, i) => {
    for (let x = 0; x < WIDTH; x += 1) {
      const y = 5 + i * 3 + Math.sin((x + t * 3) * 0.16) * 3;
      px(ctx, x, y, color);
    }
  });
  block(ctx, 0, 28, WIDTH, 4, "#123315");
}

function drawPresetRobot(ctx, t) {
  clearPresetCanvas(ctx, "#061014");
  block(ctx, 18, 7, 28, 20, "#667788");
  block(ctx, 20, 9, 24, 16, "#99aabb");
  if (t % 8 < 6) {
    block(ctx, 25, 14, 4, 3, "#00ffff");
    block(ctx, 35, 14, 4, 3, "#00ffff");
  } else {
    drawLine(ctx, 25, 15, 29, 15, "#00ffff");
    drawLine(ctx, 35, 15, 39, 15, "#00ffff");
  }
  drawLine(ctx, 27, 22, 37, 22, "#333344");
  drawLine(ctx, 32, 7, 32, 3, "#ff3366");
  dotCircle(ctx, 32, 2, 2, "#ff3366");
}

function drawPresetGarden(ctx, t) {
  clearPresetCanvas(ctx, "#77bbff");
  block(ctx, 0, 24, WIDTH, 8, "#228833");
  for (let i = 0; i < 12; i += 1) {
    const x = 3 + i * 5;
    const y = 23 + ((i + t) % 2);
    drawLine(ctx, x, y, x, 29, "#116622");
    dotCircle(ctx, x, y - 1, 2, i % 3 === 0 ? "#ff66cc" : i % 3 === 1 ? "#ffff66" : "#ffffff");
  }
  dotCircle(ctx, 53, 7, 5, "#ffcc33");
}
function drawPresetBlocks(ctx, t) {
  clearPresetCanvas(ctx, "#050509");
  const colors = ["#00ffff", "#ffff33", "#cc66ff", "#33cc66", "#ff6633", "#3366ff"];
  for (let y = 22; y < 32; y += 4) {
    for (let x = 10; x < 50; x += 4) {
      if ((x + y) % 12 !== 0) block(ctx, x, y, 4, 4, colors[(x + y) % colors.length]);
    }
  }
  const fallY = 2 + (t % 14);
  [[28, fallY], [32, fallY], [32, fallY + 4], [36, fallY + 4]].forEach((p) => block(ctx, p[0], p[1], 4, 4, "#ff3333"));
  block(ctx, 8, 1, 1, 31, "#333344");
  block(ctx, 52, 1, 1, 31, "#333344");
}

function drawPresetPlumber(ctx, t) {
  clearPresetCanvas(ctx, "#5ca8ff");
  block(ctx, 0, 26, WIDTH, 6, "#8b5a2b");
  for (let x = 0; x < WIDTH; x += 8) block(ctx, x, 22, 6, 4, "#cc8844");
  block(ctx, 47, 17, 10, 9, "#00aa44");
  block(ctx, 45, 15, 14, 3, "#00cc55");
  const x = 12 + (t % 24);
  block(ctx, x, 18, 4, 4, "#ff3333");
  block(ctx, x, 22, 5, 4, "#3366ff");
  px(ctx, x + 3, 19, "#ffe0aa");
  dotCircle(ctx, 31, 11, 2, "#ffcc33");
  tinyText(ctx, "x3", 35, 13, 6, "#ffffff", "mono", "700");
}

function drawPresetJungleRun(ctx, t) {
  clearPresetCanvas(ctx, "#052314");
  block(ctx, 0, 25, WIDTH, 7, "#1d6b2a");
  for (let i = 0; i < 9; i += 1) drawLine(ctx, i * 8 - (t % 8), 25, i * 8 + 3 - (t % 8), 17, "#2faa4f");
  const x = 20;
  block(ctx, x, 17, 4, 5, "#d8b070");
  block(ctx, x - 1, 14, 5, 3, "#336633");
  drawLine(ctx, x + 4, 18, x + 12, 16, "#ddddcc");
  px(ctx, 36 + (t % 12), 16, "#ffcc33");
  block(ctx, 49, 20, 8, 5, "#553322");
}

function drawPresetMetalMission(ctx, t) {
  clearPresetCanvas(ctx, "#101318");
  block(ctx, 0, 25, WIDTH, 7, "#4f4635");
  block(ctx, 19, 17, 24, 7, "#6d7f52");
  block(ctx, 24, 13, 11, 5, "#8fa66a");
  drawLine(ctx, 35, 16, 50, 14, "#c0c090");
  for (let x = 21; x < 42; x += 5) dotCircle(ctx, x, 24, 2, "#222222");
  const boom = 52 + (t % 3);
  dotCircle(ctx, boom, 14, 2 + (t % 3), "#ffcc33");
  px(ctx, boom + 2, 12, "#ff3333");
}

function drawPresetBlockWorld(ctx, t) {
  clearPresetCanvas(ctx, "#78b7ff");
  block(ctx, 0, 18, WIDTH, 4, "#33aa44");
  for (let y = 22; y < 32; y += 4) for (let x = 0; x < WIDTH; x += 4) block(ctx, x, y, 4, 4, (x + y) % 8 ? "#8b5a2b" : "#777777");
  block(ctx, 28, 14, 4, 4, "#3366cc");
  block(ctx, 28, 18, 4, 6, "#33aaaa");
  drawLine(ctx, 33, 18, 39, 14 + (t % 2), "#bbbbbb");
  dotCircle(ctx, 47, 20, 2 + (t % 2), "#ffcc66");
}

function drawPresetMazeChase(ctx, t) {
  clearPresetCanvas(ctx, "#000010");
  for (let x = 2; x < WIDTH; x += 6) { px(ctx, x, 7, "#ffcc66"); px(ctx, x, 24, "#ffcc66"); }
  drawLine(ctx, 1, 3, 62, 3, "#3333ff"); drawLine(ctx, 1, 28, 62, 28, "#3333ff");
  drawLine(ctx, 1, 3, 1, 28, "#3333ff"); drawLine(ctx, 62, 3, 62, 28, "#3333ff");
  dotCircle(ctx, 8 + (t % 42), 16, 3, "#ffff33");
  dotCircle(ctx, 48 - (t % 22), 16, 3, "#ff66cc");
  px(ctx, 47 - (t % 22), 15, "#ffffff"); px(ctx, 50 - (t % 22), 15, "#ffffff");
}

function drawPresetSpaceFleet(ctx, t) {
  clearPresetCanvas(ctx, "#000008");
  for (let row = 0; row < 3; row += 1) for (let col = 0; col < 8; col += 1) {
    const x = 6 + col * 7 + ((t % 6) < 3 ? 1 : -1);
    const y = 5 + row * 5;
    block(ctx, x, y, 4, 2, row === 0 ? "#66ff66" : "#66ccff");
    px(ctx, x - 1, y + 1, "#ffffff"); px(ctx, x + 4, y + 1, "#ffffff");
  }
  block(ctx, 30, 27, 6, 2, "#cccccc"); px(ctx, 33, 25, "#ff3333");
}

function drawPresetPaddleDuel(ctx, t) {
  clearPresetCanvas(ctx, "#020204");
  for (let y = 0; y < HEIGHT; y += 4) px(ctx, 32, y, "#333333");
  block(ctx, 4, 10 + (t % 10), 2, 8, "#ffffff");
  block(ctx, 58, 6 + ((t * 2) % 14), 2, 8, "#ffffff");
  dotCircle(ctx, 12 + ((t * 3) % 42), 8 + ((t * 2) % 16), 2, "#ffcc33");
  tinyText(ctx, "3", 24, 6, 6, "#33ccff"); tinyText(ctx, "2", 38, 6, 6, "#ff6666");
}

function drawPresetSnakeByte(ctx, t) {
  clearPresetCanvas(ctx, "#001008");
  const path = [[8,8],[14,8],[20,8],[26,8],[26,14],[32,14],[38,14],[44,14],[44,20],[50,20]];
  path.forEach((p, i) => dotCircle(ctx, p[0], p[1], i === (t % path.length) ? 3 : 2, i === 0 ? "#ffff66" : "#33ff66"));
  dotCircle(ctx, 56, 25, 2, "#ff3333");
  for (let x = 0; x < WIDTH; x += 8) px(ctx, x, 31, "#003322");
}

function drawPresetBrickBreaker(ctx, t) {
  clearPresetCanvas(ctx, "#050510");
  const colors = ["#ff3333", "#ff9933", "#ffff33", "#33cc66"];
  for (let y = 3; y < 15; y += 3) for (let x = 3; x < 61; x += 8) block(ctx, x, y, 6, 2, colors[Math.floor(y / 3) % colors.length]);
  block(ctx, 24 + (t % 18), 29, 16, 2, "#ffffff");
  dotCircle(ctx, 12 + ((t * 4) % 44), 16 + Math.abs((t % 16) - 8), 2, "#66ffff");
}

function drawPresetPixelRacer(ctx, t) {
  clearPresetCanvas(ctx, "#060616");
  drawLine(ctx, 20, 32, 29, 0, "#666666"); drawLine(ctx, 44, 32, 35, 0, "#666666");
  for (let y = 0; y < HEIGHT; y += 6) block(ctx, 31, (y + t * 2) % HEIGHT, 2, 3, "#ffff66");
  block(ctx, 29, 23, 7, 6, "#ff3333"); px(ctx, 30, 24, "#ffffff"); px(ctx, 34, 24, "#ffffff");
  block(ctx, 42, 10 + (t % 10), 5, 5, "#3366ff");
}

function drawPresetDungeonHero(ctx, t) {
  clearPresetCanvas(ctx, "#160d08");
  for (let x = 0; x < WIDTH; x += 8) for (let y = 0; y < HEIGHT; y += 8) block(ctx, x, y, 7, 7, "#2a211c");
  dotCircle(ctx, 9, 9, 2 + (t % 2), "#ffcc66"); dotCircle(ctx, 55, 9, 2 + ((t + 1) % 2), "#ffcc66");
  block(ctx, 28, 18, 4, 6, "#3366cc"); px(ctx, 29, 17, "#ffcc99"); drawLine(ctx, 33, 19, 39, 15, "#dddddd");
  block(ctx, 47, 22, 8, 5, "#cc9933"); px(ctx, 51, 20, "#ffff66");
}

function drawPresetCyberNinja(ctx, t) {
  clearPresetCanvas(ctx, "#040414");
  for (let x = 0; x < WIDTH; x += 6) drawLine(ctx, x, 25, x + 5, 21, "#113355");
  block(ctx, 0, 26, WIDTH, 3, "#111122");
  const x = 10 + ((t * 3) % 40);
  block(ctx, x, 17, 4, 7, "#111111"); px(ctx, x + 3, 18, "#66ffff");
  drawLine(ctx, x + 4, 18, x + 11, 14, "#ff66ff"); drawLine(ctx, x - 2, 24, x - 7, 27, "#66ffff");
}

function drawPresetCastleQuest(ctx, t) {
  clearPresetCanvas(ctx, "#151a3a");
  dotCircle(ctx, 51, 8, 5, "#ddddcc");
  block(ctx, 8, 15, 10, 14, "#777788"); block(ctx, 26, 11, 12, 18, "#888899"); block(ctx, 47, 16, 9, 13, "#777788");
  for (let x = 8; x < 57; x += 6) block(ctx, x, 13 + (x % 3), 4, 3, "#9999aa");
  block(ctx, 30, 23, 5, 6, "#332211");
  if (t % 4 < 2) px(ctx, 32, 19, "#ffcc66");
}

function posterSparkles(ctx, t, color) {
  for (let i = 0; i < 18; i += 1) {
    if ((i + t) % 3 !== 0) px(ctx, pseudo(i, 7) * WIDTH, pseudo(i, 11) * HEIGHT, color);
  }
}

function drawPresetMissYouPoster(ctx, t) {
  clearPresetCanvas(ctx, "#100817");
  posterSparkles(ctx, t, "#ff99cc");
  tinyText(ctx, "I MISS", 7, 14, 10, "#ffccff", "poster", "900");
  tinyText(ctx, "YOU", 19, 27, 14, "#ff6699", "poster", "900");
  drawLine(ctx, 7, 17 + (t % 2), 57, 17 + (t % 2), "#6633ff");
}

function drawPresetLoveYouPoster(ctx, t) {
  clearPresetCanvas(ctx, "#160006");
  dotCircle(ctx, 28, 9, 4 + (t % 2), "#ff3366"); dotCircle(ctx, 36, 9, 4 + (t % 2), "#ff3366");
  drawLine(ctx, 24, 11, 32, 20, "#ff3366"); drawLine(ctx, 40, 11, 32, 20, "#ff3366");
  tinyText(ctx, "LOVE", 8, 19, 11, "#ffffff", "poster", "900");
  tinyText(ctx, "YOU", 30, 29, 11, "#ff99cc", "poster", "900");
}

function drawPresetHugPoster(ctx, t) {
  clearPresetCanvas(ctx, "#1a0e04");
  posterSparkles(ctx, t, "#ffcc66");
  tinyText(ctx, "BIG", 7, 14, 12, "#ffcc66", "poster", "900");
  tinyText(ctx, "HUG", 27, 25, 13, "#ffffff", "poster", "900");
  drawLine(ctx, 10, 27, 54, 27, "#ff6633");
}

function drawPresetStarPoster(ctx, t) {
  clearPresetCanvas(ctx, "#02051a");
  posterSparkles(ctx, t, "#ffff99");
  dotCircle(ctx, 50, 7, 3 + (t % 2), "#ffff66");
  tinyText(ctx, "MY", 7, 13, 12, "#66ccff", "poster", "900");
  tinyText(ctx, "STAR", 17, 27, 13, "#ffffff", "poster", "900");
}

function drawPresetDreamPoster(ctx, t) {
  clearPresetCanvas(ctx, "#07102b");
  dotCircle(ctx, 51, 7, 5, "#ddddcc"); block(ctx, 48 + (t % 3), 2, 8, 11, "#07102b");
  tinyText(ctx, "SWEET", 4, 15, 9, "#ccccff", "serif", "900");
  tinyText(ctx, "DREAMS", 7, 28, 10, "#ffffff", "serif", "900");
}

function drawPresetSoonPoster(ctx, t) {
  for (let y = 0; y < HEIGHT; y += 1) block(ctx, 0, y, WIDTH, 1, y < 16 ? "#3b1a48" : "#ff9966");
  dotCircle(ctx, 50, 20 - (t % 4), 5, "#ffcc66");
  tinyText(ctx, "SEE YOU", 4, 14, 9, "#ffffff", "poster", "900");
  tinyText(ctx, "SOON", 13, 27, 13, "#331133", "poster", "900");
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























