# LED Board Web Prototype

Local browser prototype for controlling the Matrix Portal LED board through EMQX WebSocket MQTT.

## Run

```powershell
cd C:\Huiyu_Wang\Work\code\Led-project\all-code\web
python -m http.server 5173
```

Open:

```text
http://localhost:5173
```

Use the EMQX WebSocket account, for example `LED-Web`, then connect and send `Red`, `Green`, `Blue`, or `Heart`.
