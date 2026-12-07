import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  Bell,
  Check,
  Clock,
  MapPin,
  Share2,
} from "lucide-react";
import {
  estimateEtaMinutes,
  type BrtsRoute,
  type SuratStop,
} from "@/data/suratBrts";
import { formatDataAge } from "@/hooks/useRiderPrefs";
import { COPY, type Lang } from "@/lib/i18n";
import type { TrackerLocation, TrackerStatus } from "@/types/telemetry";
import { TransitBusIcon } from "./Icons";

export function TrackerPanel({
  location,
  status,
  activeRoute,
  selectedStop,
  lang = "en",
}: {
  location: TrackerLocation | null;
  status: TrackerStatus;
  activeRoute: BrtsRoute;
  selectedStop: SuratStop;
  lang?: Lang;
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [shared, setShared] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 5000);
    return () => window.clearInterval(timer);
  }, []);

  const t = COPY[lang];
  const hasLiveDevice = Boolean(activeRoute.liveUnitId);
  const ageInfo = formatDataAge(location?.receivedAt, nowMs);
  const isFresh = Boolean(hasLiveDevice && location && status === "LIVE" && ageInfo.ageSec <= 90);
  const isStale = Boolean(hasLiveDevice && location && !isFresh);

  const eta =
    hasLiveDevice && location && isFresh
      ? estimateEtaMinutes(location.latitude, location.longitude, selectedStop, location.speed)
      : null;

  const shareText = `I am on Bus ${activeRoute.routeNo} ${t.towards.toLowerCase()} ${activeRoute.destination}. Follow me: ${
    typeof window !== "undefined" ? window.location.href : "https://rideradar-v4-five.vercel.app/"
  }`;

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: `Bus ${activeRoute.routeNo}`, text: shareText });
      } else {
        await navigator.clipboard?.writeText(shareText);
      }
      setShared(true);
      window.setTimeout(() => setShared(false), 2000);
    } catch {
      // user cancelled share
    }
  };

  return (
    <aside className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-900/5 sm:p-6">
      {/* Bus Identity + Honest Status */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#0f766e] text-white">
            <TransitBusIcon className="h-6 w-6" />
          </span>
          <div>
            <p className="m-0 text-xs font-bold uppercase tracking-wider text-[#0f766e]">
              Bus {activeRoute.routeNo}
            </p>
            <h2 className="m-0 text-lg font-extrabold text-slate-900">
              {t.towards} {activeRoute.destination}
            </h2>
          </div>
        </div>

        {!hasLiveDevice ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-[#4b5563]">
            {t.routeInfoOnly}
          </span>
        ) : isFresh ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
            <span className="h-2 w-2 rounded-full bg-emerald-600" />
            {t.statusLive}
          </span>
        ) : isStale ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-[#b45309] ring-1 ring-amber-200">
            <AlertTriangle className="h-3.5 w-3.5" />
            {t.statusDelayed}
          </span>
        ) : status === "CONNECTING" ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-[#b45309] ring-1 ring-amber-200">
            {t.statusChecking}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-[#4b5563]">
            {t.statusOffline}
          </span>
        )}
      </div>

      {/* Main Rider ETA Box (~40px big type!) */}
      {!hasLiveDevice ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="m-0 text-base font-bold text-slate-800">{t.noDeviceOnRoute}</p>
          <p className="mt-1 mb-0 text-sm text-slate-600">
            {activeRoute.origin} {activeRoute.direction === "bidirectional" ? "↔" : "→"}{" "}
            {activeRoute.destination}
          </p>
        </div>
      ) : isFresh && eta ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
          <p className="m-0 text-xs font-bold uppercase tracking-wider text-emerald-800">
            {selectedStop.name}
          </p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-[40px] leading-none font-extrabold tracking-tight text-slate-900">
              {eta.minutes} {t.min}
            </span>
            <span className="text-sm font-bold text-slate-700">
              • {eta.stopsAway === 0 ? "At stop" : `${eta.stopsAway} ${t.stopsAway}`}
            </span>
          </div>
          <p className="mt-2 mb-0 flex items-center gap-1.5 text-sm font-semibold text-emerald-900">
            <Clock className="h-4 w-4" />
            Bus {activeRoute.routeNo} {t.arrivesIn} {eta.minutes} {t.min} · {t.updatedAgo}{" "}
            {ageInfo.label}
          </p>
        </div>
      ) : isStale ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="m-0 text-base font-extrabold text-[#b45309]">
            {t.lastSeenPrefix} {ageInfo.label}
          </p>
          <p className="mt-1 mb-0 text-sm font-medium text-amber-900">
            {t.arrivalMayBeWrong}
          </p>
        </div>
      ) : status === "CONNECTING" ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="m-0 text-base font-bold text-[#b45309]">
            {t.statusChecking}...
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="m-0 text-base font-bold text-[#4b5563]">
            {t.statusOffline} — {t.noDeviceOnRoute}
          </p>
        </div>
      )}

      {/* Stop Summary */}
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3">
        <MapPin className="h-5 w-5 shrink-0 text-[#0f766e]" />
        <div className="min-w-0">
          <p className="m-0 text-xs font-bold uppercase tracking-wide text-slate-500">
            {t.nearestStop}
          </p>
          <p className="m-0 truncate text-base font-bold text-slate-900">{selectedStop.name}</p>
        </div>
      </div>

      {/* 48px Touch-Friendly Rider Actions */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <Link
          to="/alerts"
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#0f766e] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#115e59] active:scale-[0.98]"
        >
          <Bell className="h-4 w-4" />
          {t.alertMe}
        </Link>

        <button
          type="button"
          onClick={() => void handleShare()}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 transition hover:border-[#0f766e] hover:text-[#0f766e] active:scale-[0.98]"
        >
          {shared ? <Check className="h-4 w-4 text-emerald-700" /> : <Share2 className="h-4 w-4" />}
          {shared ? "Copied link" : t.shareMyBus}
        </button>
      </div>
    </aside>
  );
}
