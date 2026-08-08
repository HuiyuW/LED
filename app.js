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
  preview: document.querySelector("#matrixPreview"),
  color: document.querySelector("#colorInput"),
  clear: document.querySelector("#clearButton"),
  sendDrawing: document.querySelector("#sendDrawingButton"),
  commandButtons: document.querySelectorAll("[data-command]"),
  colorButtons: document.querySelectorAll("[data-color-select]"),
  toolButtons: document.querySelectorAll("[data-tool]"),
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

let client = null;
let previewPixels = [];
let frameBuffer = Array(PIXEL_COUNT).fill(BLACK);
let activeTool = "pencil";
let drawing = false;

boot();

function boot() {
  buildPreview();
  loadSettings();
  setMqttStatus("idle", "MQTT Disconnected");
  setLedStatus("idle", "LED Unknown");
  setConnectionButtonsDisabled(true);

  elements.form.addEventListener("submit", (event) => {
    event.preventDefault();
    connect();
  });

  elements.disconnect.addEventListener("click", () => {
    disconnect();
  });

  elements.commandButtons.forEach((button) => {
    button.addEventListener("click", () => {
      sendCommand(button);
    });
  });

  elements.colorButtons.forEach((button) => {
    const color = button.dataset.colorSelect;
    button.style.background = color;
    button.addEventListener("click", () => {
      elements.color.value = color;
      setTool("pencil");
    });
  });

  elements.toolButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setTool(button.dataset.tool);
    });
  });

  elements.clear.addEventListener("click", () => {
    clearCanvas();
    log("Canvas cleared locally");
  });

  elements.sendDrawing.addEventListener("click", () => {
    sendDrawing();
  });

  elements.preview.addEventListener("pointerdown", (event) => {
    drawing = true;
    elements.preview.setPointerCapture(event.pointerId);
    paintFromEvent(event);
  });

  elements.preview.addEventListener("pointermove", (event) => {
    if (drawing) {
      paintFromEvent(event);
    }
  });

  elements.preview.addEventListener("pointerup", () => {
    drawing = false;
  });

  elements.preview.addEventListener("pointercancel", () => {
    drawing = false;
  });

  log("Ready");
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
  renderHeartPreview();
}

function renderHeartPreview() {
  frameBuffer = Array(PIXEL_COUNT).fill(BLACK);

  previewPixels.forEach((pixel, index) => {
    const x = index % WIDTH;
    const y = Math.floor(index / WIDTH);
    const glow = x > 19 && x < 45 && y > 8 && y < 24 && Math.abs(x - 32) + Math.abs(y - 16) < 17;
    pixel.style.background = glow ? "#351421" : BLACK;
  });
}

function renderFill(color) {
  frameBuffer.fill(color);

  previewPixels.forEach((pixel) => {
    pixel.style.background = color;
  });
}

function clearCanvas() {
  frameBuffer.fill(BLACK);

  previewPixels.forEach((pixel) => {
    pixel.style.background = BLACK;
  });
}

function paintFromEvent(event) {
  event.preventDefault();

  const point = eventToPixel(event);

  if (!point) {
    return;
  }

  const color = activeTool === "eraser" ? BLACK : normalizeColor(elements.color.value);
  setPixel(point.x, point.y, color);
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

  if (frameBuffer[index] === color) {
    return;
  }

  frameBuffer[index] = color;
  previewPixels[index].style.background = color;
}

function setTool(tool) {
  activeTool = tool;

  elements.toolButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.tool === tool);
  });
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
    setConnectionButtonsDisabled(false);
    client.subscribe(STATUS_TOPIC);
    log(`Connected to ${settings.host}`);
  });

  client.addEventListener("message", (event) => {
    const { topic, payload } = event.detail;
    log(`${topic} ${payload}`);

    if (topic === STATUS_TOPIC) {
      handleLedStatus(payload);
    }
  });

  client.addEventListener("suback", () => {
    log(`Subscribed ${STATUS_TOPIC}`);
  });

  client.addEventListener("close", () => {
    setMqttStatus("idle", "MQTT Disconnected");
    elements.connect.disabled = false;
    elements.disconnect.disabled = true;
    setConnectionButtonsDisabled(true);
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
  setConnectionButtonsDisabled(true);
}

function sendCommand(button) {
  const command = button.dataset.command;
  let payload;

  if (command === "fill") {
    payload = { command: "fill", color: button.dataset.color };
  }

  if (command === "heart") {
    payload = { command: "heart" };
  }

  if (!payload) {
    return;
  }

  try {
    publishJson(payload);

    if (command === "fill") {
      renderFill(button.dataset.color);
    }

    if (command === "heart") {
      renderHeartPreview();
    }

    log(`${FRAME_TOPIC} ${JSON.stringify(payload)}`);
  } catch (error) {
    log(error.message);
    setMqttStatus("warn", "MQTT Error");
  }
}

async function sendDrawing() {
  try {
    const pixels = collectColoredPixels();
    publishJson({ command: "fill", color: BLACK });

    let packetCount = 0;

    for (let index = 0; index < pixels.length; index += PIXELS_PER_PACKET) {
      const chunk = pixels.slice(index, index + PIXELS_PER_PACKET);
      publishJson({ command: "pixels", data: chunk });
      packetCount += 1;
      await wait(50);
    }

    log(`Sent drawing: ${pixels.length} pixels in ${packetCount} packet(s)`);
  } catch (error) {
    log(error.message);
    setMqttStatus("warn", "MQTT Error");
  }
}

function collectColoredPixels() {
  const pixels = [];

  frameBuffer.forEach((color, index) => {
    if (color === BLACK) {
      return;
    }

    pixels.push([index % WIDTH, Math.floor(index / WIDTH), color]);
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

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      host: settings.host,
      port: settings.port,
      path: settings.path,
      username: settings.username,
      password: settings.password,
      remember: true,
    })
  );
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

function normalizeColor(color) {
  return color.toLowerCase();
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

function setConnectionButtonsDisabled(disabled) {
  elements.connectionButtons.forEach((button) => {
    button.disabled = disabled;
  });
}

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function log(message) {
  const stamp = new Date().toLocaleTimeString();
  const next = `[${stamp}] ${message}\n${elements.log.textContent}`;
  elements.log.textContent = next.slice(0, 5000);
}