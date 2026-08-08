# LED Studio

Static browser controller for the 64 x 32 Matrix Portal LED project.

## Local test

From this folder:

```powershell
python -m http.server 5173 --bind 127.0.0.1
```

Open:

```text
http://127.0.0.1:5173/
```

## Modes

- Draw: paint directly on the 64 x 32 preview with pencil, eraser, brush size, fill, and clear.
- Text: type text or emoji, preview the LED frame, and automatically scroll long text in a loop.
- Image: import an image, crop or fit it, rotate portrait sources, then send the 64 x 32 result.

All modes use the same MQTT flow: the browser clears the LED with `fill` black, then sends batched `pixels` messages to `led/frame`.

The firmware snapshot in `firmware/code.py` supports the `pixels` command and includes the green/blue channel swap needed by this LED panel.