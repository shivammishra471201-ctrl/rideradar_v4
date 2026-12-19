// Real-time push to users' phones with Socket.IO (WebSockets).
//
// Each phone joins a "room" for its campus, e.g. "campus:svnit".
// When an SVNIT bus moves, only phones in the SVNIT room get the update.

const { Server } = require('socket.io');
const live = require('./liveStore');

let io = null;

function setupSocket(httpServer) {
  io = new Server(httpServer, { cors: { origin: '*' } });

  io.on('connection', (socket) => {
    // Phone says which campus it's watching: socket.emit('join', { campus: 'svnit' })
    socket.on('join', (data) => {
      const campus = String(data?.campus || '').toLowerCase();
      if (!/^[a-z0-9_-]{1,40}$/.test(campus)) return;

      // Leave any previous campus room first.
      for (const room of socket.rooms) if (room.startsWith('campus:')) socket.leave(room);
      socket.join(`campus:${campus}`);

      // Send the current snapshot immediately so the map isn't empty.
      socket.emit('snapshot', { campus, buses: live.getCampusBuses(campus) });
    });
  });

  return io;
}

// Bus updates are queued and sent in small batches (every 1s) instead of one
// message per ping. With 250 buses that's 1 message/sec per phone, not 50.
const pendingByCampus = new Map(); // campus -> Map(busId -> bus)

function queueUpdate(bus) {
  if (!pendingByCampus.has(bus.campus)) pendingByCampus.set(bus.campus, new Map());
  pendingByCampus.get(bus.campus).set(bus.busId, bus); // newer ping replaces older one
}

function startBroadcastLoop(intervalMs = 1000) {
  const timer = setInterval(() => {
    if (!io) return;
    for (const [campus, busMap] of pendingByCampus) {
      if (busMap.size === 0) continue;
      io.to(`campus:${campus}`).emit('buses', [...busMap.values()]);
      busMap.clear();
    }
  }, intervalMs);
  timer.unref();
  return timer;
}

function broadcastOffline(bus) {
  if (io) io.to(`campus:${bus.campus}`).emit('bus-offline', { busId: bus.busId });
}

const connectedCount = () => (io ? io.engine.clientsCount : 0);

module.exports = { setupSocket, queueUpdate, startBroadcastLoop, broadcastOffline, connectedCount };
