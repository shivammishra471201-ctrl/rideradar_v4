import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  CheckCircle2,
  Clock,
  Info,
  LocateFixed,
  MapPin,
  Radio,
  School,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { TrackerMap } from "@/components/TrackerMap";
import { distanceKm, getRouteProgressAlongStops } from "@/data/suratBrts";
import { useRiderPrefs } from "@/hooks/useRiderPrefs";
import { useSupabaseTracker } from "@/hooks/useSupabaseTracker";

export const Route = createFileRoute("/schools")({
  component: SchoolDemoPage,
});

// Single Sample School Configuration (scalable structure, 1 active demo school)
const DEMO_SCHOOL = {
  name: "RideRadar Demo School",
  busNumber: "Bus SD-01",
  routeName: "Morning Pickup Corridor (Illustrative Demo Route)",
  schedule: "Morning Pickup 7:05 AM • Afternoon Drop 1:45 PM",
  stops: [
    { id: "demo-vesu", name: "Vesu Gam", lat: 21.1422, lng: 72.7685 },
    { id: "demo-vip", name: "VR Mall / VIP Road", lat: 21.1456, lng: 72.7715 },
    { id: "demo-svnit", name: "SVNIT Circle", lat: 21.1648, lng: 72.7845 },
    { id: "demo-school", name: "RideRadar Demo School Campus", lat: 21.1846, lng: 72.8091 },
  ],
};

const SCHOOL_LIVE_MAX_AGE_MS = 2 * 60_000;
const SCHOOL_WEAK_MAX_AGE_MS = 10 * 60_000;

function formatParentTime(iso: string | undefined, nowMs: number): {
  relative: string;
  exact: string;
  ageMs: number;
} {
  if (!iso || nowMs <= 0) return { relative: "Unavailable", exact: "", ageMs: Infinity };
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return { relative: "Unavailable", exact: "", ageMs: Infinity };
  const ageMs = Math.max(0, nowMs - ts);
  const mins = Math.floor(ageMs / 60_000);
  const hrs = Math.floor(mins / 60);
  const days = Math.floor(hrs / 24);

  const relative =
    mins < 1
      ? "Just now"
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

  return { relative, exact: timeStr + " IST", ageMs };
}

function SchoolDemoPage() {
  const tracker = useSupabaseTracker();
  const prefs = useRiderPrefs();
  const [selectedStopId, setSelectedStopId] = useState(DEMO_SCHOOL.stops[2].id);
  const [nowMs, setNowMs] = useState(0);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [userAccuracy, setUserAccuracy] = useState<number | null>(null);
  const [gpsStatus, setGpsStatus] = useState<"idle" | "loading" | "granted" | "denied">("idle");

  const requestParentGps = () => {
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
    const t = window.setInterval(() => setNowMs(Date.now()), 5000);
    requestParentGps();
    return () => window.clearInterval(t);
  }, []);

  const selectedStop = useMemo(
    () => DEMO_SCHOOL.stops.find((s) => s.id === selectedStopId) ?? DEMO_SCHOOL.stops[0],
    [selectedStopId]
  );

  const busLocation = tracker.rawLastLocation;
  const lastUpdate = formatParentTime(busLocation?.receivedAt, nowMs);

  const progress = useMemo(() => {
    if (!busLocation) return null;
    return getRouteProgressAlongStops(
      busLocation.latitude,
      busLocation.longitude,
      DEMO_SCHOOL.stops,
      selectedStop.id
    );
  }, [busLocation, selectedStop.id]);

  // Parent-friendly truthful status
  const isFreshLive = Boolean(busLocation) && lastUpdate.ageMs <= SCHOOL_LIVE_MAX_AGE_MS;
  const isWeak =
    Boolean(busLocation) &&
    lastUpdate.ageMs > SCHOOL_LIVE_MAX_AGE_MS &&
    lastUpdate.ageMs <= SCHOOL_WEAK_MAX_AGE_MS;

  let parentStatus = "Location unavailable";
  let statusBadgeCls = "bg-slate-100 text-slate-600";
  if (isFreshLive && progress) {
    if (progress.distanceToNearestKm <= 0.15 && progress.nearestIndex === progress.selectedIndex) {
      parentStatus = "Reached pickup point";
      statusBadgeCls = "bg-[#20C997]/20 text-[#065f46]";
    } else if (progress.remainingKm <= 1.0 && progress.selectedIndex > progress.nearestIndex) {
      parentStatus = "Approaching your stop";
      statusBadgeCls = "bg-[#20C997]/20 text-[#065f46]";
    } else {
      parentStatus = "Bus on the way";
      statusBadgeCls = "bg-blue-50 text-[#1677E8]";
    }
  } else if (isWeak) {
    parentStatus = "GPS signal weak";
    statusBadgeCls = "bg-amber-50 text-amber-800";
  }

  const reliableEtaMin =
    isFreshLive && progress && progress.selectedIndex > progress.nearestIndex
      ? Math.max(1, Math.round((progress.remainingKm / 20) * 60))
      : null;

  const nextStop = progress ? DEMO_SCHOOL.stops[progress.nextIndex] : DEMO_SCHOOL.stops[1];
  const straightLineMeters =
    userCoords && busLocation
      ? Math.round(
          distanceKm(userCoords.lat, userCoords.lng, busLocation.latitude, busLocation.longitude) *
            1000
        )
      : null;

  return (
    <AppShell
      trackerStatus={isFreshLive ? "LIVE" : "OFFLINE"}
      trackerLocation={busLocation}
      lang={prefs.lang}
      onLangChange={prefs.setLang}
    >
      {/* Single Sample School Header */}
      <section className="mb-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#1677E8] text-white shadow-sm">
              <School className="h-6 w-6" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-extrabold text-amber-900 border border-amber-200">
                  Demo Environment • Illustrative Route
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusBadgeCls}`}>
                  {parentStatus}
                </span>
              </div>
              <h1 className="mt-2 mb-0 text-xl font-extrabold tracking-tight text-[#07182D] sm:text-2xl">
                {DEMO_SCHOOL.name}
              </h1>
              <p className="mt-1 mb-0 text-xs font-medium text-slate-500">
                {DEMO_SCHOOL.busNumber} • {DEMO_SCHOOL.routeName} • {DEMO_SCHOOL.schedule}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Persistent Parent & Bus 1 Distance Card */}
      <section className="mb-4 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-[#07182D]">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
              You are here:{" "}
              {gpsStatus === "loading"
                ? "Locating..."
                : gpsStatus === "granted"
                  ? `Parent GPS active${userAccuracy ? ` (±${Math.round(userAccuracy)} m)` : ""}`
                  : "Using selected pickup stop"}
            </span>
            <span className="text-slate-300">•</span>
            <span className="font-extrabold text-[#1677E8]">Bus 1 ({DEMO_SCHOOL.busNumber})</span>
            {straightLineMeters !== null && (
              <>
                <span className="text-slate-300">•</span>
                <span className="font-extrabold text-[#07182D]">
                  Straight-line:{" "}
                  {straightLineMeters >= 1000
                    ? `${(straightLineMeters / 1000).toFixed(2)} km`
                    : `${straightLineMeters} m`}
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={requestParentGps}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-xl border border-blue-200 bg-white px-2.5 font-bold text-[#1677E8] hover:bg-blue-50"
          >
            <LocateFixed className="h-3.5 w-3.5" />
            {gpsStatus === "granted" ? "Refresh GPS" : "Enable GPS"}
          </button>
        </div>
        {gpsStatus === "denied" && (
          <p className="mt-1 mb-0 text-[11px] font-semibold text-amber-800">
            Location permission denied — allow location in browser settings to view live parent-to-bus distance.
          </p>
        )}
      </section>

      {/* Parent Map + Parent-Friendly Reassuring Panel */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-2">
          <TrackerMap
            location={busLocation}
            status={isFreshLive ? "LIVE" : "OFFLINE"}
            userLocation={userCoords}
            userAccuracy={userAccuracy}
            showOfflineMarker={Boolean(busLocation)}
            intelligentCamera
            lastSeenRelative={busLocation ? `Last update ${lastUpdate.relative}` : "Location unavailable"}
            lastSeenExact={busLocation ? `Updated ${lastUpdate.exact}` : undefined}
            locationUnavailableMessage={
              !busLocation ? "Location unavailable — waiting for bus GPS" : undefined
            }
            focusStop={selectedStop}
            showDefaultBrtsStops={false}
            highlightedRoute={{
              label: `${DEMO_SCHOOL.busNumber} • ${DEMO_SCHOOL.routeName}`,
              busName: `${DEMO_SCHOOL.name} (${DEMO_SCHOOL.busNumber})`,
              color: "#1677E8",
              stops: DEMO_SCHOOL.stops,
            }}
          />
          <p className="m-0 flex items-center gap-1.5 px-1 text-[11px] font-medium text-slate-500">
            <Info className="h-3.5 w-3.5 shrink-0 text-[#1677E8]" />
            Demonstration notice: Route stops are illustrative demo data. No student names or personal details are stored or shown.
          </p>
        </div>

        <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-900/5 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-[#F5F7FA] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#1677E8]">
                {DEMO_SCHOOL.busNumber}
              </span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusBadgeCls}`}>
                {parentStatus}
              </span>
            </div>

            {reliableEtaMin !== null ? (
              <div className="mt-2">
                <p className="m-0 text-3xl font-extrabold text-[#07182D]">
                  ~{reliableEtaMin} min
                </p>
                <p className="mt-1 mb-0 text-xs font-semibold text-slate-600">
                  Expected at {selectedStop.name}
                </p>
              </div>
            ) : (
              <div className="mt-2 flex items-start gap-2 text-slate-700">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#1677E8]" />
                <p className="m-0 text-xs font-bold">
                  {busLocation
                    ? `Last GPS update ${lastUpdate.relative} (${lastUpdate.exact})`
                    : "Location unavailable — live arrival estimate will appear when the bus sends GPS data."}
                </p>
              </div>
            )}
          </div>

          <dl className="m-0 grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
              <dt className="font-bold text-slate-400">Next Pickup Stop</dt>
              <dd className="mt-0.5 ml-0 font-extrabold text-[#07182D] truncate">
                {nextStop.name}
              </dd>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3">
              <dt className="flex items-center gap-1 font-bold text-slate-400">
                <Radio className="h-3 w-3" /> Last Update
              </dt>
              <dd className="mt-0.5 ml-0 font-extrabold text-[#07182D]">
                {busLocation ? lastUpdate.relative : "Unavailable"}
              </dd>
            </div>
          </dl>

          <div className="flex items-center gap-2 rounded-2xl bg-blue-50 px-3.5 py-2.5 text-xs font-semibold text-[#07182D]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#1677E8]" />
            <span>Privacy-safe view: No student identities or personal contact details exposed.</span>
          </div>

          <div>
            <h2 className="m-0 mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Pickup Route Progress
            </h2>
            <ol className="m-0 space-y-1.5 pl-0 list-none">
              {DEMO_SCHOOL.stops.map((stop, idx) => {
                const isSelected = stop.id === selectedStop.id;
                const nearestIdx = progress?.nearestIndex ?? -1;
                const isPassed = nearestIdx >= 0 && idx < nearestIdx;

                return (
                  <li key={stop.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedStopId(stop.id)}
                      className={`flex w-full items-center justify-between gap-2 rounded-2xl border px-3 py-2 text-left text-xs transition ${
                        isSelected
                          ? "border-[#1677E8] bg-blue-50 text-[#07182D] font-extrabold"
                          : isPassed
                            ? "border-slate-100 bg-slate-50 text-slate-400 font-semibold"
                            : "border-slate-200 bg-white text-slate-700 font-bold hover:border-[#1677E8]"
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        {isPassed ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-slate-400" />
                        ) : (
                          <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-slate-200 text-[9px] font-extrabold text-slate-700">
                            {idx + 1}
                          </span>
                        )}
                        <span className="truncate">{stop.name}</span>
                      </span>
                      {isSelected && <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1677E8]" />}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
