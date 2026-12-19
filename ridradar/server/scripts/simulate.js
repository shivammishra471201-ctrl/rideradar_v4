// Fake GPS: simulates many buses driving around and sending their position,
// so you can test the backend without real buses.
//
//   npm run simulate
//   BUSES=250 INTERVAL_SEC=5 npm run simulate
//
// Uses the same API as a real device: POST /api/location with the x-api-key header.

require('dotenv').config({ quiet: true });

const SERVER = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 4000}`;
const API_KEY = process.env.DEVICE_API_KEY || 'change-me';
const BUSES = Number(process.env.BUSES || 250);
const INTERVAL_SEC = Number(process.env.INTERVAL_SEC || 5);
const DURATION_SEC = Number(process.env.DURATION_SEC || 0); // 0 = run forever

// A few campuses with a centre point. Buses drive in loops around their centre.
const CAMPUSES = [
  { id: 'svnit', lat: 21.1645, lng: 72.7847 },
  { id: 'campus2', lat: 21.17, lng: 72.83 },
  { id: 'campus3', lat: 21.2, lng: 72.84 },
  { id: 'campus4', lat: 21.14, lng: 72.77 },
  { id: 'campus5', lat: 21.19, lng: 72.79 },
];

const buses = Array.from({ length: BUSES }, (_, i) => {
  const c = CAMPUSES[i % CAMPUSES.length];
  return {
    busId: `${c.id.toUpperCase()}-${String(Math.floor(i / CAMPUSES.length) + 1).padStart(2, '0')}`,
    campus: c.id,
    route: `Loop-${(i % 3) + 1}`,
    centre: c,
    radius: 0.002 + Math.random() * 0.006, // ~200-800 m
    angle: Math.random() * Math.PI * 2,
    speedKmh: 15 + Math.random() * 20,
  };
});

let sent = 0;
let failed = 0;

async function sendPing(bus) {
  // Move along the circle by the distance covered in INTERVAL_SEC.
  const metres = (bus.speedKmh / 3.6) * INTERVAL_SEC;
  bus.angle += metres / (bus.radius * 111_000);
  const lat = bus.centre.lat + bus.radius * Math.sin(bus.angle);
  const lng = bus.centre.lng + bus.radius * Math.cos(bus.angle);
  const heading = ((90 - (bus.angle * 180) / Math.PI) % 360 + 360) % 360;

  try {
    const res = await fetch(`${SERVER}/api/location`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': API_KEY },
      body: JSON.stringify({
        busId: bus.busId,
        campus: bus.campus,
        route: bus.route,
        lat: +lat.toFixed(6),
        lng: +lng.toFixed(6),
        speed: +bus.speedKmh.toFixed(1),
        heading: Math.round(heading),
        ts: new Date().toISOString(),
      }),
    });
    if (res.ok) sent++;
    else failed++;
  } catch {
    failed++;
  }
}

// Spread buses evenly over the interval (like real buses, they don't all send at once).
buses.forEach((bus, i) => {
  const offset = (i / BUSES) * INTERVAL_SEC * 1000;
  setTimeout(() => {
    sendPing(bus);
    setInterval(() => sendPing(bus), INTERVAL_SEC * 1000);
  }, offset);
});

console.log(`Simulating ${BUSES} buses -> ${SERVER}, one ping per bus every ${INTERVAL_SEC}s`);
const statsTimer = setInterval(() => {
  console.log(`sent ${sent}, failed ${failed}  (~${(BUSES / INTERVAL_SEC).toFixed(0)} pings/sec)`);
}, 10_000);

if (DURATION_SEC > 0) {
  setTimeout(() => {
    clearInterval(statsTimer);
    console.log(`done: sent ${sent}, failed ${failed}`);
    process.exit(0);
  }, DURATION_SEC * 1000);
}
