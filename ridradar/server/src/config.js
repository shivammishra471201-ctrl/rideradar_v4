// All settings in one place. Values come from the .env file (see .env.example).
require('dotenv').config({ quiet: true });

const num = (v, d) => (v === undefined || v === '' ? d : Number(v));

module.exports = {
  port: num(process.env.PORT, 4000),

  // MongoDB connection string. If empty, the server still runs (live tracking works),
  // it just doesn't save history.
  mongoUri: process.env.MONGODB_URI || '',
  mongoDb: process.env.MONGODB_DB || 'rideradar',

  // Secret key every GPS device/driver app must send in the "x-api-key" header.
  deviceApiKey: process.env.DEVICE_API_KEY || 'change-me',

  // A bus is "offline" if we haven't heard from it for this many seconds.
  offlineAfterSec: num(process.env.OFFLINE_AFTER_SEC, 60),

  // History is written to MongoDB in batches every N milliseconds (not one write per ping).
  historyFlushMs: num(process.env.HISTORY_FLUSH_MS, 3000),

  // Old GPS points are deleted automatically after this many days.
  historyTtlDays: num(process.env.HISTORY_TTL_DAYS, 30),

  // Anything faster than this (km/h) between two pings is treated as a GPS glitch.
  maxSpeedKmh: num(process.env.MAX_SPEED_KMH, 120),

  // Don't save a history point if the bus moved less than this many metres (parked bus).
  minMoveMeters: num(process.env.MIN_MOVE_METERS, 5),
};
