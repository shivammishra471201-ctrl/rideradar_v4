// HISTORY layer: every useful GPS point goes into a MongoDB time-series collection.
//
// MongoDB basics, quickly:
//   - A "database" holds "collections" (like tables in SQL).
//   - A collection holds "documents" (JSON-like objects, like rows).
//   - A TIME-SERIES collection is a special collection made for readings over time
//     (like GPS pings). MongoDB packs them together so they take far less space
//     and time-range queries are fast.
//   - "expireAfterSeconds" (TTL) makes MongoDB delete old documents automatically.
//
// We don't write each ping the moment it arrives. We collect them in an array
// (the "buffer") and write them all at once every few seconds with insertMany.

const { MongoClient } = require('mongodb');
const config = require('./config');

const COLLECTION = 'bus_locations';

let client = null;
let collection = null;
let buffer = [];
let flushTimer = null;

async function connect() {
  if (!config.mongoUri) {
    console.warn('[history] MONGODB_URI not set: history will NOT be saved (live tracking still works).');
    return false;
  }
  client = new MongoClient(config.mongoUri);
  await client.connect();
  const db = client.db(config.mongoDb);

  // Create the time-series collection the first time only.
  const exists = await db.listCollections({ name: COLLECTION }).hasNext();
  if (!exists) {
    await db.createCollection(COLLECTION, {
      timeseries: {
        timeField: 'ts', // when the reading was taken
        metaField: 'meta', // what the reading is about (which bus)
        granularity: 'seconds', // pings arrive every few seconds
      },
      expireAfterSeconds: config.historyTtlDays * 24 * 60 * 60,
    });
    console.log(`[history] created time-series collection "${COLLECTION}"`);
  } else {
    // Collection already exists: make its auto-delete time match HISTORY_TTL_DAYS in .env,
    // so changing .env and restarting is enough.
    await db.command({ collMod: COLLECTION, expireAfterSeconds: config.historyTtlDays * 24 * 60 * 60 });
  }
  console.log(`[history] old points auto-delete after ${config.historyTtlDays} days`);
  collection = db.collection(COLLECTION);

  // Index so "history of bus X between time A and B" is fast.
  await collection.createIndex({ 'meta.busId': 1, ts: 1 });

  flushTimer = setInterval(() => flush().catch((e) => console.error('[history] flush failed', e.message)), config.historyFlushMs);
  flushTimer.unref();
  console.log('[history] connected to MongoDB');
  return true;
}

// Add one point to the buffer (cheap, no database call here).
function record(bus) {
  if (!collection) return;
  buffer.push({
    ts: bus.ts,
    meta: { busId: bus.busId, campus: bus.campus, route: bus.route },
    // GeoJSON point. NOTE: MongoDB wants [longitude, latitude], in that order.
    location: { type: 'Point', coordinates: [bus.lng, bus.lat] },
    speed: bus.speed,
    heading: bus.heading,
  });
  // Safety valve: if the buffer gets very large, flush early.
  if (buffer.length >= 5000) flush().catch((e) => console.error('[history] flush failed', e.message));
}

// Write everything in the buffer to MongoDB in one call.
async function flush() {
  if (!collection || buffer.length === 0) return 0;
  const batch = buffer;
  buffer = [];
  try {
    await collection.insertMany(batch, { ordered: false });
    return batch.length;
  } catch (err) {
    // Put the points back so they're retried next time (but don't grow forever).
    if (buffer.length + batch.length < 50_000) buffer = batch.concat(buffer);
    throw err;
  }
}

// Points for one bus between two times, oldest first.
async function getHistory(busId, from, to, limit = 5000) {
  if (!collection) return null;
  const docs = await collection
    .find({ 'meta.busId': busId, ts: { $gte: from, $lte: to } })
    .sort({ ts: 1 })
    .limit(limit)
    .project({ _id: 0, ts: 1, location: 1, speed: 1, heading: 1 })
    .toArray();
  return docs.map((d) => ({
    ts: d.ts,
    lat: d.location.coordinates[1],
    lng: d.location.coordinates[0],
    speed: d.speed,
    heading: d.heading,
  }));
}

async function close() {
  if (flushTimer) clearInterval(flushTimer);
  try {
    await flush();
  } finally {
    if (client) await client.close();
  }
}

const isEnabled = () => collection !== null;
const pending = () => buffer.length;

module.exports = { connect, record, flush, getHistory, close, isEnabled, pending };
