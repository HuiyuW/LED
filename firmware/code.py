import board
import busio
import displayio
import rgbmatrix
import framebufferio
import json
import os
import time

from digitalio import DigitalInOut
from adafruit_esp32spi import adafruit_esp32spi


# ============================================================
# MATRIX
# ============================================================

displayio.release_displays()

matrix = rgbmatrix.RGBMatrix(
    width=64,
    height=32,
    bit_depth=6,
    rgb_pins=[
        board.MTX_R1,
        board.MTX_G1,
        board.MTX_B1,
        board.MTX_R2,
        board.MTX_G2,
        board.MTX_B2,
    ],
    addr_pins=[
        board.MTX_ADDRA,
        board.MTX_ADDRB,
        board.MTX_ADDRC,
        board.MTX_ADDRD,
    ],
    clock_pin=board.MTX_CLK,
    latch_pin=board.MTX_LAT,
    output_enable_pin=board.MTX_OE,
)

display = framebufferio.FramebufferDisplay(matrix)

bitmap = displayio.Bitmap(64, 32, 256)
palette = displayio.Palette(256)

tilegrid = displayio.TileGrid(
    bitmap,
    pixel_shader=palette
)

group = displayio.Group()
group.append(tilegrid)

display.root_group = group


# ============================================================
# DISPLAY HELPERS
# ============================================================

BRIGHTNESS = 0.2
HEART_FILE = "/love-message(4).json"
DRAW_COLOR_MAP = {}
NEXT_DRAW_COLOR_INDEX = 1


def palette_color(hex_color):

    r = int(hex_color[1:3], 16)
    g = int(hex_color[3:5], 16)
    b = int(hex_color[5:7], 16)

    r = int(r * BRIGHTNESS)
    g = int(g * BRIGHTNESS)
    b = int(b * BRIGHTNESS)

    return (
        (r << 16)
        | (b << 8)
        | g
    )


def reset_draw_palette():

    global DRAW_COLOR_MAP
    global NEXT_DRAW_COLOR_INDEX

    DRAW_COLOR_MAP = {}
    NEXT_DRAW_COLOR_INDEX = 1
    palette[0] = palette_color("#000000")


def show_heart():

    reset_draw_palette()

    with open(HEART_FILE, "r") as f:
        pixels = json.load(f)

    color_map = {}
    index = 0

    for y in range(32):
        for x in range(64):

            color = pixels[index]

            if color not in color_map:

                color_map[color] = len(color_map)
                palette[color_map[color]] = palette_color(color)

            bitmap[x, y] = color_map[color]

            index += 1


def fill_screen(hex_color):

    reset_draw_palette()
    palette[0] = palette_color(hex_color)
    bitmap.fill(0)

def draw_palette_index(hex_color):

    global NEXT_DRAW_COLOR_INDEX

    if hex_color == "#000000":
        return 0

    if hex_color in DRAW_COLOR_MAP:
        return DRAW_COLOR_MAP[hex_color]

    if NEXT_DRAW_COLOR_INDEX >= 256:
        print("Palette full; pixel skipped")
        return None

    index = NEXT_DRAW_COLOR_INDEX
    NEXT_DRAW_COLOR_INDEX += 1
    DRAW_COLOR_MAP[hex_color] = index
    palette[index] = palette_color(hex_color)

    return index


def draw_pixels(data):

    count = 0

    for item in data:

        if len(item) < 3:
            continue

        x = int(item[0])
        y = int(item[1])
        color = item[2]

        if (
            x < 0
            or x >= 64
            or y < 0
            or y >= 32
            or not color
            or len(color) != 7
            or not color.startswith("#")
        ):
            continue

        palette_index = draw_palette_index(color)

        if palette_index is not None:
            bitmap[x, y] = palette_index
            count += 1

    print("Pixels updated:", count)


show_heart()

print("Display OK")


# ============================================================
# WIFI CONFIG
# ============================================================

ssid = os.getenv("CIRCUITPY_WIFI_SSID")
password = os.getenv("CIRCUITPY_WIFI_PASSWORD")

print("SSID:", ssid)

if not ssid or not password:
    raise RuntimeError(
        "WiFi credentials missing in settings.toml"
    )


# ============================================================
# ESP32
# ============================================================

esp32_cs = DigitalInOut(board.ESP_CS)
esp32_ready = DigitalInOut(board.ESP_BUSY)
esp32_reset = DigitalInOut(board.ESP_RESET)

spi = busio.SPI(
    board.SCK,
    board.MOSI,
    board.MISO
)

esp = adafruit_esp32spi.ESP_SPIcontrol(
    spi,
    esp32_cs,
    esp32_ready,
    esp32_reset
)

print("ESP32 firmware:", esp.firmware_version)


# ============================================================
# WIFI CONNECT
# ============================================================

print("Connecting to WiFi...")

while not esp.is_connected:

    try:

        esp.connect_AP(
            ssid,
            password
        )

    except OSError as error:

        print(
            "WiFi connection failed:",
            error
        )

        time.sleep(2)


print("WiFi connected!")
print("IP:", esp.ipv4_address)


# ============================================================
# MQTT CONFIG
# ============================================================

mqtt_host = os.getenv("MQTT_HOST")
mqtt_port = int(os.getenv("MQTT_PORT") or 8883)

mqtt_username = os.getenv("MQTT_USERNAME")
mqtt_password = os.getenv("MQTT_PASSWORD")

mqtt_topic_frame = os.getenv("MQTT_TOPIC_FRAME") or "led/frame"
mqtt_topic_status = os.getenv("MQTT_TOPIC_STATUS") or "led/status"

mqtt_client = None
last_mqtt_attempt = 0


# ============================================================
# MQTT CALLBACKS
# ============================================================

def connected(client, userdata, flags, rc):

    print("MQTT connected!")
    print("Subscribing to:", mqtt_topic_frame)

    client.subscribe(mqtt_topic_frame)
    client.publish(
        mqtt_topic_status,
        '{"status":"online"}'
    )


def disconnected(client, userdata, rc):

    print("MQTT disconnected")


def message_received(client, topic, message):

    print("MQTT topic:", topic)
    print("MQTT message:", message)

    try:

        data = json.loads(message)
        command = data.get("command")

        if command == "fill":

            color = data.get("color")

            if (
                color
                and len(color) == 7
                and color.startswith("#")
            ):

                print("Changing screen to:", color)
                fill_screen(color)

            else:

                print("Invalid fill color")

        elif command == "pixels":

            data = data.get("data")

            if data:
                draw_pixels(data)
            else:
                print("No pixel data")

        elif command == "heart":

            print("Restoring heart")
            show_heart()

        else:

            print("Unknown command:", command)

    except Exception as error:

        print(
            "MQTT message error:",
            error
        )


# ============================================================
# MQTT SETUP
# ============================================================

def connect_mqtt():

    global mqtt_client

    if not mqtt_host or not mqtt_username or not mqtt_password:
        print("MQTT config missing; display stays on")
        return

    try:

        import adafruit_connection_manager
        import adafruit_minimqtt.adafruit_minimqtt as MQTT

        pool = adafruit_connection_manager.get_radio_socketpool(esp)
        ssl_context = adafruit_connection_manager.get_radio_ssl_context(esp)

        client = MQTT.MQTT(
            broker=mqtt_host,
            port=mqtt_port,
            username=mqtt_username,
            password=mqtt_password,
            client_id="matrixportal-led",
            is_ssl=True,
            socket_pool=pool,
            ssl_context=ssl_context,
            keep_alive=60,
            recv_timeout=5,
            socket_timeout=1,
            connect_retries=1
        )

        client.on_connect = connected
        client.on_disconnect = disconnected
        client.on_message = message_received

        print("Connecting to MQTT...")
        print("Broker:", mqtt_host)
        print("Port:", mqtt_port)

        print("MQTT client created; calling connect")
        client.connect()
        print("MQTT connect returned")
        mqtt_client = client

    except Exception as error:

        mqtt_client = None
        print(
            "MQTT setup/connect failed:",
            error
        )


# ============================================================
# KEEP RUNNING
# ============================================================

while True:

    if mqtt_client is None:

        now = time.monotonic()

        if now - last_mqtt_attempt > 10:

            last_mqtt_attempt = now
            connect_mqtt()

        time.sleep(1)

    else:

        try:

            mqtt_client.loop(timeout=1)

        except Exception as error:

            print(
                "MQTT loop error:",
                error
            )

            mqtt_client = None
            time.sleep(2)