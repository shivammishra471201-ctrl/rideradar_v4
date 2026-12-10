import { useCallback, useEffect, useState } from "react";
import { getSavedLang, saveLang, type Lang } from "@/lib/i18n";

const SAVED_BUSES_KEY = "trackourbus_saved_buses_v2";
const SELECTED_STOP_KEY = "trackourbus_stop_v2";
const LAST_ROUTE_KEY = "trackourbus_last_route_v2";
const ALERT_KEY = "trackourbus_alert_v2";
const DARK_MODE_KEY = "trackourbus_dark_v1";
const LARGE_TEXT_KEY = "trackourbus_large_text_v1";

export type BusAlertConfig = {
  routeKey: string;
  stopId: string;
  minutes: 2 | 5 | 10 | 15 | 20 | 30;
};

export function useRiderPrefs() {
  const [lang, setLangState] = useState<Lang>("en");
  // Empty by default — never force a stranger's pre-saved route on first visit!
  const [savedBuses, setSavedBuses] = useState<string[]>([]);
  const [selectedStopId, setSelectedStopIdState] = useState<string>("railway-station");
  const [lastRouteKey, setLastRouteKeyState] = useState<string>("12");
  const [alertConfig, setAlertConfigState] = useState<BusAlertConfig | null>(null);
  const [darkMode, setDarkModeState] = useState(false);
  const [largeText, setLargeTextState] = useState(false);

  useEffect(() => {
    setLangState(getSavedLang());
    const syncFromStorage = () => {
      try {
        const rawBuses = window.localStorage.getItem(SAVED_BUSES_KEY);
        if (rawBuses) {
          const parsed = JSON.parse(rawBuses) as string[];
          if (Array.isArray(parsed)) setSavedBuses(parsed);
        }
        const rawStop = window.localStorage.getItem(SELECTED_STOP_KEY);
        if (rawStop) setSelectedStopIdState(rawStop);

        const rawRoute = window.localStorage.getItem(LAST_ROUTE_KEY);
        if (rawRoute) setLastRouteKeyState(rawRoute);

        const rawAlert = window.localStorage.getItem(ALERT_KEY);
        if (rawAlert) setAlertConfigState(JSON.parse(rawAlert) as BusAlertConfig);

        const dark = window.localStorage.getItem(DARK_MODE_KEY) === "1";
        setDarkModeState(dark);
        document.documentElement.classList.toggle("dark", dark);

        const large = window.localStorage.getItem(LARGE_TEXT_KEY) === "1";
        setLargeTextState(large);
        document.documentElement.classList.toggle("text-large", large);
      } catch {
        // ignore storage errors
      }
    };

    syncFromStorage();
    window.addEventListener("rideradar-prefs-change", syncFromStorage);
    return () => window.removeEventListener("rideradar-prefs-change", syncFromStorage);
  }, []);

  const notifySync = () => window.dispatchEvent(new CustomEvent("rideradar-prefs-change"));

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    saveLang(next);
    notifySync();
  }, []);

  const toggleSavedBus = useCallback((routeKey: string) => {
    setSavedBuses((prev) => {
      const exists = prev.includes(routeKey);
      const next = exists ? prev.filter((k) => k !== routeKey) : [routeKey, ...prev];
      try {
        window.localStorage.setItem(SAVED_BUSES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      notifySync();
      return next;
    });
  }, []);

  const setSelectedStopId = useCallback((stopId: string) => {
    setSelectedStopIdState(stopId);
    try {
      window.localStorage.setItem(SELECTED_STOP_KEY, stopId);
    } catch {
      // ignore
    }
    notifySync();
  }, []);

  const setLastRouteKey = useCallback((routeKey: string) => {
    setLastRouteKeyState(routeKey);
    try {
      window.localStorage.setItem(LAST_ROUTE_KEY, routeKey);
    } catch {
      // ignore
    }
    notifySync();
  }, []);

  const setAlertConfig = useCallback((cfg: BusAlertConfig | null) => {
    setAlertConfigState(cfg);
    try {
      if (cfg) {
        window.localStorage.setItem(ALERT_KEY, JSON.stringify(cfg));
      } else {
        window.localStorage.removeItem(ALERT_KEY);
      }
    } catch {
      // ignore
    }
    notifySync();
  }, []);

  const setDarkMode = useCallback((next: boolean) => {
    setDarkModeState(next);
    try {
      window.localStorage.setItem(DARK_MODE_KEY, next ? "1" : "0");
      document.documentElement.classList.toggle("dark", next);
    } catch {
      // ignore
    }
    notifySync();
  }, []);

  const setLargeText = useCallback((next: boolean) => {
    setLargeTextState(next);
    try {
      window.localStorage.setItem(LARGE_TEXT_KEY, next ? "1" : "0");
      document.documentElement.classList.toggle("text-large", next);
    } catch {
      // ignore
    }
    notifySync();
  }, []);

  return {
    lang,
    setLang,
    savedBuses,
    toggleSavedBus,
    selectedStopId,
    setSelectedStopId,
    lastRouteKey,
    setLastRouteKey,
    alertConfig,
    setAlertConfig,
    darkMode,
    setDarkMode,
    largeText,
    setLargeText,
  };
}

export function formatDataAge(iso: string | undefined, nowMs: number): {
  label: string;
  ageSec: number;
} {
  if (!iso || nowMs <= 0) return { label: "scheduled", ageSec: Infinity };
  const ageSec = Math.max(0, Math.floor((nowMs - Date.parse(iso)) / 1000));
  if (ageSec < 5) return { label: "just now", ageSec };
  if (ageSec < 60) return { label: `${ageSec} s ago`, ageSec };
  const mins = Math.floor(ageSec / 60);
  if (mins < 60) return { label: `${mins} min ago`, ageSec };
  const hrs = Math.floor(mins / 60);
  return { label: `${hrs} h ago`, ageSec };
}
