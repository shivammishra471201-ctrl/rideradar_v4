// Checks one incoming GPS ping. Returns { ok: true, ping } or { ok: false, error }.
//
// Expected body from a bus:
// {
//   "busId": "SVNIT-07",        required
//   "campus": "svnit",          required (used to group users into rooms)
//   "route": "Gate-Library",    optional
//   "lat": 21.1645, "lng": 72.7847,   required
//   "speed": 18.5,              optional, km/h
//   "heading": 90,              optional, degrees
//   "ts": "2026-12-19T08:15:05Z" optional, defaults to server time
// }

const ID_RE = /^[A-Za-z0-9_-]{1,40}$/;

function validatePing(body) {
  if (!body || typeof body !== 'object') return { ok: false, error: 'body must be JSON' };

  const { busId, campus, route, lat, lng, speed, heading, ts } = body;

  if (typeof busId !== 'string' || !ID_RE.test(busId)) return { ok: false, error: 'invalid busId' };
  if (typeof campus !== 'string' || !ID_RE.test(campus)) return { ok: false, error: 'invalid campus' };
  if (route !== undefined && (typeof route !== 'string' || route.length > 60))
    return { ok: false, error: 'invalid route' };

  const la = Number(lat);
  const ln = Number(lng);
  if (!Number.isFinite(la) || la < -90 || la > 90) return { ok: false, error: 'invalid lat' };
  if (!Number.isFinite(ln) || ln < -180 || ln > 180) return { ok: false, error: 'invalid lng' };
  if (la === 0 && ln === 0) return { ok: false, error: 'no GPS fix (0,0)' };

  let time = new Date();
  if (ts !== undefined) {
    time = new Date(ts);
    if (Number.isNaN(time.getTime())) return { ok: false, error: 'invalid ts' };
    // Reject timestamps far in the future (wrong phone clock)
    if (time.getTime() > Date.now() + 60_000) time = new Date();
  }

  const sp = speed === undefined ? null : Number(speed);
  const hd = heading === undefined ? null : Number(heading);

  return {
    ok: true,
    ping: {
      busId,
      campus: campus.toLowerCase(),
      route: route || null,
      lat: la,
      lng: ln,
      speed: Number.isFinite(sp) && sp >= 0 ? sp : null,
      heading: Number.isFinite(hd) ? ((hd % 360) + 360) % 360 : null,
      ts: time,
    },
  };
}

module.exports = { validatePing };
