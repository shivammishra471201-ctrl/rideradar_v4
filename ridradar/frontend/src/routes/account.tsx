import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ChevronRight,
  Globe,
  HelpCircle,
  MapPin,
  Star,
  Wrench,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { findRouteByParam, SURAT_STOPS } from "@/data/suratBrts";
import { useRiderPrefs } from "@/hooks/useRiderPrefs";
import { useSupabaseTracker } from "@/hooks/useSupabaseTracker";
import { PageIntro } from "./-pageParts";

export const Route = createFileRoute("/account")({
  component: MorePage,
});

function MorePage() {
  const tracker = useSupabaseTracker();
  const prefs = useRiderPrefs();
  const selectedStop =
    SURAT_STOPS.find((s) => s.id === prefs.selectedStopId) ?? SURAT_STOPS[1];

  return (
    <AppShell
      trackerStatus={tracker.status}
      trackerLocation={tracker.location}
      lang={prefs.lang}
      onLangChange={prefs.setLang}
    >
      <PageIntro
        eyebrow="Settings & Saved"
        title="More"
        description="Change language, manage your saved buses and stop, and view help."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Language Selection */}
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center gap-2.5">
            <Globe className="h-5 w-5 text-[#0f766e]" />
            <h2 className="m-0 text-lg font-extrabold text-slate-900">Language</h2>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {(
              [
                { id: "en", label: "English" },
                { id: "gu", label: "ગુજરાતી" },
                { id: "hi", label: "हिन्दी" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => prefs.setLang(item.id)}
                className={`min-h-[48px] rounded-2xl border text-sm font-bold transition ${
                  prefs.lang === item.id
                    ? "border-[#0f766e] bg-[#0f766e] text-white"
                    : "border-slate-300 bg-white text-slate-800 hover:border-[#0f766e]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#0f766e]" />
              <span className="text-sm font-bold text-slate-700">
                My stop: {selectedStop.name}
              </span>
            </div>
            <Link
              to="/transport"
              className="text-sm font-bold text-[#0f766e] hover:underline"
            >
              Change
            </Link>
          </div>
        </section>

        {/* Saved Buses + Help + Hidden Operator Link */}
        <section className="flex flex-col gap-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2.5">
              <Star className="h-5 w-5 text-amber-500" />
              <h2 className="m-0 text-lg font-extrabold text-slate-900">
                Saved buses ({prefs.savedBuses.length})
              </h2>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {prefs.savedBuses.map((key) => {
                const r = findRouteByParam(key);
                if (!r) return null;
                return (
                  <Link
                    key={key}
                    to="/tracking"
                    search={{ route: r.routeKey }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-slate-100 px-3.5 text-sm font-bold text-slate-800 hover:bg-teal-50 hover:text-[#0f766e]"
                  >
                    Bus {r.routeNo}
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <HelpCircle className="h-5 w-5 text-[#0f766e]" />
              Offline timetable & reliability
            </div>
            <p className="mt-2 mb-4 text-sm text-slate-600">
              Your saved buses, stop list, and route directory remain available on
              weak mobile networks. Live arrival times show only when the bus
              reported within the last 90 seconds.
            </p>
            <Link
              to="/operator"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0f766e]"
            >
              <Wrench className="h-3.5 w-3.5" />
              Operator hardware diagnostics
            </Link>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
