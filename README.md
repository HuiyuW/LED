# LED

Browser controller for a Matrix Portal 64 x 32 LED board through EMQX MQTT over WebSocket.

## Local test

```powershell
python -m http.server 5173
```

Open:

```text
http://localhost:5173
```

Use the browser MQTT account, for example `LED-Web`, and keep the password out of source control.

## GitHub Pages

Publish from:

```text
Settings -> Pages -> Deploy from a branch -> main -> / root
```

Then open:

```text
https://huiyuw.github.io/LED/
```