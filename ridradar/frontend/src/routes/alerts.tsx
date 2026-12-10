import { useEffect, useMemo, useState } from "react";
import { createFileRoute, useSearch } from "@tanstack/react-router";
import {
  Bell,
  Check,
  PhoneCall,
  Share2,
  ShieldAlert,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import {
  estimateEtaMinutes,
  findRouteByParam,
  getScheduleStatus,
  SURAT_BRTS_ROUTES,
  SURAT_STOPS,
} from "@/data/suratBrts";
import { formatDataAge, useRiderPrefs } from "@/hooks/useRiderPrefs";
import { useSupabaseTracker } from "@/hooks/useSupabaseTracker";
import { COPY } from "@/lib/i18n";
import { PageIntro } from "./-pageParts";

export const Route = createFileRoute("/alerts")({
  validateSearch: (search: Record<string, unknown>): { route?: string } => ({
    ...(typeof search.route === "string" ? { route: search.route } : {}),
  }),
  component: AlertsPage,
});

function AlertsPage() {
  const tracker = useSupabaseTracker();
  const prefs = useRiderPrefs();
  const search = useSearch({ strict: false }) as { route?: string };
  const t = COPY[prefs.lang];

  const [selectedRouteKey, setSelectedRouteKey] = useState<string>(
    search.route ?? prefs.alertConfig?.routeKey ?? prefs.lastRouteKey ?? "12"
  );
  const [selectedStopId, setSelectedStopId] = useState<string>(
    prefs.alertConfig?.stopId ?? prefs.selectedStopId ?? "railway-station"
  );
  const [selectedMinutes, setSelectedMinutes] = useState<2 | 5 | 10 | 15 | 20 | 30>(
    prefs.alertConfig?.minutes ?? 5
  );
  const [shared, setShared] = useState(false);
  const [nowMs, setNowMs] = useState(0);
  const [notifStatus, setNotifStatus] = useState<"default" | "granted" | "denied">("default");

  useEffect(() => {
    if (search.route) {
      setSelectedRouteKey(search.route);
      prefs.setLastRouteKey(search.route);
    } else if (prefs.lastRouteKey) {
      setSelectedRouteKey(prefs.lastRouteKey);
    }
  }, [search.route]);

  useEffect(() => {
    setNowMs(Date.now());
    if (typeof Notification !== "undefined") {
      setNotifStatus(Notification.permission);
    }
    const id = window.setInterval(() => setNowMs(Date.now()), 5000);
    return () => window.clearInterval(id);
  }, []);

  const activeRoute = useMemo(
    () => findRouteByParam(selectedRouteKey) ?? SURAT_BRTS_ROUTES[0],
    [selectedRouteKey]
  );

  const selectedStop = useMemo(
    () => SURAT_STOPS.find((s) => s.id === selectedStopId) ?? SURAT_STOPS[0],
    [selectedStopId]
  );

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
  const nextScheduledMin = schedule.nextInMins[0] ?? null;

  const handleSetAlert = async (mins: 2 | 5 | 10 | 15 | 20 | 30) => {
    setSelectedMinutes(mins);
    prefs.setAlertConfig({
      routeKey: activeRoute.routeKey,
      stopId: selectedStop.id,
      minutes: mins,
    });
    prefs.setLastRouteKey(activeRoute.routeKey);
    prefs.setSelectedStopId(selectedStop.id);

    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      try {
        const perm = await Notification.requestPermission();
        setNotifStatus(perm);
      } catch {
        // ignore permission failure
      }
    }
  };

  // Trigger Service Worker notification cleanly if ETA hits user window
  useEffect(() => {
    if (!prefs.alertConfig || notifStatus !== "granted") return;
    const minsRemaining = eta?.minutes ?? nextScheduledMin;
    if (minsRemaining === null || minsRemaining > prefs.alertConfig.minutes) return;

    const triggerKey = `alert-fired-${prefs.alertConfig.routeKey}-${prefs.alertConfig.stopId}-${prefs.alertConfig.minutes}`;
    try {
      if (window.sessionStorage.getItem(triggerKey)) return;
      window.sessionStorage.setItem(triggerKey, "1");
      if ("serviceWorker" in navigator) {
        void navigator.serviceWorker.ready.then((reg) => {
          void reg.showNotification(
            `${activeRoute.serviceType} ${activeRoute.routeNo} arriving in ~${minsRemaining} min`,
            {
              body: `Towards ${activeRoute.destination} at ${selectedStop.name}`,
              icon: "/favicon.ico",
            }
          );
        });
      }
    } catch {
      // ignore notification failure
    }
  }, [eta?.minutes, nextScheduledMin, prefs.alertConfig, notifStatus, activeRoute, selectedStop]);

  // Clean canonical production share URL (zero Vercel staging URL, zero space after '?')
  const canonicalUrl = `https://www.trackourbus.com/tracking?route=${encodeURIComponent(activeRoute.routeKey)}`;
  const shareMessage = isFreshLive
    ? `Live Bus ${activeRoute.routeNo} (${activeRoute.origin} to ${activeRoute.destination}) at ${selectedStop.name}: ${canonicalUrl}`
    : `Surat ${activeRoute.serviceType} ${activeRoute.routeNo} (${activeRoute.origin} to ${activeRoute.destination}) schedule & map: ${canonicalUrl}`;

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${activeRoute.serviceType} ${activeRoute.routeNo}`,
          text: shareMessage,
        });
      } else {
        await navigator.clipboard?.writeText(shareMessage);
      }
      setShared(true);
      window.setTimeout(() => setShared(false), 2000);
    } catch {
      // cancelled
    }
  };

  return (
    <AppShell
      trackerStatus={tracker.status}
      trackerLocation={tracker.location}
      lang={prefs.lang}
      onLangChange={prefs.setLang}
    >
      <PageIntro
        eyebrow="Commuter Alerts & Safety"
        title="Arrival Alerts & Ride Share"
        description="Choose any of Surat's 85 routes and any boarding station. Works with both live GPS and scheduled departure reminders."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Flexible Arrival Alarm Card */}
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-teal-50 text-[#0f766e]">
              <Bell className="h-5 w-5" />
            </span>
            <div>
              <h2 className="m-0 text-lg font-extrabold text-slate-900">
                Notify Before Arrival
              </h2>
              <p className="m-0 text-xs font-semibold text-slate-500">
                Pick any bus and boarding station below
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                Bus Route (85 services)
              </label>
              <select
                aria-label="Alert bus route"
                value={activeRoute.routeKey}
                onChange={(e) => {
                  setSelectedRouteKey(e.target.value);
                  prefs.setLastRouteKey(e.target.value);
                }}
                className="min-h-[44px] w-full rounded-2xl border border-slate-300 bg-slate-50 px-3 text-sm font-bold text-slate-900 outline-none focus:border-[#0f766e] focus:bg-white"
              >
                {SURAT_BRTS_ROUTES.map((r) => (
                  <option key={r.id} value={r.routeKey}>
                    {r.serviceType} {r.routeNo} — {r.origin} ↔ {r.destination}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                Boarding Station
              </label>
              <select
                aria-label="Alert boarding station"
                value={selectedStop.id}
                onChange={(e) => {
                  setSelectedStopId(e.target.value);
                  prefs.setSelectedStopId(e.target.value);
                }}
                className="min-h-[44px] w-full rounded-2xl border border-slate-300 bg-slate-50 px-3 text-sm font-bold text-slate-900 outline-none focus:border-[#0f766e] focus:bg-white"
              >
                {SURAT_STOPS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.area})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {([2, 5, 10, 15, 20, 30] as const).map((mins) => {
              const active =
                prefs.alertConfig?.routeKey === activeRoute.routeKey &&
                prefs.alertConfig?.minutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => void handleSetAlert(mins)}
                  className={`flex min-h-[46px] items-center justify-between rounded-2xl border px-3.5 text-sm font-bold transition active:scale-[0.99] ${
                    active
                      ? "border-[#0f766e] bg-teal-50 text-[#0f766e]"
                      : "border-slate-300 bg-white text-slate-800 hover:border-[#0f766e]"
                  }`}
                >
                  <span>{mins} min</span>
                  {active && <Check className="h-4 w-4 text-[#0f766e]" />}
                </button>
              );
            })}
          </div>

          {prefs.alertConfig && (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-900">
              {t.alertSetPrefix} {activeRoute.serviceType} {activeRoute.routeNo} is{" "}
              {selectedMinutes} min from {selectedStop.name}.
              <p className="mt-1 mb-0 text-xs font-semibold text-emerald-800">
                {eta
                  ? `Live GPS currently ~${eta.minutes} min away.`
                  : nextScheduledMin !== null
                    ? `Next scheduled departure in ~${nextScheduledMin} min (Every ${schedule.currentHeadwayMin} min).`
                    : `Next service starts at ${activeRoute.firstBus} AM.`}
              </p>
            </div>
          )}

          <p className="mt-3 mb-0 text-xs text-slate-500">
            {notifStatus === "granted"
              ? "Browser & Service Worker notifications enabled for arrival reminders."
              : "Tap any reminder button above to allow browser arrival notifications."}
          </p>
        </section>

        {/* Share & Direct 112 Safety Card */}
        <section className="flex flex-col gap-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="m-0 text-lg font-extrabold text-slate-900">
              {t.shareMyBus}
            </h2>
            <p className="mt-1 mb-3 text-sm text-slate-600">
              Share your selected {activeRoute.serviceType} {activeRoute.routeNo} route link on WhatsApp or SMS.
            </p>
            <div className="mb-4 break-all rounded-2xl bg-slate-50 p-3.5 text-xs font-semibold text-slate-700">
              {shareMessage}
            </div>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0f766e] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#115e59] active:scale-[0.98]"
            >
              {shared ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
              {shared ? "Shared / Link Copied" : t.shareMyBus}
            </button>
          </div>

          <div className="rounded-3xl border border-red-200 bg-red-50/60 p-5 sm:p-6">
            <div className="flex items-center gap-2.5 text-[#b91c1c]">
              <ShieldAlert className="h-6 w-6" />
              <h2 className="m-0 text-lg font-extrabold">Emergency 112 Dialer</h2>
            </div>
            <p className="mt-1 mb-4 text-sm text-slate-700">
              Instant 1-tap dialer to India National Emergency Helpline (112) when you need urgent help.
            </p>
            <a
              href="tel:112"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#b91c1c] px-4 text-sm font-extrabold text-white transition hover:bg-red-800"
            >
              <PhoneCall className="h-4 w-4" />
              Call 112 Now
            </a>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
