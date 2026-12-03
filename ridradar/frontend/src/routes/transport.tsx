import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BusFront,
  Clock,
  Compass,
  Gauge,
  MapPin,
  PlaneLanding,
  Sparkles,
  TrainFront,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SignalBarsIcon, TransitBusIcon } from "@/components/Icons";
import { useSupabaseTracker } from "@/hooks/useSupabaseTracker";
import { PageIntro } from "./-pageParts";

export const Route = createFileRoute("/transport")({
  component: TransportPage,
});

type ModeFilter = "all" | "brts" | "city" | "shuttle";

const CORRIDORS = [
  {
    id: "brts-1",
    code: "BRTS 101",
    name: "Surat Railway Station ↔ Dumas / VR Mall",
    mode: "brts" as const,
    modeLabel: "BRTS Express",
    frequency: "Every 6–8 min",
    stops: ["Railway Station", "Majura Gate", "Athwa Gate", "SVNIT", "VR Mall"],
    icon: TrainFront,
    accent: "from-teal-500 to-emerald-600",
  },
  {
    id: "city-14",
    code: "CITY 14",
    name: "Adajan Gam ↔ Udhna Darwaja",
    mode: "city" as const,
    modeLabel: "City Bus",
    frequency: "Every 10–12 min",
    stops: ["Adajan", "Sardar Bridge", "Athwa Lines", "Ring Road", "Udhna"],
    icon: BusFront,
    accent: "from-sky-500 to-indigo-600",
  },
  {
    id: "brts-2",
    code: "BRTS 204",
    name: "Kamrej Terminal ↔ Sachin GIDC",
    mode: "brts" as const,
    modeLabel: "BRTS Express",
    frequency: "Every 8–10 min",
    stops: ["Kamrej", "Varachha", "Sahara Darwaja", "Udhna", "Sachin"],
    icon: Compass,
    accent: "from-emerald-500 to-teal-700",
  },
  {
    id: "shuttle-air",
    code: "AIRPORT",
    name: "Surat Airport ↔ Athwa & Station",
    mode: "shuttle" as const,
    modeLabel: "Airport Shuttle",
    frequency: "Every 20 min",
    stops: ["Surat Airport", "Dumas Road", "Piplod", "Athwa Gate", "Railway Station"],
    icon: PlaneLanding,
    accent: "from-amber-500 to-orange-600",
  },
];

function TransportPage() {
  const tracker = useSupabaseTracker();
  const [filter, setFilter] = useState<ModeFilter>("all");

  const visibleCorridors =
    filter === "all" ? CORRIDORS : CORRIDORS.filter((c) => c.mode === filter);

  return (
    <AppShell>
      <PageIntro
        eyebrow="Fleet & Corridors"
        title="Nearby Transport"
        description="Check your live GPS-tracked bus unit and browse Surat's major transit corridors."
      />

      {/* Featured Live Bus Card from Supabase */}
      <section className="animate-enter mb-8 overflow-hidden rounded-3xl border border-teal-200/80 bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 p-5 text-white shadow-xl shadow-teal-950/15 sm:p-7">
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

      {/* Filter Bar */}
      <div className="animate-enter-delay-1 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: "All Transit" },
              { id: "brts", label: "BRTS Express" },
              { id: "city", label: "City Bus" },
              { id: "shuttle", label: "Airport Shuttle" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition-all active:scale-95 ${
                filter === tab.id
                  ? "bg-slate-900 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <Sparkles className="h-3.5 w-3.5 text-teal-600" />
          Surat corridor directory (live GPS shown above)
        </span>
      </div>

      {/* Corridor Cards Grid */}
      <div className="animate-enter-delay-2 grid grid-cols-1 gap-4 md:grid-cols-2">
        {visibleCorridors.map((corridor) => {
          const Icon = corridor.icon;
          return (
            <div
              key={corridor.id}
              className="group flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-lg"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br ${corridor.accent} text-white shadow-sm`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-700">
                        {corridor.code}
                      </span>
                      <h3 className="mt-1 mb-0 text-base font-bold text-slate-900">
                        {corridor.name}
                      </h3>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-700">
                    <Clock className="h-3 w-3" />
                    {corridor.frequency}
                  </span>
                </div>

                {/* Stop Pills Timeline */}
                <div className="mt-4 flex flex-wrap items-center gap-1.5">
                  {corridor.stops.map((stop, index) => (
                    <span key={stop} className="inline-flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                        <MapPin className="h-3 w-3 text-teal-600" />
                        {stop}
                      </span>
                      {index < corridor.stops.length - 1 && (
                        <span className="text-xs text-slate-300">→</span>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                <span className="text-xs font-semibold text-slate-500">
                  {corridor.modeLabel}
                </span>
                <Link
                  to="/routes"
                  className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 transition group-hover:gap-2"
                >
                  View Stops & Plan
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
