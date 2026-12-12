export type ServiceType = "BRT" | "City";
export type BrtsCategory = "brts" | "feeder" | "express";
export type BrtsDirection = "bidirectional" | "clockwise" | "anticlockwise";
export type StopMode = "brts" | "interchange" | "city";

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
  area: string;
  mode: StopMode;
  lat: number;
  lng: number;
  routes: string[];
  metroLink?: string;
  advisory?: string;
};

export type BrtsRoute = {
  id: string;
  routeNo: string;
  /** Clean URL query identifier (unique per service, e.g. 410A, 12, SDB-1) */
  routeKey: string;
  serviceType: ServiceType;
  origin: string;
  destination: string;
  direction: BrtsDirection;
  category: BrtsCategory;
  note?: string;
  isExpress?: boolean;
  liveUnitId?: string;
  distanceKmExact: number;
  typicalMinutes: number;
  firstBus: string;
  lastBus: string;
  peakHeadwayMin: number;
  offPeakHeadwayMin: number;
  sundayHeadwayMin: number;
  advisory?: string;
  /** Ordered stop IDs along this route so map and rider list show the full corridor */
  stopIds: string[];
};

export const DATA_VERIFIED_LABEL = "Verified Dec 2026 • SMC 85-Service Timetable (14 BRT + 71 City)";

export const OFFICIAL_SITILINK_LINKS = {
  timetable: "https://www.suratsitilink.org/TimeTable.aspx",
  routeSheets: "https://www.suratsitilink.org/DownloadRouteInfo.aspx",
  liveBusInfo: "https://www.suratsitilink.org/LiveBusInfo.aspx",
  planTrip: "https://www.suratsitilink.org/Planyourtrip.aspx",
  appGuide: "https://www.suratsitilink.org/download_sitilink_mobile_app.aspx",
  cmpPdf: "https://www.suratmunicipal.gov.in/Content/Documents/Departments/BRTS/CMP.pdf",
  portal: "https://www.suratsitilink.org/",
  tollFree: "1800-233-0233",
  feedbackEmail: "feedback@sitilink.in",
};

/**
 * 148+ Surat BRTS Phase I & II Stations, Railway/Metro Interchanges, & City Bus Terminals.
 * Strictly separates distinct terminals (e.g. Kosad EWS H2 vs Kosad Depot, Chiku Wadi vs Bhestan Garden).
 */
export const SURAT_STOPS: SuratStop[] = [
  // Major Multi-Modal Hubs & Interchanges
  { id: "railway-station", name: "Surat Railway Station Terminal", area: "Delhi Gate / MMTH", mode: "interchange", lat: 21.2049, lng: 72.8409, metroLink: "Surat Metro Red Line (MMTH Interchange)", advisory: "MMTH & Metro construction may shift bay gates — check Bay A (BRT) vs Bays B-D (City Bus).", routes: ["18", "19", "102DR", "102R", "104", "105", "106R", "106S", "107J", "107JP", "112", "116AR", "116BR", "116R", "117", "117P", "117S", "118", "126R", "127J", "136", "137J", "146"] },
  { id: "majura-gate", name: "Majura Gate", area: "Ring Road / Nanpura", mode: "interchange", lat: 21.1795, lng: 72.8186, metroLink: "Surat Metro Red & Green Line Interchange", routes: ["11", "12", "14", "105", "116AR", "116BR", "116R", "126R"] },
  { id: "athwa-gate", name: "Athwa Gate", area: "Athwa Lines", mode: "interchange", lat: 21.1846, lng: 72.8091, metroLink: "Near Green Line Station", routes: ["01", "02", "12", "106R", "106S", "126R", "136", "206", "216K"] },
  { id: "udhana-darwaja", name: "Udhana Darwaja", area: "Ring Road South", mode: "interchange", lat: 21.1763, lng: 72.8384, metroLink: "Ring Road Transit Hub", routes: ["11", "14", "105", "204", "305"] },
  { id: "adajan-gsrtc", name: "Adajan G.S.R.T.C.", area: "Adajan", mode: "interchange", lat: 21.1959, lng: 72.7966, routes: ["01", "02", "17A", "21", "117", "127J", "658B", "706", "716"] },
  { id: "chowk", name: "Chowk Bazaar (Makkai Pool)", area: "Old City", mode: "interchange", lat: 21.1956, lng: 72.8195, routes: ["153R", "202J", "204", "205G", "205H", "205K", "205S", "206", "207E", "207S", "209J", "212J", "213", "216K", "217", "217M"] },
  { id: "svnit", name: "SVNIT / Ichchhanath", area: "Dumas Road", mode: "interchange", lat: 21.1648, lng: 72.7845, routes: ["12", "14", "106R", "116AR", "126R", "136", "206", "706"] },

  // Corridor 1: Udhana Darwaja -> Sachin GIDC (BRTS Phase I)
  { id: "udhana-gsrtc", name: "Udhana GSRTC", area: "Udhana", mode: "brts", lat: 21.1686, lng: 72.8398, routes: ["11", "14", "20"] },
  { id: "harinagar-society", name: "Harinagar Society BRTS", area: "Udhana", mode: "brts", lat: 21.1618, lng: 72.8412, routes: ["11"] },
  { id: "brc-gate", name: "BRC Gate Junction", area: "Udhana-Pandesara", mode: "brts", lat: 21.1552, lng: 72.8424, routes: ["11"] },
  { id: "daksheshwar", name: "Daksheshwar Mahadev Temple BRTS", area: "Pandesara", mode: "brts", lat: 21.1489, lng: 72.8435, routes: ["11", "15AA", "15CC"] },
  { id: "bhedwad", name: "Bhedwad Gar-Gaon", area: "Pandesara", mode: "brts", lat: 21.1422, lng: 72.8446, routes: ["11"] },
  { id: "pandesara-gidc", name: "Pandesara GIDC BRTS", area: "Pandesara", mode: "brts", lat: 21.1355, lng: 72.8458, routes: ["11", "15AA", "15CC"] },
  { id: "akamnath", name: "Akamnath Mahadev Junction", area: "Pandesara", mode: "brts", lat: 21.1282, lng: 72.8469, routes: ["11"] },
  { id: "navin-fluorine", name: "Navin Fluorine Industries BRTS", area: "Bhestan", mode: "brts", lat: 21.1211, lng: 72.8478, routes: ["11", "23"] },
  { id: "bhagwati-estate", name: "Bhagwati Industrial Estate", area: "Bhestan", mode: "brts", lat: 21.1135, lng: 72.8489, routes: ["11", "23"] },
  { id: "bhestan-char-rasta", name: "Bhestan Village Char Rasta", area: "Bhestan", mode: "brts", lat: 21.1072, lng: 72.8498, routes: ["11", "16", "23"] },
  { id: "bhestan-rly-char-rasta", name: "Bhestan Rly. Stn. Char Rasta", area: "Bhestan", mode: "brts", lat: 21.1018, lng: 72.8504, routes: ["11", "23"] },
  { id: "unn-patiya", name: "Unn Patiya BRTS", area: "Unn", mode: "brts", lat: 21.0956, lng: 72.8509, routes: ["11", "23"] },
  { id: "sachin-gidc", name: "Sachin GIDC Junction", area: "Sachin", mode: "brts", lat: 21.0878, lng: 72.8511, routes: ["11", "16", "23"] },
  { id: "sachin-gidc-end", name: "Sachin G.I.D.C.", area: "Sachin", mode: "brts", lat: 21.0802, lng: 72.8522, routes: ["11"] },
  { id: "sachin-rly-stn", name: "Sachin Railway Station", area: "Sachin", mode: "interchange", lat: 21.0746, lng: 72.8742, routes: ["23", "205S"] },

  // Corridor 2: ONGC Colony -> Canal Road -> Sarthana Nature Park (19.70 km BRTS)
  { id: "ongc-colony", name: "ONGC Colony BRTS", area: "Magdalla", mode: "brts", lat: 21.1489, lng: 72.7681, routes: ["12", "14"] },
  { id: "magdalla-t", name: "Magdalla T-Junction BRTS", area: "Magdalla", mode: "brts", lat: 21.1518, lng: 72.7712, routes: ["12", "14"] },
  { id: "university-west", name: "University West / Dumas Rd", area: "Vesu", mode: "brts", lat: 21.1542, lng: 72.7755, routes: ["12", "14"] },
  { id: "kargil-chowk", name: "Kargil Chowk BRTS", area: "Piplod", mode: "brts", lat: 21.1578, lng: 72.7791, routes: ["12", "14"] },
  { id: "anuvrat-dwar", name: "Anuvrat Dwar BRTS", area: "Piplod / City Light", mode: "brts", lat: 21.1586, lng: 72.7902, routes: ["12", "14", "15AA", "15CC", "21"] },
  { id: "science-centre", name: "Science Centre / City Light", area: "City Light", mode: "brts", lat: 21.1618, lng: 72.7968, routes: ["12", "14"] },
  { id: "rupali-nehar", name: "Rupali Nahar BRTS", area: "Bhatar", mode: "brts", lat: 21.1649, lng: 72.8054, routes: ["12", "14"] },
  { id: "bhatar-road", name: "New Bhatar Road BRTS", area: "Bhatar", mode: "brts", lat: 21.1674, lng: 72.8112, routes: ["12", "14"] },
  { id: "sosyo-circle", name: "Sosyo Circle / Udhana Canal", area: "Khatodara", mode: "brts", lat: 21.1705, lng: 72.8265, routes: ["12", "14", "20"] },
  { id: "kharwarnagar", name: "Kharwarnagar BRTS", area: "Canal Road", mode: "interchange", lat: 21.1742, lng: 72.8482, routes: ["12", "20", "302", "302V", "305", "315", "315B", "315G"] },
  { id: "anjana-farm", name: "Anjana Apartment BRTS", area: "Anjana", mode: "brts", lat: 21.1811, lng: 72.8528, routes: ["12", "15AA", "15CC"] },
  { id: "ambedkar-nagar", name: "Ambedkar Nagar BRTS", area: "Umarwada", mode: "brts", lat: 21.1862, lng: 72.8576, routes: ["12", "15AA", "15CC"] },
  { id: "dumbhal", name: "Dumbhal Junction BRTS", area: "Dumbhal", mode: "brts", lat: 21.1904, lng: 72.8628, routes: ["12", "13", "19"] },
  { id: "amazia", name: "Amazia / Canal Road BRTS", area: "Parvat Patiya", mode: "brts", lat: 21.1924, lng: 72.8669, routes: ["12", "15AA", "15CC", "403", "504"] },
  { id: "puna-khajuriya", name: "Puna Khajuriya BRTS", area: "Puna Gam", mode: "brts", lat: 21.1965, lng: 72.8712, routes: ["12", "19"] },
  { id: "pramukh-park", name: "Pramukh Park / Sitabul", area: "Puna", mode: "brts", lat: 21.2015, lng: 72.8742, routes: ["12"] },
  { id: "savita-park", name: "Savita Park Society BRTS", area: "Yogi Chowk", mode: "brts", lat: 21.2068, lng: 72.8781, routes: ["12", "22"] },
  { id: "kapodara-brts", name: "Kapodara Canal BRTS", area: "Kapodara", mode: "brts", lat: 21.2128, lng: 72.8748, routes: ["12", "16", "402"] },
  { id: "varachha-water", name: "Varachha Water Works BRTS", area: "Nana Varachha", mode: "brts", lat: 21.2215, lng: 72.8856, routes: ["12", "17A", "22"] },
  { id: "shyam-dham", name: "Shyam Dham Mandir BRTS", area: "Nana Varachha", mode: "brts", lat: 21.2248, lng: 72.8918, routes: ["12", "17A", "22"] },
  { id: "simada-naka", name: "Simada Naka BRTS", area: "Simada", mode: "brts", lat: 21.2272, lng: 72.8959, routes: ["12", "17A", "22"] },
  { id: "sarthana", name: "Sarthana Nature Park BRTS", area: "Sarthana Jakatnaka", mode: "brts", lat: 21.2297, lng: 72.9001, routes: ["12", "17A", "22", "413"] },

  // Adajan, Pal, Jahangirpura & Rander Corridors (Corridors 3, 4, 5, 10)
  { id: "adajan-patiya", name: "Adajan Patiya BRTS", area: "Adajan", mode: "brts", lat: 21.2022, lng: 72.7961, routes: ["13", "17A", "21"] },
  { id: "gujarat-gas", name: "Gujarat Gas Circle BRTS", area: "Adajan", mode: "brts", lat: 21.1924, lng: 72.7918, routes: ["17A", "21"] },
  { id: "lp-savani", name: "L.P. Savani School BRTS", area: "Adajan", mode: "brts", lat: 21.1895, lng: 72.7832, routes: ["17A", "21"] },
  { id: "bhulka-vihar", name: "Pal Haveli / Bhulka Vihar School BRTS", area: "Pal", mode: "brts", lat: 21.1842, lng: 72.7735, routes: ["17A"] },
  { id: "pal-rto", name: "Pal R.T.O. BRTS", area: "Pal", mode: "brts", lat: 21.1865, lng: 72.7764, routes: ["17A", "21", "217", "706", "716"] },
  { id: "sanjeev-kumar", name: "Sanjeevkumar Auditorium BRTS", area: "Pal", mode: "interchange", lat: 21.1818, lng: 72.7822, routes: ["21", "SDB-3"] },
  { id: "pal-umra-bridge", name: "Pal-Umra Bridge BRTS", area: "Pal", mode: "brts", lat: 21.1748, lng: 72.7831, routes: ["21"] },
  { id: "ramnagar", name: "Ramnagar / Tadwadi BRTS", area: "Rander Road", mode: "brts", lat: 21.2102, lng: 72.7912, routes: ["13", "21"] },
  { id: "morabhagal", name: "Morabhagal BRTS", area: "Rander", mode: "brts", lat: 21.2218, lng: 72.7845, routes: ["13", "21"] },
  { id: "jahangirpura", name: "Jahangirpura Community Hall BRTS", area: "Jahangirpura", mode: "brts", lat: 21.2361, lng: 72.7753, routes: ["13", "21", "107J", "706", "716"] },
  { id: "iskcon-circle", name: "Iskcon Circle Jahangirpura", area: "Jahangirpura", mode: "interchange", lat: 21.2314, lng: 72.7798, routes: ["13", "21", "706"] },

  // Katargam, Kosad, Amroli, Utran, Mota Varachha (Corridors 8, 9, 10, 11)
  { id: "causeway-cir", name: "Singanpore Causeway BRTS", area: "Singanpore", mode: "brts", lat: 21.2202, lng: 72.8112, routes: ["13", "21"] },
  { id: "gajera-circle", name: "Gajera Circle BRTS", area: "Katargam", mode: "brts", lat: 21.2254, lng: 72.8208, routes: ["13", "18", "SDB-1"] },
  { id: "katargam-brts", name: "Katargam BRTS", area: "Katargam", mode: "interchange", lat: 21.2248, lng: 72.8286, routes: ["14", "18", "20", "102DR", "254", "SDB-1"] },
  { id: "katargam-darwaja", name: "Katargam Darwaja BRTS", area: "Katargam", mode: "brts", lat: 21.2164, lng: 72.8295, routes: ["14", "18", "20"] },
  { id: "chhaparabhatha", name: "Chhaparabhatha BRTS", area: "Amroli", mode: "brts", lat: 21.2334, lng: 72.8388, routes: ["14", "20", "22"] },
  { id: "amroli-char-rasta", name: "Amroli Char Rasta BRTS", area: "Amroli", mode: "brts", lat: 21.2385, lng: 72.8422, routes: ["14", "20", "22"] },
  { id: "kosad-ews", name: "Kosad EWS H2 BRTS", area: "Kosad North", mode: "brts", lat: 21.2448, lng: 72.8465, routes: ["14", "20", "22"] },
  { id: "kosad-depot", name: "Kosad Depot BRTS", area: "Kosad East", mode: "brts", lat: 21.2405, lng: 72.8536, routes: ["16"] },
  { id: "utran-rob", name: "Utran-R.O.B. Bridge BRTS", area: "Utran", mode: "brts", lat: 21.2336, lng: 72.8615, routes: ["18", "22", "402"] },
  { id: "utran-rly", name: "Utran Railway Station", area: "Utran", mode: "interchange", lat: 21.2381, lng: 72.8685, routes: ["18", "402", "410A", "410C"] },
  { id: "utran-lake", name: "Utran Lake Garden", area: "Utran / Mota Varachha", mode: "brts", lat: 21.2389, lng: 72.8784, routes: ["22", "410A", "410C"] },
  { id: "mota-varachha", name: "Mota Varachha BRTS", area: "Mota Varachha", mode: "brts", lat: 21.2414, lng: 72.8898, routes: ["22", "410A", "410C"] },
  { id: "kamrej", name: "Kamrej Terminal BRTS", area: "Kamrej NH-48", mode: "brts", lat: 21.2697, lng: 72.9571, routes: ["17A", "23"] },
  { id: "pasodara", name: "Pasodara / Laskana BRTS", area: "Kamrej Road", mode: "brts", lat: 21.2485, lng: 72.9278, routes: ["17A", "23"] },

  // Central / Ring Road / Varachha / Kadodara / Dindoli / Althan (Corridors 6, 7, 8, 9)
  { id: "delhi-gate", name: "Delhi Gate BRTS", area: "Station Road", mode: "brts", lat: 21.2008, lng: 72.8389, routes: ["18", "19"] },
  { id: "sahara-darwaja", name: "Sahara Darwaja BRTS", area: "Ring Road East", mode: "brts", lat: 21.1951, lng: 72.8421, routes: ["13", "18", "19", "20"] },
  { id: "textile-market", name: "Textile Market BRTS", area: "Ring Road", mode: "brts", lat: 21.1898, lng: 72.8414, routes: ["13", "19"] },
  { id: "kamela-darwaja", name: "Kamela Darwaja BRTS", area: "Ring Road", mode: "brts", lat: 21.1835, lng: 72.8399, routes: ["11", "19", "20"] },
  { id: "mann-darwaja", name: "Mann Darwaja BRTS", area: "Ring Road", mode: "brts", lat: 21.1821, lng: 72.8315, routes: ["14", "15AA", "15CC"] },
  { id: "kinnary", name: "Kinnary Junction BRTS", area: "Ring Road", mode: "brts", lat: 21.1818, lng: 72.8255, routes: ["14"] },
  { id: "hirabaug", name: "Hirabaug BRTS", area: "Varachha Road", mode: "brts", lat: 21.2135, lng: 72.8595, routes: ["17A", "18", "22"] },
  { id: "mini-bazaar", name: "Mini Bazaar / Mangadh Chowk", area: "Varachha", mode: "interchange", lat: 21.2102, lng: 72.8524, routes: ["17A", "18", "SDB-2", "410A", "410C"] },
  { id: "st-thomas", name: "St. Thomas School Junction BRTS", area: "Bhatar / Althan", mode: "brts", lat: 21.1562, lng: 72.8165, routes: ["15AA", "15CC"] },
  { id: "althan", name: "Althan Depot / Terminal BRTS", area: "Althan", mode: "brts", lat: 21.1494, lng: 72.8047, routes: ["15AA", "15CC", "21", "116BR"] },
  { id: "dindoli", name: "Dindoli Fire Station / Varigruh", area: "Dindoli", mode: "interchange", lat: 21.1462, lng: 72.8805, routes: ["16", "204", "254", "506D"] },
  { id: "limbayat", name: "SMC Ward Office Limbayat", area: "Limbayat", mode: "interchange", lat: 21.1674, lng: 72.8635, routes: ["403", "413"] },
  { id: "magob", name: "Magob Gam", area: "Magob-Puna", mode: "city", lat: 21.1848, lng: 72.8789, routes: ["402"] },
  { id: "kadodara", name: "Kadodara Terminal BRTS", area: "Kadodara NH-48", mode: "brts", lat: 21.1704, lng: 72.9636, routes: ["13", "19"] },

  // Vesu, University, Khajod, Diamond Bourse, Airport & Dumas (City & Express)
  { id: "vnsgu", name: "V.N.S.G. University", area: "Udhana-Magdalla Rd", mode: "interchange", lat: 21.1538, lng: 72.7829, routes: ["126R", "226J", "706"] },
  { id: "someshwar", name: "Someshwar Junction", area: "Vesu", mode: "city", lat: 21.1495, lng: 72.7791, routes: ["126R"] },
  { id: "vesu-vr", name: "Vesu / VR Mall", area: "Dumas Road", mode: "city", lat: 21.1456, lng: 72.7715, routes: ["106R", "116AR", "136", "716"] },
  { id: "vesu-gaam", name: "Vesu Gaam", area: "Vesu", mode: "city", lat: 21.1408, lng: 72.7685, routes: ["506", "506D"] },
  { id: "parle-point", name: "Parle Point", area: "City Light / Athwa", mode: "interchange", lat: 21.1778, lng: 72.7962, routes: ["12", "106R", "126R", "136", "206"] },
  { id: "airport", name: "Surat Airport", area: "Dumas Road", mode: "city", lat: 21.1141, lng: 72.7418, routes: ["136", "206", "216K"] },
  { id: "dumas-langar", name: "Dumas Resort / Langar", area: "Dumas Coast", mode: "city", lat: 21.0933, lng: 72.7107, routes: ["206", "216K"] },
  { id: "bhimpore", name: "Bhimpore", area: "Dumas Road", mode: "city", lat: 21.1045, lng: 72.7254, routes: ["206"] },
  { id: "sdb", name: "Surat Diamond Bourse (SDB)", area: "Khajod DREAM City", mode: "interchange", lat: 21.1098, lng: 72.7876, routes: ["SDB-1", "SDB-2", "SDB-3", "116AR", "116BR", "116R"] },
  { id: "khajod", name: "Khajod Gam", area: "Khajod", mode: "city", lat: 21.1061, lng: 72.7795, routes: ["116AR", "116BR", "116R"] },
  { id: "abhva", name: "Abhva Gam", area: "Dumas-Abhva", mode: "city", lat: 21.0871, lng: 72.7905, routes: ["106R", "106S"] },

  // South & West Outer City Terminals (Distinct stops — zero conflation!)
  { id: "kosad-gam", name: "Kosad Gam (City Terminal)", area: "Kosad", mode: "city", lat: 21.2495, lng: 72.8421, routes: ["112", "212J", "226J"] },
  { id: "chiku-wadi", name: "Chiku Wadi (Pandesara)", area: "Pandesara West", mode: "city", lat: 21.1328, lng: 72.8335, routes: ["105", "505C"] },
  { id: "bhestan-garden", name: "Bhestan Garden", area: "Bhestan", mode: "city", lat: 21.1245, lng: 72.8421, routes: ["315", "315G", "504", "504S"] },
  { id: "unn-estate", name: "Unn Industrial Estate", area: "Unn", mode: "city", lat: 21.1066, lng: 72.8528, routes: ["205G", "205H", "305"] },
  { id: "gabheni", name: "Gabheni Gaam", area: "Gabheni", mode: "city", lat: 21.0938, lng: 72.8165, routes: ["205G"] },
  { id: "lajpore", name: "Lajpore Central Jail", area: "Lajpore", mode: "city", lat: 21.0772, lng: 72.8365, routes: ["205K"] },
  { id: "hojiwala", name: "Hojiwala Industrial Estate", area: "Sachin-Palsana", mode: "city", lat: 21.0885, lng: 72.8935, routes: ["205H"] },
  { id: "bamroli", name: "Bamroli", area: "Bamroli Road", mode: "city", lat: 21.1489, lng: 72.8305, routes: ["505"] },
  { id: "budiya", name: "Budiya Gaam", area: "Budiya", mode: "city", lat: 21.0992, lng: 72.8012, routes: ["505", "505C"] },
  { id: "rander", name: "Rander Gaam", area: "Rander", mode: "city", lat: 21.2165, lng: 72.7932, routes: ["127J"] },
  { id: "palanpur-depot", name: "Palanpur Depot", area: "Palanpur", mode: "city", lat: 21.2098, lng: 72.7695, routes: ["117P", "117S"] },
  { id: "bhesan", name: "Bhesan Gaam", area: "Bhesan", mode: "city", lat: 21.2368, lng: 72.7485, routes: ["217", "217M"] },
  { id: "variav", name: "Variav Gaam", area: "Variav", mode: "city", lat: 21.2582, lng: 72.7985, routes: ["137J", "212J"] },
  { id: "sayan", name: "Sayan Railway Station", area: "Sayan", mode: "city", lat: 21.3193, lng: 72.9012, routes: ["118"] },
  { id: "kathor", name: "Kathor Gaam", area: "Kathor", mode: "city", lat: 21.2985, lng: 72.9192, routes: ["103K"] },
  { id: "lambe-hanuman", name: "Lambe Hanuman Temple", area: "Varachha", mode: "city", lat: 21.2078, lng: 72.8472, routes: ["103K", "103S", "103V", "147J"] },
  { id: "mota-ved", name: "Moti Ved", area: "Katargam West", mode: "city", lat: 21.2325, lng: 72.8115, routes: ["102R", "302V"] },
  { id: "dabholi", name: "Dabholi Gaam Approach", area: "Dabholi", mode: "city", lat: 21.2312, lng: 72.8048, routes: ["302"] },
  { id: "godadara", name: "Godadara (Mangal Pandey Hall)", area: "Godadara", mode: "city", lat: 21.1705, lng: 72.8855, routes: ["204", "254"] },
  { id: "puna-satyam", name: "Satyam Residency Puna Gaam", area: "Puna Gaam", mode: "city", lat: 21.2045, lng: 72.8942, routes: ["903", "903B", "903V"] },
  { id: "valak", name: "Valak Gam (Swaminarayan Mission)", area: "Valak", mode: "city", lat: 21.2465, lng: 72.9315, routes: ["903V"] },
  { id: "bhada", name: "Bhada Gam Approach", area: "Kamrej East", mode: "city", lat: 21.2245, lng: 72.9485, routes: ["903B"] },
  { id: "ongc-hazira", name: "ONGC Hazira Road Junction", area: "Hazira", mode: "city", lat: 21.1746, lng: 72.6626, routes: ["658B"] },
  { id: "gail-vip", name: "GAIL India Ltd (VIP Road)", area: "Vesu VIP Rd", mode: "city", lat: 21.1392, lng: 72.7795, routes: ["146", "716"] },
  { id: "green-city-bhatha", name: "Green City Bhatha", area: "Bhatha-Hazira", mode: "city", lat: 21.1618, lng: 72.7525, routes: ["147J"] },
  { id: "umra-health", name: "Umra Health Centre", area: "Umra", mode: "city", lat: 21.1712, lng: 72.7855, routes: ["153R"] },
];

const STOP_MAP = new Map(SURAT_STOPS.map((s) => [s.id, s]));

export const SURAT_BRTS_CORRIDORS: BrtsCorridor[] = [
  { id: "c1", phase: "Phase 1", name: "Corridor 1", route: "Udhana Darwaja – Sachin GIDC Naka", length: "10.20 km" },
  { id: "c2", phase: "Phase 1", name: "Corridor 2", route: "ONGC Colony – Canal Road – Sarthana Jakatnaka", length: "19.70 km" },
  { id: "c3", phase: "Phase 2", name: "Corridor 3", route: "Adajan Patiya – Jahangirpura" },
  { id: "c4", phase: "Phase 2", name: "Corridor 4", route: "Adajan Patiya – Pal R.T.O." },
  { id: "c5", phase: "Phase 2", name: "Corridor 5", route: "Pal R.T.O. – ONGC Colony" },
  { id: "c6", phase: "Phase 2", name: "Corridor 6", route: "Anuvrat Dwar – St. Thomas School Junction" },
  { id: "c7", phase: "Phase 2", name: "Corridor 7", route: "St. Thomas School – Daksheshwar Mahadev" },
  { id: "c8", phase: "Phase 2", name: "Corridor 8", route: "Dindoli Varigruh – Hirabaug / Gajera Circle" },
  { id: "c9", phase: "Phase 2", name: "Corridor 9", route: "Hirabaug – Lake Garden" },
  { id: "c10", phase: "Phase 2", name: "Corridor 10", route: "Gajera Circle – Jahangirpura" },
  { id: "c11", phase: "Phase 2", name: "Corridor 11", route: "Katargam Darwaja – Kosad" },
];

/**
 * Complete 85 Official Surat Sitilink Services (14 BRT + 71 City Bus Services)
 * Verified against suratsitilink.org official TimeTable.aspx directory.
 */
export const SURAT_BRTS_ROUTES: BrtsRoute[] = [
  // ========================
  // 14 OFFICIAL BRT SERVICES
  // ========================
  {
    id: "brt-11", routeNo: "11", routeKey: "11", serviceType: "BRT",
    origin: "UDHANA DARWAZA", destination: "SACHIN G.I.D.C.",
    direction: "bidirectional", category: "brts", note: "BRTS Corridor 1 (Dedicated Median)",
    distanceKmExact: 10.2, typicalMinutes: 30, firstBus: "06:00", lastBus: "22:45",
    peakHeadwayMin: 6, offPeakHeadwayMin: 10, sundayHeadwayMin: 14,
    stopIds: ["udhana-darwaja", "udhana-gsrtc", "harinagar-society", "brc-gate", "daksheshwar", "bhedwad", "pandesara-gidc", "akamnath", "navin-fluorine", "bhagwati-estate", "bhestan-char-rasta", "bhestan-rly-char-rasta", "unn-patiya", "sachin-gidc", "sachin-gidc-end"],
  },
  {
    id: "brt-12", routeNo: "12", routeKey: "12", serviceType: "BRT",
    origin: "ONGC COLONY", destination: "SARTHANA NATURE PARK BRT",
    direction: "bidirectional", category: "brts", note: "BRTS Corridor 2 (Canal Rd)",
    liveUnitId: "tbeam_001",
    distanceKmExact: 19.7, typicalMinutes: 54, firstBus: "06:00", lastBus: "22:50",
    peakHeadwayMin: 6, offPeakHeadwayMin: 10, sundayHeadwayMin: 14,
    advisory: "Major transfer at Majura Gate for Surat Metro & Udhana Corridor.",
    stopIds: ["ongc-colony", "magdalla-t", "university-west", "kargil-chowk", "svnit", "anuvrat-dwar", "science-centre", "rupali-nehar", "bhatar-road", "athwa-gate", "majura-gate", "sosyo-circle", "kharwarnagar", "anjana-farm", "ambedkar-nagar", "dumbhal", "amazia", "puna-khajuriya", "pramukh-park", "savita-park", "kapodara-brts", "varachha-water", "shyam-dham", "simada-naka", "sarthana"],
  },
  {
    id: "brt-13", routeNo: "13", routeKey: "13", serviceType: "BRT",
    origin: "JAHANGIRPURA COMMUNITY HALL", destination: "KADODARA",
    direction: "bidirectional", category: "brts", note: "BRTS West-East Cross",
    distanceKmExact: 21.4, typicalMinutes: 58, firstBus: "06:10", lastBus: "22:30",
    peakHeadwayMin: 10, offPeakHeadwayMin: 15, sundayHeadwayMin: 18,
    advisory: "Check Railway Station bay shifts if connecting mid-route.",
    stopIds: ["jahangirpura", "iskcon-circle", "morabhagal", "ramnagar", "adajan-patiya", "causeway-cir", "gajera-circle", "railway-station", "sahara-darwaja", "textile-market", "dumbhal", "kadodara"],
  },
  {
    id: "brt-14", routeNo: "14", routeKey: "14", serviceType: "BRT",
    origin: "ONGC COLONY", destination: "KOSAD EWS H2",
    direction: "bidirectional", category: "brts", note: "BRTS West-North Trunk",
    distanceKmExact: 18.8, typicalMinutes: 52, firstBus: "06:00", lastBus: "22:45",
    peakHeadwayMin: 8, offPeakHeadwayMin: 12, sundayHeadwayMin: 15,
    stopIds: ["ongc-colony", "magdalla-t", "svnit", "anuvrat-dwar", "rupali-nehar", "majura-gate", "mann-darwaja", "kinnary", "udhana-darwaja", "udhana-gsrtc", "railway-station", "katargam-darwaja", "katargam-brts", "chhaparabhatha", "amroli-char-rasta", "kosad-ews"],
  },
  {
    id: "brt-15aa", routeNo: "15AA", routeKey: "15AA", serviceType: "BRT",
    origin: "ALTHAN DEPOT/TERMINAL", destination: "ALTHAN DEPOT/TERMINAL",
    direction: "anticlockwise", category: "brts", note: "Anti-Clockwise Inner BRTS Loop",
    distanceKmExact: 22.5, typicalMinutes: 62, firstBus: "06:15", lastBus: "22:15",
    peakHeadwayMin: 12, offPeakHeadwayMin: 16, sundayHeadwayMin: 20,
    stopIds: ["althan", "st-thomas", "daksheshwar", "pandesara-gidc", "kharwarnagar", "anjana-farm", "amazia", "mann-darwaja", "majura-gate", "anuvrat-dwar", "althan"],
  },
  {
    id: "brt-15cc", routeNo: "15CC", routeKey: "15CC", serviceType: "BRT",
    origin: "ALTHAN DEPOT/TERMINAL", destination: "ALTHAN DEPOT/TERMINAL",
    direction: "clockwise", category: "brts", note: "Clockwise Inner BRTS Loop",
    distanceKmExact: 22.5, typicalMinutes: 62, firstBus: "06:15", lastBus: "22:15",
    peakHeadwayMin: 12, offPeakHeadwayMin: 16, sundayHeadwayMin: 20,
    stopIds: ["althan", "anuvrat-dwar", "majura-gate", "mann-darwaja", "amazia", "anjana-farm", "kharwarnagar", "pandesara-gidc", "daksheshwar", "st-thomas", "althan"],
  },
  {
    id: "brt-16", routeNo: "16", routeKey: "16", serviceType: "BRT",
    origin: "KOSAD DEPOT", destination: "SACHIN GIDC JUNCTION",
    direction: "bidirectional", category: "brts", note: "Serves Kosad Depot (Not Kosad EWS H2)",
    distanceKmExact: 23.8, typicalMinutes: 65, firstBus: "06:10", lastBus: "22:20",
    peakHeadwayMin: 12, offPeakHeadwayMin: 16, sundayHeadwayMin: 20,
    stopIds: ["kosad-depot", "kapodara-brts", "amazia", "dindoli", "bhestan-char-rasta", "sachin-gidc"],
  },
  {
    id: "brt-17a", routeNo: "17A", routeKey: "17A", serviceType: "BRT",
    origin: "KAMREJ TERMINAL", destination: "PAL HAVELI/BHULKA VIHAR SCHOOL BRTS",
    direction: "bidirectional", category: "brts", note: "Kamrej–Pal High-Demand BRTS",
    distanceKmExact: 21.2, typicalMinutes: 55, firstBus: "06:00", lastBus: "22:40",
    peakHeadwayMin: 8, offPeakHeadwayMin: 12, sundayHeadwayMin: 16,
    stopIds: ["kamrej", "pasodara", "sarthana", "simada-naka", "shyam-dham", "varachha-water", "hirabaug", "mini-bazaar", "adajan-patiya", "adajan-gsrtc", "gujarat-gas", "lp-savani", "pal-rto", "bhulka-vihar"],
  },
  {
    id: "brt-18", routeNo: "18", routeKey: "18", serviceType: "BRT",
    origin: "RAILWAY STATION TER", destination: "UTRAN-R.O.B BRIDGE",
    direction: "bidirectional", category: "brts", note: "Station–Katargam–Utran BRTS",
    distanceKmExact: 8.6, typicalMinutes: 26, firstBus: "06:00", lastBus: "22:45",
    peakHeadwayMin: 8, offPeakHeadwayMin: 12, sundayHeadwayMin: 15,
    advisory: "MMTH redevelopment: check Bay A for BRTS platform at Railway Station.",
    stopIds: ["railway-station", "delhi-gate", "sahara-darwaja", "mini-bazaar", "hirabaug", "katargam-darwaja", "katargam-brts", "gajera-circle", "utran-rob", "utran-rly"],
  },
  {
    id: "brt-19", routeNo: "19", routeKey: "19", serviceType: "BRT",
    origin: "RAILWAY STATION TER", destination: "KADODARA",
    direction: "bidirectional", category: "brts", note: "Station–Kadodara BRTS",
    distanceKmExact: 14.5, typicalMinutes: 38, firstBus: "06:00", lastBus: "22:45",
    peakHeadwayMin: 8, offPeakHeadwayMin: 12, sundayHeadwayMin: 15,
    stopIds: ["railway-station", "delhi-gate", "sahara-darwaja", "textile-market", "kamela-darwaja", "dumbhal", "puna-khajuriya", "kadodara"],
  },
  {
    id: "brt-20", routeNo: "20", routeKey: "20", serviceType: "BRT",
    origin: "KOSAD EWS H2", destination: "KHARWAR NAGAR",
    direction: "bidirectional", category: "brts", note: "North–South BRTS Connector",
    distanceKmExact: 13.4, typicalMinutes: 38, firstBus: "06:05", lastBus: "22:30",
    peakHeadwayMin: 10, offPeakHeadwayMin: 14, sundayHeadwayMin: 18,
    stopIds: ["kosad-ews", "amroli-char-rasta", "chhaparabhatha", "katargam-brts", "katargam-darwaja", "sahara-darwaja", "kamela-darwaja", "udhana-darwaja", "udhana-gsrtc", "sosyo-circle", "kharwarnagar"],
  },
  {
    id: "brt-21", routeNo: "21", routeKey: "21", serviceType: "BRT",
    origin: "JAHANGIRPURA COMMUNITY HALL", destination: "ALTHAN DEPOT/TERMINAL",
    direction: "bidirectional", category: "brts", note: "Tapi West & Pal–Althan BRTS",
    distanceKmExact: 14.8, typicalMinutes: 40, firstBus: "06:05", lastBus: "22:30",
    peakHeadwayMin: 10, offPeakHeadwayMin: 14, sundayHeadwayMin: 18,
    stopIds: ["jahangirpura", "iskcon-circle", "morabhagal", "ramnagar", "adajan-patiya", "adajan-gsrtc", "gujarat-gas", "lp-savani", "pal-rto", "sanjeev-kumar", "pal-umra-bridge", "anuvrat-dwar", "althan"],
  },
  {
    id: "brt-22", routeNo: "22", routeKey: "22", serviceType: "BRT",
    origin: "KOSAD EWS H2", destination: "SARTHANA NATURE PARK BRT",
    direction: "bidirectional", category: "brts", note: "Outer Ring North BRTS",
    distanceKmExact: 12.6, typicalMinutes: 34, firstBus: "06:05", lastBus: "22:30",
    peakHeadwayMin: 10, offPeakHeadwayMin: 14, sundayHeadwayMin: 18,
    stopIds: ["kosad-ews", "amroli-char-rasta", "chhaparabhatha", "utran-rob", "utran-lake", "mota-varachha", "varachha-water", "shyam-dham", "simada-naka", "sarthana"],
  },
  {
    id: "brt-23", routeNo: "23", routeKey: "23", serviceType: "BRT",
    origin: "KAMREJ TERMINAL", destination: "SACHIN RAILWAY STATION",
    direction: "bidirectional", category: "brts", note: "North-South Express BRTS", isExpress: true,
    distanceKmExact: 29.4, typicalMinutes: 68, firstBus: "06:15", lastBus: "21:45",
    peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25,
    stopIds: ["kamrej", "pasodara", "sarthana", "kapodara-brts", "amazia", "navin-fluorine", "bhagwati-estate", "bhestan-char-rasta", "bhestan-rly-char-rasta", "unn-patiya", "sachin-gidc", "sachin-rly-stn"],
  },

  // ========================
  // 71 OFFICIAL CITY BUS SERVICES
  // ========================
  { id: "c-01", routeNo: "01", routeKey: "01", serviceType: "City", origin: "ADAJAN GSRTC", destination: "ADAJAN GSRTC", direction: "clockwise", category: "feeder", note: "City Ring (Clockwise)", distanceKmExact: 14.0, typicalMinutes: 42, firstBus: "06:30", lastBus: "22:00", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["adajan-gsrtc", "chowk", "athwa-gate", "parle-point", "adajan-gsrtc"] },
  { id: "c-02", routeNo: "02", routeKey: "02", serviceType: "City", origin: "ADAJAN GSRTC", destination: "ADAJAN GSRTC", direction: "anticlockwise", category: "feeder", note: "City Ring (Anti-Clockwise)", distanceKmExact: 14.0, typicalMinutes: 42, firstBus: "06:30", lastBus: "22:00", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["adajan-gsrtc", "parle-point", "athwa-gate", "chowk", "adajan-gsrtc"] },
  { id: "c-102dr", routeNo: "102DR", routeKey: "102DR", serviceType: "City", origin: "RAILWAY STATION TER", destination: "DD SPORT CIRCLE", direction: "bidirectional", category: "feeder", distanceKmExact: 8.5, typicalMinutes: 28, firstBus: "06:30", lastBus: "22:15", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["railway-station", "chowk", "katargam-brts"] },
  { id: "c-102r", routeNo: "102R", routeKey: "102R", serviceType: "City", origin: "RAILWAY STATION TER", destination: "MOTI VED", direction: "bidirectional", category: "feeder", distanceKmExact: 9.2, typicalMinutes: 30, firstBus: "06:30", lastBus: "22:15", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["railway-station", "katargam-brts", "mota-ved"] },
  { id: "c-103k", routeNo: "103K", routeKey: "103K", serviceType: "City", origin: "LAMBE HANUMAN TEMPLE", destination: "KATHOR GAAM", direction: "bidirectional", category: "feeder", distanceKmExact: 16.5, typicalMinutes: 45, firstBus: "06:30", lastBus: "21:30", peakHeadwayMin: 20, offPeakHeadwayMin: 25, sundayHeadwayMin: 30, stopIds: ["lambe-hanuman", "sarthana", "kathor"] },
  { id: "c-103s", routeNo: "103S", routeKey: "103S", serviceType: "City", origin: "LAMBE HANUMAN TEMPLE", destination: "HARIDARSHAN RESIDENCY", direction: "bidirectional", category: "feeder", distanceKmExact: 11.2, typicalMinutes: 34, firstBus: "06:30", lastBus: "22:00", peakHeadwayMin: 18, offPeakHeadwayMin: 22, sundayHeadwayMin: 25, stopIds: ["lambe-hanuman", "varachha-water", "mota-varachha"] },
  { id: "c-103v", routeNo: "103V", routeKey: "103V", serviceType: "City", origin: "LAMBE HANUMAN TEMPLE", destination: "RAMVATIKA SOCIETY", direction: "bidirectional", category: "feeder", distanceKmExact: 10.4, typicalMinutes: 32, firstBus: "06:30", lastBus: "22:00", peakHeadwayMin: 18, offPeakHeadwayMin: 24, sundayHeadwayMin: 28, stopIds: ["lambe-hanuman", "hirabaug", "mota-varachha"] },
  { id: "c-104", routeNo: "104", routeKey: "104", serviceType: "City", origin: "RAILWAY STATION TER", destination: "VRUKSHLAXMI SOCIETY", direction: "bidirectional", category: "feeder", distanceKmExact: 10.8, typicalMinutes: 34, firstBus: "06:15", lastBus: "22:30", peakHeadwayMin: 12, offPeakHeadwayMin: 16, sundayHeadwayMin: 20, stopIds: ["railway-station", "amazia", "dindoli"] },
  { id: "c-105", routeNo: "105", routeKey: "105", serviceType: "City", origin: "RAILWAY STATION TER", destination: "CHIKU WADI", direction: "bidirectional", category: "feeder", note: "Curbside City Bus to Chiku Wadi Pandesara", distanceKmExact: 11.5, typicalMinutes: 36, firstBus: "06:15", lastBus: "22:30", peakHeadwayMin: 12, offPeakHeadwayMin: 16, sundayHeadwayMin: 20, stopIds: ["railway-station", "majura-gate", "udhana-darwaja", "chiku-wadi"] },
  { id: "c-106r", routeNo: "106R", routeKey: "106R", serviceType: "City", origin: "RAILWAY STATION TER", destination: "ABHVA GAAM", direction: "bidirectional", category: "feeder", distanceKmExact: 17.5, typicalMinutes: 48, firstBus: "06:20", lastBus: "22:15", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["railway-station", "athwa-gate", "parle-point", "svnit", "vesu-vr", "abhva"] },
  { id: "c-106s", routeNo: "106S", routeKey: "106S", serviceType: "City", origin: "RAILWAY STATION TER", destination: "ABHVA GAAM(Saraswati Mahavidhyalay)", direction: "bidirectional", category: "feeder", distanceKmExact: 18.2, typicalMinutes: 50, firstBus: "06:30", lastBus: "21:30", peakHeadwayMin: 20, offPeakHeadwayMin: 25, sundayHeadwayMin: 30, stopIds: ["railway-station", "athwa-gate", "vesu-vr", "abhva"] },
  { id: "c-107j", routeNo: "107J", routeKey: "107J", serviceType: "City", origin: "RAILWAY STATION TER", destination: "VIVEKANAND COLLEGE", direction: "bidirectional", category: "feeder", distanceKmExact: 12.2, typicalMinutes: 36, firstBus: "06:30", lastBus: "22:00", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["railway-station", "chowk", "adajan-gsrtc", "jahangirpura"] },
  { id: "c-107jp", routeNo: "107JP", routeKey: "107JP", serviceType: "City", origin: "RAILWAY STATION TER", destination: "VIVEKANAND COLLEGE", direction: "bidirectional", category: "feeder", note: "Via Palanpur Path", distanceKmExact: 12.8, typicalMinutes: 38, firstBus: "06:30", lastBus: "21:45", peakHeadwayMin: 18, offPeakHeadwayMin: 24, sundayHeadwayMin: 28, stopIds: ["railway-station", "adajan-gsrtc", "palanpur-depot", "jahangirpura"] },
  { id: "c-112", routeNo: "112", routeKey: "112", serviceType: "City", origin: "RAILWAY STATION TER", destination: "KOSAD GAM", direction: "bidirectional", category: "feeder", distanceKmExact: 9.8, typicalMinutes: 32, firstBus: "06:15", lastBus: "22:30", peakHeadwayMin: 12, offPeakHeadwayMin: 16, sundayHeadwayMin: 20, stopIds: ["railway-station", "katargam-brts", "kosad-gam"] },
  { id: "c-116ar", routeNo: "116AR", routeKey: "116AR", serviceType: "City", origin: "RAILWAY STATION TER", destination: "KHAJOD GAM", direction: "bidirectional", category: "feeder", note: "Via Vesu & Diamond Bourse", distanceKmExact: 16.4, typicalMinutes: 46, firstBus: "06:15", lastBus: "22:15", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["railway-station", "majura-gate", "svnit", "vesu-vr", "sdb", "khajod"] },
  { id: "c-116br", routeNo: "116BR", routeKey: "116BR", serviceType: "City", origin: "RAILWAY STATION TER", destination: "KHAJOD GAM (VIA BHIMRAD GAAM)", direction: "bidirectional", category: "feeder", note: "Via Althan & Bhimrad", distanceKmExact: 16.8, typicalMinutes: 48, firstBus: "06:20", lastBus: "22:00", peakHeadwayMin: 16, offPeakHeadwayMin: 22, sundayHeadwayMin: 25, stopIds: ["railway-station", "majura-gate", "althan", "sdb", "khajod"] },
  { id: "c-116r", routeNo: "116R", routeKey: "116R", serviceType: "City", origin: "RAILWAY STATION TER", destination: "KHAJOD GAM", direction: "bidirectional", category: "feeder", distanceKmExact: 16.0, typicalMinutes: 45, firstBus: "06:20", lastBus: "22:00", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["railway-station", "majura-gate", "vesu-gaam", "sdb", "khajod"] },
  { id: "c-117", routeNo: "117", routeKey: "117", serviceType: "City", origin: "RAILWAY STATION TER", destination: "SUMAN JYOT EWS", direction: "bidirectional", category: "feeder", distanceKmExact: 11.4, typicalMinutes: 35, firstBus: "06:25", lastBus: "22:00", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["railway-station", "chowk", "adajan-gsrtc", "palanpur-depot"] },
  { id: "c-117p", routeNo: "117P", routeKey: "117P", serviceType: "City", origin: "RAILWAY STATION TER", destination: "PALANPUR DEPOT", direction: "bidirectional", category: "feeder", distanceKmExact: 11.8, typicalMinutes: 36, firstBus: "06:25", lastBus: "22:00", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["railway-station", "chowk", "adajan-gsrtc", "palanpur-depot"] },
  { id: "c-117s", routeNo: "117S", routeKey: "117S", serviceType: "City", origin: "RAILWAY STATION TER", destination: "PALANPUR DEPOT", direction: "bidirectional", category: "feeder", note: "Alternate Palanpur Alignment", distanceKmExact: 12.1, typicalMinutes: 37, firstBus: "06:30", lastBus: "21:45", peakHeadwayMin: 18, offPeakHeadwayMin: 24, sundayHeadwayMin: 28, stopIds: ["railway-station", "adajan-gsrtc", "pal-rto", "palanpur-depot"] },
  { id: "c-118", routeNo: "118", routeKey: "118", serviceType: "City", origin: "RAILWAY STATION TER", destination: "SAYAN RAILWAY STATION", direction: "bidirectional", category: "express", note: "Inter-suburban Sayan City Link", distanceKmExact: 18.6, typicalMinutes: 50, firstBus: "06:15", lastBus: "21:45", peakHeadwayMin: 18, offPeakHeadwayMin: 24, sundayHeadwayMin: 30, stopIds: ["railway-station", "katargam-brts", "kosad-ews", "sayan"] },
  { id: "c-126r", routeNo: "126R", routeKey: "126R", serviceType: "City", origin: "RAILWAY STATION TER", destination: "SOMESHWAR JUNCTION", direction: "bidirectional", category: "feeder", note: "Serves SVNIT & VNSGU", distanceKmExact: 12.4, typicalMinutes: 36, firstBus: "06:10", lastBus: "22:30", peakHeadwayMin: 12, offPeakHeadwayMin: 16, sundayHeadwayMin: 20, stopIds: ["railway-station", "majura-gate", "athwa-gate", "parle-point", "svnit", "vnsgu", "someshwar"] },
  { id: "c-127j", routeNo: "127J", routeKey: "127J", serviceType: "City", origin: "RAILWAY STATION TER", destination: "RANDER GAAM", direction: "bidirectional", category: "feeder", distanceKmExact: 9.4, typicalMinutes: 30, firstBus: "06:15", lastBus: "22:30", peakHeadwayMin: 12, offPeakHeadwayMin: 16, sundayHeadwayMin: 20, stopIds: ["railway-station", "chowk", "adajan-gsrtc", "rander"] },
  { id: "c-136", routeNo: "136", routeKey: "136", serviceType: "City", origin: "RAILWAY STATION TER", destination: "SURAT AIRPORT", direction: "bidirectional", category: "feeder", note: "City Bus • 40–55 min • ₹15–₹25 fare", distanceKmExact: 16.5, typicalMinutes: 48, firstBus: "05:45", lastBus: "22:45", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 22, advisory: "Curbside City Bus (not median BRTS bay). Allow 45–55 min during Station–Athwa traffic.", stopIds: ["railway-station", "athwa-gate", "parle-point", "svnit", "vesu-vr", "airport"] },
  { id: "c-137j", routeNo: "137J", routeKey: "137J", serviceType: "City", origin: "RAILWAY STATION TER", destination: "KAVI SHREE AMRUT GHAYAL SCHOOL VARIAV", direction: "bidirectional", category: "feeder", distanceKmExact: 12.5, typicalMinutes: 38, firstBus: "06:30", lastBus: "21:30", peakHeadwayMin: 20, offPeakHeadwayMin: 25, sundayHeadwayMin: 30, stopIds: ["railway-station", "rander", "jahangirpura", "variav"] },
  { id: "c-146", routeNo: "146", routeKey: "146", serviceType: "City", origin: "RAILWAY STATION TER", destination: "GAIL INDIA LTD VIP ROAD U", direction: "bidirectional", category: "feeder", distanceKmExact: 14.2, typicalMinutes: 42, firstBus: "06:30", lastBus: "22:00", peakHeadwayMin: 16, offPeakHeadwayMin: 22, sundayHeadwayMin: 25, stopIds: ["railway-station", "majura-gate", "althan", "gail-vip"] },
  { id: "c-147j", routeNo: "147J", routeKey: "147J", serviceType: "City", origin: "LAMBE HANUMAN TEMPLE", destination: "GREEN CITY BHATHA", direction: "bidirectional", category: "feeder", distanceKmExact: 15.8, typicalMinutes: 46, firstBus: "06:30", lastBus: "21:45", peakHeadwayMin: 18, offPeakHeadwayMin: 24, sundayHeadwayMin: 28, stopIds: ["lambe-hanuman", "railway-station", "adajan-gsrtc", "green-city-bhatha"] },
  { id: "c-153r", routeNo: "153R", routeKey: "153R", serviceType: "City", origin: "UMRA HEALTH CENTRE", destination: "KAPODARA", direction: "bidirectional", category: "feeder", distanceKmExact: 12.2, typicalMinutes: 36, firstBus: "06:30", lastBus: "22:00", peakHeadwayMin: 16, offPeakHeadwayMin: 22, sundayHeadwayMin: 25, stopIds: ["umra-health", "athwa-gate", "chowk", "railway-station", "kapodara-brts"] },
  { id: "c-202j", routeNo: "202J", routeKey: "202J", serviceType: "City", origin: "MAKKAIPOOL TERMINAL", destination: "SMC NORTH ZONE", direction: "bidirectional", category: "feeder", distanceKmExact: 7.4, typicalMinutes: 24, firstBus: "06:30", lastBus: "22:00", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["chowk", "railway-station", "katargam-brts"] },
  { id: "c-204", routeNo: "204", routeKey: "204", serviceType: "City", origin: "CHOWK", destination: "RAJ EMPIRE GODADARA", direction: "bidirectional", category: "feeder", distanceKmExact: 10.6, typicalMinutes: 32, firstBus: "06:15", lastBus: "22:15", peakHeadwayMin: 14, offPeakHeadwayMin: 18, sundayHeadwayMin: 22, stopIds: ["chowk", "udhana-darwaja", "dindoli", "godadara"] },
  { id: "c-205g", routeNo: "205G", routeKey: "205G", serviceType: "City", origin: "CHOWK", destination: "GABHENI GAAM", direction: "bidirectional", category: "feeder", distanceKmExact: 16.5, typicalMinutes: 46, firstBus: "06:30", lastBus: "21:30", peakHeadwayMin: 20, offPeakHeadwayMin: 25, sundayHeadwayMin: 30, stopIds: ["chowk", "udhana-darwaja", "unn-estate", "gabheni"] },
  { id: "c-205h", routeNo: "205H", routeKey: "205H", serviceType: "City", origin: "CHOWK", destination: "HOJIWALA INDUSTRIAL ESTATE RD NO 5", direction: "bidirectional", category: "feeder", distanceKmExact: 18.2, typicalMinutes: 50, firstBus: "06:30", lastBus: "21:30", peakHeadwayMin: 20, offPeakHeadwayMin: 25, sundayHeadwayMin: 30, stopIds: ["chowk", "udhana-darwaja", "unn-estate", "sachin-gidc", "hojiwala"] },
  { id: "c-205k", routeNo: "205K", routeKey: "205K", serviceType: "City", origin: "CHOWK", destination: "LAJPORE JAIL", direction: "bidirectional", category: "feeder", distanceKmExact: 17.5, typicalMinutes: 48, firstBus: "06:30", lastBus: "21:30", peakHeadwayMin: 20, offPeakHeadwayMin: 25, sundayHeadwayMin: 30, stopIds: ["chowk", "udhana-darwaja", "pandesara-gidc", "sachin-gidc", "lajpore"] },
  { id: "c-205s", routeNo: "205S", routeKey: "205S", serviceType: "City", origin: "CHOWK", destination: "SACHIN RAILWAY STATION", direction: "bidirectional", category: "feeder", distanceKmExact: 16.8, typicalMinutes: 46, firstBus: "06:30", lastBus: "21:45", peakHeadwayMin: 18, offPeakHeadwayMin: 24, sundayHeadwayMin: 28, stopIds: ["chowk", "udhana-darwaja", "sachin-gidc", "sachin-rly-stn"] },
  { id: "c-206", routeNo: "206", routeKey: "206", serviceType: "City", origin: "CHOWK", destination: "BHIMPORE", direction: "bidirectional", category: "feeder", distanceKmExact: 17.6, typicalMinutes: 48, firstBus: "06:20", lastBus: "22:00", peakHeadwayMin: 16, offPeakHeadwayMin: 22, sundayHeadwayMin: 25, stopIds: ["chowk", "athwa-gate", "parle-point", "svnit", "airport", "bhimpore"] },
  { id: "c-207e", routeNo: "207E", routeKey: "207E", serviceType: "City", origin: "CHOWK", destination: "VAISHNODEVI SKY U", direction: "bidirectional", category: "feeder", distanceKmExact: 10.5, typicalMinutes: 32, firstBus: "06:30", lastBus: "22:00", peakHeadwayMin: 16, offPeakHeadwayMin: 22, sundayHeadwayMin: 25, stopIds: ["chowk", "adajan-gsrtc", "jahangirpura"] },
  { id: "c-207s", routeNo: "207S", routeKey: "207S", serviceType: "City", origin: "CHOWK", destination: "JANKI RESIDENCY U", direction: "bidirectional", category: "feeder", distanceKmExact: 10.8, typicalMinutes: 33, firstBus: "06:30", lastBus: "22:00", peakHeadwayMin: 18, offPeakHeadwayMin: 24, sundayHeadwayMin: 28, stopIds: ["chowk", "adajan-gsrtc", "jahangirpura"] },
  { id: "c-209j", routeNo: "209J", routeKey: "209J", serviceType: "City", origin: "DR S.P MUKHER BRID", destination: "VRUKSHLAXMI SOCIETY", direction: "bidirectional", category: "feeder", distanceKmExact: 11.4, typicalMinutes: 35, firstBus: "06:30", lastBus: "22:00", peakHeadwayMin: 16, offPeakHeadwayMin: 22, sundayHeadwayMin: 25, stopIds: ["chowk", "amazia", "dindoli"] },
  { id: "c-212j", routeNo: "212J", routeKey: "212J", serviceType: "City", origin: "MAKKAIPOOL TERMINAL", destination: "VARIAV GAAM", direction: "bidirectional", category: "feeder", distanceKmExact: 11.8, typicalMinutes: 36, firstBus: "06:30", lastBus: "21:45", peakHeadwayMin: 18, offPeakHeadwayMin: 24, sundayHeadwayMin: 28, stopIds: ["chowk", "katargam-brts", "kosad-gam", "variav"] },
  { id: "c-213", routeNo: "213", routeKey: "213", serviceType: "City", origin: "DR S.P MUKHER BRID", destination: "PURUSHOTTAM NAGAR", direction: "bidirectional", category: "feeder", distanceKmExact: 9.5, typicalMinutes: 30, firstBus: "06:30", lastBus: "21:45", peakHeadwayMin: 18, offPeakHeadwayMin: 24, sundayHeadwayMin: 28, stopIds: ["chowk", "adajan-gsrtc", "palanpur-depot"] },
  { id: "c-216k", routeNo: "216K", routeKey: "216K", serviceType: "City", origin: "CHOWK", destination: "DUMAS LANGAR", direction: "bidirectional", category: "feeder", note: "Coastal Weekend & Daily Route", distanceKmExact: 19.2, typicalMinutes: 52, firstBus: "06:20", lastBus: "21:45", peakHeadwayMin: 16, offPeakHeadwayMin: 22, sundayHeadwayMin: 20, stopIds: ["chowk", "athwa-gate", "vesu-vr", "airport", "dumas-langar"] },
  { id: "c-217", routeNo: "217", routeKey: "217", serviceType: "City", origin: "MAKKAI POOL U", destination: "BHESAN GAAM", direction: "bidirectional", category: "feeder", distanceKmExact: 12.6, typicalMinutes: 36, firstBus: "06:30", lastBus: "21:45", peakHeadwayMin: 18, offPeakHeadwayMin: 24, sundayHeadwayMin: 28, stopIds: ["chowk", "adajan-gsrtc", "pal-rto", "bhesan"] },
  { id: "c-217m", routeNo: "217M", routeKey: "217M", serviceType: "City", origin: "MAKKAI POOL U", destination: "BHESAN GAAM", direction: "bidirectional", category: "feeder", note: "Morning/Midday Variant", distanceKmExact: 12.8, typicalMinutes: 37, firstBus: "06:30", lastBus: "21:30", peakHeadwayMin: 20, offPeakHeadwayMin: 26, sundayHeadwayMin: 30, stopIds: ["chowk", "adajan-gsrtc", "pal-rto", "bhesan"] },
  { id: "c-226j", routeNo: "226J", routeKey: "226J", serviceType: "City", origin: "KOSAD GAM", destination: "V.N.S.G. UNIVERSITY", direction: "bidirectional", category: "feeder", distanceKmExact: 16.5, typicalMinutes: 46, firstBus: "06:20", lastBus: "22:00", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["kosad-gam", "railway-station", "majura-gate", "vnsgu"] },
  { id: "c-254", routeNo: "254", routeKey: "254", serviceType: "City", origin: "SUMAN DARSHAN", destination: "MANGAL PANDEY HALL GODADARA", direction: "bidirectional", category: "feeder", distanceKmExact: 12.2, typicalMinutes: 36, firstBus: "06:20", lastBus: "22:00", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["katargam-brts", "railway-station", "dindoli", "godadara"] },
  { id: "c-302", routeNo: "302", routeKey: "302", serviceType: "City", origin: "KHARWARNAGAR BRT", destination: "DABHOLI GAAM APPROACH", direction: "bidirectional", category: "express", distanceKmExact: 11.6, typicalMinutes: 34, firstBus: "06:30", lastBus: "22:00", peakHeadwayMin: 16, offPeakHeadwayMin: 22, sundayHeadwayMin: 25, stopIds: ["kharwarnagar", "katargam-brts", "dabholi"] },
  { id: "c-302v", routeNo: "302V", routeKey: "302V", serviceType: "City", origin: "KHARWARNAGAR BRT", destination: "MOTI VED", direction: "bidirectional", category: "express", distanceKmExact: 12.1, typicalMinutes: 36, firstBus: "06:30", lastBus: "21:45", peakHeadwayMin: 18, offPeakHeadwayMin: 24, sundayHeadwayMin: 28, stopIds: ["kharwarnagar", "katargam-brts", "mota-ved"] },
  { id: "c-305", routeNo: "305", routeKey: "305", serviceType: "City", origin: "KHARWAR NAGAR", destination: "UNN INDUSTRIAL ESTATE", direction: "bidirectional", category: "express", distanceKmExact: 11.4, typicalMinutes: 34, firstBus: "06:20", lastBus: "22:15", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["kharwarnagar", "udhana-darwaja", "pandesara-gidc", "unn-estate"] },
  { id: "c-315", routeNo: "315", routeKey: "315", serviceType: "City", origin: "KHARWAR NAGAR", destination: "BHESTAN GARDEN", direction: "bidirectional", category: "express", distanceKmExact: 9.8, typicalMinutes: 30, firstBus: "06:20", lastBus: "22:15", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["kharwarnagar", "udhana-darwaja", "bhestan-garden"] },
  { id: "c-315b", routeNo: "315B", routeKey: "315B", serviceType: "City", origin: "KHARWARNAGAR BRT", destination: "VINDESHWAR MAHADEV TEMPLE", direction: "bidirectional", category: "express", distanceKmExact: 10.2, typicalMinutes: 31, firstBus: "06:30", lastBus: "21:45", peakHeadwayMin: 18, offPeakHeadwayMin: 24, sundayHeadwayMin: 28, stopIds: ["kharwarnagar", "udhana-darwaja", "bhestan-garden"] },
  { id: "c-315g", routeNo: "315G", routeKey: "315G", serviceType: "City", origin: "KHARWAR NAGAR", destination: "BHESTAN GARDEN", direction: "bidirectional", category: "express", note: "Via GIDC Path", distanceKmExact: 10.4, typicalMinutes: 32, firstBus: "06:30", lastBus: "21:45", peakHeadwayMin: 18, offPeakHeadwayMin: 24, sundayHeadwayMin: 28, stopIds: ["kharwarnagar", "pandesara-gidc", "bhestan-garden"] },
  { id: "c-402", routeNo: "402", routeKey: "402", serviceType: "City", origin: "MAGOB GAM", destination: "UTRAN RAILWAY STATION", direction: "bidirectional", category: "express", distanceKmExact: 10.6, typicalMinutes: 32, firstBus: "06:20", lastBus: "22:00", peakHeadwayMin: 16, offPeakHeadwayMin: 22, sundayHeadwayMin: 25, stopIds: ["magob", "kapodara-brts", "utran-rob", "utran-rly"] },
  { id: "c-403", routeNo: "403", routeKey: "403", serviceType: "City", origin: "SMC WARD OFFICE LIMBAYAT", destination: "SANKALP RESIDENCY", direction: "bidirectional", category: "express", distanceKmExact: 10.8, typicalMinutes: 32, firstBus: "06:25", lastBus: "22:00", peakHeadwayMin: 16, offPeakHeadwayMin: 22, sundayHeadwayMin: 25, stopIds: ["limbayat", "amazia", "sarthana"] },
  { id: "c-410a", routeNo: "410A", routeKey: "410A", serviceType: "City", origin: "UTRAN LAKE GARDEN", destination: "UTRAN LAKE GARDEN", direction: "clockwise", category: "express", note: "Utran–Varachha Loop (Clockwise)", distanceKmExact: 15.2, typicalMinutes: 42, firstBus: "06:15", lastBus: "22:15", peakHeadwayMin: 14, offPeakHeadwayMin: 18, sundayHeadwayMin: 22, stopIds: ["utran-lake", "mota-varachha", "mini-bazaar", "utran-rly", "utran-lake"] },
  { id: "c-410c", routeNo: "410C", routeKey: "410C", serviceType: "City", origin: "UTRAN LAKE GARDEN", destination: "UTRAN LAKE GARDEN", direction: "anticlockwise", category: "express", note: "Utran–Varachha Loop (Anti-Clockwise)", distanceKmExact: 15.2, typicalMinutes: 42, firstBus: "06:15", lastBus: "22:15", peakHeadwayMin: 14, offPeakHeadwayMin: 18, sundayHeadwayMin: 22, stopIds: ["utran-lake", "utran-rly", "mini-bazaar", "mota-varachha", "utran-lake"] },
  { id: "c-413", routeNo: "413", routeKey: "413", serviceType: "City", origin: "SMC WARD OFFICE LIMBAYAT", destination: "SARTHANA NATURE PARK BRT", direction: "bidirectional", category: "express", distanceKmExact: 11.4, typicalMinutes: 34, firstBus: "06:20", lastBus: "22:00", peakHeadwayMin: 16, offPeakHeadwayMin: 22, sundayHeadwayMin: 25, stopIds: ["limbayat", "amazia", "kapodara-brts", "sarthana"] },
  { id: "c-504", routeNo: "504", routeKey: "504", serviceType: "City", origin: "AMEZIA AMUZEMENT PARK", destination: "BHESTAN GARDEN", direction: "bidirectional", category: "express", distanceKmExact: 10.6, typicalMinutes: 32, firstBus: "06:20", lastBus: "22:00", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["amazia", "kharwarnagar", "bhestan-garden"] },
  { id: "c-504s", routeNo: "504S", routeKey: "504S", serviceType: "City", origin: "AMEZIA AMUZEMENT PARK", destination: "BHESTAN GARDEN", direction: "bidirectional", category: "express", note: "Shuttle Variant", distanceKmExact: 10.8, typicalMinutes: 33, firstBus: "06:30", lastBus: "21:45", peakHeadwayMin: 18, offPeakHeadwayMin: 24, sundayHeadwayMin: 28, stopIds: ["amazia", "kharwarnagar", "bhestan-garden"] },
  { id: "c-505", routeNo: "505", routeKey: "505", serviceType: "City", origin: "BAMROLI", destination: "BUDIYA GAAM U", direction: "bidirectional", category: "express", distanceKmExact: 9.8, typicalMinutes: 30, firstBus: "06:30", lastBus: "21:30", peakHeadwayMin: 20, offPeakHeadwayMin: 26, sundayHeadwayMin: 30, stopIds: ["bamroli", "bhestan-garden", "budiya"] },
  { id: "c-505c", routeNo: "505C", routeKey: "505C", serviceType: "City", origin: "CHIKU WADI", destination: "BUDIYA GAAM U", direction: "bidirectional", category: "express", distanceKmExact: 9.2, typicalMinutes: 28, firstBus: "06:30", lastBus: "21:30", peakHeadwayMin: 20, offPeakHeadwayMin: 26, sundayHeadwayMin: 30, stopIds: ["chiku-wadi", "bhestan-garden", "budiya"] },
  { id: "c-506", routeNo: "506", routeKey: "506", serviceType: "City", origin: "SUNRISE VIDYALAY DINDOLI", destination: "VESU GAAM", direction: "bidirectional", category: "express", distanceKmExact: 13.8, typicalMinutes: 40, firstBus: "06:20", lastBus: "22:00", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["dindoli", "althan", "vesu-gaam"] },
  { id: "c-506d", routeNo: "506D", routeKey: "506D", serviceType: "City", origin: "DINDOLI FIRE STATION", destination: "VESU GAAM", direction: "bidirectional", category: "express", distanceKmExact: 13.4, typicalMinutes: 39, firstBus: "06:25", lastBus: "21:45", peakHeadwayMin: 18, offPeakHeadwayMin: 24, sundayHeadwayMin: 28, stopIds: ["dindoli", "althan", "vesu-gaam"] },
  { id: "c-658b", routeNo: "658B", routeKey: "658B", serviceType: "City", origin: "ADAJAN G.S.R.T.C.", destination: "ONGC ROAD JUNCTION", direction: "bidirectional", category: "express", note: "Hazira Industrial Highway Corridor", distanceKmExact: 17.5, typicalMinutes: 46, firstBus: "06:15", lastBus: "21:45", peakHeadwayMin: 18, offPeakHeadwayMin: 24, sundayHeadwayMin: 30, stopIds: ["adajan-gsrtc", "pal-rto", "ongc-hazira"] },
  { id: "c-706", routeNo: "706", routeKey: "706", serviceType: "City", origin: "ISKCON CIRCLE", destination: "V.N.S.G. UNIVERSITY", direction: "bidirectional", category: "express", distanceKmExact: 14.2, typicalMinutes: 40, firstBus: "06:15", lastBus: "22:15", peakHeadwayMin: 14, offPeakHeadwayMin: 18, sundayHeadwayMin: 22, stopIds: ["iskcon-circle", "jahangirpura", "adajan-gsrtc", "pal-rto", "svnit", "vnsgu"] },
  { id: "c-716", routeNo: "716", routeKey: "716", serviceType: "City", origin: "SAI PUJAN RESIDENCY", destination: "GAIL INDIA LTD VIP ROAD U", direction: "bidirectional", category: "express", distanceKmExact: 15.6, typicalMinutes: 44, firstBus: "06:20", lastBus: "22:00", peakHeadwayMin: 16, offPeakHeadwayMin: 22, sundayHeadwayMin: 25, stopIds: ["jahangirpura", "adajan-gsrtc", "pal-rto", "vesu-vr", "gail-vip"] },
  { id: "c-903", routeNo: "903", routeKey: "903", serviceType: "City", origin: "SHREE GYANJYOT VIDHYALAY", destination: "SATYAM RESIDENCY PUNA GAAM", direction: "bidirectional", category: "express", distanceKmExact: 10.5, typicalMinutes: 32, firstBus: "06:30", lastBus: "21:45", peakHeadwayMin: 18, offPeakHeadwayMin: 24, sundayHeadwayMin: 28, stopIds: ["sarthana", "puna-khajuriya", "puna-satyam"] },
  { id: "c-903b", routeNo: "903B", routeKey: "903B", serviceType: "City", origin: "BHADA GAM APPROACH", destination: "SATYAM RESIDENCY PUNA GAAM", direction: "bidirectional", category: "express", distanceKmExact: 11.2, typicalMinutes: 34, firstBus: "06:30", lastBus: "21:30", peakHeadwayMin: 20, offPeakHeadwayMin: 26, sundayHeadwayMin: 30, stopIds: ["bhada", "puna-satyam"] },
  { id: "c-903v", routeNo: "903V", routeKey: "903V", serviceType: "City", origin: "SWAMI NARAYAN MISSION - VALAK GAM", destination: "SATYAM RESIDENCY PUNA GAAM", direction: "bidirectional", category: "express", distanceKmExact: 11.8, typicalMinutes: 35, firstBus: "06:30", lastBus: "21:30", peakHeadwayMin: 20, offPeakHeadwayMin: 26, sundayHeadwayMin: 30, stopIds: ["valak", "sarthana", "puna-satyam"] },

  // SURAT DIAMOND BOURSE (SDB) HIGH-DEMAND CITY LINKS
  { id: "c-sdb1", routeNo: "SDB-1", routeKey: "SDB-1", serviceType: "City", origin: "KATARGAM BRT", destination: "SURAT DIAMOND BOURSE", direction: "bidirectional", category: "express", isExpress: true, note: "Diamond Bourse Direct Link", distanceKmExact: 18.4, typicalMinutes: 46, firstBus: "06:30", lastBus: "21:30", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["katargam-brts", "gajera-circle", "railway-station", "majura-gate", "vesu-vr", "sdb"] },
  { id: "c-sdb2", routeNo: "SDB-2", routeKey: "SDB-2", serviceType: "City", origin: "MANGADH CHOWK", destination: "SURAT DIAMOND BOURSE", direction: "bidirectional", category: "express", isExpress: true, note: "Varachha ↔ Diamond Bourse", distanceKmExact: 16.9, typicalMinutes: 44, firstBus: "06:30", lastBus: "21:30", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["mini-bazaar", "hirabaug", "amazia", "althan", "sdb"] },
  { id: "c-sdb3", routeNo: "SDB-3", routeKey: "SDB-3", serviceType: "City", origin: "SANJEEVKUMAR AUDITORIUM", destination: "SURAT DIAMOND BOURSE", direction: "bidirectional", category: "express", isExpress: true, note: "Pal–Adajan ↔ Diamond Bourse", distanceKmExact: 13.6, typicalMinutes: 36, firstBus: "06:30", lastBus: "21:30", peakHeadwayMin: 15, offPeakHeadwayMin: 20, sundayHeadwayMin: 25, stopIds: ["sanjeev-kumar", "anuvrat-dwar", "vesu-vr", "sdb"] },
];

// Alias mapping so legacy route params never break
const ROUTE_ALIASES: Record<string, string> = {
  "17": "17A",
  "17e": "17A",
  "102": "102R",
  "103": "103K",
  "106": "106R",
  "107": "107J",
  "116a": "116AR",
  "116b": "116BR",
  "126": "126R",
  "127": "127J",
  "137": "137J",
  "147": "147J",
  "153": "153R",
  "202": "202J",
  "205": "205G",
  "207": "207E",
  "209": "209J",
  "212": "212J",
  "216": "216K",
  "226": "226J",
  "410": "410A",
  "410-cw": "410A",
  "410-acw": "410C",
  "658": "658B",
};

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
  const aliased = ROUTE_ALIASES[clean] ?? clean;
  return (
    SURAT_BRTS_ROUTES.find((r) => r.routeKey.toLowerCase() === aliased.toLowerCase()) ??
    SURAT_BRTS_ROUTES.find((r) => r.routeNo.toLowerCase() === aliased.toLowerCase()) ??
    SURAT_BRTS_ROUTES.find((r) => r.routeKey.toLowerCase() === clean) ??
    null
  );
}

export function findReverseLoopRoute(route: BrtsRoute): BrtsRoute | null {
  if (route.routeKey === "01") return findRouteByParam("02");
  if (route.routeKey === "02") return findRouteByParam("01");
  if (route.routeKey === "15AA") return findRouteByParam("15CC");
  if (route.routeKey === "15CC") return findRouteByParam("15AA");
  if (route.routeKey === "410A") return findRouteByParam("410C");
  if (route.routeKey === "410C") return findRouteByParam("410A");
  return null;
}

export function findRoutesBetweenStops(fromStopId: string, toStopId: string): BrtsRoute[] {
  if (!fromStopId || !toStopId || fromStopId === toStopId) return [];
  const exact = SURAT_BRTS_ROUTES.filter(
    (r) => r.stopIds.includes(fromStopId) && r.stopIds.includes(toStopId)
  );
  if (exact.length > 0) {
    // Prioritize dedicated BRT services first, then direct City services
    return [...exact].sort((a, b) => (a.serviceType === "BRT" ? 0 : 1) - (b.serviceType === "BRT" ? 0 : 1));
  }
  return [];
}

export type TransferOption = {
  leg1: BrtsRoute;
  leg2: BrtsRoute;
  viaStop: SuratStop;
  totalMinutes: number;
};

/**
 * Multi-leg 1-transfer planner when no direct single bus serves both stops.
 */
export function findJourneyOptions(
  fromStopId: string,
  toStopId: string
): { directRoutes: BrtsRoute[]; transfers: TransferOption[] } {
  if (!fromStopId || !toStopId || fromStopId === toStopId) {
    return { directRoutes: [], transfers: [] };
  }
  const directRoutes = findRoutesBetweenStops(fromStopId, toStopId);
  if (directRoutes.length > 0) {
    return { directRoutes, transfers: [] };
  }

  const fromRoutes = SURAT_BRTS_ROUTES.filter((r) => r.stopIds.includes(fromStopId));
  const toRoutes = SURAT_BRTS_ROUTES.filter((r) => r.stopIds.includes(toStopId));
  const transfers: TransferOption[] = [];
  const seenPairs = new Set<string>();

  for (const r1 of fromRoutes) {
    for (const r2 of toRoutes) {
      if (r1.id === r2.id) continue;
      const pairKey = `${r1.routeKey}-${r2.routeKey}`;
      if (seenPairs.has(pairKey)) continue;

      const commonId = r1.stopIds.find(
        (id) => id !== fromStopId && id !== toStopId && r2.stopIds.includes(id)
      );
      if (!commonId) continue;
      const viaStop = STOP_MAP.get(commonId);
      if (!viaStop) continue;

      seenPairs.add(pairKey);
      const fromS = STOP_MAP.get(fromStopId);
      const toS = STOP_MAP.get(toStopId);
      const estKm =
        fromS && toS
          ? distanceKm(fromS.lat, fromS.lng, viaStop.lat, viaStop.lng) +
            distanceKm(viaStop.lat, viaStop.lng, toS.lat, toS.lng)
          : 10;
      transfers.push({
        leg1: r1,
        leg2: r2,
        viaStop,
        totalMinutes: Math.max(18, Math.round(estKm * 2.8 + 8)),
      });
    }
  }

  transfers.sort((a, b) => a.totalMinutes - b.totalMinutes);
  return { directRoutes: [], transfers: transfers.slice(0, 4) };
}

/**
 * Accurate 2026 Surat Sitilink Stage Fares + 20% App Discount + Shared Auto vs Private Cab benchmark
 */
export function estimateTripDetails(km: number): {
  km: number;
  busFareInr: number;
  appDiscountFareInr: number;
  dailyPassInr: number;
  sharedAutoMinInr: number;
  sharedAutoMaxInr: number;
  privateAutoInr: number;
  savedVsSharedAutoInr: number;
  savedVsPrivatePercent: number;
  savedVsPrivateInr: number;
  estimatedMinutes: number;
} {
  const safeKm = Math.max(1.2, km);
  // Verified 2026 Surat Sitilink stage slabs: ₹5 (<2km), ₹10 (2-5km), ₹15 (5-8km), ₹20 (8-15km), ₹25 (>15km)
  const busFareInr =
    safeKm < 2 ? 5 : safeKm < 5 ? 10 : safeKm < 8 ? 15 : safeKm < 15 ? 20 : 25;
  const appDiscountFareInr = Math.max(4, Math.round(busFareInr * 0.8));
  const dailyPassInr = 40;
  // Surat shared CNG autos run fixed corridors for ₹10–₹25+ per seat
  const sharedAutoMinInr = safeKm < 5 ? 10 : safeKm < 10 ? 15 : 20;
  const sharedAutoMaxInr = safeKm < 5 ? 15 : safeKm < 10 ? 25 : 30;
  const privateAutoInr = Math.max(30, Math.round(25 + safeKm * 13));
  const savedVsSharedAutoInr = Math.max(0, sharedAutoMaxInr - appDiscountFareInr);
  const savedVsPrivateInr = Math.max(0, privateAutoInr - appDiscountFareInr);
  const savedVsPrivatePercent = Math.round((savedVsPrivateInr / privateAutoInr) * 100);
  // Typical Surat urban speed ~21 km/h (~2.8 min/km + 3 min dwell)
  const estimatedMinutes = Math.max(6, Math.round(safeKm * 2.8 + 3));

  return {
    km: safeKm,
    busFareInr,
    appDiscountFareInr,
    dailyPassInr,
    sharedAutoMinInr,
    sharedAutoMaxInr,
    privateAutoInr,
    savedVsSharedAutoInr,
    savedVsPrivatePercent,
    savedVsPrivateInr,
    estimatedMinutes,
  };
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

export function getNearestStops(
  lat: number,
  lng: number,
  count = 3
): { stop: SuratStop; km: number; meters: number; walkMin: number }[] {
  return SURAT_STOPS.map((stop) => {
    const km = distanceKm(lat, lng, stop.lat, stop.lng);
    const meters = Math.round(km * 1000);
    return {
      stop,
      km,
      meters,
      walkMin: Math.max(1, Math.round(meters / 75)),
    };
  })
    .sort((a, b) => a.km - b.km)
    .slice(0, count);
}

export function getNearestStop(lat: number, lng: number): { stop: SuratStop; km: number } {
  const [first] = getNearestStops(lat, lng, 1);
  return { stop: first.stop, km: first.km };
}

/**
 * Computes bus progress along an ordered stop sequence, remaining route-segment distance
 * (sum of ordered segments from nearest stop to target stop, not raw straight-line),
 * and detects if the bus is off-route (> 1.5 km from any stop on the corridor).
 */
export function getRouteProgressAlongStops(
  busLat: number,
  busLng: number,
  stops: { id: string; name: string; lat: number; lng: number }[],
  selectedStopId: string
): {
  nearestIndex: number;
  nextIndex: number;
  selectedIndex: number;
  remainingKm: number;
  progressPercent: number;
  isOffRoute: boolean;
  distanceToNearestKm: number;
} {
  if (stops.length === 0) {
    return {
      nearestIndex: 0,
      nextIndex: 0,
      selectedIndex: 0,
      remainingKm: 0,
      progressPercent: 0,
      isOffRoute: true,
      distanceToNearestKm: Infinity,
    };
  }

  let nearestIndex = 0;
  let minKm = distanceKm(busLat, busLng, stops[0].lat, stops[0].lng);
  for (let i = 1; i < stops.length; i++) {
    const d = distanceKm(busLat, busLng, stops[i].lat, stops[i].lng);
    if (d < minKm) {
      minKm = d;
      nearestIndex = i;
    }
  }

  const nextIndex = Math.min(stops.length - 1, nearestIndex + 1);
  const selIdx = stops.findIndex((s) => s.id === selectedStopId);
  const selectedIndex = selIdx >= 0 ? selIdx : stops.length - 1;

  let remainingKm = 0;
  if (selectedIndex > nearestIndex) {
    for (let i = nearestIndex; i < selectedIndex; i++) {
      remainingKm += distanceKm(
        stops[i].lat,
        stops[i].lng,
        stops[i + 1].lat,
        stops[i + 1].lng
      );
    }
  } else if (selectedIndex === nearestIndex) {
    remainingKm = minKm;
  }

  const progressPercent =
    stops.length > 1 ? Math.round((nearestIndex / (stops.length - 1)) * 100) : 0;

  return {
    nearestIndex,
    nextIndex,
    selectedIndex,
    remainingKm,
    progressPercent,
    isOffRoute: minKm > 1.5,
    distanceToNearestKm: minKm,
  };
}

export function estimateEtaMinutes(
  busLat: number,
  busLng: number,
  stop: { lat: number; lng: number },
  speedKmh?: number | null
): { minutes: number; km: number; stopsAway: number } {
  const km = distanceKm(busLat, busLng, stop.lat, stop.lng);
  const effectiveSpeed = speedKmh && speedKmh > 6 ? Math.min(45, speedKmh) : 22;
  const minutes = Math.max(1, Math.round((km / effectiveSpeed) * 60));
  const stopsAway = Math.max(0, Math.round(km / 0.85));
  return { minutes, km, stopsAway };
}

function parseHmToMins(hm: string): number {
  const [h, m] = hm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

/**
 * Computes current service window (Peak / Off-Peak / Sunday / After Hours) & next 3 scheduled departures
 * in IST (UTC+05:30) so riders ALWAYS have dependable arrival guidance even without live GPS.
 */
export function getScheduleStatus(
  route: BrtsRoute,
  nowMs: number
): {
  isOperating: boolean;
  periodLabel: "Peak Hours" | "Off-Peak" | "Sunday Service" | "Service Ended";
  currentHeadwayMin: number;
  nextInMins: number[];
  operatingWindow: string;
} {
  // Convert to IST reliably without browser locale quirks
  const istMs = nowMs + 5.5 * 60 * 60 * 1000;
  const istDate = new Date(istMs);
  const day = istDate.getUTCDay(); // 0 = Sunday
  const minsOfDay = istDate.getUTCHours() * 60 + istDate.getUTCMinutes();

  const firstMins = parseHmToMins(route.firstBus);
  const lastMins = parseHmToMins(route.lastBus);
  const isOperating = minsOfDay >= firstMins && minsOfDay <= lastMins;

  const isSunday = day === 0;
  const isPeak =
    !isSunday &&
    ((minsOfDay >= 8 * 60 && minsOfDay <= 11 * 60 + 30) ||
      (minsOfDay >= 17 * 60 && minsOfDay <= 20 * 60 + 30));

  const currentHeadwayMin = isSunday
    ? route.sundayHeadwayMin
    : isPeak
      ? route.peakHeadwayMin
      : route.offPeakHeadwayMin;

  const periodLabel = !isOperating
    ? "Service Ended"
    : isSunday
      ? "Sunday Service"
      : isPeak
        ? "Peak Hours"
        : "Off-Peak";

  const nextInMins: number[] = [];
  if (isOperating) {
    const elapsed = minsOfDay - firstMins;
    const rem = elapsed % currentHeadwayMin;
    const firstWait = rem === 0 ? 1 : currentHeadwayMin - rem;
    nextInMins.push(firstWait, firstWait + currentHeadwayMin, firstWait + currentHeadwayMin * 2);
  }

  return {
    isOperating,
    periodLabel,
    currentHeadwayMin,
    nextInMins,
    operatingWindow: `${route.firstBus} – ${route.lastBus}`,
  };
}
