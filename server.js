const express = require('express');
const http    = require('http');
const WebSocket = require('ws');
const path    = require('path');

const PORT = process.env.PORT || 3000;
const app    = express();
const server = http.createServer(app);
const wss    = new WebSocket.Server({ server });

app.use(express.static(path.join(__dirname, 'public')));

// ===================== HOLAT =====================
let sensorData = {
  temp: 0,
  zone1_soil: 0, zone2_soil: 0,
  zone1_water: 0, zone2_water: 0,
  fan: false, pump1: false, pump2: false
};

// ===================== HELPERS =====================
function getEsp() {
  for (const client of wss.clients) {
    if (client.clientType === 'esp32' && client.readyState === WebSocket.OPEN) {
      return client;
    }
  }
  return null;
}

function getDashboard() {
  for (const client of wss.clients) {
    if (client.clientType === 'dashboard' && client.readyState === WebSocket.OPEN) {
      return client;
    }
  }
  return null;
}

// ===================== PING =====================
setInterval(() => {
  const esp = getEsp();
  if (esp) {
    esp.ping();
    console.log('[Ping] ESP32 ga ping yuborildi');
  }
  const dash = getDashboard();
  if (dash) {
    dash.ping();
  }
}, 10000);

// ===================== WEBSOCKET =====================
wss.on('connection', (ws, req) => {
  const ip = req.socket.remoteAddress;
  console.log(`[+] Yangi ulanish: ${ip}`);

  ws.on('message', (msg) => {
    let data;
    try { data = JSON.parse(msg); } catch(e) { return; }

    // ESP32 o'zini tanishtiradi
    if (data.role === 'esp32') {
      ws.clientType = 'esp32';
      console.log('[ESP32] Ulandi!');
      ws.send(JSON.stringify({ status: 'esp32_connected' }));

      // Dashboard ga xabar
      const dash = getDashboard();
      if (dash) {
        dash.send(JSON.stringify({ type: 'esp_connected' }));
      }
      return;
    }

    // Dashboard o'zini tanishtiradi
    if (data.role === 'dashboard') {
      // Boshqa dashboard bor-yo'qligini tekshirish
      const existingDash = getDashboard();
      if (existingDash && existingDash !== ws) {
        ws.send(JSON.stringify({
          type: 'rejected',
          reason: 'Boshqa qurilma allaqachon ulangan.'
        }));
        ws.close();
        console.log(`[!] ${ip} — rad etildi`);
        return;
      }

      ws.clientType = 'dashboard';
      console.log(`[Dashboard] Ulandi: ${ip}`);

      // Oxirgi sensor ma'lumotlarini yuborish
      ws.send(JSON.stringify({ type: 'sensor', ...sensorData }));
      ws.send(JSON.stringify({ type: 'accepted' }));

      // ESP ulanganmi xabar berish
      const esp = getEsp();
      if (esp) {
        ws.send(JSON.stringify({ type: 'esp_connected' }));
      }
      return;
    }

    // ESP32 dan sensor ma'lumotlari
    if (ws.clientType === 'esp32') {
      sensorData = { ...sensorData, ...data };
      console.log(`[Sensor] T:${data.temp} S1:${data.zone1_soil}% S2:${data.zone2_soil}% W1:${data.zone1_water}% W2:${data.zone2_water}%`);

      const dash = getDashboard();
      if (dash) {
        dash.send(JSON.stringify({ type: 'sensor', ...data }));
      }
      return;
    }

    // Dashboard dan buyruq
    if (ws.clientType === 'dashboard') {
      if (data.cmd) {
        console.log(`[CMD] ${data.cmd} = ${data.state}`);

        const esp = getEsp();
        if (esp) {
          esp.send(JSON.stringify(data));
          console.log('[CMD] ESP32 ga yuborildi!');
        } else {
          console.log('[!] ESP32 ulanmagan — buyruq yuborilmadi');
          ws.send(JSON.stringify({ type: 'esp_disconnected' }));
        }
      }
      return;
    }
  });

  ws.on('close', () => {
    if (ws.clientType === 'esp32') {
      console.log('[ESP32] Uzildi');
      const dash = getDashboard();
      if (dash) {
        dash.send(JSON.stringify({ type: 'esp_disconnected' }));
      }
    }
    if (ws.clientType === 'dashboard') {
      console.log('[Dashboard] Uzildi');
    }
  });

  ws.on('error', (err) => {
    console.log('[Xato]', err.message);
  });

  ws.on('pong', () => {
    console.log(`[Pong] ${ws.clientType || 'unknown'} javob berdi`);
  });
});

// ===================== API =====================
app.get('/api/status', (req, res) => {
  res.json({
    esp_connected:       !!getEsp(),
    dashboard_connected: !!getDashboard(),
    sensors: sensorData
  });
});

// ===================== SERVER =====================
server.listen(PORT, () => {
  console.log('================================');
  console.log(' GREENHOUSE Backend ishga tushdi');
  console.log(` Port: ${PORT}`);
  console.log('================================');
});
