import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Bell,
  Check,
  Clock,
  ExternalLink,
  MapPin,
  Share2,
  Ticket,
} from "lucide-react";
import {
  estimateEtaMinutes,
  getScheduleStatus,
  OFFICIAL_SITILINK_LINKS,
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
  const [nowMs, setNowMs] = useState(0);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    setNowMs(Date.now());
    const timer = window.setInterval(() => setNowMs(Date.now()), 5000);
    return () => window.clearInterval(timer);
  }, []);

  const t = COPY[lang];
  const ageInfo = formatDataAge(location?.receivedAt, nowMs);
  const isFreshLive =
    Boolean(activeRoute.liveUnitId) &&
    Boolean(location) &&
    status === "LIVE" &&
    ageInfo.ageSec <= 90;

  const eta =
    isFreshLive && location
      ? estimateEtaMinutes(location.latitude, location.longitude, selectedStop, location.speed)
      : null;

  const schedule = getScheduleStatus(activeRoute, nowMs || Date.UTC(2026, 0, 1, 5, 30));

  const canonicalUrl = `https://www.trackourbus.com/tracking?route=${encodeURIComponent(activeRoute.routeKey)}`;
  const shareText = isFreshLive
    ? `Live Bus ${activeRoute.routeNo} (${activeRoute.origin} to ${activeRoute.destination}) — Track here: ${canonicalUrl}`
    : `Surat ${activeRoute.serviceType} Route ${activeRoute.routeNo} (${activeRoute.origin} to ${activeRoute.destination}) schedule & stops: ${canonicalUrl}`;

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: `${activeRoute.serviceType} ${activeRoute.routeNo}`, text: shareText });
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
      {/* Bus Identity + Boarding Platform Clarity */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white ${
              activeRoute.serviceType === "BRT" ? "bg-[#0f766e]" : "bg-blue-700"
            }`}
          >
            <TransitBusIcon className="h-6 w-6" />
          </span>
          <div>
            <p className="m-0 text-xs font-bold uppercase tracking-wider text-[#0f766e]">
              {activeRoute.serviceType} {activeRoute.routeNo} •{" "}
              {activeRoute.serviceType === "BRT" ? "Median Bay" : "Roadside Stop"}
            </p>
            <h2 className="m-0 text-base font-extrabold text-slate-900">
              {activeRoute.origin}{" "}
              {activeRoute.direction === "bidirectional" ? "↔" : "→"}{" "}
              {activeRoute.destination}
            </h2>
          </div>
        </div>

        <span
          className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
            isFreshLive
              ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
              : schedule.isOperating
                ? "bg-teal-50 text-[#0f766e] ring-1 ring-teal-200"
                : "bg-slate-100 text-slate-600"
          }`}
        >
          {isFreshLive && <span className="h-2 w-2 rounded-full bg-emerald-600" />}
          {isFreshLive
            ? t.statusLive
            : schedule.isOperating
              ? schedule.periodLabel
              : "Ended for night"}
        </span>
      </div>

      {/* Live Arrival OR Scheduled Departure Box (Never shows dead data panic!) */}
      {isFreshLive && eta ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
          <p className="m-0 text-xs font-bold uppercase tracking-wider text-emerald-800">
            Live GPS • {selectedStop.name}
          </p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-[38px] leading-none font-extrabold tracking-tight text-slate-900">
              {eta.minutes} {t.min}
            </span>
            <span className="text-sm font-bold text-slate-700">
              • {eta.stopsAway === 0 ? "At station" : `${eta.stopsAway} ${t.stopsAway}`}
            </span>
          </div>
          <p className="mt-2 mb-0 flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
            <Clock className="h-3.5 w-3.5" />
            Updated {ageInfo.label} • Headway every {schedule.currentHeadwayMin} min
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-teal-200/80 bg-teal-50/50 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0f766e]">
              {selectedStop.name}
            </span>
            <span className="text-[11px] font-bold text-slate-500">
              {schedule.operatingWindow}
            </span>
          </div>
          {schedule.isOperating ? (
            <>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="text-[34px] leading-none font-extrabold tracking-tight text-slate-900">
                  ~{schedule.nextInMins[0]} {t.min}
                </span>
                <span className="text-xs font-bold text-slate-600">
                  then {schedule.nextInMins[1]}m, {schedule.nextInMins[2]}m
                </span>
              </div>
              <p className="mt-2 mb-0 text-xs font-semibold text-slate-600">
                Every {schedule.currentHeadwayMin} min ({schedule.periodLabel}) • Typical full run:{" "}
                {activeRoute.typicalMinutes} min
              </p>
            </>
          ) : (
            <p className="mt-2 mb-0 text-sm font-bold text-slate-700">
              Regular service runs {activeRoute.firstBus} – {activeRoute.lastBus} (every{" "}
              {activeRoute.peakHeadwayMin} min peak).
            </p>
          )}
        </div>
      )}

      {/* Selected Stop + Metro/MMTH Context */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
        <div className="flex items-center gap-2.5">
          <MapPin className="h-4 w-4 shrink-0 text-[#0f766e]" />
          <div>
            <p className="m-0 text-xs font-bold uppercase tracking-wider text-slate-500">
              Boarding Platform
            </p>
            <p className="m-0 font-bold text-slate-900">
              {selectedStop.name}{" "}
              <span className="font-semibold text-slate-500">
                ({activeRoute.serviceType === "BRT" ? "Inside Median BRTS Gate" : "Curbside City Bay"})
              </span>
            </p>
          </div>
        </div>
        {(selectedStop.metroLink || selectedStop.advisory || activeRoute.advisory) && (
          <p className="mt-2 mb-0 text-xs font-semibold text-amber-800 bg-amber-50 rounded-xl px-2.5 py-1.5">
            {selectedStop.metroLink ? `Metro: ${selectedStop.metroLink}. ` : ""}
            {selectedStop.advisory ?? activeRoute.advisory}
          </p>
        )}
      </div>

      {/* Primary Actions */}
      <div className="flex gap-2.5">
        <Link
          to="/alerts"
          search={{ route: activeRoute.routeKey }}
          className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#0f766e] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#115e59] active:scale-[0.98]"
        >
          <Bell className="h-4 w-4" />
          {t.alertMe}
        </Link>
        <button
          type="button"
          onClick={() => void handleShare()}
          className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 transition hover:border-[#0f766e] active:scale-[0.98]"
        >
          {shared ? <Check className="h-4 w-4 text-emerald-600" /> : <Share2 className="h-4 w-4" />}
          {shared ? "Copied" : t.shareMyBus}
        </button>
      </div>

      {/* 20% Off Official Sitilink Ticket Handoff (#75, #85) */}
      <a
        href={OFFICIAL_SITILINK_LINKS.appGuide}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100"
      >
        <span className="inline-flex items-center gap-2">
          <Ticket className="h-4 w-4 text-emerald-700" />
          Get 20% off M-Ticket on Sitilink App (₹4–₹20)
        </span>
        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
      </a>
    </aside>
  );
}
