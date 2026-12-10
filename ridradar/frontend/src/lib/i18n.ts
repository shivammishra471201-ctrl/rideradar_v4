export type Lang = "en" | "gu" | "hi";

const LANG_KEY = "trackourbus_lang_v1";

export function getSavedLang(): Lang {
  if (typeof window === "undefined") return "en";
  try {
    const v = window.localStorage.getItem(LANG_KEY);
    if (v === "en" || v === "gu" || v === "hi") return v;
  } catch {
    // ignore
  }
  return "en";
}

export function saveLang(lang: Lang) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LANG_KEY, lang);
  } catch {
    // ignore
  }
}

export const COPY: Record<
  Lang,
  {
    navHome: string;
    navRoutes: string;
    navAlerts: string;
    navMore: string;
    statusLive: string;
    statusScheduled: string;
    statusDelayed: string;
    statusChecking: string;
    searchPlaceholder: string;
    nearestStop: string;
    nearMe: string;
    chooseStop: string;
    mySavedBuses: string;
    noSavedBuses: string;
    arrivesIn: string;
    min: string;
    stopsAway: string;
    updatedAgo: string;
    scheduleFallback: string;
    offlineTimetable: string;
    alertMe: string;
    alertSetPrefix: string;
    shareMyBus: string;
    emergencyCall: string;
    liveTrackingBadge: string;
    scheduledBadge: string;
    showMap: string;
    hideMap: string;
    save: string;
    saved: string;
    towards: string;
  }
> = {
  en: {
    navHome: "Track",
    navRoutes: "Routes",
    navAlerts: "Alerts",
    navMore: "Help & More",
    statusLive: "Live GPS",
    statusScheduled: "On Schedule",
    statusDelayed: "Delayed",
    statusChecking: "Syncing",
    searchPlaceholder: "Search bus #, stop, or landmark (e.g. 12, SDB-1, SVNIT)",
    nearestStop: "Your Stop",
    nearMe: "Near me",
    chooseStop: "Choose a Surat BRTS or City stop below",
    mySavedBuses: "Saved routes",
    noSavedBuses: "Star any bus route for instant 1-tap tracking here.",
    arrivesIn: "arrives in",
    min: "min",
    stopsAway: "stops away",
    updatedAgo: "updated",
    scheduleFallback: "Showing official Sitilink scheduled headway.",
    offlineTimetable: "Offline mode — saved routes and full 85-bus timetable are ready.",
    alertMe: "Set Alert",
    alertSetPrefix: "Reminder set for",
    shareMyBus: "Share route",
    emergencyCall: "Safety Helpline (112)",
    liveTrackingBadge: "Live GPS",
    scheduledBadge: "Timetable",
    showMap: "Show map",
    hideMap: "Hide map",
    save: "Save",
    saved: "Saved",
    towards: "Towards",
  },
  gu: {
    navHome: "ટ્રેક",
    navRoutes: "રૂટ્સ",
    navAlerts: "અલર્ટ",
    navMore: "મદદ અને વધુ",
    statusLive: "લાઇવ GPS",
    statusScheduled: "સમયપત્રક મુજબ",
    statusDelayed: "વિલંબિત",
    statusChecking: "અપડેટ થાય છે",
    searchPlaceholder: "બસ નંબર, સ્ટોપ અથવા વિસ્તાર શોધો (દા.ત. 12, SDB-1, SVNIT)",
    nearestStop: "તમારું સ્ટોપ",
    nearMe: "મારી નજીક",
    chooseStop: "નીચેથી સુરત BRTS અથવા સિટી બસ સ્ટોપ પસંદ કરો",
    mySavedBuses: "સેવ કરેલા રૂટ્સ",
    noSavedBuses: "ઝડપી એક્સેસ માટે કોઈપણ બસ રૂટને સ્ટાર કરો.",
    arrivesIn: "આવશે",
    min: "મિનિટ",
    stopsAway: "સ્ટોપ દૂર",
    updatedAgo: "અપડેટ",
    scheduleFallback: "અધિકૃત સિટીલિંક ટાઇમટેબલ મુજબ સમય.",
    offlineTimetable: "ઓફલાઇન મોડ — 85 બસ રૂટનું ટાઇમટેબલ ઉપલબ્ધ છે.",
    alertMe: "અલર્ટ લગાવો",
    alertSetPrefix: "રિમાઇન્ડર સેટ:",
    shareMyBus: "રૂટ શેર કરો",
    emergencyCall: "ઇમરજન્સી હેલ્પલાઇન (112)",
    liveTrackingBadge: "લાઇવ GPS",
    scheduledBadge: "ટાઇમટેબલ",
    showMap: "નકશો જુઓ",
    hideMap: "નકશો છુપાવો",
    save: "સેવ",
    saved: "સેવ્ડ",
    towards: "તરફ",
  },
  hi: {
    navHome: "ट्रैक",
    navRoutes: "रूट्स",
    navAlerts: "अलर्ट",
    navMore: "मदद और अधिक",
    statusLive: "लाइव GPS",
    statusScheduled: "समय के अनुसार",
    statusDelayed: "देरी से",
    statusChecking: "अपडेट हो रहा है",
    searchPlaceholder: "बस नंबर, स्टॉप या जगह खोजें (जैसे 12, SDB-1, SVNIT)",
    nearestStop: "आपका स्टॉप",
    nearMe: "मेरे पास",
    chooseStop: "नीचे से सूरत BRTS या सिटी स्टॉप चुनें",
    mySavedBuses: "सेव किए गए रूट्स",
    noSavedBuses: "त्वरित उपयोग के लिए किसी भी बस रूट को स्टार करें।",
    arrivesIn: "आ रही है",
    min: "मिनट",
    stopsAway: "स्टॉप दूर",
    updatedAgo: "अपडेट",
    scheduleFallback: "आधिकारिक सिटिलिंक समय सारिणी के अनुसार समय।",
    offlineTimetable: "ऑफ़लाइन मोड — 85 बस रूट्स का टाइमटेबल उपलब्ध है।",
    alertMe: "अलर्ट लगाएं",
    alertSetPrefix: "रिमाइंडर सेट:",
    shareMyBus: "रूट शेयर करें",
    emergencyCall: "आपातकालीन हेल्पलाइन (112)",
    liveTrackingBadge: "लाइव GPS",
    scheduledBadge: "टाइमटेबल",
    showMap: "मैप देखें",
    hideMap: "मैप छुपाएं",
    save: "सेव",
    saved: "सेव्ड",
    towards: "की ओर",
  },
};
