import { useCallback, useEffect, useState } from "react";
import { getSavedLang, saveLang, type Lang } from "@/lib/i18n";

const SAVED_BUSES_KEY = "rideradar_saved_buses_v1";
const SELECTED_STOP_KEY = "rideradar_stop_v1";
const ALERT_KEY = "rideradar_alert_v1";

export type BusAlertConfig = {
  routeKey: string;
  minutes: 2 | 5 | 10;
};

export function useRiderPrefs() {
  const [lang, setLangState] = useState<Lang>("en");
  const [savedBuses, setSavedBuses] = useState<string[]>(["12"]);
  const [selectedStopId, setSelectedStopIdState] = useState<string>("svnit");
  const [alertConfig, setAlertConfigState] = useState<BusAlertConfig | null>(null);

  useEffect(() => {
    setLangState(getSavedLang());
    try {
      const rawBuses = window.localStorage.getItem(SAVED_BUSES_KEY);
      if (rawBuses) {
        const parsed = JSON.parse(rawBuses) as string[];
        if (Array.isArray(parsed)) setSavedBuses(parsed);
      }
      const rawStop = window.localStorage.getItem(SELECTED_STOP_KEY);
      if (rawStop) setSelectedStopIdState(rawStop);
      const rawAlert = window.localStorage.getItem(ALERT_KEY);
      if (rawAlert) setAlertConfigState(JSON.parse(rawAlert) as BusAlertConfig);
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    saveLang(next);
    window.dispatchEvent(new CustomEvent("rideradar-prefs-change"));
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
  }, []);

  return {
    lang,
    setLang,
    savedBuses,
    toggleSavedBus,
    selectedStopId,
    setSelectedStopId,
    alertConfig,
    setAlertConfig,
  };
}

export function formatDataAge(iso: string | undefined, nowMs: number): {
  label: string;
  ageSec: number;
} {
  if (!iso) return { label: "unknown", ageSec: Infinity };
  const ageSec = Math.max(0, Math.floor((nowMs - Date.parse(iso)) / 1000));
  if (ageSec < 5) return { label: "just now", ageSec };
  if (ageSec < 60) return { label: `${ageSec} s ago`, ageSec };
  const mins = Math.floor(ageSec / 60);
  if (mins < 60) return { label: `${mins} min ago`, ageSec };
  const hrs = Math.floor(mins / 60);
  return { label: `${hrs} h ago`, ageSec };
}
