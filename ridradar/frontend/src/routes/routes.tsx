import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpDown,
  Hash,
  MapPin,
  RotateCcw,
  RotateCw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { TransitBusIcon } from "@/components/Icons";
import {
  SURAT_BRTS_CORRIDORS,
  SURAT_BRTS_ROUTES,
  type BrtsCategory,
} from "@/data/suratBrts";
import { useSupabaseTracker } from "@/hooks/useSupabaseTracker";
import { PageIntro } from "./-pageParts";

export const Route = createFileRoute("/routes")({
  component: RoutesPage,
});

const QUICK_BUS_NUMBERS = ["01", "11", "12", "18", "106", "116A", "126", "136", "206", "706"];

const QUICK_PLACES = [
  "Railway Station",
  "Adajan G.S.R.T.C.",
  "Chowk",
  "V.N.S.G.U.",
  "Airport",
  "Dumas",
];

const CATEGORY_TABS: { id: BrtsCategory | "all"; label: string }[] = [
  { id: "all", label: `All Routes (${SURAT_BRTS_ROUTES.length})` },
  { id: "brts", label: "BRTS Trunk (01–22)" },
  { id: "feeder", label: "Station & Chowk (102–254)" },
  { id: "express", label: "Outer Links (305–716)" },
];

function RoutesPage() {
  const tracker = useSupabaseTracker();
  const [busQuery, setBusQuery] = useState("");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [category, setCategory] = useState<BrtsCategory | "all">("all");
  const [showCorridors, setShowCorridors] = useState(false);

  const swapLocations = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  const clearAll = () => {
    setBusQuery("");
    setOrigin("");
    setDestination("");
    setCategory("all");
  };

  const filteredRoutes = useMemo(() => {
    const qBus = busQuery.trim().toLowerCase();
    const qOrigin = origin.trim().toLowerCase();
    const qDest = destination.trim().toLowerCase();

    return SURAT_BRTS_ROUTES.filter((route) => {
      if (category !== "all" && route.category !== category) return false;
      const hay = `${route.routeNo} ${route.origin} ${route.destination} ${route.note ?? ""}`.toLowerCase();

      if (qBus) {
        const matchesNo = route.routeNo.toLowerCase().includes(qBus);
        const matchesText = hay.includes(qBus);
        if (!matchesNo && !matchesText) return false;
      }
      if (qOrigin && !hay.includes(qOrigin)) return false;
      if (qDest && !hay.includes(qDest)) return false;
      return true;
    }).sort((a, b) => {
      // Exact bus number matches first
      if (qBus) {
        const aExact = a.routeNo.toLowerCase() === qBus ? 0 : 1;
        const bExact = b.routeNo.toLowerCase() === qBus ? 0 : 1;
        if (aExact !== bExact) return aExact - bExact;
      }
      return 0;
    });
  }, [busQuery, origin, destination, category]);

  const hasFilters = Boolean(busQuery || origin || destination || category !== "all");

  return (
    <AppShell>
      <PageIntro
        eyebrow="Surat BRTS & Sitilink"
        title="Search Bus Number or Route"
        description="Search any Surat BRTS / Sitilink bus number (e.g. 12, 116A, 136, 706) or stop to find the route and jump straight to live tracking."
        rightSlot={
          <button
            type="button"
            onClick={() => setShowCorridors((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:border-teal-300 hover:text-teal-700 active:scale-95"
          >
            <Sparkles className="h-3.5 w-3.5 text-teal-600" />
            {showCorridors ? "Hide BRTS Corridors" : "View Phase 1 & 2 Corridors (11)"}
          </button>
        }
      />

      {/* Optional Phase 1 & 2 Corridors Accordion */}
      {showCorridors && (
        <section className="animate-enter mb-6 rounded-3xl border border-teal-200/80 bg-white p-5 shadow-md">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="m-0 text-base font-extrabold text-slate-900">
                Surat BRTS Corridors (Phase 1 & Phase 2)
              </h2>
              <p className="mt-0.5 mb-0 text-xs text-slate-500">
                Operational since 26 January 2014 by Surat Municipal Corporation (Sitilink)
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {SURAT_BRTS_CORRIDORS.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-teal-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-teal-800">
                    {c.phase} • {c.name}
                  </span>
                  {c.length && (
                    <span className="text-[11px] font-bold text-slate-500">{c.length}</span>
                  )}
                </div>
                <p className="mt-2 mb-0 text-xs font-semibold text-slate-800">{c.route}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[410px_minmax(0,1fr)]">
        {/* Left Uber/Rapido Style Bus Number + Trip Filter Card */}
        <section className="animate-enter h-fit rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-6 lg:sticky lg:top-20">
          <div className="flex items-center justify-between">
            <h2 className="m-0 text-base font-extrabold text-slate-900">Find Your Bus</h2>
            {hasFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-200"
              >
                <X className="h-3 w-3" />
                Clear
              </button>
            )}
          </div>
          <p className="mt-1 mb-4 text-xs text-slate-500">
            Search by bus number or filter by pickup & drop stop
          </p>

          {/* Direct Bus Number Search */}
          <div className="mb-4 flex items-center gap-2.5 rounded-2xl border-2 border-teal-500/30 bg-teal-50/40 px-3.5 py-2.5 focus-within:border-teal-600 focus-within:bg-white focus-within:ring-2 focus-within:ring-teal-500/15">
            <Hash className="h-4 w-4 shrink-0 text-teal-600" />
            <div className="w-full">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-teal-700">
                Bus / Route Number
              </label>
              <input
                value={busQuery}
                onChange={(e) => setBusQuery(e.target.value)}
                placeholder="e.g. 12, 116A, 136, 706"
                className="w-full border-0 bg-transparent p-0 text-sm font-bold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
              />
            </div>
            <Search className="h-4 w-4 shrink-0 text-teal-600" />
          </div>

          {/* Quick Bus Number Chips */}
          <div className="mb-5">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Quick Bus Numbers
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_BUS_NUMBERS.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setBusQuery(busQuery === num ? "" : num)}
                  className={`rounded-xl px-2.5 py-1 text-xs font-extrabold transition active:scale-95 ${
                    busQuery.toUpperCase() === num
                      ? "bg-teal-600 text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                  }`}
                >
                  #{num}
                </button>
              ))}
            </div>
          </div>

          <div className="relative flex flex-col gap-3 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 focus-within:border-teal-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-teal-500/15">
              <span className="h-3 w-3 shrink-0 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
              <div className="w-full">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  From / Stop 1
                </label>
                <input
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder="e.g. Railway Station, Chowk"
                  className="w-full border-0 bg-transparent p-0 text-sm font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={swapLocations}
              title="Swap stops"
              className="absolute top-[56%] right-4 z-10 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition hover:border-teal-400 hover:text-teal-700 active:scale-90"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
            </button>

            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 focus-within:border-teal-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-teal-500/15">
              <span className="h-3 w-3 shrink-0 rounded-xs bg-slate-900 ring-4 ring-slate-200" />
              <div className="w-full">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  To / Stop 2
                </label>
                <input
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Dumas, V.N.S.G.U., Airport"
                  className="w-full border-0 bg-transparent p-0 text-sm font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
                />
              </div>
            </div>
          </div>

          {/* Popular Stops */}
          <div className="mt-4">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Popular Surat Hubs
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PLACES.map((place) => (
                <button
                  key={place}
                  type="button"
                  onClick={() => setDestination(destination === place ? "" : place)}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition active:scale-95 ${
                    destination.toLowerCase() === place.toLowerCase()
                      ? "border-teal-500 bg-teal-50 text-teal-800"
                      : "border-slate-200 bg-white text-slate-600 hover:border-teal-300"
                  }`}
                >
                  <MapPin className="h-3 w-3 text-teal-600" />
                  {place}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right Matching Bus Routes List */}
        <section className="animate-enter-delay-1 flex flex-col gap-3.5">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition active:scale-95 ${
                    category === tab.id
                      ? "bg-slate-900 text-white shadow-xs"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-teal-300"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="text-xs font-semibold text-slate-500">
              Showing {filteredRoutes.length} route{filteredRoutes.length === 1 ? "" : "s"}
            </span>
          </div>

          {filteredRoutes.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <TransitBusIcon className="mx-auto h-10 w-10 text-slate-300" />
              <h3 className="mt-3 mb-1 text-base font-bold text-slate-900">
                No matching BRTS / Sitilink bus found
              </h3>
              <p className="mb-4 text-xs text-slate-500">
                Try another bus number (like 12, 106, 116A, 706) or clear filters.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-bold text-white hover:bg-teal-700"
              >
                Show All {SURAT_BRTS_ROUTES.length} Routes
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {filteredRoutes.map((route) => {
                const isLiveUnit = Boolean(route.liveUnitId && tracker.status === "LIVE");
                const badgeStyle =
                  route.category === "brts"
                    ? "from-teal-500 to-emerald-700"
                    : route.category === "feeder"
                      ? "from-sky-500 to-indigo-600"
                      : "from-amber-500 to-orange-600";

                return (
                  <div
                    key={route.id}
                    className="group flex flex-col justify-between gap-3 rounded-3xl border border-slate-200/90 bg-white p-4 shadow-xs transition-all duration-200 hover:border-teal-300 hover:shadow-md sm:flex-row sm:items-center sm:p-5"
                  >
                    <div className="flex items-start gap-3.5 sm:items-center">
                      <div
                        className={`grid h-13 min-w-[60px] shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${badgeStyle} px-2.5 text-white shadow-sm`}
                      >
                        <div className="text-center leading-none">
                          <span className="block text-[9px] font-bold uppercase opacity-80">
                            Bus
                          </span>
                          <span className="mt-0.5 block text-base font-extrabold tracking-tight">
                            {route.routeNo}
                          </span>
                        </div>
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                            {route.direction === "clockwise" ? (
                              <>
                                <RotateCw className="h-3 w-3 text-teal-600" />
                                Clockwise
                              </>
                            ) : route.direction === "anticlockwise" ? (
                              <>
                                <RotateCcw className="h-3 w-3 text-teal-600" />
                                Anti-Clockwise
                              </>
                            ) : (
                              <>
                                <ArrowLeftRight className="h-3 w-3 text-teal-600" />
                                Two-Way
                              </>
                            )}
                          </span>

                          {route.note && (
                            <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-700">
                              {route.note}
                            </span>
                          )}

                          {isLiveUnit && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 ring-1 ring-emerald-200">
                              <span className="live-dot-ring text-emerald-500" />
                              LIVE GPS ({route.liveUnitId})
                            </span>
                          )}
                        </div>

                        <h3 className="mt-1.5 mb-0 text-sm font-extrabold text-slate-900 sm:text-base">
                          {route.origin}{" "}
                          <span className="text-teal-600">
                            {route.direction === "bidirectional" ? "↔" : "→"}
                          </span>{" "}
                          {route.destination}
                        </h3>
                      </div>
                    </div>

                    <Link
                      to="/tracking"
                      search={{ route: route.routeNo }}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-teal-600 active:scale-95"
                    >
                      Track Bus {route.routeNo}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
