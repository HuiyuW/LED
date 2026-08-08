# LED Board Web Prototype

Local browser prototype for controlling and drawing on the Matrix Portal LED board through EMQX WebSocket MQTT.

## Run

```powershell
cd C:\Huiyu_Wang\Work\code\Led-project\all-code\web
python -m http.server 5173
```

Open:

```text
http://localhost:5173
```

Connect with the EMQX WebSocket account, draw on the 64 x 32 grid, then use `Send Drawing`.