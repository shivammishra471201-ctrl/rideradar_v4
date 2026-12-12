import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  BusFront,
  CheckCircle2,
  Clock,
  Compass,
  Gauge,
  LocateFixed,
  MapPin,
  Navigation,
  Radio,
  Repeat,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { TrackerMap } from "@/components/TrackerMap";
import {
  distanceKm,
  findRouteByParam,
  getRouteProgressAlongStops,
  getRouteStops,
  getScheduleStatus,
} from "@/data/suratBrts";
import { useRiderPrefs } from "@/hooks/useRiderPrefs";
import { useSupabaseTracker } from "@/hooks/useSupabaseTracker";

export const Route = createFileRoute("/tracking")({
  validateSearch: (search: Record<string, unknown>): { route?: string } => ({
    ...(typeof search.route === "string" ? { route: search.route } : {}),
  }),
  component: BrtsSingleDemoPage,
});

// Configurable GPS freshness thresholds aligned with 15s hardware upload cadence
const BRTS_LIVE_MAX_AGE_MS = 2 * 60_000; // <= 2 min = Live
const BRTS_WEAK_MAX_AGE_MS = 10 * 60_000; // 2–10 min = Signal weak; >10 min = Location unavailable

type FreshnessState = "LIVE" | "SIGNAL_WEAK" | "OFF_ROUTE" | "NOT_OPERATING" | "UNAVAILABLE";

function formatIstUpdate(iso: string | undefined, nowMs: number): {
  relative: string;
  exact: string;
  ageMs: number;
} {
  if (!iso || nowMs <= 0) return { relative: "No GPS signal", exact: "", ageMs: Infinity };
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return { relative: "No GPS signal", exact: "", ageMs: Infinity };
  const ageMs = Math.max(0, nowMs - ts);
  const secs = Math.floor(ageMs / 1000);
  const mins = Math.floor(secs / 60);
  const hrs = Math.floor(mins / 60);
  const days = Math.floor(hrs / 24);

  const relative =
    secs < 60
      ? `${secs} sec ago`
      : mins < 60
        ? `${mins} min ago`
        : hrs < 24
          ? `${hrs} hr ago`
          : `${days} day${days === 1 ? "" : "s"} ago`;

  const timeStr = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(ts));

  const dayStr = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
  }).format(new Date(ts));

  return { relative, exact: `${dayStr}, ${timeStr} IST`, ageMs };
}

export function BrtsSingleDemoPage() {
  const tracker = useSupabaseTracker();
  const prefs = useRiderPrefs();
  const [reverseDirection, setReverseDirection] = useState(false);
  const [nowMs, setNowMs] = useState(0);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [userAccuracy, setUserAccuracy] = useState<number | null>(null);
  const [gpsStatus, setGpsStatus] = useState<"idle" | "loading" | "granted" | "denied">("idle");

  const requestUserGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsStatus("denied");
      return;
    }
    setGpsStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setUserAccuracy(pos.coords.accuracy ?? null);
        setGpsStatus("granted");
      },
      () => setGpsStatus("denied"),
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  useEffect(() => {
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 5000);
    requestUserGps();
    return () => window.clearInterval(id);
  }, []);

  // Single focused BRTS demonstration route: BRT 12 (ONGC Colony <-> Sarthana Nature Park)
  const demoRoute = useMemo(() => findRouteByParam("12")!, []);
  const orderedStops = useMemo(() => {
    const base = getRouteStops(demoRoute);
    return reverseDirection ? [...base].reverse() : base;
  }, [demoRoute, reverseDirection]);

  const [selectedStopId, setSelectedStopId] = useState<string>(
    orderedStops[4]?.id ?? orderedStops[0]?.id ?? "svnit"
  );

  const selectedStop = useMemo(
    () => orderedStops.find((s) => s.id === selectedStopId) ?? orderedStops[0],
    [orderedStops, selectedStopId]
  );

  const busLocation = tracker.rawLastLocation;
  const lastUpdate = formatIstUpdate(busLocation?.receivedAt, nowMs);
  const schedule = getScheduleStatus(demoRoute, nowMs || Date.UTC(2026, 0, 1, 5, 30));

  const progress = useMemo(() => {
    if (!busLocation) return null;
    return getRouteProgressAlongStops(
      busLocation.latitude,
      busLocation.longitude,
      orderedStops,
      selectedStop.id
    );
  }, [busLocation, orderedStops, selectedStop.id]);

  // Honest GPS freshness & operating state
  let freshness: FreshnessState = "UNAVAILABLE";
  if (!schedule.isOperating && (!busLocation || lastUpdate.ageMs > BRTS_WEAK_MAX_AGE_MS)) {
    freshness = "NOT_OPERATING";
  } else if (busLocation && lastUpdate.ageMs <= BRTS_LIVE_MAX_AGE_MS) {
    freshness = progress?.isOffRoute ? "OFF_ROUTE" : "LIVE";
  } else if (busLocation && lastUpdate.ageMs <= BRTS_WEAK_MAX_AGE_MS) {
    freshness = "SIGNAL_WEAK";
  } else {
    freshness = "UNAVAILABLE";
  }

  // Transparent, explainable ETA along route geometry (only when LIVE & on-route)
  const reliableEtaMinutes = useMemo(() => {
    if (freshness !== "LIVE" || !busLocation || !progress) return null;
    if (progress.selectedIndex <= progress.nearestIndex) {
      return progress.selectedIndex === progress.nearestIndex ? 1 : null;
    }
    const speedKmh =
      busLocation.speed && busLocation.speed > 6 ? Math.min(42, busLocation.speed) : 21;
    const stopsRemaining = progress.selectedIndex - progress.nearestIndex;
    const travelMin = (progress.remainingKm / speedKmh) * 60;
    const dwellMin = stopsRemaining * 0.6; // ~36s station dwell per intermediate stop
    return Math.max(1, Math.round(travelMin + dwellMin));
  }, [freshness, busLocation, progress]);

  const straightLineMeters =
    userCoords && busLocation
      ? Math.round(
          distanceKm(
            userCoords.lat,
            userCoords.lng,
            busLocation.latitude,
            busLocation.longitude
          ) * 1000
        )
      : null;

  const formatDist = (meters: number) =>
    meters >= 1000 ? `${(meters / 1000).toFixed(2)} km` : `${meters} m`;

  const currentOrigin = reverseDirection ? demoRoute.destination : demoRoute.origin;
  const currentDestination = reverseDirection ? demoRoute.origin : demoRoute.destination;
  const nextStop = progress ? orderedStops[progress.nextIndex] : orderedStops[1];

  const statusBadge =
    freshness === "LIVE"
      ? { label: "Live", cls: "bg-[#20C997]/15 text-[#065f46] border-[#20C997]/40", dot: "bg-[#20C997]" }
      : freshness === "SIGNAL_WEAK"
        ? { label: "Signal weak", cls: "bg-amber-50 text-amber-800 border-amber-200", dot: "bg-amber-500" }
        : freshness === "OFF_ROUTE"
          ? { label: "Off route", cls: "bg-amber-50 text-amber-900 border-amber-300", dot: "bg-amber-600" }
          : freshness === "NOT_OPERATING"
            ? { label: "Not operating", cls: "bg-slate-100 text-slate-600 border-slate-200", dot: "bg-slate-400" }
            : { label: "Location unavailable", cls: "bg-slate-100 text-slate-700 border-slate-200", dot: "bg-slate-400" };

  return (
    <AppShell
      trackerStatus={freshness === "LIVE" ? "LIVE" : "OFFLINE"}
      trackerLocation={busLocation}
      lang={prefs.lang}
      onLangChange={prefs.setLang}
    >
      {/* Focused Single-Route BRTS Header */}
      <section className="mb-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#1677E8] text-white shadow-sm">
              <BusFront className="h-6 w-6" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-[#07182D] px-2.5 py-0.5 text-xs font-extrabold text-white">
                  BRT {demoRoute.routeNo}
                </span>
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-[#1677E8]">
                  Single-Bus Demonstration
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusBadge.cls}`}
                >
                  <span className={`h-2 w-2 rounded-full ${statusBadge.dot}`} />
                  {statusBadge.label}
                </span>
              </div>
              <h1 className="mt-2 mb-0 text-xl font-extrabold tracking-tight text-[#07182D] sm:text-2xl">
                {currentOrigin} → {currentDestination}
              </h1>
              <p className="mt-1 mb-0 text-xs font-medium text-slate-500">
                Vehicle: <strong>BUS NO. 1</strong> • {orderedStops.length}{" "}
                corridor stops • {demoRoute.distanceKmExact} km • Operating hours:{" "}
                {schedule.operatingWindow}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setReverseDirection((prev) => !prev)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl border border-slate-300 bg-white px-4 text-xs font-bold text-[#07182D] transition hover:border-[#1677E8] hover:text-[#1677E8]"
          >
            <Repeat className="h-4 w-4" />
            Reverse direction
          </button>
        </div>
      </section>

      {/* Persistent Passenger & Bus 1 Distance Card */}
      <section className="mb-4 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-[#07182D]">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
              You are here:{" "}
              {gpsStatus === "loading"
                ? "Locating..."
                : gpsStatus === "granted"
                  ? `GPS active${userAccuracy ? ` (±${Math.round(userAccuracy)} m)` : ""}`
                  : "Using selected stop (enable GPS for live distance)"}
            </span>
            <span className="text-slate-300">•</span>
            <span className="font-extrabold text-[#1677E8]">Bus 1 (BRT {demoRoute.routeNo})</span>
            {straightLineMeters !== null && (
              <>
                <span className="text-slate-300">•</span>
                <span className="font-extrabold text-[#07182D]">
                  Straight-line: {formatDist(straightLineMeters)}
                </span>
              </>
            )}
            {progress && (
              <>
                <span className="text-slate-300">•</span>
                <span className="font-bold text-slate-700">
                  Along route to stop: {progress.remainingKm.toFixed(2)} km
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={requestUserGps}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-xl bg-white px-2.5 font-bold text-[#1677E8] border border-blue-200 hover:bg-blue-50"
          >
            <LocateFixed className="h-3.5 w-3.5" />
            {gpsStatus === "granted" ? "Refresh GPS" : "Enable GPS"}
          </button>
        </div>
        {gpsStatus === "denied" && (
          <p className="mt-1 mb-0 text-[11px] font-semibold text-amber-800">
            Location permission denied — allow location access in your browser site settings to track your live distance to Bus 1.
          </p>
        )}
      </section>

      {/* Main Split: Map (Single Bus + Single Route) & Live Tracking Info Panel */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_390px]">
        <div className="space-y-2">
          <TrackerMap
            location={busLocation}
            status={freshness === "LIVE" ? "LIVE" : "OFFLINE"}
            userLocation={userCoords}
            userAccuracy={userAccuracy}
            showOfflineMarker={Boolean(busLocation)}
            intelligentCamera
            lastSeenRelative={busLocation ? `Last seen ${lastUpdate.relative}` : "Location unavailable"}
            lastSeenExact={busLocation ? lastUpdate.exact : undefined}
            locationUnavailableMessage={
              !busLocation ? "Location unavailable — no recent GPS ping" : undefined
            }
            focusStop={selectedStop}
            showDefaultBrtsStops={false}
            highlightedRoute={{
              label: `BRT ${demoRoute.routeNo}: ${currentOrigin} → ${currentDestination}`,
              busName: `BRT ${demoRoute.routeNo} • BUS NO. 1`,
              serviceType: "BRT",
              color: "#1677E8",
              stops: orderedStops,
            }}
          />
          <p className="m-0 px-1 text-[11px] font-medium text-slate-500">
            Route geometry note: Displays ordered corridor stop-to-stop geometry ({orderedStops.length} verified stops); road-snapped GTFS shape file is not yet in the repository.
          </p>
        </div>

        {/* Right Column: Live Info Card + Vertical Stop Timeline */}
        <div className="space-y-4">
          {/* Primary + Secondary + Supporting Info Card */}
          <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-900/5">
            {/* Primary: Arrival Estimate + Status */}
            <div className="rounded-2xl border border-slate-200 bg-[#F5F7FA] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  Selected Stop: {selectedStop.name}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold ${statusBadge.cls}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${statusBadge.dot}`} />
                  {statusBadge.label}
                </span>
              </div>

              {freshness === "LIVE" && reliableEtaMinutes !== null ? (
                <div className="mt-2">
                  <p className="m-0 text-4xl font-extrabold tracking-tight text-[#07182D]">
                    {reliableEtaMinutes} min
                  </p>
                  <p className="mt-1 mb-0 text-xs font-semibold text-[#065f46]">
                    Estimated arrival along route •{" "}
                    {progress ? `${progress.remainingKm.toFixed(1)} km remaining` : ""}
                  </p>
                </div>
              ) : freshness === "SIGNAL_WEAK" ? (
                <div className="mt-2 flex items-start gap-2 text-amber-800">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p className="m-0 text-xs font-bold">
                    GPS signal weak ({lastUpdate.relative}) — ETA hidden until fresh ping arrives.
                  </p>
                </div>
              ) : freshness === "OFF_ROUTE" ? (
                <div className="mt-2 flex items-start gap-2 text-amber-900">
                  <Compass className="mt-0.5 h-4 w-4 shrink-0" />
                  <p className="m-0 text-xs font-bold">
                    Bus is currently off the BRT {demoRoute.routeNo} corridor ({progress?.distanceToNearestKm.toFixed(1)} km from nearest stop).
                  </p>
                </div>
              ) : (
                <div className="mt-2">
                  <p className="m-0 text-base font-extrabold text-[#07182D]">
                    {freshness === "NOT_OPERATING"
                      ? "Service not operating"
                      : "Live ETA unavailable"}
                  </p>
                  <p className="mt-1 mb-0 text-xs font-semibold text-slate-500">
                    {busLocation
                      ? `Last GPS update ${lastUpdate.relative} (${lastUpdate.exact})`
                      : "Waiting for live GPS signal from bus."}
                  </p>
                </div>
              )}
            </div>

            {/* Secondary & Supporting Details */}
            <dl className="mt-4 mb-0 grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                <dt className="font-bold text-slate-400">Next Stop</dt>
                <dd className="mt-0.5 ml-0 font-extrabold text-[#07182D] truncate">
                  {nextStop?.name ?? "—"}
                </dd>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                <dt className="font-bold text-slate-400">Route Progress</dt>
                <dd className="mt-0.5 ml-0 font-extrabold text-[#1677E8]">
                  {progress ? `${progress.progressPercent}% complete` : "—"}
                </dd>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                <dt className="flex items-center gap-1 font-bold text-slate-400">
                  <Gauge className="h-3 w-3" /> Speed
                </dt>
                <dd className="mt-0.5 ml-0 font-extrabold text-[#07182D]">
                  {busLocation?.speed != null ? `${Math.round(busLocation.speed)} km/h` : "—"}
                </dd>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
                <dt className="flex items-center gap-1 font-bold text-slate-400">
                  <Radio className="h-3 w-3" /> Last GPS
                </dt>
                <dd className="mt-0.5 ml-0 font-extrabold text-[#07182D] truncate">
                  {busLocation ? lastUpdate.relative : "Unavailable"}
                </dd>
              </div>
            </dl>
          </aside>

          {/* Vertical Stop Timeline */}
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="m-0 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Route Stop Timeline ({orderedStops.length} stops)
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1677E8]">
                <Navigation className="h-3 w-3" /> Tap stop for ETA
              </span>
            </div>

            <ol className="m-0 max-h-[340px] space-y-1.5 overflow-y-auto pl-0 pr-1 list-none">
              {orderedStops.map((stop, idx) => {
                const isSelected = stop.id === selectedStop.id;
                const nearestIdx = progress?.nearestIndex ?? -1;
                const isPassed = nearestIdx >= 0 && idx < nearestIdx;
                const isCurrent = idx === nearestIdx;

                return (
                  <li key={`${stop.id}-${idx}`}>
                    <button
                      type="button"
                      onClick={() => setSelectedStopId(stop.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-left text-xs transition ${
                        isSelected
                          ? "border-[#1677E8] bg-blue-50 text-[#07182D] font-extrabold"
                          : isPassed
                            ? "border-slate-100 bg-slate-50/70 text-slate-400 font-semibold"
                            : "border-slate-200 bg-white text-slate-700 font-bold hover:border-[#1677E8]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        {isPassed ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-slate-400" />
                        ) : isCurrent ? (
                          <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[#20C997] text-[9px] font-extrabold text-white">
                            {idx + 1}
                          </span>
                        ) : (
                          <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-slate-200 text-[9px] font-extrabold text-slate-700">
                            {idx + 1}
                          </span>
                        )}
                        <span className="truncate">{stop.name}</span>
                      </span>

                      <span className="shrink-0 flex items-center gap-1">
                        {isCurrent && (
                          <span className="rounded-full bg-[#20C997]/20 px-2 py-0.5 text-[10px] font-extrabold text-[#065f46]">
                            Bus near
                          </span>
                        )}
                        {isSelected && (
                          <MapPin className="h-3.5 w-3.5 text-[#1677E8]" />
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
