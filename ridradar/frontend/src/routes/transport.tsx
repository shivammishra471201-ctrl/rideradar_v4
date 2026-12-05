import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BusFront,
  Compass,
  Gauge,
  Route as RouteIcon,
  Search,
  Sparkles,
  TrainFront,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SignalBarsIcon, TransitBusIcon } from "@/components/Icons";
import {
  SURAT_BRTS_CORRIDORS,
  SURAT_BRTS_ROUTES,
} from "@/data/suratBrts";
import { useSupabaseTracker } from "@/hooks/useSupabaseTracker";
import { PageIntro } from "./-pageParts";

export const Route = createFileRoute("/transport")({
  component: TransportPage,
});

type PhaseFilter = "all" | "Phase 1" | "Phase 2";

function TransportPage() {
  const tracker = useSupabaseTracker();
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>("all");
  const [busLookup, setBusLookup] = useState("");

  const visibleCorridors =
    phaseFilter === "all"
      ? SURAT_BRTS_CORRIDORS
      : SURAT_BRTS_CORRIDORS.filter((c) => c.phase === phaseFilter);

  const quickBusMatches = useMemo(() => {
    const q = busLookup.trim().toLowerCase();
    const list = q
      ? SURAT_BRTS_ROUTES.filter((r) =>
          `${r.routeNo} ${r.origin} ${r.destination} ${r.note ?? ""}`
            .toLowerCase()
            .includes(q)
        )
      : SURAT_BRTS_ROUTES.slice(0, 8);
    return list.slice(0, 8);
  }, [busLookup]);

  return (
    <AppShell>
      <PageIntro
        eyebrow="Sitilink & BRTS Network"
        title="Nearby Transport & Corridors"
        description="Check your live GPS-tracked bus unit, search any Surat BRTS bus number, and explore Phase 1 & Phase 2 corridors."
      />

      {/* Featured Live Bus Card from Supabase */}
      <section className="animate-enter mb-7 overflow-hidden rounded-3xl border border-teal-200/80 bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 p-5 text-white shadow-xl shadow-teal-950/15 sm:p-7">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <div className="animate-float grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-lg shadow-emerald-500/30">
              <TransitBusIcon className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                  <span className="live-dot-ring text-emerald-400" />
                  {tracker.status} GPS FEED
                </span>
                <span className="text-xs font-medium text-slate-400">
                  Unit {tracker.location?.id ?? "tbeam_001"}
                </span>
              </div>
              <h2 className="mt-2 mb-1 text-xl font-extrabold tracking-tight text-white">
                RideRadar Express • Surat Live Unit
              </h2>
              <p className="m-0 text-xs text-slate-300">
                {tracker.location
                  ? `Currently reporting at ${tracker.location.latitude.toFixed(4)}, ${tracker.location.longitude.toFixed(4)}`
                  : "Waiting for latest GPS ping from the T-Beam tracker..."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-4 rounded-2xl bg-white/10 px-4 py-2.5 backdrop-blur-sm">
              <div>
                <p className="m-0 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Speed
                </p>
                <p className="m-0 flex items-center gap-1 text-sm font-bold text-white">
                  <Gauge className="h-3.5 w-3.5 text-emerald-400" />
                  {tracker.location?.speed != null
                    ? `${Math.round(tracker.location.speed)} km/h`
                    : "--"}
                </p>
              </div>
              <div className="h-7 w-px bg-white/15" />
              <div>
                <p className="m-0 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  GPS Signal
                </p>
                <div className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-white">
                  <SignalBarsIcon satellites={tracker.location?.satellites} />
                  <span>{tracker.location?.satellites ?? 0}</span>
                </div>
              </div>
            </div>

            <Link
              to="/tracking"
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition-all hover:bg-emerald-400 active:scale-95"
            >
              Track on Live Map
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Bus Number Finder Strip */}
      <section className="animate-enter-delay-1 mb-8 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="m-0 text-base font-extrabold text-slate-900">
              Quick BRTS / Sitilink Bus Lookup
            </h3>
            <p className="mt-0.5 mb-0 text-xs text-slate-500">
              Type any bus number (e.g. 01, 12, 116A, 136, 706) or stop name
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 sm:w-72 focus-within:border-teal-500 focus-within:bg-white">
            <Search className="h-4 w-4 text-teal-600" />
            <input
              value={busLookup}
              onChange={(e) => setBusLookup(e.target.value)}
              placeholder="Search bus no. or stop..."
              className="w-full border-0 bg-transparent text-xs font-semibold text-slate-900 outline-none"
            />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {quickBusMatches.map((r) => (
            <Link
              key={r.id}
              to="/tracking"
              search={{ route: r.routeNo }}
              className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 transition hover:border-teal-300 hover:bg-white hover:shadow-sm"
            >
              <span className="grid h-10 min-w-[46px] place-items-center rounded-xl bg-teal-600 px-2 text-xs font-extrabold text-white">
                {r.routeNo}
              </span>
              <div className="min-w-0">
                <p className="m-0 truncate text-xs font-bold text-slate-900">
                  {r.origin}
                </p>
                <p className="m-0 truncate text-[11px] text-slate-500">
                  → {r.destination}
                </p>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-4 text-right">
          <Link
            to="/routes"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:underline"
          >
            Browse all {SURAT_BRTS_ROUTES.length} Surat BRTS & Sitilink routes
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Corridors Filter Bar */}
      <div className="animate-enter-delay-1 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "Phase 1", "Phase 2"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setPhaseFilter(tab)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition-all active:scale-95 ${
                phaseFilter === tab
                  ? "bg-slate-900 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-slate-900"
              }`}
            >
              {tab === "all" ? "All 11 BRTS Corridors" : tab}
            </button>
          ))}
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <Sparkles className="h-3.5 w-3.5 text-teal-600" />
          Surat Municipal Corporation (Sitilink)
        </span>
      </div>

      {/* Corridors Grid */}
      <div className="animate-enter-delay-2 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visibleCorridors.map((corridor) => {
          const Icon =
            corridor.phase === "Phase 1"
              ? TrainFront
              : Number(corridor.id.replace("c", "")) % 2 === 0
                ? BusFront
                : Compass;
          return (
            <div
              key={corridor.id}
              className="group flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-lg"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br ${
                        corridor.phase === "Phase 1"
                          ? "from-teal-500 to-emerald-700"
                          : "from-sky-500 to-indigo-600"
                      } text-white shadow-xs`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-700">
                        {corridor.phase}
                      </span>
                      <h3 className="mt-0.5 mb-0 text-sm font-extrabold text-slate-900">
                        {corridor.name}
                      </h3>
                    </div>
                  </div>
                  {corridor.length && (
                    <span className="rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-700">
                      {corridor.length}
                    </span>
                  )}
                </div>

                <p className="mt-3.5 mb-0 text-sm font-semibold leading-snug text-slate-800">
                  {corridor.route}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                  <RouteIcon className="h-3.5 w-3.5 text-teal-600" />
                  BRTS Corridor
                </span>
                <Link
                  to="/routes"
                  className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 transition group-hover:gap-1.5"
                >
                  Find Bus
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
