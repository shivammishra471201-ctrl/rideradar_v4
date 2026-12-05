import { useMemo, useState } from "react";
import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { ArrowRight, Hash, MapPin, Search, ShieldCheck, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { TrackerMap } from "@/components/TrackerMap";
import { TrackerPanel } from "@/components/TrackerPanel";
import { SURAT_BRTS_ROUTES } from "@/data/suratBrts";
import { useSupabaseTracker } from "@/hooks/useSupabaseTracker";
import { PageIntro } from "./-pageParts";

export const Route = createFileRoute("/tracking")({
  validateSearch: (search: Record<string, unknown>): { route?: string } => ({
    ...(typeof search.route === "string" ? { route: search.route } : {}),
  }),
  component: TrackerPage,
});

export function TrackerPage() {
  const tracker = useSupabaseTracker();
  const search = useSearch({ strict: false }) as { route?: string };
  const [busInput, setBusInput] = useState(search.route ?? "");

  const matchedRoutes = useMemo(() => {
    const q = busInput.trim().toLowerCase();
    if (!q) return [];
    return SURAT_BRTS_ROUTES.filter((r) =>
      `${r.routeNo} ${r.origin} ${r.destination}`.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [busInput]);

  const activeRoute = useMemo(() => {
    const target = (search.route ?? busInput).trim().toLowerCase();
    if (!target) return null;
    return (
      SURAT_BRTS_ROUTES.find((r) => r.routeNo.toLowerCase() === target) ??
      matchedRoutes[0] ??
      null
    );
  }, [search.route, busInput, matchedRoutes]);

  return (
    <AppShell>
      <PageIntro
        eyebrow="Live Bus Radar"
        title={
          activeRoute
            ? `Route ${activeRoute.routeNo}: ${activeRoute.origin} → ${activeRoute.destination}`
            : "Track Your Bus in Real Time"
        }
        description="Search any Surat BRTS / Sitilink bus number below or watch live GPS movement, speed, and heading across Surat."
        rightSlot={
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200/90 bg-white/90 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs backdrop-blur-sm">
              <MapPin className="h-3.5 w-3.5 text-teal-600" />
              Surat, Gujarat
            </div>
            <Link
              to="/routes"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-teal-200 bg-teal-50/90 px-3.5 py-2 text-xs font-bold text-teal-700 transition hover:bg-teal-100 active:scale-95"
            >
              All 55 Routes
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        }
      />

      {/* Quick Bus Number Search Bar right on the Tracking Map */}
      <div className="animate-enter relative z-[600] mb-5">
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/90 bg-white/95 p-2 shadow-sm backdrop-blur-md">
          <div className="flex min-w-[220px] flex-1 items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-2 focus-within:bg-white focus-within:ring-2 focus-within:ring-teal-500/20">
            <Hash className="h-4 w-4 shrink-0 text-teal-600" />
            <input
              value={busInput}
              onChange={(e) => setBusInput(e.target.value)}
              placeholder="Search Surat BRTS bus number (e.g. 12, 116A, 136, 706) or stop..."
              className="w-full border-0 bg-transparent text-xs font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400 sm:text-sm"
            />
            {busInput ? (
              <button
                type="button"
                onClick={() => setBusInput("")}
                className="rounded-md p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
            )}
          </div>

          <div className="hidden items-center gap-1.5 pr-1 md:flex">
            {["01", "11", "12", "106", "116A", "136", "706"].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setBusInput(busInput === num ? "" : num)}
                className={`rounded-xl px-2.5 py-1.5 text-xs font-extrabold transition ${
                  busInput.toUpperCase() === num
                    ? "bg-teal-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                }`}
              >
                #{num}
              </button>
            ))}
          </div>
        </div>

        {/* Instant Search Results Dropdown Strip */}
        {busInput.trim().length > 0 && (
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {matchedRoutes.length > 0 ? (
              matchedRoutes.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setBusInput(r.routeNo)}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-teal-200/80 bg-white px-3.5 py-2.5 text-left shadow-sm transition hover:border-teal-400 hover:bg-teal-50/40"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="grid h-8 min-w-[42px] shrink-0 place-items-center rounded-xl bg-teal-600 px-2 text-xs font-extrabold text-white">
                      {r.routeNo}
                    </span>
                    <div className="min-w-0">
                      <p className="m-0 truncate text-xs font-bold text-slate-900">
                        {r.origin} {r.direction === "bidirectional" ? "↔" : "→"}{" "}
                        {r.destination}
                      </p>
                      <p className="m-0 text-[10px] font-medium text-slate-500">
                        {r.note ?? (r.liveUnitId ? `Live GPS unit: ${r.liveUnitId}` : "Surat Sitilink Route")}
                      </p>
                    </div>
                  </div>
                </button>
              ))
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-500">
                No BRTS / Sitilink route matched "{busInput}".
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_390px]">
        <TrackerMap location={tracker.location} status={tracker.status} />
        <TrackerPanel
          location={tracker.location}
          status={tracker.status}
          error={tracker.error}
        />
      </div>

      {/* Subtle Trust / Footer Strip */}
      <div className="animate-enter-delay-2 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-white/70 px-4 py-3 text-xs text-slate-500 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>
            Powered by LilyGO T-Beam hardware telemetry & Supabase Realtime WebSockets
          </span>
        </div>
        <span className="font-semibold text-slate-700">
          60fps smooth map glide • 55 Surat BRTS routes searchable
        </span>
      </div>
    </AppShell>
  );
}
