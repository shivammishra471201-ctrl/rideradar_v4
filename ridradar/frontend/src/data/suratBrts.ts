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
  origin: string;
  destination: string;
  direction: BrtsDirection;
  category: BrtsCategory;
  note?: string;
  liveUnitId?: string;
};

export const SURAT_BRTS_CORRIDORS: BrtsCorridor[] = [
  {
    id: "c1",
    phase: "Phase 1",
    name: "Corridor 1",
    route: "Udhana Darwaja to Sachin GIDC Naka",
    length: "10.20 km",
  },
  {
    id: "c2",
    phase: "Phase 1",
    name: "Corridor 2",
    route: "ONGC Colony – Canal Road – Sarthana Jakat Naka",
    length: "19.70 km",
  },
  {
    id: "c3",
    phase: "Phase 2",
    name: "Corridor 3",
    route: "Adajan Patiya to Jahangirpura",
  },
  {
    id: "c4",
    phase: "Phase 2",
    name: "Corridor 4",
    route: "Adajan Patiya to Pal R.T.O.",
  },
  {
    id: "c5",
    phase: "Phase 2",
    name: "Corridor 5",
    route: "Pal R.T.O. to ONGC Colony",
  },
  {
    id: "c6",
    phase: "Phase 2",
    name: "Corridor 6",
    route: "Anuvrat Dwar to St. Thomas School Junction",
  },
  {
    id: "c7",
    phase: "Phase 2",
    name: "Corridor 7",
    route: "St. Thomas School Junction to Daksheshwar Mahadev Junction (Phase-I Link)",
  },
  {
    id: "c8",
    phase: "Phase 2",
    name: "Corridor 8",
    route: "Dindoli Varigruh to Hirabaug / Gajera Circle",
  },
  {
    id: "c9",
    phase: "Phase 2",
    name: "Corridor 9",
    route: "Hirabaug to Lake Garden",
  },
  {
    id: "c10",
    phase: "Phase 2",
    name: "Corridor 10",
    route: "Gajera Circle to Jahangirpura",
  },
  {
    id: "c11",
    phase: "Phase 2",
    name: "Corridor 11",
    route: "Katargam Darwaja to Kosad",
  },
];

export const SURAT_BRTS_ROUTES: BrtsRoute[] = [
  // Core BRTS Trunk Routes
  { id: "r-01", routeNo: "01", origin: "Adajan G.S.R.T.C.", destination: "Adajan G.S.R.T.C.", direction: "clockwise", category: "brts", note: "Ring Route (Clockwise)", liveUnitId: "tbeam_001" },
  { id: "r-02", routeNo: "02", origin: "Adajan G.S.R.T.C.", destination: "Adajan G.S.R.T.C.", direction: "anticlockwise", category: "brts", note: "Ring Route (Anti-Clockwise)" },
  { id: "r-11", routeNo: "11", origin: "Udhana Darwaja", destination: "Sachin GIDC Naka", direction: "bidirectional", category: "brts" },
  { id: "r-12", routeNo: "12", origin: "Sarthana Nature Park", destination: "ONGC Colony", direction: "bidirectional", category: "brts", liveUnitId: "tbeam_001" },
  { id: "r-13", routeNo: "13", origin: "Jahangirpura Community Hall", destination: "Kadodara", direction: "bidirectional", category: "brts" },
  { id: "r-14", routeNo: "14", origin: "ONGC Colony", destination: "Kosad EWS H2", direction: "bidirectional", category: "brts" },
  { id: "r-15aa", routeNo: "15AA", origin: "Althan Depot Terminal", destination: "Amazia Amusement Park", direction: "anticlockwise", category: "brts", note: "Loop (Anti-Clockwise)" },
  { id: "r-15cc", routeNo: "15CC", origin: "Althan Depot Terminal", destination: "Amazia Amusement Park", direction: "clockwise", category: "brts", note: "Loop (Clockwise)" },
  { id: "r-16", routeNo: "16", origin: "Kosad Depot", destination: "Dindoli Varigruh", direction: "bidirectional", category: "brts" },
  { id: "r-17e", routeNo: "17E", origin: "Kamrej", destination: "Sachin GIDC Naka", direction: "bidirectional", category: "brts", note: "Express" },
  { id: "r-17", routeNo: "17", origin: "Kamrej", destination: "Pal R.T.O.", direction: "bidirectional", category: "brts" },
  { id: "r-18", routeNo: "18", origin: "Railway Station", destination: "Utran ROB Bridge", direction: "bidirectional", category: "brts" },
  { id: "r-19", routeNo: "19", origin: "Railway Station", destination: "Kadodara", direction: "bidirectional", category: "brts" },
  { id: "r-20", routeNo: "20", origin: "Kosad EWS H2", destination: "Kharwarnagar", direction: "bidirectional", category: "brts" },
  { id: "r-21", routeNo: "21", origin: "Jahangirpura", destination: "Althan Depot Terminal", direction: "bidirectional", category: "brts" },
  { id: "r-22", routeNo: "22", origin: "Sarthana Nature Park", destination: "Kosad EWS H2", direction: "bidirectional", category: "brts" },

  // Railway Station & Chowk Feeder Routes (100s & 200s)
  { id: "r-102", routeNo: "102", origin: "Railway Station", destination: "Moti Ved (Katargam)", direction: "bidirectional", category: "feeder" },
  { id: "r-103", routeNo: "103", origin: "Railway Station", destination: "Mota Varachha", direction: "bidirectional", category: "feeder" },
  { id: "r-104", routeNo: "104", origin: "Railway Station", destination: "Vrukshlaxmi Society", direction: "bidirectional", category: "feeder" },
  { id: "r-105", routeNo: "105", origin: "Railway Station", destination: "Chiku Wadi (Pandesara)", direction: "bidirectional", category: "feeder" },
  { id: "r-106", routeNo: "106", origin: "Railway Station", destination: "Abhva Gam", direction: "bidirectional", category: "feeder" },
  { id: "r-107", routeNo: "107", origin: "Railway Station", destination: "Vivekanand College (Jahangirpura)", direction: "bidirectional", category: "feeder" },
  { id: "r-109", routeNo: "109", origin: "Railway Station", destination: "Kadodara", direction: "bidirectional", category: "feeder" },
  { id: "r-112", routeNo: "112", origin: "Railway Station", destination: "Kosad Gam", direction: "bidirectional", category: "feeder" },
  { id: "r-116a", routeNo: "116A", origin: "Railway Station", destination: "Khajod Gam", direction: "bidirectional", category: "feeder", note: "Via SIECC Road" },
  { id: "r-116b", routeNo: "116B", origin: "Railway Station", destination: "Khajod Gam", direction: "bidirectional", category: "feeder", note: "Via Bhimrad Canal Road" },
  { id: "r-117", routeNo: "117", origin: "Railway Station", destination: "Palanpur Gam", direction: "bidirectional", category: "feeder" },
  { id: "r-118", routeNo: "118", origin: "Railway Station", destination: "Sayan", direction: "bidirectional", category: "feeder" },
  { id: "r-126", routeNo: "126", origin: "Railway Station", destination: "V.N.S.G.U.", direction: "bidirectional", category: "feeder" },
  { id: "r-127", routeNo: "127", origin: "Railway Station", destination: "Rander Gam", direction: "bidirectional", category: "feeder" },
  { id: "r-136", routeNo: "136", origin: "Railway Station", destination: "Airport", direction: "bidirectional", category: "feeder" },
  { id: "r-137", routeNo: "137", origin: "Railway Station", destination: "Variav Gam", direction: "bidirectional", category: "feeder" },
  { id: "r-153", routeNo: "153", origin: "Gopi Talav", destination: "Kapodara", direction: "bidirectional", category: "feeder" },
  { id: "r-202", routeNo: "202", origin: "Chowk", destination: "Laxmidham Society", direction: "bidirectional", category: "feeder" },
  { id: "r-204", routeNo: "204", origin: "Chowk", destination: "Godadara", direction: "bidirectional", category: "feeder" },
  { id: "r-205", routeNo: "205", origin: "Chowk", destination: "Unn / Kanakpur / Gabheni Gam", direction: "bidirectional", category: "feeder" },
  { id: "r-206", routeNo: "206", origin: "Chowk", destination: "Dumas", direction: "bidirectional", category: "feeder", note: "Via C.K. Pithawala College" },
  { id: "r-207", routeNo: "207", origin: "Chowk", destination: "Vaishnodevi Township", direction: "bidirectional", category: "feeder" },
  { id: "r-209", routeNo: "209", origin: "Chowk", destination: "Vrukshlaxmi Society", direction: "bidirectional", category: "feeder" },
  { id: "r-212", routeNo: "212", origin: "Chowk", destination: "Kosad Gam", direction: "bidirectional", category: "feeder" },
  { id: "r-216", routeNo: "216", origin: "Chowk", destination: "Dumas", direction: "bidirectional", category: "feeder" },
  { id: "r-217", routeNo: "217", origin: "Makkai Pool", destination: "SGM College, Bhesan", direction: "bidirectional", category: "feeder" },
  { id: "r-226", routeNo: "226", origin: "Kosad Gam", destination: "V.N.S.G.U.", direction: "bidirectional", category: "feeder" },
  { id: "r-254", routeNo: "254", origin: "Katargam", destination: "Godadara", direction: "bidirectional", category: "feeder" },

  // Cross-City & Outer Sitilink Routes (300s–700s)
  { id: "r-305", routeNo: "305", origin: "Unn Industrial Estate", destination: "Kharwarnagar", direction: "bidirectional", category: "express" },
  { id: "r-315", routeNo: "315", origin: "Bhestan Garden", destination: "Kharwarnagar", direction: "bidirectional", category: "express" },
  { id: "r-402", routeNo: "402", origin: "Puna Canal", destination: "Pandit Shyamji Krishna Verma Bridge", direction: "bidirectional", category: "express" },
  { id: "r-403", routeNo: "403", origin: "Amazia Amusement Park", destination: "Sarthana Nature Park", direction: "bidirectional", category: "express" },
  { id: "r-410-cw", routeNo: "410", origin: "Mota Varachha", destination: "Mini Bazaar", direction: "clockwise", category: "express", note: "Clockwise" },
  { id: "r-410-acw", routeNo: "410", origin: "Mini Bazaar", destination: "Mota Varachha", direction: "anticlockwise", category: "express", note: "Anti-Clockwise" },
  { id: "r-504", routeNo: "504", origin: "Amazia Amusement Park", destination: "Bhestan Garden", direction: "bidirectional", category: "express" },
  { id: "r-506", routeNo: "506", origin: "Sunrise Vidyalaya", destination: "Vesu Gaam", direction: "bidirectional", category: "express" },
  { id: "r-658", routeNo: "658", origin: "Adajan G.S.R.T.C.", destination: "Mora Char Rasta", direction: "bidirectional", category: "express" },
  { id: "r-706", routeNo: "706", origin: "V.N.S.G.U.", destination: "Jahangirpura", direction: "bidirectional", category: "express" },
  { id: "r-716", routeNo: "716", origin: "Jahangirpura", destination: "Vesu VIP Rd Gail Colony", direction: "bidirectional", category: "express" },
];

export function filterBrtsRoutes(
  query: string,
  category: BrtsCategory | "all" = "all"
): BrtsRoute[] {
  const q = query.trim().toLowerCase();
  return SURAT_BRTS_ROUTES.filter((r) => {
    if (category !== "all" && r.category !== category) return false;
    if (!q) return true;
    const hay = `${r.routeNo} ${r.origin} ${r.destination} ${r.note ?? ""}`.toLowerCase();
    return hay.includes(q);
  });
}
