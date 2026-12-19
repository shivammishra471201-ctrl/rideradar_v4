// Entry point: starts the HTTP server, Socket.IO, and the MongoDB history writer.

const http = require('http');
const path = require('path');
const express = require('express');
const config = require('./config');
const live = require('./liveStore');
const history = require('./history');
const socket = require('./socket');

const app = express();
app.use(express.json({ limit: '200kb' }));

// Simple CORS so a frontend on another domain can call the API.
app.use((req, res, next) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Headers', 'Content-Type, x-api-key');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use('/api', require('./routes/location'));
app.use('/api', require('./routes/buses'));

app.get('/health', (req, res) => {
  res.json({
    ok: true,
    buses: live.stats(),
    viewers: socket.connectedCount(),
    history: { enabled: history.isEnabled(), pendingWrites: history.pending() },
  });
});

// Test map page (public/index.html) at http://localhost:4000/
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'invalid JSON' });
  console.error(err);
  res.status(500).json({ error: 'server error' });
});

async function start() {
  try {
    await history.connect();
  } catch (err) {
    console.error('[history] could not connect to MongoDB:', err.message);
    console.error('[history] continuing without history.');
  }

  const server = http.createServer(app);
  socket.setupSocket(server);
  socket.startBroadcastLoop(1000);
  live.startOfflineSweep((bus) => socket.broadcastOffline(bus));

  server.listen(config.port, () => console.log(`RideRadar backend running on http://localhost:${config.port}`));

  // Save buffered history before shutting down (Ctrl+C or server restart).
  const shutdown = async () => {
    console.log('Shutting down, saving pending history...');
    server.close();
    await history.close().catch((e) => console.error(e.message));
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start();
