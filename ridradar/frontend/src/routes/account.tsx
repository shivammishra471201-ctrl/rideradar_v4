import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Bell,
  ChevronRight,
  Compass,
  HelpCircle,
  Radio,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { TransitBusIcon } from "@/components/Icons";
import { useSupabaseTracker } from "@/hooks/useSupabaseTracker";
import { PageIntro } from "./-pageParts";

export const Route = createFileRoute("/account")({
  component: AccountPage,
});

type Prefs = {
  autoFollow: boolean;
  arrivalAlerts: boolean;
  highContrastBadges: boolean;
};

const PREFS_KEY = "rideradar_prefs_v1";

function AccountPage() {
  const tracker = useSupabaseTracker();
  const [prefs, setPrefs] = useState<Prefs>({
    autoFollow: true,
    arrivalAlerts: true,
    highContrastBadges: false,
  });

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PREFS_KEY);
      if (saved) setPrefs((prev) => ({ ...prev, ...JSON.parse(saved) }));
    } catch {
      // ignore storage errors
    }
  }, []);

  const togglePref = (key: keyof Prefs) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        window.localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  return (
    <AppShell>
      <PageIntro
        eyebrow="Rider Profile"
        title="Account & Preferences"
        description="Customize your live bus tracking experience and check Rideradar telemetry health."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Left Settings & Preferences */}
        <div className="animate-enter flex flex-col gap-5">
          {/* Profile Card */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-4">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-700 text-white shadow-md shadow-teal-600/20">
                <UserRound className="h-7 w-7" />
              </div>
              <div>
                <h2 className="m-0 text-lg font-extrabold text-slate-900">
                  Surat Commuter
                </h2>
                <p className="mt-0.5 mb-0 text-xs text-slate-500">
                  Guest Mode • Instant Live Tracking Enabled
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              Active Rider
            </span>
          </div>

          {/* Interactive Preferences */}
          <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm">
            <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
              <SlidersHorizontal className="h-4 w-4 text-teal-600" />
              <h3 className="m-0 text-sm font-extrabold text-slate-900">
                Map & Tracking Preferences
              </h3>
            </div>

            <ToggleRow
              icon={<Compass className="h-4 w-4 text-teal-600" />}
              title="Auto-Follow Live Bus"
              description="Keep the map smoothly centered as new GPS coordinates arrive."
              checked={prefs.autoFollow}
              onToggle={() => togglePref("autoFollow")}
            />
            <ToggleRow
              icon={<Bell className="h-4 w-4 text-teal-600" />}
              title="Live Arrival Highlights"
              description="Show visual pulse indicators when the bus is actively moving."
              checked={prefs.arrivalAlerts}
              onToggle={() => togglePref("arrivalAlerts")}
            />
            <ToggleRow
              icon={<Radio className="h-4 w-4 text-teal-600" />}
              title="High-Visibility Status Badges"
              description="Enhance contrast for outdoor sunlight readability."
              checked={prefs.highContrastBadges}
              onToggle={() => togglePref("highContrastBadges")}
            />
          </div>
        </div>

        {/* Right Hardware & Support Card */}
        <aside className="animate-enter-delay-1 flex flex-col gap-4">
          <div className="rounded-3xl border border-slate-200/90 bg-gradient-to-br from-slate-900 to-teal-950 p-6 text-white shadow-lg">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/20 text-emerald-300">
                <TransitBusIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="m-0 text-[10px] font-bold uppercase tracking-widest text-emerald-300">
                  Telemetry Link
                </p>
                <h3 className="m-0 text-base font-extrabold text-white">
                  {tracker.location?.id ?? "T-Beam Device"}
                </h3>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Stream Status</span>
                <span className="font-bold text-emerald-300">{tracker.status}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Region</span>
                <span className="font-semibold text-white">Surat, Gujarat</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Sync Interval</span>
                <span className="font-semibold text-white">Realtime + 10s poll</span>
              </div>
            </div>

            <Link
              to="/tracking"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 transition hover:bg-emerald-400 active:scale-95"
            >
              Open Live Bus Map
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <HelpCircle className="h-4 w-4 text-teal-600" />
              Need Help?
            </div>
            <p className="mt-2 mb-0 text-xs leading-relaxed text-slate-500">
              If the bus marker shows <strong>OFFLINE</strong>, the onboard LilyGO T-Beam
              GPS module may be indoors or out of cellular/LoRa coverage. It will
              automatically resume as soon as a fresh fix arrives.
            </p>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}

function ToggleRow({
  icon,
  title,
  description,
  checked,
  onToggle,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 last:border-b-0">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-teal-50">
          {icon}
        </span>
        <div>
          <p className="m-0 text-sm font-bold text-slate-900">{title}</p>
          <p className="mt-0.5 mb-0 text-xs text-slate-500">{description}</p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ${
          checked ? "bg-teal-600" : "bg-slate-200"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}
