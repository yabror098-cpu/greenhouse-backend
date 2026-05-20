const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const https = require('https');

const PORT = process.env.PORT || 3000;
const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ===================== HOLAT =====================
let espData = null;        // ESP32 dan kelgan sensor ma'lumoti
let espConnected = false;  // ESP32 ulangan yoki yo'q
let dashboards = new Set(); // Ulangan dashboardlar
let espWs = null;          // ESP32 WebSocket
let weatherData = null;    // Ob-havo

// ===================== OB-HAVO =====================
const WEATHER_API_KEY = '62ba6ee2a426f8ac79e81ab3cffe878d';

function fetchWeather() {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=Tashkent&appid=${WEATHER_API_KEY}&units=metric&lang=uz`;
  https.get(url, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      try {
        const w = JSON.parse(data);
        weatherData = {
          temp: Math.round(w.main.temp * 10) / 10,
          feels_like: Math.round(w.main.feels_like * 10) / 10,
          humidity: w.main.humidity,
          description: w.weather[0].description,
          icon: w.weather[0].icon,
          wind: w.wind.speed,
          wind_deg: w.wind.deg,
          city: 'Toshkent'
        };
        console.log(`[Ob-havo] ${weatherData.temp}°C, ${weatherData.description}`);
        broadcastDash({ type: 'weather', data: weatherData });
      } catch(e) {
        console.log('[Ob-havo] Xato:', e.message);
      }
    });
  }).on('error', e => console.log('[Ob-havo] Xato:', e.message));
}

fetchWeather();
setInterval(fetchWeather, 600000);

// ===================== BROADCAST =====================
// Faqat dashboard larga yuborish
function broadcastDash(msg) {
  const str = JSON.stringify(msg);
  dashboards.forEach(ws => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(str);
    }
  });
}

// ===================== WEBSOCKET =====================
wss.on('connection', (ws) => {
  console.log('[WS] Yangi ulanish');

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }

    // Rol aniqlash
    if (msg.role === 'dashboard') {
      dashboards.add(ws);
      console.log('[WS] Dashboard ulandi');
      ws.send(JSON.stringify({ type: 'accepted' }));

      // Joriy holat yuborish
      if (espConnected && espData) {
        ws.send(JSON.stringify({ type: 'sensor', ...espData }));
      } else {
        ws.send(JSON.stringify({ type: 'esp_disconnected' }));
      }
      if (weatherData) {
        ws.send(JSON.stringify({ type: 'weather', data: weatherData }));
      }
      return;
    }

    if (msg.role === 'esp32') {
      espWs = ws;
      espConnected = true;
      console.log('[WS] ESP32 ulandi');
      ws.send(JSON.stringify({ status: 'ok' }));
      broadcastDash({ type: 'esp_connected' });
      return;
    }

    // ESP32 dan sensor ma'lumoti
    if (msg.temp !== undefined) {
      espData = {
        temp: msg.temp,
        zone1_soil: msg.zone1_soil,
        zone2_soil: msg.zone2_soil,
        zone1_water: msg.zone1_water,
        zone2_water: msg.zone2_water,
        fan: msg.fan,
        pump1: msg.pump1,
        pump2: msg.pump2
      };

      console.log(`[Sensor] T:${msg.temp} S1:${msg.zone1_soil}% S2:${msg.zone2_soil}% W1:${msg.zone1_water}% W2:${msg.zone2_water}%`);

      // Dashboard larga uzatish
      broadcastDash({ type: 'sensor', ...espData });
      return;
    }

    // Dashboard dan ESP ga buyruq
    if (msg.cmd && espWs && espWs.readyState === WebSocket.OPEN) {
      espWs.send(JSON.stringify(msg));
      console.log(`[CMD] ${msg.cmd} -> ${msg.state ? 'ON' : 'OFF'}`);
    }
  });

  ws.on('close', () => {
    if (dashboards.has(ws)) {
      dashboards.delete(ws);
      console.log('[WS] Dashboard uzildi');
    }
    if (ws === espWs) {
      espWs = null;
      espConnected = false;
      espData = null;
      console.log('[WS] ESP32 uzildi');
      broadcastDash({ type: 'esp_disconnected' });
    }
  });

  ws.on('error', (e) => console.log('[WS] Xato:', e.message));

  // Ping — ulanishni saqlash
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
});

// Har 25 sekundda ping — Render.com uchun muhim
setInterval(() => {
  wss.clients.forEach(ws => {
    if (!ws.isAlive) { ws.terminate(); return; }
    ws.isAlive = false;
    ws.ping();
  });
}, 25000);

// ===================== API =====================
app.get('/api/status', (req, res) => {
  res.json({
    espConnected,
    espData,
    weather: weatherData,
    dashboards: dashboards.size
  });
});

// ===================== SERVER =====================
server.listen(PORT, () => {
  console.log('=====================================');
  console.log('  GREENHOUSE Backend ishga tushdi!');
  console.log(`  Port: ${PORT}`);
  console.log('=====================================');
});
