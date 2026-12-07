import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeftRight,
  BusFront,
  Compass,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  PiggyBank,
  Search,
  Star,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { TrackerMap } from "@/components/TrackerMap";
import { TrackerPanel } from "@/components/TrackerPanel";
import {
  distanceKm,
  estimateEtaMinutes,
  estimateTripSavings,
  findRouteByParam,
  findRoutesBetweenStops,
  getNearestStop,
  getRouteStops,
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
    search.route ?? "12"
  );
  const [showMap, setShowMap] = useState(true);
  const [locError, setLocError] = useState(false);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [fromStopId, setFromStopId] = useState<string>(prefs.selectedStopId || "svnit");
  const [toStopId, setToStopId] = useState<string>("surat-station");
  const [tripOpen, setTripOpen] = useState(true);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [isOfflineNet, setIsOfflineNet] = useState(false);

  useEffect(() => {
    if (search.route) setSelectedRouteKey(search.route);
  }, [search.route]);

  useEffect(() => {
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

  const selectedStop = useMemo(
    () =>
      SURAT_STOPS.find((s) => s.id === prefs.selectedStopId) ?? SURAT_STOPS[1],
    [prefs.selectedStopId]
  );

  const matchedRoutes = useMemo(() => {
    const q = busInput.trim().toLowerCase();
    if (!q) return [];
    return SURAT_BRTS_ROUTES.filter((r) =>
      `${r.routeNo} ${r.origin} ${r.destination} ${r.note ?? ""}`
        .toLowerCase()
        .includes(q)
    ).slice(0, 6);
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
        const nearest = getNearestStop(coords.lat, coords.lng);
        prefs.setSelectedStopId(nearest.stop.id);
        setFromStopId(nearest.stop.id);
      },
      () => {
        setLocError(true);
      },
      { enableHighAccuracy: false, timeout: 6000 }
    );
  };

  const nearestInfo = useMemo(() => {
    if (!userCoords) return null;
    return getNearestStop(userCoords.lat, userCoords.lng);
  }, [userCoords]);

  const activeRouteStops = useMemo(
    () => getRouteStops(activeRoute),
    [activeRoute]
  );

  const fromStop = useMemo(
    () => SURAT_STOPS.find((s) => s.id === fromStopId) ?? SURAT_STOPS[1],
    [fromStopId]
  );
  const toStop = useMemo(
    () => SURAT_STOPS.find((s) => s.id === toStopId) ?? SURAT_STOPS[0],
    [toStopId]
  );

  const tripRoutes = useMemo(
    () => findRoutesBetweenStops(fromStop.id, toStop.id),
    [fromStop.id, toStop.id]
  );

  const tripSavings = useMemo(() => {
    const km = distanceKm(fromStop.lat, fromStop.lng, toStop.lat, toStop.lng) * 1.25;
    return estimateTripSavings(Math.max(1.5, km));
  }, [fromStop, toStop]);

  const activeRouteSavings = useMemo(() => {
    let totalKm = 0;
    for (let i = 1; i < activeRouteStops.length; i++) {
      totalKm += distanceKm(
        activeRouteStops[i - 1].lat,
        activeRouteStops[i - 1].lng,
        activeRouteStops[i].lat,
        activeRouteStops[i].lng
      );
    }
    return estimateTripSavings(Math.max(3, totalKm));
  }, [activeRouteStops]);

  // Single truthful status + 90-second GTFS freshness rule
  const ageInfo = formatDataAge(tracker.location?.receivedAt, nowMs);
  const isFreshLive =
    Boolean(activeRoute.liveUnitId) &&
    Boolean(tracker.location) &&
    tracker.status === "LIVE" &&
    ageInfo.ageSec <= 90;
  const isOldPos =
    Boolean(activeRoute.liveUnitId) &&
    Boolean(tracker.location) &&
    !isFreshLive;

  const eta =
    isFreshLive && tracker.location
      ? estimateEtaMinutes(
          tracker.location.latitude,
          tracker.location.longitude,
          selectedStop,
          tracker.location.speed
        )
      : null;

  const isSaved = prefs.savedBuses.includes(activeRoute.routeKey);

  return (
    <AppShell
      trackerStatus={tracker.status}
      trackerLocation={tracker.location}
      lang={prefs.lang}
      onLangChange={prefs.setLang}
    >
      {/* Offline Banner */}
      {isOfflineNet && (
        <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-[#b45309]">
          {t.offlineTimetable}
        </div>
      )}

      {/* Search Bar (Fast Bus or Stop Search) */}
      <div className="relative z-[600] mb-4">
        <div className="flex items-center gap-2.5 rounded-2xl border border-slate-300 bg-white px-4 py-2.5 shadow-sm focus-within:border-[#0f766e] focus-within:ring-2 focus-within:ring-teal-700/15">
          <Search className="h-5 w-5 shrink-0 text-[#0f766e]" />
          <input
            value={busInput}
            onChange={(e) => setBusInput(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="min-h-[36px] w-full border-0 bg-transparent text-base font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
          />
          {busInput && (
            <button
              type="button"
              onClick={() => setBusInput("")}
              className="grid h-9 w-9 place-items-center rounded-xl text-slate-500 hover:bg-slate-100"
              aria-label="Clear search"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {busInput.trim().length > 0 && (
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {matchedRoutes.length > 0 ? (
              matchedRoutes.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setSelectedRouteKey(r.routeKey);
                    setBusInput("");
                  }}
                  className="flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-left shadow-sm transition hover:border-[#0f766e]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-9 min-w-[46px] shrink-0 place-items-center rounded-xl bg-[#0f766e] px-2 text-xs font-extrabold text-white">
                      {r.routeNo}
                    </span>
                    <div className="min-w-0">
                      <p className="m-0 truncate text-sm font-bold text-slate-900">
                        {r.origin} {r.direction === "bidirectional" ? "↔" : "→"}{" "}
                        {r.destination}
                      </p>
                      <p className="m-0 text-xs font-semibold text-slate-500">
                        {r.liveUnitId ? t.liveTrackingBadge : t.routeInfoOnly}
                      </p>
                    </div>
                  </div>
                </button>
              ))
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
                No matching bus or stop found.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Nearest Stop + Saved Buses Row (Loads Instantly Before Map!) */}
      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Nearest Stop Card */}
        <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
              <MapPin className="h-4 w-4 text-[#0f766e]" />
              {t.nearestStop}
            </span>
            <div className="flex items-center gap-1.5">
              {userCoords && (
                <button
                  type="button"
                  onClick={() => setUserCoords(null)}
                  className="inline-flex min-h-[36px] items-center rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Clear pin
                </button>
              )}
              <button
                type="button"
                onClick={handleFindNearMe}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-teal-50 px-3 text-xs font-bold text-[#0f766e] transition hover:bg-teal-100"
              >
                <LocateFixed className="h-4 w-4" />
                {t.nearMe}
              </button>
            </div>
          </div>

          <div className="mt-2.5">
            <select
              aria-label={t.chooseStop}
              value={selectedStop.id}
              onChange={(e) => prefs.setSelectedStopId(e.target.value)}
              className="min-h-[48px] w-full rounded-2xl border border-slate-300 bg-slate-50 px-3.5 text-base font-bold text-slate-900 outline-none focus:border-[#0f766e] focus:bg-white"
            >
              {SURAT_STOPS.map((stop) => (
                <option key={stop.id} value={stop.id}>
                  {stop.name}
                </option>
              ))}
            </select>
            {nearestInfo && userCoords && (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-blue-200 bg-blue-50/80 px-3 py-2 text-xs">
                <span className="font-bold text-blue-900">
                  Nearest: {nearestInfo.stop.name} ({nearestInfo.km.toFixed(1)} km • ~
                  {Math.max(1, Math.round((nearestInfo.km * 1000) / 75))} min walk)
                </span>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&origin=${userCoords.lat},${userCoords.lng}&destination=${nearestInfo.stop.lat},${nearestInfo.stop.lng}&travelmode=walking`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-extrabold text-blue-700 hover:underline"
                >
                  <Compass className="h-3.5 w-3.5" />
                  Walk directions
                </a>
              </div>
            )}
            {locError && (
              <p className="mt-1.5 mb-0 text-xs font-semibold text-[#b45309]">
                {t.chooseStop}
              </p>
            )}
          </div>
        </section>

        {/* My Saved Buses Card */}
        <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
              <Star className="h-4 w-4 text-amber-500" />
              {t.mySavedBuses}
            </span>
            <Link
              to="/routes"
              className="text-xs font-bold text-[#0f766e] hover:underline"
            >
              All 55 routes
            </Link>
          </div>

          {savedRouteObjects.length === 0 ? (
            <p className="mt-3 mb-0 text-sm text-slate-500">{t.noSavedBuses}</p>
          ) : (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {savedRouteObjects.map((r) => {
                const selected = r.routeKey === activeRoute.routeKey;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedRouteKey(r.routeKey)}
                    className={`inline-flex min-h-[48px] items-center gap-2 rounded-2xl border px-3.5 text-sm font-bold transition active:scale-95 ${
                      selected
                        ? "border-[#0f766e] bg-[#0f766e] text-white"
                        : "border-slate-200 bg-slate-50 text-slate-800 hover:border-[#0f766e]"
                    }`}
                  >
                    <BusFront className="h-4 w-4" />
                    <span>Bus {r.routeNo}</span>
                    {r.liveUnitId && tracker.status === "LIVE" && ageInfo.ageSec <= 90 ? (
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          selected ? "bg-emerald-300" : "bg-emerald-600"
                        }`}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* From -> To Stop Trip Finder & Public Transit Cost Savings */}
      <section className="mb-5 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0f766e]">
              Plan Your Ride • From → To
            </span>
            <p className="mt-0.5 mb-0 text-xs text-slate-500">
              Pick boarding and destination stops to see matching BRTS buses & savings vs Auto.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTripOpen((prev) => !prev)}
            className="min-h-[34px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            {tripOpen ? "Hide planner" : "Plan trip"}
          </button>
        </div>

        {tripOpen && (
          <div className="mt-3 space-y-3">
            <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[1fr_auto_1fr]">
              <select
                aria-label="From stop"
                value={fromStop.id}
                onChange={(e) => {
                  setFromStopId(e.target.value);
                  prefs.setSelectedStopId(e.target.value);
                }}
                className="min-h-[46px] w-full rounded-2xl border border-slate-300 bg-slate-50 px-3.5 text-sm font-bold text-slate-900 outline-none focus:border-[#0f766e] focus:bg-white"
              >
                {SURAT_STOPS.map((s) => (
                  <option key={s.id} value={s.id}>
                    From: {s.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  const prevFrom = fromStopId;
                  setFromStopId(toStopId);
                  setToStopId(prevFrom);
                }}
                aria-label="Swap stops"
                className="grid h-10 w-10 place-items-center justify-self-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-[#0f766e] hover:text-[#0f766e]"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>

              <select
                aria-label="To stop"
                value={toStop.id}
                onChange={(e) => setToStopId(e.target.value)}
                className="min-h-[46px] w-full rounded-2xl border border-slate-300 bg-slate-50 px-3.5 text-sm font-bold text-slate-900 outline-none focus:border-[#0f766e] focus:bg-white"
              >
                {SURAT_STOPS.map((s) => (
                  <option key={s.id} value={s.id}>
                    To: {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/75 px-4 py-2.5">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-600 text-white">
                  <PiggyBank className="h-4 w-4" />
                </span>
                <div className="text-xs">
                  <p className="m-0 font-extrabold text-emerald-950">
                    Save ~{tripSavings.savedPercent}% (₹{tripSavings.savedInr} saved) by choosing BRTS
                  </p>
                  <p className="m-0 font-medium text-emerald-800">
                    ~{tripSavings.km.toFixed(1)} km trip • BRTS ~₹{tripSavings.busFareInr} vs Auto/Cab ~₹
                    {tripSavings.autoFareInr}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200">
                {tripRoutes.length} {tripRoutes.length === 1 ? "bus" : "buses"} on this corridor
              </span>
            </div>

            {tripRoutes.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {tripRoutes.slice(0, 6).map((r) => {
                  const isSel = r.routeKey === activeRoute.routeKey;
                  const rIsLive =
                    Boolean(r.liveUnitId) &&
                    tracker.status === "LIVE" &&
                    ageInfo.ageSec <= 90;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedRouteKey(r.routeKey)}
                      className={`inline-flex min-h-[42px] items-center gap-2 rounded-2xl border px-3 text-xs font-bold transition ${
                        isSel
                          ? "border-[#0f766e] bg-[#0f766e] text-white"
                          : "border-slate-200 bg-slate-50 text-slate-800 hover:border-[#0f766e]"
                      }`}
                    >
                      <span>Bus {r.routeNo}</span>
                      <span className={isSel ? "text-teal-100" : "text-slate-500"}>
                        {r.origin} ↔ {r.destination}
                      </span>
                      {rIsLive && (
                        <span className="rounded-full bg-emerald-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                          LIVE
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="m-0 text-xs font-semibold text-slate-500">
                No single direct bus between these two stops — pick an interchange stop or search bus number above.
              </p>
            )}
          </div>
        )}
      </section>

      {/* HERO ETA ANSWER ABOVE THE MAP (~40px big type, visible in <3s!) */}
      <section className="mb-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-md sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-xl bg-[#0f766e] px-3 py-1 text-sm font-extrabold text-white">
                Bus {activeRoute.routeNo}
              </span>
              <span className="text-base font-bold text-slate-700">
                {t.towards} {activeRoute.destination}
              </span>
              {activeRoute.note && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                  {activeRoute.note}
                </span>
              )}
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
                Full corridor ~{activeRouteSavings.km.toFixed(1)} km • Save {activeRouteSavings.savedPercent}% vs Auto
              </span>
            </div>

            {activeRouteStops.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
                <span className="font-bold text-slate-700">Path:</span>
                {activeRouteStops.map((s, idx) => (
                  <span key={`${s.id}-${idx}`} className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => prefs.setSelectedStopId(s.id)}
                      className={`rounded-lg px-2 py-0.5 font-semibold transition ${
                        s.id === selectedStop.id
                          ? "bg-[#0f766e] text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {s.name}
                    </button>
                    {idx < activeRouteStops.length - 1 && (
                      <span className="text-slate-400">→</span>
                    )}
                  </span>
                ))}
              </div>
            )}

            {/* Big 40px ETA Display */}
            <div className="mt-3">
              {!activeRoute.liveUnitId ? (
                <p className="m-0 text-xl font-extrabold text-slate-800">
                  {t.noDeviceOnRoute}
                </p>
              ) : isFreshLive && eta ? (
                <>
                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="text-[40px] leading-none font-extrabold tracking-tight text-slate-900">
                      {eta.minutes} {t.min}
                    </span>
                    <span className="text-base font-bold text-emerald-700">
                      • {selectedStop.name} ({eta.stopsAway} {t.stopsAway})
                    </span>
                  </div>
                  <p className="mt-2 mb-0 text-sm font-semibold text-slate-600">
                    Bus {activeRoute.routeNo} {t.arrivesIn} {eta.minutes} {t.min} ·{" "}
                    {t.updatedAgo} {ageInfo.label}
                  </p>
                </>
              ) : isOldPos ? (
                <div className="flex items-start gap-2.5 text-[#b45309]">
                  <AlertTriangle className="mt-1 h-5 w-5 shrink-0" />
                  <div>
                    <p className="m-0 text-xl font-extrabold">
                      {t.lastSeenPrefix} {ageInfo.label}
                    </p>
                    <p className="mt-0.5 mb-0 text-sm font-semibold">
                      {t.arrivalMayBeWrong}
                    </p>
                  </div>
                </div>
              ) : activeRoute.liveUnitId && tracker.status === "CONNECTING" ? (
                <p className="m-0 text-xl font-extrabold text-[#b45309]">
                  {t.statusChecking}...
                </p>
              ) : (
                <p className="m-0 text-xl font-extrabold text-[#4b5563]">
                  {t.statusOffline} — {t.noDeviceOnRoute}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => prefs.toggleSavedBus(activeRoute.routeKey)}
              className={`inline-flex min-h-[48px] items-center gap-2 rounded-2xl border px-4 text-sm font-bold transition active:scale-95 ${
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
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#0f766e] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#115e59] active:scale-95"
            >
              <MapIcon className="h-4 w-4" />
              {showMap ? t.hideMap : t.showMap}
            </button>
          </div>
        </div>
      </section>

      {/* Map + Rider Arrival Card (Map only loaded when showMap is true) */}
      {showMap && (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
          <TrackerMap
            location={activeRoute.liveUnitId ? tracker.location : null}
            status={activeRoute.liveUnitId ? tracker.status : "OFFLINE"}
            userLocation={userCoords}
            nearestStop={nearestInfo?.stop ?? null}
            highlightedRoute={{
              label: `Bus ${activeRoute.routeNo}: ${activeRoute.origin} → ${activeRoute.destination}`,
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
    </AppShell>
  );
}
