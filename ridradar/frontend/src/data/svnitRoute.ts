/**
 * Official SVNIT Surat Campus Shuttle Circular Loop (Stops 1 -> 11)
 * Order: Gate -> Swami -> Tagore -> Bhabha -> EWS -> Gajjar -> Library -> Admin -> Electrical -> ARC -> MTB
 *
 * NOTE ON COORDINATES:
 * Only GPS coordinates confirmed from the live SVNIT bus tracker (`tbeam_001` in Supabase)
 * are marked `verified: true`. Stops marked `lat: null, lng: null` have explicit TODOs below
 * so real on-campus GPS pins can be filled in accurately without guessing.
 */

export type SvnitShuttleStop = {
  id: string;
  order: number;
  shortName: string;
  name: string;
  lat: number | null;
  lng: number | null;
  verified: boolean;
};

export const SVNIT_ROUTE_META = {
  code: "SVNIT-1",
  name: "SVNIT Campus Shuttle",
  subtitle: "Gate → Swami → Tagore → Bhabha → EWS → Gajjar → Library → Admin → Electrical → ARC → MTB",
  deviceId: "tbeam_001",
  schedule: "Circular Campus Loop • Daily Shuttle Service",
};

export const SVNIT_SHUTTLE_STOPS: SvnitShuttleStop[] = [
  {
    id: "gate",
    order: 1,
    shortName: "Gate",
    name: "SVNIT Main Gate",
    // Verified directly from live `tbeam_001` Supabase telemetry (21.167136, 72.78554)
    lat: 21.167136,
    lng: 72.78554,
    verified: true,
  },
  {
    id: "swami",
    order: 2,
    shortName: "Swami",
    name: "Swami Vivekananda Bhavan",
    // TODO: Verify exact on-campus GPS coordinate for Swami Vivekananda Bhavan
    lat: null,
    lng: null,
    verified: false,
  },
  {
    id: "tagore",
    order: 3,
    shortName: "Tagore",
    name: "Tagore Bhavan",
    // TODO: Verify exact on-campus GPS coordinate for Tagore Bhavan
    lat: null,
    lng: null,
    verified: false,
  },
  {
    id: "bhabha",
    order: 4,
    shortName: "Bhabha",
    name: "Bhabha Bhavan",
    // TODO: Verify exact on-campus GPS coordinate for Bhabha Bhavan
    lat: null,
    lng: null,
    verified: false,
  },
  {
    id: "ews",
    order: 5,
    shortName: "EWS",
    name: "EWS Quarters",
    // TODO: Verify exact on-campus GPS coordinate for EWS Quarters
    lat: null,
    lng: null,
    verified: false,
  },
  {
    id: "gajjar",
    order: 6,
    shortName: "Gajjar",
    name: "Gajjar Bhavan",
    // TODO: Verify exact on-campus GPS coordinate for Gajjar Bhavan
    lat: null,
    lng: null,
    verified: false,
  },
  {
    id: "library",
    order: 7,
    shortName: "Library",
    name: "Central Library",
    // TODO: Verify exact on-campus GPS coordinate for Central Library
    lat: null,
    lng: null,
    verified: false,
  },
  {
    id: "admin",
    order: 8,
    shortName: "Admin",
    name: "Admin Block",
    // TODO: Verify exact on-campus GPS coordinate for Admin Block
    lat: null,
    lng: null,
    verified: false,
  },
  {
    id: "electrical",
    order: 9,
    shortName: "Electrical",
    name: "Electrical Engineering Dept.",
    // TODO: Verify exact on-campus GPS coordinate for Electrical Engineering Dept.
    lat: null,
    lng: null,
    verified: false,
  },
  {
    id: "arc",
    order: 10,
    shortName: "ARC",
    name: "ARC Building",
    // TODO: Verify exact on-campus GPS coordinate for ARC Building
    lat: null,
    lng: null,
    verified: false,
  },
  {
    id: "mtb",
    order: 11,
    shortName: "MTB",
    name: "Mother Teresa Bhavan (MTB)",
    // TODO: Verify exact on-campus GPS coordinate for Mother Teresa Bhavan (MTB)
    lat: null,
    lng: null,
    verified: false,
  },
];

export function getVerifiedSvnitStops(): (SvnitShuttleStop & { lat: number; lng: number })[] {
  return SVNIT_SHUTTLE_STOPS.filter(
    (s): s is SvnitShuttleStop & { lat: number; lng: number } =>
      s.lat !== null && s.lng !== null && Number.isFinite(s.lat) && Number.isFinite(s.lng)
  );
}

function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Given live/last-known device GPS coordinates, determines:
 * - closest verified stop + distance in meters
 * - strictly next stop along the 11-stop circular campus loop
 */
export function getSvnitNearestAndNext(
  busLat: number,
  busLng: number
): {
  nearStop: SvnitShuttleStop;
  nearMeters: number;
  nextStop: SvnitShuttleStop;
} | null {
  const verified = getVerifiedSvnitStops();
  if (verified.length === 0) return null;

  let best = verified[0];
  let bestMeters = haversineMeters(busLat, busLng, best.lat, best.lng);

  for (const s of verified.slice(1)) {
    const d = haversineMeters(busLat, busLng, s.lat, s.lng);
    if (d < bestMeters) {
      best = s;
      bestMeters = d;
    }
  }

  const idx = SVNIT_SHUTTLE_STOPS.findIndex((s) => s.id === best.id);
  const nextStop =
    idx >= 0
      ? SVNIT_SHUTTLE_STOPS[(idx + 1) % SVNIT_SHUTTLE_STOPS.length]
      : SVNIT_SHUTTLE_STOPS[1];

  return {
    nearStop: best,
    nearMeters: Math.round(bestMeters),
    nextStop,
  };
}
