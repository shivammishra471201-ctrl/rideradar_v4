// POST /api/location  — buses (GPS device or driver app) send their position here.
//
// Header:  x-api-key: <DEVICE_API_KEY>
// Body:    one ping object, OR an array of pings (useful when a phone lost network
//          and sends its saved pings all at once when it reconnects; max 500).

const crypto = require('crypto');
const express = require('express');
const config = require('../config');
const { validatePing } = require('../validate');
const live = require('../liveStore');
const history = require('../history');
const socket = require('../socket');

const router = express.Router();

function checkDeviceKey(req, res, next) {
  const given = Buffer.from(String(req.get('x-api-key') || ''));
  const expected = Buffer.from(config.deviceApiKey);
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {
    return res.status(401).json({ error: 'invalid api key' });
  }
  next();
}

router.post('/location', checkDeviceKey, (req, res) => {
  const items = Array.isArray(req.body) ? req.body : [req.body];
  if (items.length === 0 || items.length > 500) {
    return res.status(400).json({ error: 'send 1 to 500 pings' });
  }

  // Oldest first, so batched pings are applied in the right order.
  const checked = items.map(validatePing);
  const valid = checked.filter((c) => c.ok).map((c) => c.ping).sort((a, b) => a.ts - b.ts);

  let accepted = 0;
  const rejected = [];
  checked.forEach((c, i) => !c.ok && rejected.push({ index: i, error: c.error }));

  for (const ping of valid) {
    const result = live.updateBus(ping);
    if (!result.accepted) {
      rejected.push({ busId: ping.busId, error: result.reason });
      continue;
    }
    accepted++;
    if (result.saveHistory) history.record(result.bus);
    socket.queueUpdate(live.publicView(result.bus));
  }

  // 200 even with some rejections, so the device doesn't keep re-sending bad points.
  res.json({ accepted, rejected });
});

module.exports = router;
