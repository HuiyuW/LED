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
  commandButtons: document.querySelectorAll("[data-command]"),
};

const STORAGE_KEY = "led-board-web-settings";
const FRAME_TOPIC = "led/frame";
const STATUS_TOPIC = "led/status";

let client = null;
let previewPixels = [];

boot();

function boot() {
  buildPreview();
  loadSettings();
  setMqttStatus("idle", "MQTT Disconnected");
  setLedStatus("idle", "LED Unknown");
  setCommandButtonsDisabled(true);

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

  log("Ready");
}

function buildPreview() {
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < 64 * 32; index += 1) {
    const pixel = document.createElement("span");
    pixel.className = "pixel";
    previewPixels.push(pixel);
    fragment.append(pixel);
  }

  elements.preview.append(fragment);
  renderIdlePreview();
}

function renderIdlePreview() {
  previewPixels.forEach((pixel, index) => {
    const x = index % 64;
    const y = Math.floor(index / 64);
    const glow = x > 19 && x < 45 && y > 8 && y < 24 && Math.abs(x - 32) + Math.abs(y - 16) < 17;
    pixel.style.background = glow ? "#351421" : "#0a0d0f";
  });
}

function renderFill(color) {
  previewPixels.forEach((pixel) => {
    pixel.style.background = color;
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
    setCommandButtonsDisabled(false);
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
    setCommandButtonsDisabled(true);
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
  setCommandButtonsDisabled(true);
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
    const message = JSON.stringify(payload);
    client.publish(FRAME_TOPIC, message);

    if (command === "fill") {
      renderFill(button.dataset.color);
    }

    if (command === "heart") {
      renderIdlePreview();
    }

    log(`${FRAME_TOPIC} ${message}`);
  } catch (error) {
    log(error.message);
    setMqttStatus("warn", "MQTT Error");
  }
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

function setCommandButtonsDisabled(disabled) {
  elements.commandButtons.forEach((button) => {
    button.disabled = disabled;
  });
}

function log(message) {
  const stamp = new Date().toLocaleTimeString();
  const next = `[${stamp}] ${message}\n${elements.log.textContent}`;
  elements.log.textContent = next.slice(0, 5000);
}