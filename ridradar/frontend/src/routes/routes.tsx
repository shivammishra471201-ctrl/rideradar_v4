import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  ArrowRight,
  Hash,
  MapPin,
  RotateCcw,
  RotateCw,
  Search,
  Star,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { TransitBusIcon } from "@/components/Icons";
import {
  SURAT_BRTS_CORRIDORS,
  SURAT_BRTS_ROUTES,
  type BrtsCategory,
} from "@/data/suratBrts";
import { formatDataAge, useRiderPrefs } from "@/hooks/useRiderPrefs";
import { useSupabaseTracker } from "@/hooks/useSupabaseTracker";
import { COPY } from "@/lib/i18n";
import { PageIntro } from "./-pageParts";

export const Route = createFileRoute("/routes")({
  component: RoutesPage,
});

const QUICK_BUS_NUMBERS = ["01", "11", "12", "18", "106", "116A", "126", "136", "206", "706"];

const CATEGORY_TABS: { id: BrtsCategory | "all"; label: string }[] = [
  { id: "all", label: `All (${SURAT_BRTS_ROUTES.length})` },
  { id: "brts", label: "BRTS (01–22)" },
  { id: "feeder", label: "Station & Chowk" },
  { id: "express", label: "Outer Links" },
];

function RoutesPage() {
  const tracker = useSupabaseTracker();
  const prefs = useRiderPrefs();
  const t = COPY[prefs.lang];

  const [busQuery, setBusQuery] = useState("");
  const [stopQuery, setStopQuery] = useState("");
  const [category, setCategory] = useState<BrtsCategory | "all">("all");
  const [showCorridors, setShowCorridors] = useState(false);

  const ageInfo = formatDataAge(tracker.location?.receivedAt, Date.now());
  const isLiveNow = tracker.status === "LIVE" && ageInfo.ageSec <= 90;

  const filteredRoutes = useMemo(() => {
    const qBus = busQuery.trim().toLowerCase();
    const qStop = stopQuery.trim().toLowerCase();

    return SURAT_BRTS_ROUTES.filter((route) => {
      if (category !== "all" && route.category !== category) return false;
      const hay = `${route.routeNo} ${route.origin} ${route.destination} ${route.note ?? ""}`.toLowerCase();

      if (qBus && !route.routeNo.toLowerCase().includes(qBus) && !hay.includes(qBus)) {
        return false;
      }
      if (qStop && !hay.includes(qStop)) return false;
      return true;
    }).sort((a, b) => {
      // Live routes first, then exact bus number match
      const aLive = a.liveUnitId ? 0 : 1;
      const bLive = b.liveUnitId ? 0 : 1;
      if (aLive !== bLive) return aLive - bLive;
      if (qBus) {
        const aExact = a.routeNo.toLowerCase() === qBus ? 0 : 1;
        const bExact = b.routeNo.toLowerCase() === qBus ? 0 : 1;
        if (aExact !== bExact) return aExact - bExact;
      }
      return 0;
    });
  }, [busQuery, stopQuery, category]);

  const clearAll = () => {
    setBusQuery("");
    setStopQuery("");
    setCategory("all");
  };

  return (
    <AppShell
      trackerStatus={tracker.status}
      trackerLocation={tracker.location}
      lang={prefs.lang}
      onLangChange={prefs.setLang}
    >
      <PageIntro
        eyebrow="Surat Sitilink & BRTS"
        title="Routes"
        description="Search by bus number or stop. Routes with an active bus tracker are marked Live; all others show route information."
        rightSlot={
          <div className="flex flex-wrap gap-2">
            <Link
              to="/transport"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 hover:border-[#0f766e]"
            >
              <MapPin className="h-4 w-4 text-[#0f766e]" />
              Nearby stops
            </Link>
            <button
              type="button"
              onClick={() => setShowCorridors((prev) => !prev)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 hover:border-[#0f766e]"
            >
              {showCorridors ? "Hide corridors" : "Corridors (11)"}
            </button>
          </div>
        }
      />

      {showCorridors && (
        <section className="mb-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="m-0 mb-3 text-base font-extrabold text-slate-900">
            Surat BRTS Corridors (Phase 1 & Phase 2)
          </h2>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {SURAT_BRTS_CORRIDORS.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-teal-100 px-2 py-0.5 text-xs font-extrabold text-[#0f766e]">
                    {c.phase} • {c.name}
                  </span>
                  {c.length && (
                    <span className="text-xs font-bold text-slate-500">{c.length}</span>
                  )}
                </div>
                <p className="mt-2 mb-0 text-sm font-semibold text-slate-800">{c.route}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Search & Filters */}
      <section className="mb-5 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex min-h-[48px] items-center gap-2.5 rounded-2xl border border-slate-300 bg-slate-50 px-3.5 focus-within:border-[#0f766e] focus-within:bg-white">
            <Hash className="h-4 w-4 shrink-0 text-[#0f766e]" />
            <input
              value={busQuery}
              onChange={(e) => setBusQuery(e.target.value)}
              placeholder="Bus number (e.g. 12, 116A, 410)"
              className="w-full border-0 bg-transparent text-base font-bold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
            />
            {busQuery && (
              <button type="button" onClick={() => setBusQuery("")} aria-label="Clear bus query">
                <X className="h-4 w-4 text-slate-400" />
              </button>
            )}
          </div>

          <div className="flex min-h-[48px] items-center gap-2.5 rounded-2xl border border-slate-300 bg-slate-50 px-3.5 focus-within:border-[#0f766e] focus-within:bg-white">
            <Search className="h-4 w-4 shrink-0 text-[#0f766e]" />
            <input
              value={stopQuery}
              onChange={(e) => setStopQuery(e.target.value)}
              placeholder="Stop name (e.g. Railway Station, Dumas)"
              className="w-full border-0 bg-transparent text-base font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
            />
            {stopQuery && (
              <button type="button" onClick={() => setStopQuery("")} aria-label="Clear stop query">
                <X className="h-4 w-4 text-slate-400" />
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {QUICK_BUS_NUMBERS.map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setBusQuery(busQuery === num ? "" : num)}
              className={`min-h-[36px] rounded-xl px-3 text-xs font-extrabold transition ${
                busQuery.toUpperCase() === num
                  ? "bg-[#0f766e] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-[#0f766e]"
              }`}
            >
              Bus {num}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`min-h-[38px] rounded-full px-3.5 text-xs font-bold transition ${
                  category === tab.id
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-[#0f766e]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {(busQuery || stopQuery || category !== "all") && (
            <button
              type="button"
              onClick={clearAll}
              className="text-xs font-bold text-[#0f766e] hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* Route Cards List */}
      <div className="grid grid-cols-1 gap-3">
        {filteredRoutes.map((route) => {
          const isSaved = prefs.savedBuses.includes(route.routeKey);
          const hasDevice = Boolean(route.liveUnitId);

          return (
            <div
              key={route.id}
              className="flex flex-col justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:p-5"
            >
              <div className="flex items-start gap-3.5 sm:items-center">
                <span
                  className={`grid h-12 min-w-[60px] shrink-0 place-items-center rounded-2xl px-2.5 text-sm font-extrabold text-white ${
                    hasDevice ? "bg-[#0f766e]" : "bg-slate-700"
                  }`}
                >
                  {route.routeNo}
                </span>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {hasDevice ? (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          isLiveNow
                            ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                            : "bg-amber-50 text-[#b45309] ring-1 ring-amber-200"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isLiveNow ? "bg-emerald-600" : "bg-[#b45309]"
                          }`}
                        />
                        {isLiveNow ? t.liveTrackingBadge : t.statusDelayed}
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-[#4b5563]">
                        {t.routeInfoOnly}
                      </span>
                    )}

                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                      {route.direction === "clockwise" ? (
                        <>
                          <RotateCw className="h-3.5 w-3.5" /> Clockwise
                        </>
                      ) : route.direction === "anticlockwise" ? (
                        <>
                          <RotateCcw className="h-3.5 w-3.5" /> Anti-Clockwise
                        </>
                      ) : (
                        <>
                          <ArrowLeftRight className="h-3.5 w-3.5" /> Two-Way
                        </>
                      )}
                    </span>

                    {route.note && (
                      <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-[#0f766e]">
                        {route.note}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-1.5 mb-0 text-base font-extrabold text-slate-900">
                    {route.origin}{" "}
                    <span className="text-[#0f766e]">
                      {route.direction === "bidirectional" ? "↔" : "→"}
                    </span>{" "}
                    {route.destination}
                  </h3>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => prefs.toggleSavedBus(route.routeKey)}
                  className={`inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl border px-3.5 text-sm font-bold transition active:scale-95 ${
                    isSaved
                      ? "border-amber-300 bg-amber-50 text-amber-800"
                      : "border-slate-300 bg-white text-slate-700 hover:border-[#0f766e]"
                  }`}
                >
                  <Star className={`h-4 w-4 ${isSaved ? "fill-amber-500 text-amber-500" : ""}`} />
                  {isSaved ? t.saved : t.save}
                </button>

                <Link
                  to="/tracking"
                  search={{ route: route.routeKey }}
                  className={`inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl px-4 text-sm font-bold text-white transition active:scale-95 ${
                    hasDevice
                      ? "bg-[#0f766e] hover:bg-[#115e59]"
                      : "bg-slate-700 hover:bg-slate-800"
                  }`}
                >
                  {hasDevice ? "Track live" : "View route"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          );
        })}

        {filteredRoutes.length === 0 && (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center">
            <TransitBusIcon className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 mb-3 text-base font-bold text-slate-800">
              No matching bus route found
            </p>
            <button
              type="button"
              onClick={clearAll}
              className="min-h-[48px] rounded-2xl bg-[#0f766e] px-5 text-sm font-bold text-white"
            >
              Show all routes
            </button>
          </div>
        )}
      </div>
    </AppShell>
  );
}
