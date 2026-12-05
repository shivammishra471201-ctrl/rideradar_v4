import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Clock3, Crosshair, Gauge, Satellite, Wifi } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SignalBarsIcon } from "@/components/Icons";
import { useSupabaseTracker } from "@/hooks/useSupabaseTracker";
import { PageIntro } from "./-pageParts";

export const Route = createFileRoute("/operator")({
  component: OperatorPage,
});

function OperatorPage() {
  const tracker = useSupabaseTracker();
  const loc = tracker.location;

  return (
    <AppShell trackerStatus={tracker.status} trackerLocation={loc}>
      <PageIntro
        eyebrow="Operator Diagnostics"
        title="Hardware & Stream Status"
        description="Internal device telemetry for field engineers (LilyGO T-Beam & Supabase Realtime)."
        rightSlot={
          <Link
            to="/account"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to More
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <DiagCard
          icon={<Crosshair className="h-5 w-5 text-[#0f766e]" />}
          label="Device ID"
          value={loc?.id ?? "Unavailable"}
        />
        <DiagCard
          icon={<Wifi className="h-5 w-5 text-[#0f766e]" />}
          label="Stream Status"
          value={tracker.status}
          sub={tracker.error ?? "Supabase Realtime + 5s poll"}
        />
        <DiagCard
          icon={<Clock3 className="h-5 w-5 text-[#0f766e]" />}
          label="Last Ping"
          value={loc ? new Date(loc.receivedAt).toLocaleTimeString() : "Unavailable"}
          sub={loc?.receivedAt}
        />
        <DiagCard
          icon={<Gauge className="h-5 w-5 text-[#0f766e]" />}
          label="Speed & Heading"
          value={loc?.speed != null ? `${loc.speed.toFixed(1)} km/h` : "Unavailable"}
          sub={loc?.heading != null ? `Heading: ${loc.heading.toFixed(1)}°` : undefined}
        />
        <DiagCard
          icon={<Satellite className="h-5 w-5 text-[#0f766e]" />}
          label="GPS Satellites"
          value={loc?.satellites != null ? `${loc.satellites} locked` : "Unavailable"}
          trailing={<SignalBarsIcon satellites={loc?.satellites} />}
        />
        <DiagCard
          icon={<Crosshair className="h-5 w-5 text-[#0f766e]" />}
          label="Raw Coordinates"
          value={
            loc ? `${loc.latitude.toFixed(6)}, ${loc.longitude.toFixed(6)}` : "Unavailable"
          }
        />
      </div>
    </AppShell>
  );
}

function DiagCard({
  icon,
  label,
  value,
  sub,
  trailing,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  trailing?: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-50">
          {icon}
        </span>
        {trailing}
      </div>
      <p className="mt-3 mb-0 text-xs font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="mt-1 mb-0 font-mono-code text-base font-extrabold text-slate-900">
        {value}
      </p>
      {sub && <p className="mt-1 mb-0 text-xs text-slate-500">{sub}</p>}
    </div>
  );
}
