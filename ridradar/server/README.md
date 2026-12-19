# RideRadar backend – live GPS for 250+ buses

Receives GPS pings from buses, shows them live on users' phones, and stores history in MongoDB.

```
Bus GPS ──POST /api/location──► Server ──┬──► LIVE: latest position per bus (in memory, 250 entries)
                                         │        └──► Socket.IO push, 1 batched message/sec per campus room
                                         └──► HISTORY: MongoDB time-series, batched writes, auto-delete after 30 days
```

## Folder layout

| File | What it does |
|---|---|
| `src/server.js` | Starts everything |
| `src/config.js` | All settings (read from `.env`) |
| `src/validate.js` | Checks each incoming ping (bad IDs, impossible coordinates, wrong clock) |
| `src/liveStore.js` | Latest position of every bus, GPS-jump filter, offline detection |
| `src/history.js` | MongoDB time-series collection, batched `insertMany`, history queries |
| `src/socket.js` | Real-time push to phones, one room per campus |
| `src/routes/location.js` | `POST /api/location` for buses |
| `src/routes/buses.js` | Read APIs for the website |
| `scripts/simulate.js` | Fake buses for testing |
| `public/index.html` | Test map page |

## Run it locally

1. Install Node.js 20 or newer.
2. Install packages:
   ```bash
   npm install
   ```
3. Create your settings file:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and set `DEVICE_API_KEY` to a long random string.
   For history, create a free MongoDB Atlas cluster (https://www.mongodb.com/atlas),
   click **Connect → Drivers**, and paste the connection string into `MONGODB_URI`.
   (You can leave it empty at first: live tracking works without MongoDB.)
4. Start the server:
   ```bash
   npm run dev
   ```
5. In a second terminal, start 250 fake buses:
   ```bash
   npm run simulate
   ```
6. Open http://localhost:4000 to see the buses moving on a map.
   http://localhost:4000/health shows how many buses are online.

## API

### Buses send their location
`POST /api/location` with header `x-api-key: <DEVICE_API_KEY>`
```json
{ "busId": "SVNIT-07", "campus": "svnit", "route": "Gate-Library",
  "lat": 21.1645, "lng": 72.7847, "speed": 18.5, "heading": 90,
  "ts": "2026-12-19T08:15:05Z" }
```
You can also send an array of up to 500 pings (for a phone that lost network and is catching up).
Response: `{ "accepted": 1, "rejected": [] }`

### Website reads data
| Request | Returns |
|---|---|
| `GET /api/campuses/svnit/buses` | All SVNIT buses, latest position |
| `GET /api/buses/SVNIT-07` | One bus |
| `GET /api/buses/SVNIT-07/history?from=...&to=...` | Past points (default: last hour, max 24 h) |
| `GET /health` | Server status |

### Live updates (Socket.IO)
```js
const socket = io('https://your-server');
socket.emit('join', { campus: 'svnit' });
socket.on('snapshot', ({ buses }) => { /* draw all buses once */ });
socket.on('buses', (changed) => { /* move these markers */ });
socket.on('bus-offline', ({ busId }) => { /* grey out this bus */ });
```

## Why it handles 250+ buses easily

- 250 buses × 1 ping / 5 s = **50 pings/sec**, small for one Node.js server.
- The live store never grows past one entry per bus.
- Phones get **one batched message per second** for their campus only, not every ping.
- MongoDB gets **one `insertMany` every 3 seconds**, not 50 writes/sec.
- Parked buses only save a history point once a minute.
- History older than 30 days is deleted automatically (TTL).

Tested locally: 250 simulated buses, 1,050 pings in 21 s, 0 failures.

## Later, if you grow a lot

When one server isn't enough, run several and move the live store into **Redis**,
and add the Socket.IO Redis adapter so all servers share rooms.
