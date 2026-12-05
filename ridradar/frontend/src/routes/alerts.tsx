import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Bell,
  Check,
  PhoneCall,
  Share2,
  ShieldAlert,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import {
  estimateEtaMinutes,
  findRouteByParam,
  SURAT_STOPS,
} from "@/data/suratBrts";
import { formatDataAge, useRiderPrefs } from "@/hooks/useRiderPrefs";
import { useSupabaseTracker } from "@/hooks/useSupabaseTracker";
import { COPY } from "@/lib/i18n";
import { PageIntro } from "./-pageParts";

export const Route = createFileRoute("/alerts")({
  component: AlertsPage,
});

function AlertsPage() {
  const tracker = useSupabaseTracker();
  const prefs = useRiderPrefs();
  const t = COPY[prefs.lang];

  const [selectedMinutes, setSelectedMinutes] = useState<2 | 5 | 10>(
    prefs.alertConfig?.minutes ?? 5
  );
  const [shared, setShared] = useState(false);
  const [emergencyArmed, setEmergencyArmed] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  const activeRoute = findRouteByParam("12")!;
  const selectedStop =
    SURAT_STOPS.find((s) => s.id === prefs.selectedStopId) ?? SURAT_STOPS[1];
  const ageInfo = formatDataAge(tracker.location?.receivedAt, Date.now());
  const isFresh = tracker.status === "LIVE" && ageInfo.ageSec <= 90;

  const eta =
    isFresh && tracker.location
      ? estimateEtaMinutes(
          tracker.location.latitude,
          tracker.location.longitude,
          selectedStop,
          tracker.location.speed
        )
      : null;

  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      window.location.href = "tel:112";
      setCountdown(null);
      setEmergencyArmed(false);
      return;
    }
    const timer = window.setTimeout(() => setCountdown((c) => (c ?? 1) - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [countdown]);

  const handleSetAlert = async (mins: 2 | 5 | 10) => {
    setSelectedMinutes(mins);
    prefs.setAlertConfig({ routeKey: activeRoute.routeKey, minutes: mins });
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch {
        // ignore
      }
    }
  };

  const shareMessage = `I am on Bus ${activeRoute.routeNo} towards ${activeRoute.destination}. Follow me: ${
    typeof window !== "undefined"
      ? `${window.location.origin}/tracking?route=${activeRoute.routeKey}`
      : "https://rideradar-v4-five.vercel.app/tracking?route=12"
  }`;

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: `Bus ${activeRoute.routeNo}`, text: shareMessage });
      } else {
        await navigator.clipboard?.writeText(shareMessage);
      }
      setShared(true);
      window.setTimeout(() => setShared(false), 2000);
    } catch {
      // cancelled
    }
  };

  return (
    <AppShell
      trackerStatus={tracker.status}
      trackerLocation={tracker.location}
      lang={prefs.lang}
      onLangChange={prefs.setLang}
    >
      <PageIntro
        eyebrow="Rider Alerts & Safety"
        title="Arrival Alert & Safety"
        description="Set a bus arrival reminder for your stop, share your ride link, or access emergency help."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Arrival Alarm Card */}
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-teal-50 text-[#0f766e]">
              <Bell className="h-5 w-5" />
            </span>
            <div>
              <h2 className="m-0 text-lg font-extrabold text-slate-900">
                Tell me when Bus {activeRoute.routeNo} is
              </h2>
              <p className="m-0 text-sm text-slate-500">Stop: {selectedStop.name}</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5">
            {([2, 5, 10] as const).map((mins) => {
              const active = prefs.alertConfig?.minutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => void handleSetAlert(mins)}
                  className={`flex min-h-[48px] items-center justify-between rounded-2xl border px-4 text-base font-bold transition active:scale-[0.99] ${
                    active
                      ? "border-[#0f766e] bg-teal-50 text-[#0f766e]"
                      : "border-slate-300 bg-white text-slate-800 hover:border-[#0f766e]"
                  }`}
                >
                  <span>{mins} minutes away</span>
                  {active && <Check className="h-5 w-5 text-[#0f766e]" />}
                </button>
              );
            })}
          </div>

          {prefs.alertConfig && (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-900">
              {t.alertSetPrefix} Bus {activeRoute.routeNo} is {selectedMinutes} min away.
              {eta && eta.minutes <= selectedMinutes && (
                <p className="mt-1 mb-0 text-base font-extrabold text-[#0f766e]">
                  Bus {activeRoute.routeNo} is currently {eta.minutes} min away!
                </p>
              )}
            </div>
          )}

          <p className="mt-4 mb-0 text-xs text-slate-500">
            Keep this tab open in your browser for reliable arrival alerts on mobile phones.
          </p>
        </section>

        {/* Share & Accidental-Press-Proof Emergency 112 Card */}
        <section className="flex flex-col gap-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="m-0 text-lg font-extrabold text-slate-900">
              {t.shareMyBus}
            </h2>
            <p className="mt-1 mb-4 text-sm text-slate-600">
              Send your current bus and destination link to family or friends.
            </p>
            <div className="mb-4 rounded-2xl bg-slate-50 p-3.5 text-sm font-medium text-slate-700">
              {shareMessage}
            </div>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0f766e] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#115e59] active:scale-[0.98]"
            >
              {shared ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
              {shared ? "Shared / Copied" : t.shareMyBus}
            </button>
          </div>

          {/* Emergency 112 (2-step safety confirmation so it cannot be pressed by accident) */}
          <div className="rounded-3xl border border-red-200 bg-red-50/60 p-5 sm:p-6">
            <div className="flex items-center gap-2.5 text-[#b91c1c]">
              <ShieldAlert className="h-6 w-6" />
              <h2 className="m-0 text-lg font-extrabold">{t.emergencyCall}</h2>
            </div>
            <p className="mt-1 mb-4 text-sm text-slate-700">
              Two-step confirmation prevents accidental emergency calls while travelling.
            </p>

            {!emergencyArmed ? (
              <button
                type="button"
                onClick={() => setEmergencyArmed(true)}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#b91c1c] bg-white px-4 text-sm font-extrabold text-[#b91c1c] transition hover:bg-red-50 active:scale-[0.98]"
              >
                <PhoneCall className="h-4 w-4" />
                {t.emergencyCall}
              </button>
            ) : countdown === null ? (
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setCountdown(3)}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#b91c1c] px-4 text-sm font-extrabold text-white"
                >
                  <PhoneCall className="h-4 w-4" />
                  Confirm Call 112
                </button>
                <button
                  type="button"
                  onClick={() => setEmergencyArmed(false)}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#b91c1c] p-4 text-white">
                <span className="text-sm font-extrabold">
                  Calling 112 in {countdown}s...
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCountdown(null);
                    setEmergencyArmed(false);
                  }}
                  className="min-h-[40px] rounded-xl bg-white px-4 text-xs font-extrabold text-[#b91c1c]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
