import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  Bell,
  BusFront,
  Clock,
  Compass,
  ExternalLink,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Repeat,
  RotateCcw,
  RotateCw,
  Search,
  Star,
  Ticket,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { TrackerMap } from "@/components/TrackerMap";
import { TrackerPanel } from "@/components/TrackerPanel";
import {
  distanceKm,
  estimateEtaMinutes,
  estimateTripDetails,
  findJourneyOptions,
  findReverseLoopRoute,
  findRouteByParam,
  getNearestStops,
  getRouteStops,
  getScheduleStatus,
  OFFICIAL_SITILINK_LINKS,
  SURAT_BRTS_ROUTES,
  SURAT_STOPS,
} from "@/data/suratBrts";
import { formatDataAge, useRiderPrefs } from "@/hooks/useRiderPrefs";
import { useSupabaseTracker } from "@/hooks/useSupabaseTracker";
import { COPY } from "@/lib/i18n";

export const Route = createFileRoute("/tracking")({
  validateSearch: (search: Record<string, unknown>): { route?: string } => ({
    ...(typeof search.route === "string" ? { route: search.route } : {}),
  }),
  component: TrackerPage,
});

export function TrackerPage() {
  const tracker = useSupabaseTracker();
  const prefs = useRiderPrefs();
  const search = useSearch({ strict: false }) as { route?: string };

  const [busInput, setBusInput] = useState("");
  const [selectedRouteKey, setSelectedRouteKey] = useState<string>(
    search.route ?? prefs.lastRouteKey ?? "12"
  );
  const [reverseStops, setReverseStops] = useState(false);
  const [showMap, setShowMap] = useState(true);
  const [showPlanner, setShowPlanner] = useState(false);
  const [locError, setLocError] = useState(false);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [fromQuery, setFromQuery] = useState("");
  const [toQuery, setToQuery] = useState("");
  const [fromStopId, setFromStopId] = useState<string>(prefs.selectedStopId || "railway-station");
  const [toStopId, setToStopId] = useState<string>("majura-gate");
  const [focusStopId, setFocusStopId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(0);
  const [isOfflineNet, setIsOfflineNet] = useState(false);

  useEffect(() => {
    if (search.route) {
      setSelectedRouteKey(search.route);
      prefs.setLastRouteKey(search.route);
    } else if (prefs.lastRouteKey && !search.route) {
      setSelectedRouteKey(prefs.lastRouteKey);
    }
  }, [search.route]);

  useEffect(() => {
    setNowMs(Date.now());
    const t = window.setInterval(() => setNowMs(Date.now()), 5000);
    setIsOfflineNet(typeof navigator !== "undefined" && !navigator.onLine);
    const onOff = () => setIsOfflineNet(true);
    const onOn = () => setIsOfflineNet(false);
    window.addEventListener("offline", onOff);
    window.addEventListener("online", onOn);
    return () => {
      window.clearInterval(t);
      window.removeEventListener("offline", onOff);
      window.removeEventListener("online", onOn);
    };
  }, []);

  const t = COPY[prefs.lang];

  const activeRoute = useMemo(
    () => findRouteByParam(selectedRouteKey) ?? findRouteByParam("12")!,
    [selectedRouteKey]
  );

  const selectRoute = (routeKey: string) => {
    setSelectedRouteKey(routeKey);
    setReverseStops(false);
    prefs.setLastRouteKey(routeKey);
  };

  const selectedStop = useMemo(
    () => SURAT_STOPS.find((s) => s.id === prefs.selectedStopId) ?? SURAT_STOPS[0],
    [prefs.selectedStopId]
  );

  const activeRouteStops = useMemo(() => {
    const base = getRouteStops(activeRoute);
    return reverseStops ? [...base].reverse() : base;
  }, [activeRoute, reverseStops]);

  const reversedLoopRoute = useMemo(
    () => findReverseLoopRoute(activeRoute),
    [activeRoute]
  );

  const handleFlipDirection = () => {
    if (reversedLoopRoute) {
      selectRoute(reversedLoopRoute.routeKey);
    } else {
      setReverseStops((prev) => !prev);
    }
  };

  // Unified fuzzy search across all 85 routes AND 100+ Surat stations/areas
  const matchedRoutes = useMemo(() => {
    const q = busInput.trim().toLowerCase();
    if (!q) return [];
    return SURAT_BRTS_ROUTES.filter((r) =>
      `${r.routeNo} ${r.serviceType} ${r.origin} ${r.destination} ${r.note ?? ""}`
        .toLowerCase()
        .includes(q)
    )
      .sort((a, b) => {
        const aExact = a.routeNo.toLowerCase() === q ? 0 : 1;
        const bExact = b.routeNo.toLowerCase() === q ? 0 : 1;
        if (aExact !== bExact) return aExact - bExact;
        return (a.serviceType === "BRT" ? 0 : 1) - (b.serviceType === "BRT" ? 0 : 1);
      })
      .slice(0, 6);
  }, [busInput]);

  const matchedStops = useMemo(() => {
    const q = busInput.trim().toLowerCase();
    if (!q || q.length < 2) return [];
    return SURAT_STOPS.filter((s) =>
      `${s.name} ${s.area} ${s.metroLink ?? ""}`.toLowerCase().includes(q)
    ).slice(0, 4);
  }, [busInput]);

  const savedRouteObjects = useMemo(
    () =>
      prefs.savedBuses
        .map((k) => findRouteByParam(k))
        .filter((r): r is NonNullable<typeof r> => Boolean(r)),
    [prefs.savedBuses]
  );

  const handleFindNearMe = () => {
    setLocError(false);
    if (!navigator.geolocation) {
      setLocError(true);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserCoords(coords);
        const topStops = getNearestStops(coords.lat, coords.lng, 1);
        if (topStops[0]) {
          prefs.setSelectedStopId(topStops[0].stop.id);
          setFromStopId(topStops[0].stop.id);
          setFocusStopId(topStops[0].stop.id);
        }
      },
      () => setLocError(true),
      { enableHighAccuracy: false, timeout: 6000 }
    );
  };

  const nearbyTop3 = useMemo(() => {
    if (!userCoords) return [];
    return getNearestStops(userCoords.lat, userCoords.lng, 3);
  }, [userCoords]);

  const filteredFromStops = useMemo(() => {
    const q = fromQuery.trim().toLowerCase();
    if (!q) return SURAT_STOPS;
    return SURAT_STOPS.filter((s) =>
      `${s.name} ${s.area}`.toLowerCase().includes(q)
    );
  }, [fromQuery]);

  const filteredToStops = useMemo(() => {
    const q = toQuery.trim().toLowerCase();
    if (!q) return SURAT_STOPS;
    return SURAT_STOPS.filter((s) =>
      `${s.name} ${s.area}`.toLowerCase().includes(q)
    );
  }, [toQuery]);

  const fromStop = useMemo(
    () => SURAT_STOPS.find((s) => s.id === fromStopId) ?? SURAT_STOPS[0],
    [fromStopId]
  );
  const toStop = useMemo(
    () => SURAT_STOPS.find((s) => s.id === toStopId) ?? SURAT_STOPS[1],
    [toStopId]
  );

  const journeyOptions = useMemo(
    () => findJourneyOptions(fromStop.id, toStop.id),
    [fromStop.id, toStop.id]
  );

  const tripDetails = useMemo(() => {
    const km = distanceKm(fromStop.lat, fromStop.lng, toStop.lat, toStop.lng) * 1.25;
    return estimateTripDetails(km);
  }, [fromStop, toStop]);

  const routeFare = useMemo(
    () => estimateTripDetails(activeRoute.distanceKmExact),
    [activeRoute.distanceKmExact]
  );

  // Truthful Live vs Schedule computation (expired GPS never shown as Live!)
  const ageInfo = formatDataAge(tracker.location?.receivedAt, nowMs);
  const isFreshLive =
    Boolean(activeRoute.liveUnitId) &&
    Boolean(tracker.location) &&
    tracker.status === "LIVE" &&
    ageInfo.ageSec <= 90;

  const eta =
    isFreshLive && tracker.location
      ? estimateEtaMinutes(
          tracker.location.latitude,
          tracker.location.longitude,
          selectedStop,
          tracker.location.speed
        )
      : null;

  const schedule = getScheduleStatus(
    activeRoute,
    nowMs || Date.UTC(2026, 0, 1, 5, 30)
  );
  const isSaved = prefs.savedBuses.includes(activeRoute.routeKey);
  const focusedStopObj =
    SURAT_STOPS.find((s) => s.id === focusStopId) ?? null;

  const currentOrigin = reverseStops ? activeRoute.destination : activeRoute.origin;
  const currentDest = reverseStops ? activeRoute.origin : activeRoute.destination;

  return (
    <AppShell
      trackerStatus={tracker.status}
      trackerLocation={tracker.location}
      lang={prefs.lang}
      onLangChange={prefs.setLang}
    >
      {isOfflineNet && (
        <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-[#b45309]">
          {t.offlineTimetable}
        </div>
      )}

      {/* 1. CLEAN SEARCH + OPTIONAL NEARBY + FROM->TO PLANNER BAR */}
      <section className="mb-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center gap-2.5 rounded-2xl border border-slate-300 bg-slate-50 px-3.5 py-2 focus-within:border-[#0f766e] focus-within:bg-white">
            <Search className="h-5 w-5 shrink-0 text-[#0f766e]" />
            <input
              value={busInput}
              onChange={(e) => setBusInput(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="min-h-[36px] w-full border-0 bg-transparent text-sm font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400 sm:text-base"
            />
            {busInput && (
              <button
                type="button"
                onClick={() => setBusInput("")}
                className="grid h-8 w-8 place-items-center rounded-xl text-slate-500 hover:bg-slate-200/70"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleFindNearMe}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-2xl bg-teal-50 px-3.5 text-xs font-extrabold text-[#0f766e] transition hover:bg-teal-100 sm:flex-initial"
            >
              <LocateFixed className="h-4 w-4" />
              {t.nearMe}
            </button>
            <button
              type="button"
              onClick={() => setShowPlanner((prev) => !prev)}
              className={`inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-2xl border px-3.5 text-xs font-extrabold transition sm:flex-initial ${
                showPlanner
                  ? "border-[#0f766e] bg-[#0f766e] text-white"
                  : "border-slate-300 bg-white text-slate-800 hover:border-[#0f766e]"
              }`}
            >
              <ArrowLeftRight className="h-4 w-4" />
              From → To
            </button>
          </div>
        </div>

        {/* Instant Search Results: Separate BRT Median vs City Curbside + Matching Stops */}
        {busInput.trim().length > 0 && (
          <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
            {matchedRoutes.length > 0 && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {matchedRoutes.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      selectRoute(r.routeKey);
                      setBusInput("");
                    }}
                    className="flex min-h-[56px] items-center justify-between gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-left transition hover:border-[#0f766e] hover:bg-white"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`grid h-9 min-w-[48px] shrink-0 place-items-center rounded-xl px-2 text-xs font-extrabold text-white ${
                          r.serviceType === "BRT" ? "bg-[#0f766e]" : "bg-blue-700"
                        }`}
                      >
                        {r.routeNo}
                      </span>
                      <div className="min-w-0">
                        <p className="m-0 truncate text-xs font-extrabold text-slate-900">
                          {r.origin} ↔ {r.destination}
                        </p>
                        <p className="m-0 text-[11px] font-semibold text-slate-500">
                          {r.serviceType === "BRT"
                            ? "BRT • Median Station"
                            : "City Bus • Roadside Stop"}{" "}
                          • Every {r.peakHeadwayMin}m
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {matchedStops.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Stations:
                </span>
                {matchedStops.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      prefs.setSelectedStopId(s.id);
                      setFocusStopId(s.id);
                      setBusInput("");
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:border-[#0f766e] hover:text-[#0f766e]"
                  >
                    <MapPin className="h-3 w-3 text-[#0f766e]" />
                    {s.name}
                  </button>
                ))}
              </div>
            )}

            {matchedRoutes.length === 0 && matchedStops.length === 0 && (
              <p className="m-0 text-xs font-semibold text-slate-500">
                No matching bus or station. Check all 85 services in Routes.
              </p>
            )}
          </div>
        )}

        {/* Top-3 GPS Nearby Stops (Sorted by exact meter/km distance) */}
        {nearbyTop3.length > 0 && userCoords && (
          <div className="mt-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-blue-950">
                Closest stops to your location
              </span>
              <button
                type="button"
                onClick={() => setUserCoords(null)}
                className="text-xs font-bold text-blue-700 hover:underline"
              >
                Hide nearby
              </button>
            </div>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {nearbyTop3.map(({ stop, meters, walkMin }) => (
                <div
                  key={stop.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                    stop.id === selectedStop.id
                      ? "border-blue-600 bg-white"
                      : "border-blue-200/70 bg-white/80"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      prefs.setSelectedStopId(stop.id);
                      setFromStopId(stop.id);
                      setFocusStopId(stop.id);
                    }}
                    className="text-left"
                  >
                    <p className="m-0 font-extrabold text-slate-900">{stop.name}</p>
                    <p className="m-0 font-semibold text-blue-700">
                      {meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${meters} m`} •{" "}
                      {walkMin} min walk
                    </p>
                  </button>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&origin=${userCoords.lat},${userCoords.lng}&destination=${stop.lat},${stop.lng}&travelmode=walking`}
                    target="_blank"
                    rel="noreferrer"
                    title="Walk directions"
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100"
                  >
                    <Compass className="h-4 w-4" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {locError && (
          <p className="mt-2 mb-0 text-xs font-semibold text-[#b45309]">
            Location permission unavailable — pick your boarding station below.
          </p>
        )}

        {/* Saved Routes Strip (Only shown once user saves routes) */}
        {savedRouteObjects.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              <Star className="h-3.5 w-3.5 text-amber-500" />
              Saved:
            </span>
            {savedRouteObjects.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => selectRoute(r.routeKey)}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
                  r.routeKey === activeRoute.routeKey
                    ? "border-[#0f766e] bg-[#0f766e] text-white"
                    : "border-slate-200 bg-slate-50 text-slate-800 hover:border-[#0f766e]"
                }`}
              >
                <BusFront className="h-3.5 w-3.5" />
                {r.serviceType} {r.routeNo}
              </button>
            ))}
          </div>
        )}

        {/* Collapsible From -> To Planner (with keyword filters, swap, duration, stage fares, & 1-transfer routing) */}
        {showPlanner && (
          <div className="mt-3 space-y-3 border-t border-slate-100 pt-3">
            <div className="grid grid-cols-1 items-end gap-2 sm:grid-cols-[1fr_auto_1fr]">
              <div>
                <label className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  Boarding Station
                </label>
                <input
                  value={fromQuery}
                  onChange={(e) => setFromQuery(e.target.value)}
                  placeholder="Filter stop (e.g. Railway, SVNIT, Varachha)"
                  className="mb-1.5 min-h-[36px] w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold outline-none focus:border-[#0f766e]"
                />
                <select
                  aria-label="Boarding station"
                  value={fromStop.id}
                  onChange={(e) => {
                    setFromStopId(e.target.value);
                    prefs.setSelectedStopId(e.target.value);
                  }}
                  className="min-h-[44px] w-full rounded-2xl border border-slate-300 bg-slate-50 px-3 text-sm font-bold text-slate-900 outline-none focus:border-[#0f766e] focus:bg-white"
                >
                  {filteredFromStops.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.area})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => {
                  const prevFrom = fromStopId;
                  setFromStopId(toStopId);
                  setToStopId(prevFrom);
                  prefs.setSelectedStopId(toStopId);
                }}
                aria-label="Swap boarding and destination stations"
                className="grid h-11 w-11 place-items-center justify-self-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-[#0f766e] hover:text-[#0f766e]"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>

              <div>
                <label className="mb-1 block text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  Destination Station
                </label>
                <input
                  value={toQuery}
                  onChange={(e) => setToQuery(e.target.value)}
                  placeholder="Filter stop (e.g. Airport, Diamond Bourse)"
                  className="mb-1.5 min-h-[36px] w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold outline-none focus:border-[#0f766e]"
                />
                <select
                  aria-label="Destination station"
                  value={toStop.id}
                  onChange={(e) => setToStopId(e.target.value)}
                  className="min-h-[44px] w-full rounded-2xl border border-slate-300 bg-slate-50 px-3 text-sm font-bold text-slate-900 outline-none focus:border-[#0f766e] focus:bg-white"
                >
                  {filteredToStops.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.area})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Honest Time, Stage Fare, 20% App Discount & Shared Auto Benchmark */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/75 px-4 py-2.5 text-xs">
              <div>
                <p className="m-0 font-extrabold text-emerald-950">
                  ~{tripDetails.estimatedMinutes} min ride • ~{tripDetails.km.toFixed(1)} km • Fare ₹
                  {tripDetails.busFareInr} (₹{tripDetails.appDiscountFareInr} on Sitilink App — 20% off)
                </p>
                <p className="mt-0.5 mb-0 font-medium text-emerald-800">
                  vs Shared Auto ₹{tripDetails.sharedAutoMinInr}–₹{tripDetails.sharedAutoMaxInr} •
                  Private Auto/Cab ~₹{tripDetails.privateAutoInr} (Daily Unlimited Pass: ₹
                  {tripDetails.dailyPassInr})
                </p>
              </div>
              <a
                href={OFFICIAL_SITILINK_LINKS.planTrip}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-extrabold text-[#0f766e] hover:underline"
              >
                Sitilink Planner <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            {/* Direct Routes OR 1-Transfer Interchange Options */}
            {journeyOptions.directRoutes.length > 0 ? (
              <div className="space-y-1.5">
                <p className="m-0 text-xs font-bold text-slate-600">
                  Direct Buses ({journeyOptions.directRoutes.length} found — check BRT vs City Bay):
                </p>
                <div className="flex flex-wrap gap-2">
                  {journeyOptions.directRoutes.slice(0, 8).map((r) => {
                    const isSel = r.routeKey === activeRoute.routeKey;
                    const isBrt = r.serviceType === "BRT";
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => selectRoute(r.routeKey)}
                        className={`inline-flex min-h-[42px] items-center gap-2 rounded-2xl border px-3 text-xs font-bold transition ${
                          isSel
                            ? "border-[#0f766e] bg-[#0f766e] text-white"
                            : "border-slate-200 bg-white text-slate-800 hover:border-[#0f766e]"
                        }`}
                      >
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
                            isSel
                              ? "bg-white/20 text-white"
                              : isBrt
                                ? "bg-teal-100 text-[#0f766e]"
                                : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {r.serviceType}
                        </span>
                        <span>{r.routeNo}</span>
                        <span className={isSel ? "text-teal-100" : "text-slate-500"}>
                          {r.origin} ↔ {r.destination}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : journeyOptions.transfers.length > 0 ? (
              <div className="space-y-2">
                <p className="m-0 text-xs font-bold text-slate-600">
                  No direct single bus — best 1-transfer interchange options:
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {journeyOptions.transfers.map((tr, i) => (
                    <button
                      key={`${tr.leg1.routeKey}-${tr.leg2.routeKey}-${i}`}
                      type="button"
                      onClick={() => {
                        selectRoute(tr.leg1.routeKey);
                        setFocusStopId(tr.viaStop.id);
                      }}
                      className="flex flex-col items-start gap-1 rounded-2xl border border-amber-200 bg-amber-50/50 p-3 text-left text-xs transition hover:border-[#0f766e]"
                    >
                      <span className="font-extrabold text-slate-900">
                        {tr.leg1.serviceType} {tr.leg1.routeNo} → change at {tr.viaStop.name} →{" "}
                        {tr.leg2.serviceType} {tr.leg2.routeNo}
                      </span>
                      <span className="font-semibold text-slate-600">
                        Est. total time: ~{tr.totalMinutes} min (tap to track first leg)
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="m-0 text-xs font-semibold text-slate-500">
                Select two different stops above to view direct or 1-transfer bus routes.
              </p>
            )}
          </div>
        )}
      </section>

      {/* 2. ACTIVE BUS HERO BANNER + DIRECTION REVERSAL + ALL INTERMEDIATE STOPS */}
      <section className="mb-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-md sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-xl px-3 py-1 text-sm font-extrabold text-white ${
                  activeRoute.serviceType === "BRT" ? "bg-[#0f766e]" : "bg-blue-700"
                }`}
              >
                {activeRoute.serviceType} {activeRoute.routeNo}
              </span>

              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  activeRoute.serviceType === "BRT"
                    ? "bg-teal-50 text-[#0f766e] ring-1 ring-teal-200"
                    : "bg-blue-50 text-blue-800 ring-1 ring-blue-200"
                }`}
              >
                {activeRoute.serviceType === "BRT"
                  ? "Median BRTS Station (Turnstile)"
                  : "Roadside City Bus Bay"}
              </span>

              {activeRoute.direction === "clockwise" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                  <RotateCw className="h-3 w-3" /> Clockwise Loop
                </span>
              )}
              {activeRoute.direction === "anticlockwise" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                  <RotateCcw className="h-3 w-3" /> Anti-Clockwise Loop
                </span>
              )}
              {activeRoute.isExpress && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-900">
                  Express
                </span>
              )}
            </div>

            <h1 className="mt-2.5 mb-0 text-lg font-extrabold text-slate-900 sm:text-xl">
              {currentOrigin} → {currentDest}
            </h1>

            <div className="mt-2.5 flex flex-wrap items-baseline gap-3">
              {isFreshLive && eta ? (
                <>
                  <span className="text-[36px] leading-none font-extrabold tracking-tight text-slate-900">
                    {eta.minutes} {t.min}
                  </span>
                  <span className="text-sm font-bold text-emerald-700">
                    Live GPS at {selectedStop.name} ({eta.stopsAway} {t.stopsAway})
                  </span>
                </>
              ) : schedule.isOperating ? (
                <>
                  <span className="text-[34px] leading-none font-extrabold tracking-tight text-slate-900">
                    ~{schedule.nextInMins[0]} {t.min}
                  </span>
                  <span className="text-sm font-bold text-[#0f766e]">
                    Scheduled at {selectedStop.name} • Every {schedule.currentHeadwayMin} min (
                    {schedule.periodLabel})
                  </span>
                </>
              ) : (
                <span className="inline-flex items-center gap-2 text-base font-extrabold text-slate-700">
                  <Clock className="h-4 w-4 text-[#0f766e]" />
                  Night hours — First bus {activeRoute.firstBus} AM, last bus {activeRoute.lastBus} PM
                </span>
              )}
            </div>

            <p className="mt-1.5 mb-0 text-xs font-semibold text-slate-500">
              Corridor: {activeRoute.distanceKmExact} km (~{activeRoute.typicalMinutes} min end-to-end)
              • Stage Fare ₹{routeFare.busFareInr} (₹{routeFare.appDiscountFareInr} with 20% app
              discount) • Hours: {schedule.operatingWindow}
            </p>
          </div>

          {/* Right Controls: Reverse Direction, Save, Map Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleFlipDirection}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-slate-300 bg-white px-3.5 text-xs font-bold text-slate-800 transition hover:border-[#0f766e] hover:text-[#0f766e]"
            >
              <Repeat className="h-4 w-4" />
              {reversedLoopRoute
                ? `Switch to ${reversedLoopRoute.routeNo}`
                : "Reverse direction"}
            </button>

            <button
              type="button"
              onClick={() => prefs.toggleSavedBus(activeRoute.routeKey)}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border px-3.5 text-xs font-bold transition ${
                isSaved
                  ? "border-amber-300 bg-amber-50 text-amber-800"
                  : "border-slate-300 bg-white text-slate-700 hover:border-[#0f766e]"
              }`}
            >
              <Star className={`h-4 w-4 ${isSaved ? "fill-amber-500 text-amber-500" : ""}`} />
              {isSaved ? t.saved : t.save}
            </button>

            <button
              type="button"
              onClick={() => setShowMap((prev) => !prev)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[#0f766e] px-3.5 text-xs font-bold text-white shadow-sm hover:bg-[#115e59]"
            >
              <MapIcon className="h-4 w-4" />
              {showMap ? t.hideMap : t.showMap}
            </button>
          </div>
        </div>

        {/* Full Ordered Stops Strip (Zero 8-stop blind spots!) */}
        {activeRouteStops.length > 0 && (
          <div className="mt-4 border-t border-slate-100 pt-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Full Route Sequence ({activeRouteStops.length} stations — tap any stop to set boarding bay)
              </span>
              <a
                href={OFFICIAL_SITILINK_LINKS.liveBusInfo}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0f766e] hover:underline"
              >
                Verify Live on Sitilink <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {activeRouteStops.map((s, idx) => (
                <span key={`${s.id}-${idx}`} className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      prefs.setSelectedStopId(s.id);
                      setFocusStopId(s.id);
                    }}
                    className={`rounded-xl px-2.5 py-1 font-bold transition ${
                      s.id === selectedStop.id
                        ? "bg-[#0f766e] text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-[#0f766e]"
                    }`}
                  >
                    {idx + 1}. {s.name}
                  </button>
                  {idx < activeRouteStops.length - 1 && (
                    <span className="text-slate-400">→</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 3. LIVE & CORRIDOR MAP + RIDER DETAIL PANEL */}
      {showMap && (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
          <TrackerMap
            location={isFreshLive ? tracker.location : null}
            status={isFreshLive ? "LIVE" : "OFFLINE"}
            userLocation={userCoords}
            nearestStop={nearbyTop3[0]?.stop ?? null}
            focusStop={focusedStopObj}
            highlightedRoute={{
              label: `${activeRoute.serviceType} ${activeRoute.routeNo}: ${currentOrigin} → ${currentDest}`,
              serviceType: activeRoute.serviceType,
              stops: activeRouteStops,
            }}
          />
          <TrackerPanel
            location={tracker.location}
            status={tracker.status}
            activeRoute={activeRoute}
            selectedStop={selectedStop}
            lang={prefs.lang}
          />
        </div>
      )}

      {/* Compact Official Quick Bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs">
        <span className="inline-flex items-center gap-2 font-bold text-slate-700">
          <Ticket className="h-4 w-4 text-[#0f766e]" />
          Tip: Book on Suman Pravas / Sitilink App or scan Surat Money Card for 20% off tickets & ₹40 Daily Pass.
        </span>
        <div className="flex flex-wrap items-center gap-3 font-bold">
          <Link to="/routes" className="text-[#0f766e] hover:underline">
            Browse all 85 routes
          </Link>
          <Link to="/alerts" search={{ route: activeRoute.routeKey }} className="inline-flex items-center gap-1 text-[#0f766e] hover:underline">
            <Bell className="h-3.5 w-3.5" /> Arrival alert
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
