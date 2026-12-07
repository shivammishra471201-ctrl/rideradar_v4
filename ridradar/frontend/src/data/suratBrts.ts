export type BrtsCategory = "brts" | "feeder" | "express";
export type BrtsDirection = "bidirectional" | "clockwise" | "anticlockwise";

export type BrtsCorridor = {
  id: string;
  phase: "Phase 1" | "Phase 2";
  name: string;
  route: string;
  length?: string;
};

export type SuratStop = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  routes: string[];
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
  /** Ordered stop IDs along this route so the map can draw its exact path */
  stopIds: string[];
};

export const SURAT_STOPS: SuratStop[] = [
  { id: "railway-station", name: "Railway Station", lat: 21.2049, lng: 72.8409, routes: ["18", "19", "102", "103", "104", "105", "106", "107", "109", "112", "116A", "116B", "117", "118", "126", "127", "136", "137"] },
  { id: "svnit", name: "SVNIT / Ichchhanath", lat: 21.1648, lng: 72.7845, routes: ["12", "14", "116A", "126", "136", "206", "706"] },
  { id: "athwa-gate", name: "Athwa Gate", lat: 21.1846, lng: 72.8091, routes: ["01", "02", "12", "106", "126", "136", "206", "216"] },
  { id: "majura-gate", name: "Majura Gate", lat: 21.1795, lng: 72.8186, routes: ["11", "12", "14", "105", "126"] },
  { id: "adajan-gsrtc", name: "Adajan G.S.R.T.C.", lat: 21.1959, lng: 72.7966, routes: ["01", "02", "17", "21", "117", "127", "658"] },
  { id: "ongc-colony", name: "ONGC Colony", lat: 21.1489, lng: 72.7681, routes: ["12", "14"] },
  { id: "sarthana", name: "Sarthana Nature Park", lat: 21.2297, lng: 72.9001, routes: ["12", "22", "403"] },
  { id: "udhana-darwaja", name: "Udhana Darwaja", lat: 21.1763, lng: 72.8384, routes: ["11", "105", "109", "204", "305"] },
  { id: "sachin-gidc", name: "Sachin GIDC Naka", lat: 21.0878, lng: 72.8511, routes: ["11", "17E"] },
  { id: "chowk", name: "Chowk Bazaar", lat: 21.1956, lng: 72.8195, routes: ["153", "202", "204", "205", "206", "207", "209", "212", "216"] },
  { id: "vnsgu", name: "V.N.S.G.U.", lat: 21.1538, lng: 72.7829, routes: ["126", "226", "706"] },
  { id: "jahangirpura", name: "Jahangirpura", lat: 21.2361, lng: 72.7753, routes: ["13", "21", "107", "706", "716"] },
  { id: "althan", name: "Althan Depot Terminal", lat: 21.1494, lng: 72.8047, routes: ["15AA", "15CC", "21", "116B"] },
  { id: "vesu", name: "Vesu / VR Mall", lat: 21.1456, lng: 72.7715, routes: ["116A", "506", "716"] },
  { id: "dumas", name: "Dumas", lat: 21.0933, lng: 72.7107, routes: ["206", "216"] },
  { id: "airport", name: "Surat Airport", lat: 21.1141, lng: 72.7418, routes: ["136"] },
  { id: "katargam", name: "Katargam", lat: 21.2248, lng: 72.8286, routes: ["102", "254"] },
  { id: "kamrej", name: "Kamrej", lat: 21.2697, lng: 72.9571, routes: ["17", "17E"] },
  { id: "kosad", name: "Kosad EWS / Depot", lat: 21.2422, lng: 72.8453, routes: ["14", "16", "20", "22", "112", "212", "226"] },
  { id: "pal-rto", name: "Pal R.T.O.", lat: 21.1865, lng: 72.7764, routes: ["17", "21", "217"] },
  { id: "kadodara", name: "Kadodara", lat: 21.1704, lng: 72.9636, routes: ["13", "19", "109"] },
  { id: "dindoli", name: "Dindoli Varigruh", lat: 21.1462, lng: 72.8805, routes: ["16", "204", "254"] },
  { id: "amazia", name: "Amazia Amusement Park", lat: 21.1924, lng: 72.8669, routes: ["15AA", "15CC", "403", "504"] },
  { id: "kharwarnagar", name: "Kharwarnagar", lat: 21.1742, lng: 72.8482, routes: ["20", "305", "315"] },
  { id: "mota-varachha", name: "Mota Varachha", lat: 21.2414, lng: 72.8898, routes: ["103", "410"] },
  { id: "utran", name: "Utran ROB Bridge", lat: 21.2336, lng: 72.8615, routes: ["18"] },
  { id: "pandesara", name: "Pandesara / Bhestan", lat: 21.1328, lng: 72.8385, routes: ["105", "315", "504"] },
  { id: "unn", name: "Unn Industrial Estate", lat: 21.1066, lng: 72.8528, routes: ["205", "305"] },
  { id: "rander", name: "Rander Gam", lat: 21.2165, lng: 72.7932, routes: ["127", "137"] },
  { id: "palanpur", name: "Palanpur Gam", lat: 21.2098, lng: 72.7695, routes: ["117", "217"] },
  { id: "sayan", name: "Sayan", lat: 21.3193, lng: 72.9012, routes: ["118"] },
  { id: "khajod", name: "Khajod Gam", lat: 21.1061, lng: 72.7795, routes: ["116A", "116B"] },
  { id: "abhva", name: "Abhva Gam", lat: 21.0871, lng: 72.7905, routes: ["106"] },
  { id: "kapodara", name: "Kapodara / Puna Canal", lat: 21.2128, lng: 72.8748, routes: ["153", "402"] },
  { id: "mora", name: "Mora Char Rasta", lat: 21.1746, lng: 72.6626, routes: ["658"] },
];

const STOP_MAP = new Map(SURAT_STOPS.map((s) => [s.id, s]));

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
  // Core BRTS Trunk Routes
  { id: "r-01", routeNo: "01", routeKey: "01", origin: "Adajan G.S.R.T.C.", destination: "Adajan G.S.R.T.C.", direction: "clockwise", category: "brts", note: "Ring Route (Clockwise)", stopIds: ["adajan-gsrtc", "chowk", "athwa-gate", "pal-rto", "adajan-gsrtc"] },
  { id: "r-02", routeNo: "02", routeKey: "02", origin: "Adajan G.S.R.T.C.", destination: "Adajan G.S.R.T.C.", direction: "anticlockwise", category: "brts", note: "Ring Route (Anti-Clockwise)", stopIds: ["adajan-gsrtc", "pal-rto", "athwa-gate", "chowk", "adajan-gsrtc"] },
  { id: "r-11", routeNo: "11", routeKey: "11", origin: "Udhana Darwaja", destination: "Sachin GIDC Naka", direction: "bidirectional", category: "brts", stopIds: ["udhana-darwaja", "kharwarnagar", "pandesara", "unn", "sachin-gidc"] },
  { id: "r-12", routeNo: "12", routeKey: "12", origin: "Sarthana Nature Park", destination: "ONGC Colony", direction: "bidirectional", category: "brts", liveUnitId: "tbeam_001", stopIds: ["sarthana", "kapodara", "amazia", "majura-gate", "athwa-gate", "svnit", "vesu", "ongc-colony"] },
  { id: "r-13", routeNo: "13", routeKey: "13", origin: "Jahangirpura Community Hall", destination: "Kadodara", direction: "bidirectional", category: "brts", stopIds: ["jahangirpura", "rander", "katargam", "railway-station", "amazia", "kadodara"] },
  { id: "r-14", routeNo: "14", routeKey: "14", origin: "ONGC Colony", destination: "Kosad EWS H2", direction: "bidirectional", category: "brts", stopIds: ["ongc-colony", "svnit", "majura-gate", "udhana-darwaja", "railway-station", "katargam", "kosad"] },
  { id: "r-15aa", routeNo: "15AA", routeKey: "15AA", origin: "Althan Depot Terminal", destination: "Amazia Amusement Park", direction: "anticlockwise", category: "brts", note: "Loop (Anti-Clockwise)", stopIds: ["althan", "pandesara", "kharwarnagar", "amazia", "majura-gate", "althan"] },
  { id: "r-15cc", routeNo: "15CC", routeKey: "15CC", origin: "Althan Depot Terminal", destination: "Amazia Amusement Park", direction: "clockwise", category: "brts", note: "Loop (Clockwise)", stopIds: ["althan", "majura-gate", "amazia", "kharwarnagar", "pandesara", "althan"] },
  { id: "r-16", routeNo: "16", routeKey: "16", origin: "Kosad Depot", destination: "Dindoli Varigruh", direction: "bidirectional", category: "brts", stopIds: ["kosad", "utran", "kapodara", "amazia", "dindoli"] },
  { id: "r-17e", routeNo: "17E", routeKey: "17E", origin: "Kamrej", destination: "Sachin GIDC Naka", direction: "bidirectional", category: "brts", note: "Express", stopIds: ["kamrej", "sarthana", "kapodara", "kharwarnagar", "pandesara", "sachin-gidc"] },
  { id: "r-17", routeNo: "17", routeKey: "17", origin: "Kamrej", destination: "Pal R.T.O.", direction: "bidirectional", category: "brts", stopIds: ["kamrej", "sarthana", "railway-station", "adajan-gsrtc", "pal-rto"] },
  { id: "r-18", routeNo: "18", routeKey: "18", origin: "Railway Station", destination: "Utran ROB Bridge", direction: "bidirectional", category: "brts", stopIds: ["railway-station", "katargam", "utran"] },
  { id: "r-19", routeNo: "19", routeKey: "19", origin: "Railway Station", destination: "Kadodara", direction: "bidirectional", category: "brts", stopIds: ["railway-station", "amazia", "kadodara"] },
  { id: "r-20", routeNo: "20", routeKey: "20", origin: "Kosad EWS H2", destination: "Kharwarnagar", direction: "bidirectional", category: "brts", stopIds: ["kosad", "katargam", "railway-station", "udhana-darwaja", "kharwarnagar"] },
  { id: "r-21", routeNo: "21", routeKey: "21", origin: "Jahangirpura", destination: "Althan Depot Terminal", direction: "bidirectional", category: "brts", stopIds: ["jahangirpura", "adajan-gsrtc", "pal-rto", "svnit", "althan"] },
  { id: "r-22", routeNo: "22", routeKey: "22", origin: "Sarthana Nature Park", destination: "Kosad EWS H2", direction: "bidirectional", category: "brts", stopIds: ["sarthana", "mota-varachha", "utran", "kosad"] },

  // Railway Station & Chowk Feeder Routes (100s & 200s)
  { id: "r-102", routeNo: "102", routeKey: "102", origin: "Railway Station", destination: "Moti Ved (Katargam)", direction: "bidirectional", category: "feeder", stopIds: ["railway-station", "chowk", "katargam"] },
  { id: "r-103", routeNo: "103", routeKey: "103", origin: "Railway Station", destination: "Mota Varachha", direction: "bidirectional", category: "feeder", stopIds: ["railway-station", "utran", "mota-varachha"] },
  { id: "r-104", routeNo: "104", routeKey: "104", origin: "Railway Station", destination: "Vrukshlaxmi Society", direction: "bidirectional", category: "feeder", stopIds: ["railway-station", "amazia", "dindoli"] },
  { id: "r-105", routeNo: "105", routeKey: "105", origin: "Railway Station", destination: "Chiku Wadi (Pandesara)", direction: "bidirectional", category: "feeder", stopIds: ["railway-station", "majura-gate", "udhana-darwaja", "pandesara"] },
  { id: "r-106", routeNo: "106", routeKey: "106", origin: "Railway Station", destination: "Abhva Gam", direction: "bidirectional", category: "feeder", stopIds: ["railway-station", "athwa-gate", "svnit", "vesu", "abhva"] },
  { id: "r-107", routeNo: "107", routeKey: "107", origin: "Railway Station", destination: "Vivekanand College (Jahangirpura)", direction: "bidirectional", category: "feeder", stopIds: ["railway-station", "chowk", "adajan-gsrtc", "jahangirpura"] },
  { id: "r-109", routeNo: "109", routeKey: "109", origin: "Railway Station", destination: "Kadodara", direction: "bidirectional", category: "feeder", stopIds: ["railway-station", "udhana-darwaja", "kadodara"] },
  { id: "r-112", routeNo: "112", routeKey: "112", origin: "Railway Station", destination: "Kosad Gam", direction: "bidirectional", category: "feeder", stopIds: ["railway-station", "katargam", "kosad"] },
  { id: "r-116a", routeNo: "116A", routeKey: "116A", origin: "Railway Station", destination: "Khajod Gam", direction: "bidirectional", category: "feeder", note: "Via SIECC Road", stopIds: ["railway-station", "majura-gate", "svnit", "vesu", "khajod"] },
  { id: "r-116b", routeNo: "116B", routeKey: "116B", origin: "Railway Station", destination: "Khajod Gam", direction: "bidirectional", category: "feeder", note: "Via Bhimrad Canal Road", stopIds: ["railway-station", "majura-gate", "althan", "khajod"] },
  { id: "r-117", routeNo: "117", routeKey: "117", origin: "Railway Station", destination: "Palanpur Gam", direction: "bidirectional", category: "feeder", stopIds: ["railway-station", "chowk", "adajan-gsrtc", "palanpur"] },
  { id: "r-118", routeNo: "118", routeKey: "118", origin: "Railway Station", destination: "Sayan", direction: "bidirectional", category: "feeder", stopIds: ["railway-station", "katargam", "kosad", "sayan"] },
  { id: "r-126", routeNo: "126", routeKey: "126", origin: "Railway Station", destination: "V.N.S.G.U.", direction: "bidirectional", category: "feeder", stopIds: ["railway-station", "majura-gate", "athwa-gate", "svnit", "vnsgu"] },
  { id: "r-127", routeNo: "127", routeKey: "127", origin: "Railway Station", destination: "Rander Gam", direction: "bidirectional", category: "feeder", stopIds: ["railway-station", "chowk", "adajan-gsrtc", "rander"] },
  { id: "r-136", routeNo: "136", routeKey: "136", origin: "Railway Station", destination: "Airport", direction: "bidirectional", category: "feeder", stopIds: ["railway-station", "athwa-gate", "svnit", "vesu", "airport"] },
  { id: "r-137", routeNo: "137", routeKey: "137", origin: "Railway Station", destination: "Variav Gam", direction: "bidirectional", category: "feeder", stopIds: ["railway-station", "rander", "jahangirpura"] },
  { id: "r-153", routeNo: "153", routeKey: "153", origin: "Gopi Talav", destination: "Kapodara", direction: "bidirectional", category: "feeder", stopIds: ["chowk", "railway-station", "kapodara"] },
  { id: "r-202", routeNo: "202", routeKey: "202", origin: "Chowk", destination: "Laxmidham Society", direction: "bidirectional", category: "feeder", stopIds: ["chowk", "railway-station", "kapodara"] },
  { id: "r-204", routeNo: "204", routeKey: "204", origin: "Chowk", destination: "Godadara", direction: "bidirectional", category: "feeder", stopIds: ["chowk", "udhana-darwaja", "dindoli"] },
  { id: "r-205", routeNo: "205", routeKey: "205", origin: "Chowk", destination: "Unn / Kanakpur / Gabheni Gam", direction: "bidirectional", category: "feeder", stopIds: ["chowk", "udhana-darwaja", "pandesara", "unn"] },
  { id: "r-206", routeNo: "206", routeKey: "206", origin: "Chowk", destination: "Dumas", direction: "bidirectional", category: "feeder", note: "Via C.K. Pithawala College", stopIds: ["chowk", "athwa-gate", "svnit", "airport", "dumas"] },
  { id: "r-207", routeNo: "207", routeKey: "207", origin: "Chowk", destination: "Vaishnodevi Township", direction: "bidirectional", category: "feeder", stopIds: ["chowk", "adajan-gsrtc", "jahangirpura"] },
  { id: "r-209", routeNo: "209", routeKey: "209", origin: "Chowk", destination: "Vrukshlaxmi Society", direction: "bidirectional", category: "feeder", stopIds: ["chowk", "amazia", "dindoli"] },
  { id: "r-212", routeNo: "212", routeKey: "212", origin: "Chowk", destination: "Kosad Gam", direction: "bidirectional", category: "feeder", stopIds: ["chowk", "katargam", "kosad"] },
  { id: "r-216", routeNo: "216", routeKey: "216", origin: "Chowk", destination: "Dumas", direction: "bidirectional", category: "feeder", stopIds: ["chowk", "athwa-gate", "vesu", "airport", "dumas"] },
  { id: "r-217", routeNo: "217", routeKey: "217", origin: "Makkai Pool", destination: "SGM College, Bhesan", direction: "bidirectional", category: "feeder", stopIds: ["chowk", "adajan-gsrtc", "pal-rto", "palanpur"] },
  { id: "r-226", routeNo: "226", routeKey: "226", origin: "Kosad Gam", destination: "V.N.S.G.U.", direction: "bidirectional", category: "feeder", stopIds: ["kosad", "railway-station", "majura-gate", "vnsgu"] },
  { id: "r-254", routeNo: "254", routeKey: "254", origin: "Katargam", destination: "Godadara", direction: "bidirectional", category: "feeder", stopIds: ["katargam", "railway-station", "dindoli"] },

  // Cross-City & Outer Sitilink Routes (300s–700s)
  { id: "r-305", routeNo: "305", routeKey: "305", origin: "Unn Industrial Estate", destination: "Kharwarnagar", direction: "bidirectional", category: "express", stopIds: ["unn", "pandesara", "udhana-darwaja", "kharwarnagar"] },
  { id: "r-315", routeNo: "315", routeKey: "315", origin: "Bhestan Garden", destination: "Kharwarnagar", direction: "bidirectional", category: "express", stopIds: ["pandesara", "udhana-darwaja", "kharwarnagar"] },
  { id: "r-402", routeNo: "402", routeKey: "402", origin: "Puna Canal", destination: "Pandit Shyamji Krishna Verma Bridge", direction: "bidirectional", category: "express", stopIds: ["kapodara", "amazia", "athwa-gate", "pal-rto"] },
  { id: "r-403", routeNo: "403", routeKey: "403", origin: "Amazia Amusement Park", destination: "Sarthana Nature Park", direction: "bidirectional", category: "express", stopIds: ["amazia", "kapodara", "sarthana"] },
  { id: "r-410-cw", routeNo: "410", routeKey: "410-cw", origin: "Mota Varachha", destination: "Mini Bazaar", direction: "clockwise", category: "express", note: "Towards Mini Bazaar", stopIds: ["mota-varachha", "utran", "kapodara", "railway-station"] },
  { id: "r-410-acw", routeNo: "410", routeKey: "410-acw", origin: "Mini Bazaar", destination: "Mota Varachha", direction: "anticlockwise", category: "express", note: "Towards Mota Varachha", stopIds: ["railway-station", "kapodara", "utran", "mota-varachha"] },
  { id: "r-504", routeNo: "504", routeKey: "504", origin: "Amazia Amusement Park", destination: "Bhestan Garden", direction: "bidirectional", category: "express", stopIds: ["amazia", "kharwarnagar", "pandesara"] },
  { id: "r-506", routeNo: "506", routeKey: "506", origin: "Sunrise Vidyalaya", destination: "Vesu Gaam", direction: "bidirectional", category: "express", stopIds: ["dindoli", "althan", "vesu"] },
  { id: "r-658", routeNo: "658", routeKey: "658", origin: "Adajan G.S.R.T.C.", destination: "Mora Char Rasta", direction: "bidirectional", category: "express", stopIds: ["adajan-gsrtc", "pal-rto", "mora"] },
  { id: "r-706", routeNo: "706", routeKey: "706", origin: "V.N.S.G.U.", destination: "Jahangirpura", direction: "bidirectional", category: "express", stopIds: ["vnsgu", "svnit", "pal-rto", "adajan-gsrtc", "jahangirpura"] },
  { id: "r-716", routeNo: "716", routeKey: "716", origin: "Jahangirpura", destination: "Vesu VIP Rd Gail Colony", direction: "bidirectional", category: "express", stopIds: ["jahangirpura", "adajan-gsrtc", "pal-rto", "vesu"] },
];

// SVNIT Campus Shuttle Stops & Routes
export type SegmentStop = {
  id: string;
  name: string;
  lat: number;
  lng: number;
};

export type SegmentRoute = {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  schedule: string;
  liveUnitId?: string;
  stops: SegmentStop[];
};

export const SVNIT_STOPS: SegmentStop[] = [
  { id: "sv-gate", name: "SVNIT Main Gate (Ichchhanath)", lat: 21.1672, lng: 72.7852 },
  { id: "sv-admin", name: "Admin & Central Library", lat: 21.1656, lng: 72.7834 },
  { id: "sv-crc", name: "CRC & Academic Blocks", lat: 21.1642, lng: 72.7848 },
  { id: "sv-sac", name: "Student Activity Centre (SAC)", lat: 21.1626, lng: 72.7856 },
  { id: "sv-bhabha", name: "Bhabha / Sarabhai Hostels", lat: 21.1618, lng: 72.7824 },
  { id: "sv-mtb", name: "Mother Teresa Bhavan", lat: 21.1636, lng: 72.7812 },
];

export const SVNIT_ROUTES: SegmentRoute[] = [
  {
    id: "svnit-loop-1",
    code: "SVNIT-1",
    name: "Campus Ring Shuttle",
    subtitle: "Main Gate ↔ Academic Blocks ↔ Hostel Sector",
    schedule: "Every 10 mins (7:30 AM – 9:30 PM)",
    liveUnitId: "tbeam_001",
    stops: SVNIT_STOPS,
  },
  {
    id: "svnit-evening",
    code: "SVNIT-E",
    name: "Gate–Library Express",
    subtitle: "Main Gate ↔ Central Library ↔ Bhabha Hostel",
    schedule: "Peak hours (8:15 AM – 6:30 PM)",
    stops: [SVNIT_STOPS[0], SVNIT_STOPS[1], SVNIT_STOPS[4]],
  },
];

// School Bus Segment Routes (Surat Pilot Corridors)
export const SCHOOL_ROUTES: SegmentRoute[] = [
  {
    id: "sch-1",
    code: "S-01",
    name: "Vesu & VIP Road Morning Pickup",
    subtitle: "Vesu Gam → VIP Road → Piplod → School Campus",
    schedule: "Morning 7:05 AM • Afternoon 1:45 PM",
    liveUnitId: "tbeam_001",
    stops: [
      { id: "sc1-1", name: "Vesu Gam", lat: 21.1422, lng: 72.7685 },
      { id: "sc1-2", name: "VR Mall / Dumas Rd", lat: 21.1456, lng: 72.7715 },
      { id: "sc1-3", name: "SVNIT Circle", lat: 21.1648, lng: 72.7845 },
      { id: "sc1-4", name: "Athwa Gate Campus", lat: 21.1846, lng: 72.8091 },
    ],
  },
  {
    id: "sch-2",
    code: "S-02",
    name: "Adajan & Pal Pickup",
    subtitle: "Palanpur Gam → Pal R.T.O. → Adajan → School Campus",
    schedule: "Morning 7:15 AM • Afternoon 1:45 PM",
    stops: [
      { id: "sc2-1", name: "Palanpur Gam", lat: 21.2098, lng: 72.7695 },
      { id: "sc2-2", name: "Pal R.T.O.", lat: 21.1865, lng: 72.7764 },
      { id: "sc2-3", name: "Adajan G.S.R.T.C.", lat: 21.1959, lng: 72.7966 },
      { id: "sc2-4", name: "Athwa Gate Campus", lat: 21.1846, lng: 72.8091 },
    ],
  },
  {
    id: "sch-3",
    code: "S-03",
    name: "Varachha & Station Link",
    subtitle: "Sarthana → Kapodara → Railway Station → School Campus",
    schedule: "Morning 6:55 AM • Afternoon 1:45 PM",
    stops: [
      { id: "sc3-1", name: "Sarthana Nature Park", lat: 21.2297, lng: 72.9001 },
      { id: "sc3-2", name: "Kapodara", lat: 21.2128, lng: 72.8748 },
      { id: "sc3-3", name: "Railway Station", lat: 21.2049, lng: 72.8409 },
      { id: "sc3-4", name: "Athwa Gate Campus", lat: 21.1846, lng: 72.8091 },
    ],
  },
];

export function getRouteStops(route: BrtsRoute): SuratStop[] {
  return route.stopIds
    .map((id) => STOP_MAP.get(id))
    .filter((s): s is SuratStop => Boolean(s));
}

export function findRouteByParam(param: string | undefined): BrtsRoute | null {
  if (!param) return null;
  const clean = param.replace(/^["']|["']$/g, "").trim().toLowerCase();
  return (
    SURAT_BRTS_ROUTES.find((r) => r.routeKey.toLowerCase() === clean) ??
    SURAT_BRTS_ROUTES.find((r) => r.routeNo.toLowerCase() === clean) ??
    null
  );
}

export function findRoutesBetweenStops(fromStopId: string, toStopId: string): BrtsRoute[] {
  if (!fromStopId || !toStopId || fromStopId === toStopId) return [];
  const exact = SURAT_BRTS_ROUTES.filter(
    (r) => r.stopIds.includes(fromStopId) && r.stopIds.includes(toStopId)
  );
  if (exact.length > 0) return exact;
  // Fallback: routes serving destination or origin
  return SURAT_BRTS_ROUTES.filter(
    (r) => r.stopIds.includes(toStopId) || r.stopIds.includes(fromStopId)
  ).slice(0, 6);
}

export function estimateTripSavings(km: number): {
  km: number;
  busFareInr: number;
  autoFareInr: number;
  savedInr: number;
  savedPercent: number;
} {
  const safeKm = Math.max(1, km);
  // Typical Surat Sitilink/BRTS fare slabs: ₹5 (<3km), ₹10 (3-6km), ₹15 (6-10km), ₹20 (10-16km), ₹25 (>16km)
  const busFareInr =
    safeKm < 3 ? 5 : safeKm < 6 ? 10 : safeKm < 10 ? 15 : safeKm < 16 ? 20 : 25;
  // Typical Surat auto-rickshaw estimate (~₹25 base + ₹14/km)
  const autoFareInr = Math.max(30, Math.round(25 + safeKm * 14));
  const savedInr = Math.max(0, autoFareInr - busFareInr);
  const savedPercent = Math.round((savedInr / autoFareInr) * 100);
  return { km: safeKm, busFareInr, autoFareInr, savedInr, savedPercent };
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
  stop: { lat: number; lng: number },
  speedKmh?: number | null
): { minutes: number; stopsAway: number; km: number } {
  const km = distanceKm(busLat, busLng, stop.lat, stop.lng);
  const effectiveSpeed = speedKmh && speedKmh >= 10 ? Math.min(speedKmh, 55) : 22;
  const minutes = Math.max(1, Math.round((km / effectiveSpeed) * 60));
  const stopsAway = Math.max(0, Math.round(km / 0.85));
  return { minutes, stopsAway, km };
}
