// Read endpoints used by the website / app.
//
// GET /api/campuses/:campus/buses        -> all buses of a campus (latest position)
// GET /api/buses/:busId                  -> one bus (latest position)
// GET /api/buses/:busId/history?from=&to= -> past points from MongoDB (default: last 1 hour, max 24h)

const express = require('express');
const live = require('../liveStore');
const history = require('../history');

const router = express.Router();
const ID_RE = /^[A-Za-z0-9_-]{1,40}$/;

router.get('/campuses/:campus/buses', (req, res) => {
  const campus = req.params.campus.toLowerCase();
  if (!ID_RE.test(campus)) return res.status(400).json({ error: 'invalid campus' });
  res.json({ campus, buses: live.getCampusBuses(campus) });
});

router.get('/buses/:busId', (req, res) => {
  if (!ID_RE.test(req.params.busId)) return res.status(400).json({ error: 'invalid busId' });
  const bus = live.getBus(req.params.busId);
  if (!bus) return res.status(404).json({ error: 'bus not found (it has not sent any location yet)' });
  res.json(bus);
});

router.get('/buses/:busId/history', async (req, res, next) => {
  try {
    const { busId } = req.params;
    if (!ID_RE.test(busId)) return res.status(400).json({ error: 'invalid busId' });
    if (!history.isEnabled()) return res.status(503).json({ error: 'history is not enabled (no MongoDB)' });

    const to = req.query.to ? new Date(req.query.to) : new Date();
    const from = req.query.from ? new Date(req.query.from) : new Date(to - 60 * 60 * 1000);
    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || from > to) {
      return res.status(400).json({ error: 'invalid from/to' });
    }
    if (to - from > 24 * 60 * 60 * 1000) return res.status(400).json({ error: 'max range is 24 hours' });

    const points = await history.getHistory(busId, from, to);
    res.json({ busId, from, to, count: points.length, points });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
