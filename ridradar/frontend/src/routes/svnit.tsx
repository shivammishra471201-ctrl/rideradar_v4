import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  BusFront,
  Clock,
  Compass,
  GraduationCap,
  LocateFixed,
  MapPin,
  Share2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { TrackerMap } from "@/components/TrackerMap";
import {
  distanceKm,
  estimateEtaMinutes,
  SVNIT_ROUTES,
  SVNIT_STOPS,
  type SegmentStop,
} from "@/data/suratBrts";
import { formatDataAge, useRiderPrefs } from "@/hooks/useRiderPrefs";
import { useSupabaseTracker } from "@/hooks/useSupabaseTracker";

export const Route = createFileRoute("/svnit")({
  component: SvnitSegmentPage,
});

function SvnitSegmentPage() {
  const tracker = useSupabaseTracker();
  const prefs = useRiderPrefs();
  const [selectedRouteId, setSelectedRouteId] = useState(SVNIT_ROUTES[0].id);
  const [selectedStopId, setSelectedStopId] = useState(SVNIT_STOPS[0].id);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locError, setLocError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 5000);
    return () => window.clearInterval(t);
  }, []);

  const activeRoute = useMemo(
    () => SVNIT_ROUTES.find((r) => r.id === selectedRouteId) ?? SVNIT_ROUTES[0],
    [selectedRouteId]
  );

  const selectedStop: SegmentStop = useMemo(
    () => SVNIT_STOPS.find((s) => s.id === selectedStopId) ?? SVNIT_STOPS[0],
    [selectedStopId]
  );

  const ageInfo = formatDataAge(tracker.location?.receivedAt, nowMs);
  const isFreshLive =
    Boolean(activeRoute.liveUnitId) &&
    Boolean(tracker.location) &&
    tracker.status === "LIVE" &&
    ageInfo.ageSec <= 90;
  const isDelayed =
    Boolean(activeRoute.liveUnitId) && Boolean(tracker.location) && !isFreshLive;

  const eta =
    isFreshLive && tracker.location
      ? estimateEtaMinutes(
          tracker.location.latitude,
          tracker.location.longitude,
          selectedStop,
          tracker.location.speed
        )
      : null;

  const nearestCampusStop = useMemo(() => {
    if (!userCoords) return null;
    let best = SVNIT_STOPS[0];
    let bestKm = distanceKm(userCoords.lat, userCoords.lng, best.lat, best.lng);
    for (const s of SVNIT_STOPS.slice(1)) {
      const d = distanceKm(userCoords.lat, userCoords.lng, s.lat, s.lng);
      if (d < bestKm) {
        best = s;
        bestKm = d;
      }
    }
    return { stop: best, km: bestKm };
  }, [userCoords]);

  const handleNearMe = () => {
    setLocError(false);
    if (!navigator.geolocation) {
      setLocError(true);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserCoords(coords);
        let best = SVNIT_STOPS[0];
        let bestKm = distanceKm(coords.lat, coords.lng, best.lat, best.lng);
        for (const s of SVNIT_STOPS.slice(1)) {
          const d = distanceKm(coords.lat, coords.lng, s.lat, s.lng);
          if (d < bestKm) {
            best = s;
            bestKm = d;
          }
        }
        setSelectedStopId(best.id);
      },
      () => setLocError(true),
      { enableHighAccuracy: false, timeout: 6000 }
    );
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/svnit`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard error
    }
  };

  return (
    <AppShell
      trackerStatus={tracker.status}
      trackerLocation={tracker.location}
      lang={prefs.lang}
      onLangChange={prefs.setLang}
    >
      {/* Segment Header */}
      <section className="mb-5 rounded-3xl border border-teal-200/80 bg-gradient-to-br from-teal-50 via-white to-emerald-50/60 p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#0f766e] text-white shadow-sm">
              <GraduationCap className="h-6 w-6" />
            </span>
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0f766e]">
                SVNIT Surat Campus Segment
              </span>
              <h1 className="mt-0.5 mb-0 text-2xl font-extrabold tracking-tight text-slate-900">
                SVNIT Campus Shuttle & Gate Transfers
              </h1>
              <p className="mt-1 mb-0 text-sm text-slate-600">
                Track inside-campus shuttles from Main Gate to Library, CRC Academic Blocks & Hostels.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/tracking"
              search={{ route: "12" }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 hover:border-[#0f766e] hover:text-[#0f766e]"
            >
              <BusFront className="h-4 w-4" />
              City BRTS at Main Gate
            </Link>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl bg-[#0f766e] px-3.5 text-xs font-bold text-white hover:bg-[#115e59]"
            >
              <Share2 className="h-4 w-4" />
              {copied ? "Link copied" : "Share campus link"}
            </button>
          </div>
        </div>
      </section>

      {/* Shuttle Picker + Campus Stop Selector */}
      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Campus Shuttles
          </span>
          <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {SVNIT_ROUTES.map((r) => {
              const selected = r.id === activeRoute.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedRouteId(r.id)}
                  className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
                    selected
                      ? "border-[#0f766e] bg-[#0f766e] text-white shadow-sm"
                      : "border-slate-200 bg-slate-50 text-slate-800 hover:border-[#0f766e]"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={`rounded-lg px-2 py-0.5 text-xs font-extrabold ${
                        selected ? "bg-white/20 text-white" : "bg-teal-50 text-[#0f766e]"
                      }`}
                    >
                      {r.code}
                    </span>
                    <span
                      className={`text-[11px] font-bold ${
                        selected
                          ? "text-emerald-200"
                          : r.liveUnitId
                            ? "text-emerald-700"
                            : "text-slate-500"
                      }`}
                    >
                      {r.liveUnitId ? "Live GPS" : "Schedule info"}
                    </span>
                  </div>
                  <p className="mt-2 mb-0 text-sm font-extrabold">{r.name}</p>
                  <p
                    className={`mt-0.5 mb-0 text-xs ${
                      selected ? "text-teal-100" : "text-slate-500"
                    }`}
                  >
                    {r.schedule}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
              <MapPin className="h-4 w-4 text-[#0f766e]" />
              Campus Stop
            </span>
            <button
              type="button"
              onClick={handleNearMe}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-teal-50 px-3 text-xs font-bold text-[#0f766e] hover:bg-teal-100"
            >
              <LocateFixed className="h-4 w-4" />
              Find nearest campus stop
            </button>
          </div>

          <select
            aria-label="Choose SVNIT campus stop"
            value={selectedStop.id}
            onChange={(e) => setSelectedStopId(e.target.value)}
            className="mt-2.5 min-h-[48px] w-full rounded-2xl border border-slate-300 bg-slate-50 px-3.5 text-sm font-bold text-slate-900 outline-none focus:border-[#0f766e] focus:bg-white"
          >
            {SVNIT_STOPS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          {nearestCampusStop && userCoords && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs">
              <span className="font-bold text-blue-900">
                Nearest: {nearestCampusStop.stop.name} ({nearestCampusStop.km.toFixed(2)} km)
              </span>
              <a
                href={`https://www.google.com/maps/dir/?api=1&origin=${userCoords.lat},${userCoords.lng}&destination=${nearestCampusStop.stop.lat},${nearestCampusStop.stop.lng}&travelmode=walking`}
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
            <p className="mt-2 mb-0 text-xs font-semibold text-[#b45309]">
              Location unavailable — pick your campus stop manually above.
            </p>
          )}
        </section>
      </div>

      {/* Live Map + Shuttle Stops */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <TrackerMap
          location={activeRoute.liveUnitId ? tracker.location : null}
          status={activeRoute.liveUnitId ? tracker.status : "OFFLINE"}
          userLocation={userCoords}
          nearestStop={nearestCampusStop?.stop ?? null}
          showDefaultBrtsStops={false}
          highlightedRoute={{
            label: `${activeRoute.code}: ${activeRoute.name}`,
            color: "#0f766e",
            stops: activeRoute.stops,
          }}
        />

        <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0f766e]">
                {activeRoute.code}
              </span>
              <h2 className="mt-0.5 mb-0 text-xl font-extrabold text-slate-900">
                {activeRoute.name}
              </h2>
              <p className="mt-1 mb-0 text-xs text-slate-500">{activeRoute.subtitle}</p>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                isFreshLive
                  ? "bg-emerald-50 text-emerald-800"
                  : isDelayed
                    ? "bg-amber-50 text-[#b45309]"
                    : "bg-slate-100 text-[#4b5563]"
              }`}
            >
              {isFreshLive ? "Live" : isDelayed ? "Delayed" : "Schedule"}
            </span>
          </div>

          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            {!activeRoute.liveUnitId ? (
              <div className="flex items-start gap-2 text-slate-700">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#0f766e]" />
                <p className="m-0 text-sm font-semibold">
                  Schedule view only — {activeRoute.schedule}.
                </p>
              </div>
            ) : isFreshLive && eta ? (
              <>
                <p className="m-0 text-3xl font-extrabold text-slate-900">
                  {eta.minutes} min
                </p>
                <p className="mt-1 mb-0 text-xs font-semibold text-slate-600">
                  Arrives at {selectedStop.name} • Updated {ageInfo.label}
                </p>
              </>
            ) : isDelayed ? (
              <div className="flex items-start gap-2 text-[#b45309]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <p className="m-0 text-xs font-bold">
                  Last seen {ageInfo.label} — arrival timing may vary.
                </p>
              </div>
            ) : (
              <p className="m-0 text-sm font-bold text-slate-600">
                Shuttle tracker offline — follow regular campus loop ({activeRoute.schedule}).
              </p>
            )}
          </div>

          <div className="mt-4">
            <h3 className="m-0 text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Stops Along Route
            </h3>
            <ol className="mt-2.5 mb-0 space-y-2 pl-0 list-none">
              {activeRoute.stops.map((stop, idx) => {
                const isSel = stop.id === selectedStop.id;
                return (
                  <li key={stop.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedStopId(stop.id)}
                      className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left text-xs font-bold transition ${
                        isSel
                          ? "border-[#0f766e] bg-teal-50 text-[#0f766e]"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      <span>
                        {idx + 1}. {stop.name}
                      </span>
                      {isSel && <span className="text-[11px]">Selected</span>}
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
