import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { TrackerMap } from "@/components/TrackerMap";
import { TrackerPanel } from "@/components/TrackerPanel";
import { useSupabaseTracker } from "@/hooks/useSupabaseTracker";
import { PageIntro } from "./-pageParts";

export const Route = createFileRoute("/tracking")({
  component: TrackerPage,
});

export function TrackerPage() {
  const tracker = useSupabaseTracker();

  return (
    <AppShell>
      <PageIntro
        eyebrow="Live Bus Radar"
        title="Track Your Bus in Real Time"
        description="Watch live GPS movement, speed, and heading across Surat with instant Supabase Realtime updates."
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
              Plan Trip
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        }
      />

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
        <span className="font-semibold text-slate-700">Auto-sync every 10s + instant push</span>
      </div>
    </AppShell>
  );
}
