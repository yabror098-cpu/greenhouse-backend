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

// ===================== MA'LUMOTLAR =====================
let sensorData = {
  esp1: { temps:[null,null,null,null], relays:[false,false,false,false], lastSeen:null, autonomous:false, connected:false, lastUpdate:0 },
  esp2: { temps:[null,null,null,null], relays:[false,false,false,false], lastSeen:null, autonomous:false, connected:false, lastUpdate:0 }
};

let schedule = { active:false, interval:null, ventsOn:false, startTime:null };
let scheduleTimer = null;
let weatherData = null;

// ===================== VAQT =====================
function uzTime() {
  return new Date().toLocaleTimeString('uz', {
    hour:'2-digit', minute:'2-digit', second:'2-digit',
    timeZone: 'Asia/Tashkent'
  });
}

// ===================== BROADCAST =====================
function broadcast(data) {
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(data));
    }
  });
}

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
          city: 'Toshkent'
        };
        console.log(`[Ob-havo] Toshkent: ${weatherData.temp}°C, ${weatherData.description}`);
        broadcast({ type:'weather', data:weatherData });
      } catch(e) {
        console.log('[Ob-havo] Parse xato:', e.message);
      }
    });
  }).on('error', (e) => {
    console.log('[Ob-havo] Xato:', e.message);
  });
}

// Ishga tushganda va har 10 daqiqada
fetchWeather();
setInterval(fetchWeather, 600000);

// ===================== ESP ALOQA TEKSHIRISH =====================
setInterval(() => {
  const hozir = Date.now();
  let ozgardi = false;
  ['esp1','esp2'].forEach(key => {
    if (sensorData[key].connected && hozir - sensorData[key].lastUpdate > 15000) {
      sensorData[key].connected = false;
      sensorData[key].autonomous = true;
      sensorData[key].relays = [false,false,false,false];
      ozgardi = true;
      const espNum = key === 'esp1' ? 1 : 2;
      console.log(`[Aloqa] ESP#${espNum} UZILDI`);
      broadcast({
        type: 'connection',
        esp: key,
        connected: false,
        message: `Sektor ${key==='esp1'?'A':'B'} aloqa uzildi`
      });
    }
  });
  if (ozgardi) broadcast({ type:'sensorData', data:sensorData });
}, 10000);

// ===================== API ENDPOINTLAR =====================

// ESP dan ma'lumot qabul qilish
app.post('/api/data', (req, res) => {
  const d = req.body;
  const key = d.device_id === 1 ? 'esp1' : 'esp2';
  const wasConnected = sensorData[key].connected;

  sensorData[key] = {
    temps: d.temps,
    relays: d.relays,
    autonomous: d.autonomous || false,
    connected: true,
    lastSeen: uzTime(),
    lastUpdate: Date.now()
  };

  if (!wasConnected) {
    const sektor = key === 'esp1' ? 'A' : 'B';
    console.log(`[Aloqa] ESP#${d.device_id} TIKLANDI`);
    broadcast({
      type: 'connection',
      esp: key,
      connected: true,
      message: `Sektor ${sektor} aloqa tiklandi`
    });
  }

  console.log(`[ESP#${d.device_id}] T:${d.temps.map(t=>t+'°C').join(' ')} | ${d.autonomous?'AVTONOM':'NORMAL'}`);
  broadcast({ type:'sensorData', data:sensorData });
  res.json({ status:'ok', relays:sensorData[key].relays });
});

// ESP relay holatini so'raganda
app.get('/api/relay-status', (req, res) => {
  const id = parseInt(req.query.id);
  const key = id === 1 ? 'esp1' : 'esp2';
  if (!sensorData[key].connected) {
    return res.json({ relays:[false,false,false,false], schedule_active:false, schedule_vents_on:false });
  }
  res.json({
    relays: sensorData[key].relays,
    schedule_active: schedule.active,
    schedule_vents_on: schedule.ventsOn
  });
});

// Dashboard dan relay boshqaruv
app.post('/api/relay', (req, res) => {
  const { esp, index, state } = req.body;
  const key = esp === 1 ? 'esp1' : 'esp2';
  if (!sensorData[key].connected) {
    return res.json({ status:'error', message:'ESP ulangan emas!' });
  }
  sensorData[key].relays[index] = state;
  broadcast({ type:'sensorData', data:sensorData });
  console.log(`[Relay] ESP#${esp} Rele${index+1} -> ${state?'ON':'OFF'}`);
  res.json({ status:'ok' });
});

// Jadval boshqaruv
app.post('/api/schedule', (req, res) => {
  const { action, interval } = req.body;
  if (action === 'start') {
    if (scheduleTimer) clearInterval(scheduleTimer);
    schedule = { active:true, interval, ventsOn:true, startTime:Date.now() };
    setAllRelays(true);
    broadcast({ type:'schedule', data:schedule });
    console.log(`[Jadval] ${interval} daqiqa boshlandi`);
    scheduleTimer = setInterval(() => {
      schedule.ventsOn = !schedule.ventsOn;
      schedule.startTime = Date.now();
      setAllRelays(schedule.ventsOn);
      broadcast({ type:'schedule', data:schedule });
      console.log(`[Jadval] ${schedule.ventsOn ? 'YONDI' : "O'CHDI"}`);
    }, interval * 60 * 1000);
  } else if (action === 'stop') {
    if (scheduleTimer) clearInterval(scheduleTimer);
    scheduleTimer = null;
    schedule = { active:false, interval:null, ventsOn:false, startTime:null };
    setAllRelays(false);
    broadcast({ type:'schedule', data:schedule });
    console.log('[Jadval] Toxtatildi');
  }
  res.json({ status:'ok' });
});

// Aloqa holati
app.post('/api/connection', (req, res) => {
  const { device_id, connected } = req.body;
  const key = device_id === 1 ? 'esp1' : 'esp2';
  const sektor = device_id === 1 ? 'A' : 'B';
  sensorData[key].connected = connected;
  if (!connected) {
    sensorData[key].autonomous = true;
    sensorData[key].relays = [false,false,false,false];
  } else {
    sensorData[key].autonomous = false;
  }
  broadcast({ type:'connection', esp:key, connected,
    message: connected ? `Sektor ${sektor} aloqa tiklandi` : `Sektor ${sektor} aloqa uzildi`
  });
  broadcast({ type:'sensorData', data:sensorData });
  console.log(`[Aloqa] ESP#${device_id} ${connected?'TIKLANDI':'UZILDI'}`);
  res.json({ status:'ok' });
});

// Joriy holat
app.get('/api/status', (req, res) => {
  res.json({ sensorData, schedule, weather: weatherData });
});

function setAllRelays(state) {
  ['esp1','esp2'].forEach(key => {
    if (sensorData[key].connected) {
      sensorData[key].relays = [state,state,state,state];
    }
  });
  broadcast({ type:'sensorData', data:sensorData });
}

// ===================== WEBSOCKET =====================
wss.on('connection', (ws) => {
  console.log('[WS] Dashboard ulandi');
  ws.send(JSON.stringify({ type:'sensorData', data:sensorData }));
  ws.send(JSON.stringify({ type:'schedule', data:schedule }));
  if (weatherData) {
    ws.send(JSON.stringify({ type:'weather', data:weatherData }));
  }
});

// ===================== SERVER =====================
server.listen(PORT, () => {
  console.log('=====================================');
  console.log('  Issiqxona server ishga tushdi!');
  console.log(`  Port: ${PORT}`);
  console.log('=====================================');
});
