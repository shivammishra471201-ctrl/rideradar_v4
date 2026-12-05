export type Lang = "en" | "gu" | "hi";

const LANG_KEY = "rideradar_lang_v1";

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
    statusDelayed: string;
    statusOffline: string;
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
    lastSeenPrefix: string;
    arrivalMayBeWrong: string;
    noDeviceOnRoute: string;
    offlineTimetable: string;
    alertMe: string;
    alertSetPrefix: string;
    shareMyBus: string;
    emergencyCall: string;
    slideToCall: string;
    liveTrackingBadge: string;
    routeInfoOnly: string;
    showMap: string;
    hideMap: string;
    save: string;
    saved: string;
    towards: string;
  }
> = {
  en: {
    navHome: "Home",
    navRoutes: "Routes",
    navAlerts: "Alerts",
    navMore: "More",
    statusLive: "Live",
    statusDelayed: "Delayed",
    statusOffline: "Offline",
    statusChecking: "Checking",
    searchPlaceholder: "Search bus number or stop",
    nearestStop: "Nearest stop",
    nearMe: "Near me",
    chooseStop: "Choose your stop from the list",
    mySavedBuses: "My saved buses",
    noSavedBuses: "Star any bus on Routes for one-tap access here.",
    arrivesIn: "arrives in",
    min: "min",
    stopsAway: "stops away",
    updatedAgo: "updated",
    lastSeenPrefix: "Last seen",
    arrivalMayBeWrong: "Arrival time may be wrong.",
    noDeviceOnRoute: "Live tracking is not available on this route yet.",
    offlineTimetable: "You are offline. Showing saved timetable.",
    alertMe: "Alert me",
    alertSetPrefix: "We will tell you when",
    shareMyBus: "Share my bus",
    emergencyCall: "Emergency: call 112",
    slideToCall: "Hold or confirm to call 112",
    liveTrackingBadge: "Live",
    routeInfoOnly: "Route info only",
    showMap: "Show live map",
    hideMap: "Hide map",
    save: "Save",
    saved: "Saved",
    towards: "Towards",
  },
  gu: {
    navHome: "હોમ",
    navRoutes: "રૂટ્સ",
    navAlerts: "અલર્ટ",
    navMore: "વધુ",
    statusLive: "લાઇવ",
    statusDelayed: "વિલંબિત",
    statusOffline: "ઓફલાઇન",
    statusChecking: "તપાસે છે",
    searchPlaceholder: "બસ નંબર અથવા સ્ટોપ શોધો",
    nearestStop: "નજીકનું સ્ટોપ",
    nearMe: "મારી નજીક",
    chooseStop: "યાદીમાંથી તમારું સ્ટોપ પસંદ કરો",
    mySavedBuses: "મારી સેવ કરેલી બસ",
    noSavedBuses: "ઝડપી એક્સેસ માટે રૂટ્સમાંથી કોઈપણ બસ સ્ટાર કરો.",
    arrivesIn: "આવશે",
    min: "મિનિટ",
    stopsAway: "સ્ટોપ દૂર",
    updatedAgo: "અપડેટ",
    lastSeenPrefix: "છેલ્લે જોવાયું",
    arrivalMayBeWrong: "આગમન સમય ખોટો હોઈ શકે છે.",
    noDeviceOnRoute: "આ રૂટ પર હજી લાઇવ ટ્રેકિંગ ઉપલબ્ધ નથી.",
    offlineTimetable: "તમે ઓફલાઇન છો. સેવ કરેલ ટાઇમટેબલ બતાવે છે.",
    alertMe: "મને અલર્ટ કરો",
    alertSetPrefix: "અમે તમને જણાવીશું જ્યારે",
    shareMyBus: "મારી બસ શેર કરો",
    emergencyCall: "ઇમરજન્સી: 112 પર કૉલ કરો",
    slideToCall: "112 કૉલ કરવા પુષ્ટિ કરો",
    liveTrackingBadge: "લાઇવ",
    routeInfoOnly: "માત્ર રૂટ માહિતી",
    showMap: "લાઇવ નકશો જુઓ",
    hideMap: "નકશો છુપાવો",
    save: "સેવ",
    saved: "સેવ્ડ",
    towards: "તરફ",
  },
  hi: {
    navHome: "होम",
    navRoutes: "रूट्स",
    navAlerts: "अलर्ट",
    navMore: "अधिक",
    statusLive: "लाइव",
    statusDelayed: "देरी से",
    statusOffline: "ऑफलाइन",
    statusChecking: "जांच रहा है",
    searchPlaceholder: "बस नंबर या स्टॉप खोजें",
    nearestStop: "नज़दीकी स्टॉप",
    nearMe: "मेरे पास",
    chooseStop: "लिस्ट से अपना स्टॉप चुनें",
    mySavedBuses: "मेरी सेव की गई बसें",
    noSavedBuses: "एक-टैप के लिए रूट्स में किसी भी बस को स्टार करें।",
    arrivesIn: "आ रही है",
    min: "मिनट",
    stopsAway: "स्टॉप दूर",
    updatedAgo: "अपडेट",
    lastSeenPrefix: "आख़िरी लोकेशन",
    arrivalMayBeWrong: "आने का समय गलत हो सकता है।",
    noDeviceOnRoute: "इस रूट पर अभी लाइव ट्रैकिंग उपलब्ध नहीं है।",
    offlineTimetable: "आप ऑफलाइन हैं। सेव किया गया टाइमटेबल दिख रहा है।",
    alertMe: "अलर्ट लगाएं",
    alertSetPrefix: "हम आपको बताएंगे जब",
    shareMyBus: "मेरी बस शेयर करें",
    emergencyCall: "इमरजेंसी: 112 पर कॉल करें",
    slideToCall: "112 कॉल करने के लिए कन्फर्म करें",
    liveTrackingBadge: "लाइव",
    routeInfoOnly: "केवल रूट जानकारी",
    showMap: "लाइव मैप देखें",
    hideMap: "मैप छुपाएं",
    save: "सेव",
    saved: "सेव्ड",
    towards: "की ओर",
  },
};
