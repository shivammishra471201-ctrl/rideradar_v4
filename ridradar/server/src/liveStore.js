// LIVE layer: keeps only the LATEST position of each bus, in memory.
// With 250 buses this is just 250 small objects, no matter how long the buses run.
//
// (If you later run more than one server instance, move this Map into Redis
//  so all instances share it. For one server, memory is fastest and simplest.)

const { distanceMeters } = require('./geo');
const config = require('./config');

const buses = new Map(); // busId -> bus object

// Process a validated ping.
// Returns { accepted, reason?, bus?, saveHistory?, cameOnline? }
function updateBus(ping) {
  const prev = buses.get(ping.busId);

  if (prev) {
    // Old ping arriving late (network delay): ignore it.
    if (ping.ts <= prev.ts) return { accepted: false, reason: 'out-of-order ping' };

    // GPS glitch: bus "teleported" faster than physically possible.
    const meters = distanceMeters(prev.lat, prev.lng, ping.lat, ping.lng);
    const seconds = (ping.ts - prev.ts) / 1000;
    const kmh = (meters / seconds) * 3.6;
    if (meters > 50 && kmh > config.maxSpeedKmh) {
      return { accepted: false, reason: `GPS jump (${Math.round(kmh)} km/h)` };
    }
  }

  // Save to history only if the bus actually moved, or 60s passed since the last saved
  // point (so a parked bus still leaves a trace once a minute, not 12 times a minute).
  let saveHistory = true;
  if (prev && prev.lastSaved) {
    const moved = distanceMeters(prev.lastSaved.lat, prev.lastSaved.lng, ping.lat, ping.lng);
    const since = ping.ts - prev.lastSaved.ts;
    saveHistory = moved >= config.minMoveMeters || since >= 60_000;
  }

  const bus = {
    busId: ping.busId,
    campus: ping.campus,
    route: ping.route ?? prev?.route ?? null,
    lat: ping.lat,
    lng: ping.lng,
    speed: ping.speed,
    heading: ping.heading,
    ts: ping.ts, // time reported by the bus
    lastSeen: Date.now(), // time the server received it
    online: true,
    lastSaved: saveHistory ? { lat: ping.lat, lng: ping.lng, ts: ping.ts } : prev?.lastSaved,
  };
  buses.set(ping.busId, bus);

  return { accepted: true, bus, saveHistory, cameOnline: !prev || !prev.online };
}

// The shape we send to phones (no internal fields).
function publicView(bus) {
  return {
    busId: bus.busId,
    campus: bus.campus,
    route: bus.route,
    lat: bus.lat,
    lng: bus.lng,
    speed: bus.speed,
    heading: bus.heading,
    ts: bus.ts,
    online: bus.online,
  };
}

function getCampusBuses(campus) {
  const out = [];
  for (const bus of buses.values()) if (bus.campus === campus) out.push(publicView(bus));
  return out;
}

function getBus(busId) {
  const bus = buses.get(busId);
  return bus ? publicView(bus) : null;
}

// Marks buses offline when they stop sending. Calls onOffline(bus) for each one.
function startOfflineSweep(onOffline) {
  const timer = setInterval(() => {
    const cutoff = Date.now() - config.offlineAfterSec * 1000;
    for (const bus of buses.values()) {
      if (bus.online && bus.lastSeen < cutoff) {
        bus.online = false;
        onOffline(publicView(bus));
      }
    }
  }, 5000);
  timer.unref();
  return timer;
}

function stats() {
  let online = 0;
  for (const b of buses.values()) if (b.online) online++;
  return { total: buses.size, online };
}

module.exports = { updateBus, getCampusBuses, getBus, startOfflineSweep, stats, publicView };
