import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle, Gauge, GraduationCap, LocateFixed, MapPin, Share2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { TrackerMap } from "@/components/TrackerMap";
import { distanceKm, getNearestStops } from "@/data/suratBrts";
import { useRiderPrefs } from "@/hooks/useRiderPrefs";
import { useSupabaseTracker } from "@/hooks/useSupabaseTracker";

export const Route = createFileRoute("/svnit")({
  component: SvnitSegmentPage,
});

const SVNIT_ONLINE_THRESHOLD_MS = 2 * 60_000; // <= 2 minutes = Live

function formatLastSeenIst(iso: string | undefined, nowMs: number): {
  relative: string;
  exact: string;
  ageMs: number;
} {
  if (!iso || nowMs <= 0) {
    return { relative: "Location unavailable", exact: "", ageMs: Infinity };
  }
  const tsMs = Date.parse(iso);
  if (Number.isNaN(tsMs)) {
    return { relative: "Location unavailable", exact: "", ageMs: Infinity };
  }

  const ageMs = Math.max(0, nowMs - tsMs);
  const totalSec = Math.floor(ageMs / 1000);
  const mins = Math.floor(totalSec / 60);
  const hrs = Math.floor(mins / 60);
  const days = Math.floor(hrs / 24);

  let relative: string;
  if (totalSec < 60) {
    relative = `Last seen ${totalSec} sec ago`;
  } else if (mins < 60) {
    relative = `Last seen ${mins} min ago`;
  } else if (hrs < 24) {
    relative = `Last seen ${hrs} hr ago`;
  } else {
    relative = `Last seen ${days} day${days === 1 ? "" : "s"} ago`;
  }

  const istDayFmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const isToday = istDayFmt.format(new Date(tsMs)) === istDayFmt.format(new Date(nowMs));
  const timeStr = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(tsMs));

  const exact = isToday
    ? `Last seen today at ${timeStr} IST`
    : `Last seen ${new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
      }).format(new Date(tsMs))} at ${timeStr} IST`;

  return { relative, exact, ageMs };
}

function SvnitSegmentPage() {
  const tracker = useSupabaseTracker();
  const prefs = useRiderPrefs();
  const [copied, setCopied] = useState(false);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [nowMs, setNowMs] = useState(0);

  useEffect(() => {
    setNowMs(Date.now());
    const t = window.setInterval(() => setNowMs(Date.now()), 5000);
    return () => window.clearInterval(t);
  }, []);

  const busLocation = tracker.rawLastLocation;
  const lastSeen = formatLastSeenIst(busLocation?.receivedAt, nowMs);
  const isOnline = Boolean(busLocation) && lastSeen.ageMs <= SVNIT_ONLINE_THRESHOLD_MS;

  const nearbyPlace = busLocation
    ? getNearestStops(busLocation.latitude, busLocation.longitude, 1)[0]
    : null;

  const userToBusMeters =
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

  const handleShare = async () => {
    try {
      await navigator.clipboard?.writeText("https://www.trackourbus.com/svnit");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard error
    }
  };

  const handleMyGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {},
      { enableHighAccuracy: false, timeout: 6000 }
    );
  };

  const unavailableMessage =
    !tracker.loading && !busLocation
      ? tracker.error ?? "Location unavailable — no GPS data received yet"
      : undefined;

  return (
    <AppShell
      trackerStatus={isOnline ? "LIVE" : "OFFLINE"}
      trackerLocation={busLocation}
      lang={prefs.lang}
      onLangChange={prefs.setLang}
      fullBleed
    >
      {/* SVNIT Blue Segment Header */}
      <section
        className="mb-4 rounded-3xl border p-4 shadow-xs sm:p-5"
        style={{
          borderColor: "color-mix(in srgb, var(--seg-svnit) 30%, white)",
          background:
            "linear-gradient(135deg, var(--seg-svnit-soft) 0%, #ffffff 65%, #f0f9ff 100%)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white shadow-sm"
              style={{ backgroundColor: "var(--seg-svnit)" }}
            >
              <GraduationCap className="h-6 w-6" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="text-xs font-extrabold uppercase tracking-wider"
                  style={{ color: "var(--seg-svnit)" }}
                >
                  SVNIT Campus Bus
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    isOnline
                      ? "bg-emerald-100 text-emerald-800"
                      : busLocation
                        ? "bg-slate-200 text-slate-700"
                        : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isOnline ? "bg-emerald-600" : "bg-slate-500"
                    }`}
                  />
                  {isOnline ? "Live" : busLocation ? lastSeen.relative : "Location unavailable"}
                </span>
              </div>
              <h1 className="mt-0.5 mb-0 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                SVNIT Bus Live Location
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleMyGps}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-blue-200 bg-white px-3.5 text-xs font-bold text-blue-700 hover:bg-blue-50"
            >
              <LocateFixed className="h-4 w-4" />
              {userCoords ? "GPS active" : "My GPS"}
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl px-3.5 text-xs font-bold text-white shadow-xs transition hover:opacity-95"
              style={{ backgroundColor: "var(--seg-svnit)" }}
            >
              <Share2 className="h-4 w-4" />
              {copied ? "Copied" : "Share link"}
            </button>
          </div>
        </div>
      </section>

      {/* Main Split: Live Bus Map + Exact Location Card */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <TrackerMap
          location={busLocation}
          status={isOnline ? "LIVE" : "OFFLINE"}
          userLocation={userCoords}
          showOfflineMarker
          lastSeenRelative={lastSeen.relative}
          lastSeenExact={lastSeen.exact}
          locationUnavailableMessage={unavailableMessage}
          showDefaultBrtsStops={false}
        />

        <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-900/5">
          {tracker.loading && !busLocation ? (
            <p className="m-0 text-sm font-bold text-slate-600">Connecting to SVNIT bus...</p>
          ) : isOnline && busLocation ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                  Live (BUS NO. 1)
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600">
                  <Gauge className="h-3.5 w-3.5" />
                  {busLocation.speed != null ? `${Math.round(busLocation.speed)} km/h` : "0 km/h"}
                </span>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                <p className="m-0 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
                  <MapPin className="h-3.5 w-3.5" /> Nearby Location
                </p>
                <p className="mt-1 mb-0 text-base font-extrabold text-slate-900">
                  {nearbyPlace ? `Near ${nearbyPlace.stop.name}` : "SVNIT Campus"}
                </p>
                {userToBusMeters !== null && (
                  <p className="mt-1 mb-0 text-xs font-bold text-blue-700">
                    Distance from you:{" "}
                    {userToBusMeters >= 1000
                      ? `${(userToBusMeters / 1000).toFixed(1)} km`
                      : `${userToBusMeters} m`}
                  </p>
                )}
                <p className="mt-1 mb-0 text-xs font-semibold text-emerald-900">
                  {lastSeen.exact.replace("Last seen ", "Updated ")}
                </p>
              </div>
            </div>
          ) : busLocation ? (
            <div className="space-y-3" title={lastSeen.exact}>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                  Offline • Last Known Position
                </span>
                <span className="text-[11px] font-bold text-slate-500">BUS NO. 1</span>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="m-0 text-lg font-extrabold text-slate-900">{lastSeen.relative}</p>
                <p className="mt-0.5 mb-0 text-xs font-semibold text-slate-600">
                  {lastSeen.exact}
                </p>
                <p className="mt-2 mb-0 text-xs font-bold text-slate-800">
                  {nearbyPlace ? `Near ${nearbyPlace.stop.name}` : "SVNIT Campus"}
                </p>
                {userToBusMeters !== null && (
                  <p className="mt-1 mb-0 text-xs font-bold text-blue-700">
                    Distance from you:{" "}
                    {userToBusMeters >= 1000
                      ? `${(userToBusMeters / 1000).toFixed(1)} km`
                      : `${userToBusMeters} m`}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2 text-slate-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
              <div>
                <p className="m-0 text-sm font-extrabold text-slate-900">Location unavailable</p>
                <p className="mt-1 mb-0 text-xs text-slate-500">
                  {tracker.error ?? "No GPS coordinates in database yet."}
                </p>
              </div>
            </div>
          )}
        </aside>
      </div>
    </AppShell>
  );
}
