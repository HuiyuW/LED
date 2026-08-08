class MqttLiteClient extends EventTarget {
  constructor(options) {
    super();
    this.options = options;
    this.ws = null;
    this.packetId = 1;
    this.connected = false;
    this.keepAliveTimer = null;
  }

  connect() {
    if (this.ws) {
      this.disconnect();
    }

    const url = `wss://${this.options.host}:${this.options.port}${this.options.path}`;
    this.ws = new WebSocket(url, ["mqtt"]);
    this.ws.binaryType = "arraybuffer";

    this.ws.addEventListener("open", () => {
      this.sendConnect();
    });

    this.ws.addEventListener("message", (event) => {
      this.handlePacket(new Uint8Array(event.data));
    });

    this.ws.addEventListener("close", () => {
      this.setDisconnected();
      this.emit("close", {});
    });

    this.ws.addEventListener("error", () => {
      this.emit("error", { message: "WebSocket error" });
    });
  }

  disconnect() {
    if (this.keepAliveTimer) {
      window.clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(new Uint8Array([0xe0, 0x00]));
      this.ws.close();
    } else if (this.ws) {
      this.ws.close();
    }

    this.setDisconnected();
  }

  publish(topic, payload) {
    this.ensureConnected();

    const topicBytes = encodeString(topic);
    const payloadBytes = utf8Encode(payload);
    const body = concatBytes(topicBytes, payloadBytes);
    this.sendPacket(0x30, body);
  }

  subscribe(topic) {
    this.ensureConnected();

    const id = this.nextPacketId();
    const idBytes = new Uint8Array([(id >> 8) & 0xff, id & 0xff]);
    const topicBytes = encodeString(topic);
    const body = concatBytes(idBytes, topicBytes, new Uint8Array([0x00]));
    this.sendPacket(0x82, body);
  }

  sendConnect() {
    const keepAlive = 30;
    const flags = 0x80 | 0x40 | 0x02;
    const variableHeader = concatBytes(
      encodeString("MQTT"),
      new Uint8Array([0x04, flags, (keepAlive >> 8) & 0xff, keepAlive & 0xff])
    );

    const clientId = this.options.clientId || `led-web-${Math.random().toString(16).slice(2)}`;
    const payload = concatBytes(
      encodeString(clientId),
      encodeString(this.options.username),
      encodeString(this.options.password)
    );

    this.sendPacket(0x10, concatBytes(variableHeader, payload));
  }

  sendPacket(type, body) {
    const remaining = encodeRemainingLength(body.length);
    const packet = concatBytes(new Uint8Array([type]), remaining, body);
    this.ws.send(packet);
  }

  handlePacket(packet) {
    const packetType = packet[0] >> 4;
    const { value: remainingLength, bytesUsed } = decodeRemainingLength(packet, 1);
    const offset = 1 + bytesUsed;
    const body = packet.slice(offset, offset + remainingLength);

    if (packetType === 2) {
      const code = body[1];

      if (code === 0) {
        this.connected = true;
        this.keepAliveTimer = window.setInterval(() => {
          if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(new Uint8Array([0xc0, 0x00]));
          }
        }, 15000);
        this.emit("connect", {});
      } else {
        this.emit("error", { message: `MQTT CONNACK code ${code}` });
        this.disconnect();
      }
    }

    if (packetType === 3) {
      const topicLength = (body[0] << 8) | body[1];
      const topic = utf8Decode(body.slice(2, 2 + topicLength));
      const payload = utf8Decode(body.slice(2 + topicLength));
      this.emit("message", { topic, payload });
    }

    if (packetType === 9) {
      this.emit("suback", {});
    }
  }

  ensureConnected() {
    if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error("MQTT is not connected");
    }
  }

  nextPacketId() {
    const id = this.packetId;
    this.packetId += 1;

    if (this.packetId > 65535) {
      this.packetId = 1;
    }

    return id;
  }

  setDisconnected() {
    this.connected = false;

    if (this.keepAliveTimer) {
      window.clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }
  }

  emit(type, detail) {
    this.dispatchEvent(new CustomEvent(type, { detail }));
  }
}

function encodeString(value) {
  const bytes = utf8Encode(value || "");
  return concatBytes(new Uint8Array([(bytes.length >> 8) & 0xff, bytes.length & 0xff]), bytes);
}

function encodeRemainingLength(length) {
  const bytes = [];
  let value = length;

  do {
    let encoded = value % 128;
    value = Math.floor(value / 128);

    if (value > 0) {
      encoded |= 128;
    }

    bytes.push(encoded);
  } while (value > 0);

  return new Uint8Array(bytes);
}

function decodeRemainingLength(packet, start) {
  let multiplier = 1;
  let value = 0;
  let bytesUsed = 0;
  let encoded;

  do {
    encoded = packet[start + bytesUsed];
    value += (encoded & 127) * multiplier;
    multiplier *= 128;
    bytesUsed += 1;
  } while ((encoded & 128) !== 0);

  return { value, bytesUsed };
}

function concatBytes(...parts) {
  const length = parts.reduce((total, part) => total + part.length, 0);
  const output = new Uint8Array(length);
  let offset = 0;

  for (const part of parts) {
    output.set(part, offset);
    offset += part.length;
  }

  return output;
}

function utf8Encode(value) {
  return new TextEncoder().encode(value);
}

function utf8Decode(bytes) {
  return new TextDecoder().decode(bytes);
}
