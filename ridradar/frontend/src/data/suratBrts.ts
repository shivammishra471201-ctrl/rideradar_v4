export type BrtsCategory = "brts" | "feeder" | "express";
export type BrtsDirection = "bidirectional" | "clockwise" | "anticlockwise";

export type BrtsCorridor = {
  id: string;
  phase: "Phase 1" | "Phase 2";
  name: string;
  route: string;
  length?: string;
};

export type BrtsRoute = {
  id: string;
  routeNo: string;
  /** Clean URL query identifier (unique per direction, e.g. 410-cw vs 410-acw) */
  routeKey: string;
  origin: string;
  destination: string;
  direction: BrtsDirection;
  category: BrtsCategory;
  note?: string;
  liveUnitId?: string;
};

export type SuratStop = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  routes: string[];
};

export const SURAT_STOPS: SuratStop[] = [
  { id: "railway-station", name: "Railway Station", lat: 21.2049, lng: 72.8409, routes: ["18", "19", "102", "103", "106", "116A", "126", "136"] },
  { id: "svnit", name: "SVNIT / Ichchhanath", lat: 21.1648, lng: 72.7845, routes: ["12", "14", "116A", "126", "706"] },
  { id: "athwa-gate", name: "Athwa Gate", lat: 21.1846, lng: 72.8091, routes: ["01", "02", "12", "126", "136", "206"] },
  { id: "majura-gate", name: "Majura Gate", lat: 21.1795, lng: 72.8186, routes: ["11", "12", "14", "105", "126"] },
  { id: "adajan-gsrtc", name: "Adajan G.S.R.T.C.", lat: 21.1959, lng: 72.7966, routes: ["01", "02", "17", "21", "658"] },
  { id: "ongc-colony", name: "ONGC Colony", lat: 21.1489, lng: 72.7681, routes: ["12", "14"] },
  { id: "sarthana", name: "Sarthana Nature Park", lat: 21.2297, lng: 72.9001, routes: ["12", "22", "403"] },
  { id: "udhana-darwaja", name: "Udhana Darwaja", lat: 21.1763, lng: 72.8384, routes: ["11", "105", "204", "305"] },
  { id: "sachin-gidc", name: "Sachin GIDC Naka", lat: 21.0878, lng: 72.8511, routes: ["11", "17E"] },
  { id: "chowk", name: "Chowk Bazaar", lat: 21.1956, lng: 72.8195, routes: ["202", "204", "205", "206", "212", "216"] },
  { id: "vnsgu", name: "V.N.S.G.U.", lat: 21.1538, lng: 72.7829, routes: ["126", "226", "706"] },
  { id: "jahangirpura", name: "Jahangirpura", lat: 21.2361, lng: 72.7753, routes: ["13", "21", "107", "706", "716"] },
  { id: "althan", name: "Althan Depot Terminal", lat: 21.1494, lng: 72.8047, routes: ["15AA", "15CC", "21"] },
  { id: "vesu", name: "Vesu / VR Mall", lat: 21.1456, lng: 72.7715, routes: ["116A", "506", "716"] },
  { id: "dumas", name: "Dumas", lat: 21.0933, lng: 72.7107, routes: ["206", "216"] },
  { id: "airport", name: "Surat Airport", lat: 21.1141, lng: 72.7418, routes: ["136"] },
  { id: "katargam", name: "Katargam", lat: 21.2248, lng: 72.8286, routes: ["102", "254"] },
  { id: "kamrej", name: "Kamrej", lat: 21.2697, lng: 72.9571, routes: ["17", "17E"] },
  { id: "kosad", name: "Kosad EWS / Depot", lat: 21.2422, lng: 72.8453, routes: ["14", "16", "20", "22", "112", "212", "226"] },
];

export const SURAT_BRTS_CORRIDORS: BrtsCorridor[] = [
  { id: "c1", phase: "Phase 1", name: "Corridor 1", route: "Udhana Darwaja to Sachin GIDC Naka", length: "10.20 km" },
  { id: "c2", phase: "Phase 1", name: "Corridor 2", route: "ONGC Colony – Canal Road – Sarthana Jakat Naka", length: "19.70 km" },
  { id: "c3", phase: "Phase 2", name: "Corridor 3", route: "Adajan Patiya to Jahangirpura" },
  { id: "c4", phase: "Phase 2", name: "Corridor 4", route: "Adajan Patiya to Pal R.T.O." },
  { id: "c5", phase: "Phase 2", name: "Corridor 5", route: "Pal R.T.O. to ONGC Colony" },
  { id: "c6", phase: "Phase 2", name: "Corridor 6", route: "Anuvrat Dwar to St. Thomas School Junction" },
  { id: "c7", phase: "Phase 2", name: "Corridor 7", route: "St. Thomas School Junction to Daksheshwar Mahadev Junction (Phase-I Link)" },
  { id: "c8", phase: "Phase 2", name: "Corridor 8", route: "Dindoli Varigruh to Hirabaug / Gajera Circle" },
  { id: "c9", phase: "Phase 2", name: "Corridor 9", route: "Hirabaug to Lake Garden" },
  { id: "c10", phase: "Phase 2", name: "Corridor 10", route: "Gajera Circle to Jahangirpura" },
  { id: "c11", phase: "Phase 2", name: "Corridor 11", route: "Katargam Darwaja to Kosad" },
];

export const SURAT_BRTS_ROUTES: BrtsRoute[] = [
  // Core BRTS Trunk Routes (Only Route 12 carries the active pilot tracker unit tbeam_001)
  { id: "r-01", routeNo: "01", routeKey: "01", origin: "Adajan G.S.R.T.C.", destination: "Adajan G.S.R.T.C.", direction: "clockwise", category: "brts", note: "Ring Route (Clockwise)" },
  { id: "r-02", routeNo: "02", routeKey: "02", origin: "Adajan G.S.R.T.C.", destination: "Adajan G.S.R.T.C.", direction: "anticlockwise", category: "brts", note: "Ring Route (Anti-Clockwise)" },
  { id: "r-11", routeNo: "11", routeKey: "11", origin: "Udhana Darwaja", destination: "Sachin GIDC Naka", direction: "bidirectional", category: "brts" },
  { id: "r-12", routeNo: "12", routeKey: "12", origin: "Sarthana Nature Park", destination: "ONGC Colony", direction: "bidirectional", category: "brts", liveUnitId: "tbeam_001" },
  { id: "r-13", routeNo: "13", routeKey: "13", origin: "Jahangirpura Community Hall", destination: "Kadodara", direction: "bidirectional", category: "brts" },
  { id: "r-14", routeNo: "14", routeKey: "14", origin: "ONGC Colony", destination: "Kosad EWS H2", direction: "bidirectional", category: "brts" },
  { id: "r-15aa", routeNo: "15AA", routeKey: "15AA", origin: "Althan Depot Terminal", destination: "Amazia Amusement Park", direction: "anticlockwise", category: "brts", note: "Loop (Anti-Clockwise)" },
  { id: "r-15cc", routeNo: "15CC", routeKey: "15CC", origin: "Althan Depot Terminal", destination: "Amazia Amusement Park", direction: "clockwise", category: "brts", note: "Loop (Clockwise)" },
  { id: "r-16", routeNo: "16", routeKey: "16", origin: "Kosad Depot", destination: "Dindoli Varigruh", direction: "bidirectional", category: "brts" },
  { id: "r-17e", routeNo: "17E", routeKey: "17E", origin: "Kamrej", destination: "Sachin GIDC Naka", direction: "bidirectional", category: "brts", note: "Express" },
  { id: "r-17", routeNo: "17", routeKey: "17", origin: "Kamrej", destination: "Pal R.T.O.", direction: "bidirectional", category: "brts" },
  { id: "r-18", routeNo: "18", routeKey: "18", origin: "Railway Station", destination: "Utran ROB Bridge", direction: "bidirectional", category: "brts" },
  { id: "r-19", routeNo: "19", routeKey: "19", origin: "Railway Station", destination: "Kadodara", direction: "bidirectional", category: "brts" },
  { id: "r-20", routeNo: "20", routeKey: "20", origin: "Kosad EWS H2", destination: "Kharwarnagar", direction: "bidirectional", category: "brts" },
  { id: "r-21", routeNo: "21", routeKey: "21", origin: "Jahangirpura", destination: "Althan Depot Terminal", direction: "bidirectional", category: "brts" },
  { id: "r-22", routeNo: "22", routeKey: "22", origin: "Sarthana Nature Park", destination: "Kosad EWS H2", direction: "bidirectional", category: "brts" },

  // Railway Station & Chowk Feeder Routes (100s & 200s)
  { id: "r-102", routeNo: "102", routeKey: "102", origin: "Railway Station", destination: "Moti Ved (Katargam)", direction: "bidirectional", category: "feeder" },
  { id: "r-103", routeNo: "103", routeKey: "103", origin: "Railway Station", destination: "Mota Varachha", direction: "bidirectional", category: "feeder" },
  { id: "r-104", routeNo: "104", routeKey: "104", origin: "Railway Station", destination: "Vrukshlaxmi Society", direction: "bidirectional", category: "feeder" },
  { id: "r-105", routeNo: "105", routeKey: "105", origin: "Railway Station", destination: "Chiku Wadi (Pandesara)", direction: "bidirectional", category: "feeder" },
  { id: "r-106", routeNo: "106", routeKey: "106", origin: "Railway Station", destination: "Abhva Gam", direction: "bidirectional", category: "feeder" },
  { id: "r-107", routeNo: "107", routeKey: "107", origin: "Railway Station", destination: "Vivekanand College (Jahangirpura)", direction: "bidirectional", category: "feeder" },
  { id: "r-109", routeNo: "109", routeKey: "109", origin: "Railway Station", destination: "Kadodara", direction: "bidirectional", category: "feeder" },
  { id: "r-112", routeNo: "112", routeKey: "112", origin: "Railway Station", destination: "Kosad Gam", direction: "bidirectional", category: "feeder" },
  { id: "r-116a", routeNo: "116A", routeKey: "116A", origin: "Railway Station", destination: "Khajod Gam", direction: "bidirectional", category: "feeder", note: "Via SIECC Road" },
  { id: "r-116b", routeNo: "116B", routeKey: "116B", origin: "Railway Station", destination: "Khajod Gam", direction: "bidirectional", category: "feeder", note: "Via Bhimrad Canal Road" },
  { id: "r-117", routeNo: "117", routeKey: "117", origin: "Railway Station", destination: "Palanpur Gam", direction: "bidirectional", category: "feeder" },
  { id: "r-118", routeNo: "118", routeKey: "118", origin: "Railway Station", destination: "Sayan", direction: "bidirectional", category: "feeder" },
  { id: "r-126", routeNo: "126", routeKey: "126", origin: "Railway Station", destination: "V.N.S.G.U.", direction: "bidirectional", category: "feeder" },
  { id: "r-127", routeNo: "127", routeKey: "127", origin: "Railway Station", destination: "Rander Gam", direction: "bidirectional", category: "feeder" },
  { id: "r-136", routeNo: "136", routeKey: "136", origin: "Railway Station", destination: "Airport", direction: "bidirectional", category: "feeder" },
  { id: "r-137", routeNo: "137", routeKey: "137", origin: "Railway Station", destination: "Variav Gam", direction: "bidirectional", category: "feeder" },
  { id: "r-153", routeNo: "153", routeKey: "153", origin: "Gopi Talav", destination: "Kapodara", direction: "bidirectional", category: "feeder" },
  { id: "r-202", routeNo: "202", routeKey: "202", origin: "Chowk", destination: "Laxmidham Society", direction: "bidirectional", category: "feeder" },
  { id: "r-204", routeNo: "204", routeKey: "204", origin: "Chowk", destination: "Godadara", direction: "bidirectional", category: "feeder" },
  { id: "r-205", routeNo: "205", routeKey: "205", origin: "Chowk", destination: "Unn / Kanakpur / Gabheni Gam", direction: "bidirectional", category: "feeder" },
  { id: "r-206", routeNo: "206", routeKey: "206", origin: "Chowk", destination: "Dumas", direction: "bidirectional", category: "feeder", note: "Via C.K. Pithawala College" },
  { id: "r-207", routeNo: "207", routeKey: "207", origin: "Chowk", destination: "Vaishnodevi Township", direction: "bidirectional", category: "feeder" },
  { id: "r-209", routeNo: "209", routeKey: "209", origin: "Chowk", destination: "Vrukshlaxmi Society", direction: "bidirectional", category: "feeder" },
  { id: "r-212", routeNo: "212", routeKey: "212", origin: "Chowk", destination: "Kosad Gam", direction: "bidirectional", category: "feeder" },
  { id: "r-216", routeNo: "216", routeKey: "216", origin: "Chowk", destination: "Dumas", direction: "bidirectional", category: "feeder" },
  { id: "r-217", routeNo: "217", routeKey: "217", origin: "Makkai Pool", destination: "SGM College, Bhesan", direction: "bidirectional", category: "feeder" },
  { id: "r-226", routeNo: "226", routeKey: "226", origin: "Kosad Gam", destination: "V.N.S.G.U.", direction: "bidirectional", category: "feeder" },
  { id: "r-254", routeNo: "254", routeKey: "254", origin: "Katargam", destination: "Godadara", direction: "bidirectional", category: "feeder" },

  // Cross-City & Outer Sitilink Routes (300s–700s)
  { id: "r-305", routeNo: "305", routeKey: "305", origin: "Unn Industrial Estate", destination: "Kharwarnagar", direction: "bidirectional", category: "express" },
  { id: "r-315", routeNo: "315", routeKey: "315", origin: "Bhestan Garden", destination: "Kharwarnagar", direction: "bidirectional", category: "express" },
  { id: "r-402", routeNo: "402", routeKey: "402", origin: "Puna Canal", destination: "Pandit Shyamji Krishna Verma Bridge", direction: "bidirectional", category: "express" },
  { id: "r-403", routeNo: "403", routeKey: "403", origin: "Amazia Amusement Park", destination: "Sarthana Nature Park", direction: "bidirectional", category: "express" },
  { id: "r-410-cw", routeNo: "410", routeKey: "410-cw", origin: "Mota Varachha", destination: "Mini Bazaar", direction: "clockwise", category: "express", note: "Towards Mini Bazaar" },
  { id: "r-410-acw", routeNo: "410", routeKey: "410-acw", origin: "Mini Bazaar", destination: "Mota Varachha", direction: "anticlockwise", category: "express", note: "Towards Mota Varachha" },
  { id: "r-504", routeNo: "504", routeKey: "504", origin: "Amazia Amusement Park", destination: "Bhestan Garden", direction: "bidirectional", category: "express" },
  { id: "r-506", routeNo: "506", routeKey: "506", origin: "Sunrise Vidyalaya", destination: "Vesu Gaam", direction: "bidirectional", category: "express" },
  { id: "r-658", routeNo: "658", routeKey: "658", origin: "Adajan G.S.R.T.C.", destination: "Mora Char Rasta", direction: "bidirectional", category: "express" },
  { id: "r-706", routeNo: "706", routeKey: "706", origin: "V.N.S.G.U.", destination: "Jahangirpura", direction: "bidirectional", category: "express" },
  { id: "r-716", routeNo: "716", routeKey: "716", origin: "Jahangirpura", destination: "Vesu VIP Rd Gail Colony", direction: "bidirectional", category: "express" },
];

export function findRouteByParam(param: string | undefined): BrtsRoute | null {
  if (!param) return null;
  const clean = param.replace(/^["']|["']$/g, "").trim().toLowerCase();
  return (
    SURAT_BRTS_ROUTES.find((r) => r.routeKey.toLowerCase() === clean) ??
    SURAT_BRTS_ROUTES.find((r) => r.routeNo.toLowerCase() === clean) ??
    null
  );
}

export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getNearestStop(lat: number, lng: number): { stop: SuratStop; km: number } {
  let best = SURAT_STOPS[0];
  let bestKm = distanceKm(lat, lng, best.lat, best.lng);
  for (const s of SURAT_STOPS.slice(1)) {
    const d = distanceKm(lat, lng, s.lat, s.lng);
    if (d < bestKm) {
      best = s;
      bestKm = d;
    }
  }
  return { stop: best, km: bestKm };
}

export function estimateEtaMinutes(
  busLat: number,
  busLng: number,
  stop: SuratStop,
  speedKmh?: number | null
): { minutes: number; stopsAway: number; km: number } {
  const km = distanceKm(busLat, busLng, stop.lat, stop.lng);
  // Use current speed when moving reliably, otherwise typical Surat BRTS average 22 km/h
  const effectiveSpeed = speedKmh && speedKmh >= 10 ? Math.min(speedKmh, 55) : 22;
  const minutes = Math.max(1, Math.round((km / effectiveSpeed) * 60));
  const stopsAway = Math.max(0, Math.round(km / 0.85));
  return { minutes, stopsAway, km };
}
