import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Accessibility,
  ChevronRight,
  ExternalLink,
  FileText,
  Globe,
  HelpCircle,
  Mail,
  MapPin,
  Moon,
  Phone,
  ShieldCheck,
  Star,
  Ticket,
  Trash2,
  TrainFront,
  Wrench,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import {
  DATA_VERIFIED_LABEL,
  findRouteByParam,
  OFFICIAL_SITILINK_LINKS,
  SURAT_STOPS,
} from "@/data/suratBrts";
import { useRiderPrefs } from "@/hooks/useRiderPrefs";
import { useSupabaseTracker } from "@/hooks/useSupabaseTracker";
import { PageIntro } from "./-pageParts";

export const Route = createFileRoute("/account")({
  component: MorePage,
});

function MorePage() {
  const tracker = useSupabaseTracker();
  const prefs = useRiderPrefs();
  const [cleared, setCleared] = useState(false);

  const selectedStop =
    SURAT_STOPS.find((s) => s.id === prefs.selectedStopId) ?? SURAT_STOPS[0];

  const handleClearLocalData = () => {
    try {
      window.localStorage.clear();
      setCleared(true);
      window.setTimeout(() => window.location.reload(), 600);
    } catch {
      // ignore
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
        eyebrow="Passenger Guide, Fares, Support & Policies"
        title="Help, Fares & More"
        description="Official Surat Sitilink fares, 20% digital discounts, Metro & MMTH advisories, accessibility controls, and privacy/support contacts."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* 1. Accessibility, Theme & Language */}
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center gap-2.5">
            <Accessibility className="h-5 w-5 text-[#0f766e]" />
            <h2 className="m-0 text-lg font-extrabold text-slate-900">
              Display, Language &amp; Accessibility
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => prefs.setDarkMode(!prefs.darkMode)}
              className={`flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border px-3 text-sm font-bold transition ${
                prefs.darkMode
                  ? "border-[#0f766e] bg-[#0f766e] text-white"
                  : "border-slate-300 bg-slate-50 text-slate-800 hover:border-[#0f766e]"
              }`}
            >
              <Moon className="h-4 w-4" />
              {prefs.darkMode ? "Dark Mode: ON" : "Dark Mode: OFF"}
            </button>

            <button
              type="button"
              onClick={() => prefs.setLargeText(!prefs.largeText)}
              className={`flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border px-3 text-sm font-bold transition ${
                prefs.largeText
                  ? "border-[#0f766e] bg-[#0f766e] text-white"
                  : "border-slate-300 bg-slate-50 text-slate-800 hover:border-[#0f766e]"
              }`}
            >
              <span className="text-base font-extrabold">Aa</span>
              {prefs.largeText ? "Large Text: ON" : "Large Text: OFF"}
            </button>
          </div>

          <div className="mt-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Globe className="h-3.5 w-3.5 text-[#0f766e]" /> Language
            </p>
            <div className="grid grid-cols-3 gap-2">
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
                  className={`min-h-[44px] rounded-2xl border text-sm font-bold transition ${
                    prefs.lang === item.id
                      ? "border-[#0f766e] bg-[#0f766e] text-white"
                      : "border-slate-300 bg-white text-slate-800 hover:border-[#0f766e]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#0f766e]" />
              <span className="text-sm font-bold text-slate-700">
                Boarding stop: {selectedStop.name}
              </span>
            </div>
            <Link to="/transport" className="text-sm font-bold text-[#0f766e] hover:underline">
              Change
            </Link>
          </div>
        </section>

        {/* 2. Official Surat Sitilink Fares, 20% App Discount & Concessions */}
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center gap-2.5">
            <Ticket className="h-5 w-5 text-[#0f766e]" />
            <h2 className="m-0 text-lg font-extrabold text-slate-900">
              Fares, Passes &amp; 20% Digital Discount
            </h2>
          </div>

          <ul className="mt-3 mb-4 space-y-2 pl-4 text-sm text-slate-700">
            <li>
              <strong>Stage Fares:</strong> ₹5 (&lt;2 km), ₹10 (2–5 km), ₹15 (5–8 km), ₹20 (8–15 km),
              ₹25 (15+ km).
            </li>
            <li>
              <strong>20% App M-Ticket Discount:</strong> Book via official{" "}
              <em>Suman Pravas / Surat Sitilink App</em> for instant 20% off Adult &amp; Child
              tickets (₹4–₹20).
            </li>
            <li>
              <strong>Daily Unlimited Pass &amp; Concessions:</strong> ₹40 Daily Pass (revised ₹30–₹40
              SMC slabs), <strong>50% Senior Citizen</strong> &amp; up to{" "}
              <strong>80% Student</strong> concession passes.
            </li>
            <li>
              <strong>Cashless Turnstiles:</strong> Tap <em>Surat Money Card</em> or scan App QR
              M-Ticket at BRTS median turnstile gates.
            </li>
          </ul>

          <div className="flex flex-wrap gap-2">
            <a
              href={OFFICIAL_SITILINK_LINKS.appGuide}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl bg-[#0f766e] px-4 text-xs font-bold text-white hover:bg-[#115e59]"
            >
              Sitilink App (20% Off Tickets)
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href={OFFICIAL_SITILINK_LINKS.timetable}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl border border-slate-300 bg-white px-4 text-xs font-bold text-slate-800 hover:border-[#0f766e]"
            >
              Official Timetables
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </section>

        {/* 3. First-Time Rider Boarding Guide + 2026 Metro & MMTH Advisories */}
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center gap-2.5">
            <TrainFront className="h-5 w-5 text-[#0f766e]" />
            <h2 className="m-0 text-lg font-extrabold text-slate-900">
              Boarding Rules, Metro &amp; 2026 MMTH Advisories
            </h2>
          </div>

          <div className="mt-3 space-y-2.5 text-sm text-slate-700">
            <div className="rounded-2xl bg-teal-50/70 p-3">
              <p className="m-0 font-extrabold text-[#0f766e]">
                BRT Median Station vs City Roadside Bay
              </p>
              <p className="mt-1 mb-0 text-xs">
                <strong>BRT Buses (11–23):</strong> Enter central road-median enclosed stations via
                turnstile gates. <strong>City Buses (01, 102–903, SDB-1/2/3, 136 Airport):</strong>{" "}
                board from regular roadside/terminal bays.
              </p>
            </div>

            <div className="rounded-2xl bg-amber-50/80 p-3">
              <p className="m-0 font-extrabold text-amber-900">
                2026 Surat Railway Station MMTH &amp; Metro Links
              </p>
              <p className="mt-1 mb-0 text-xs text-amber-900">
                Multi-Modal Transport Hub (MMTH) and Surat Metro Red/Green Line work may shift pickup
                bays at Railway Station and Majura Gate. Check station platform boards at Bay A (BRT)
                vs Bays B–D (City Bus).
              </p>
            </div>

            <p className="m-0 text-xs text-slate-500">
              <strong>Operating Hours:</strong> Core corridors run roughly 06:00 AM – 10:45 PM.
            </p>
          </div>
        </section>

        {/* 4. Support, Official Grievances, Privacy, Terms & Saved Routes */}
        <section className="flex flex-col gap-4">
          {prefs.savedBuses.length > 0 && (
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2.5">
                <Star className="h-5 w-5 text-amber-500" />
                <h2 className="m-0 text-base font-extrabold text-slate-900">
                  Saved Routes ({prefs.savedBuses.length})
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
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl bg-slate-100 px-3 text-xs font-bold text-slate-800 hover:bg-teal-50 hover:text-[#0f766e]"
                    >
                      {r.serviceType} {r.routeNo}
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          <div
            id="legal"
            className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
          >
            <div className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <ShieldCheck className="h-5 w-5 text-[#0f766e]" />
              Support, Data Safety, Privacy &amp; Terms
            </div>

            <div className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">
              <p className="m-0">
                <strong>About TrackOurBus:</strong> Independent Surat commuter web guide built by
                TrackOurBus (Rideradar team) in collaboration with public SMC Sitilink timetable
                records ({DATA_VERIFIED_LABEL}).
              </p>
              <p className="m-0">
                <strong>Privacy &amp; Data Deletion:</strong> Your GPS coordinates for &ldquo;Near me&rdquo;
                are computed strictly inside your browser to sort nearest stations and are never sold
                or stored on external servers. Saved stops, preferences, and alerts live only in local
                browser storage.
              </p>
              <p className="m-0">
                <strong>Terms of Service:</strong> Timetables and ETAs are informational commuter aids;
                always check station boards and traffic conditions. For official SMC complaints,
                service adherence, or ticket refunds, contact Surat Sitilink directly below.
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
              <a
                href={`tel:${OFFICIAL_SITILINK_LINKS.tollFree}`}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-slate-800 hover:border-[#0f766e]"
              >
                <Phone className="h-3.5 w-3.5 text-[#0f766e]" />
                SMC Toll-Free: {OFFICIAL_SITILINK_LINKS.tollFree}
              </a>
              <a
                href={`mailto:${OFFICIAL_SITILINK_LINKS.feedbackEmail}`}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-slate-800 hover:border-[#0f766e]"
              >
                <Mail className="h-3.5 w-3.5 text-[#0f766e]" />
                {OFFICIAL_SITILINK_LINKS.feedbackEmail}
              </a>
              <a
                href="mailto:support@trackourbus.com?subject=TrackOurBus%20Bug%20or%20Route%20Update"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-slate-800 hover:border-[#0f766e]"
              >
                <HelpCircle className="h-3.5 w-3.5 text-[#0f766e]" />
                support@trackourbus.com
              </a>
              <a
                href={OFFICIAL_SITILINK_LINKS.portal}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-[#0f766e] hover:border-[#0f766e]"
              >
                <FileText className="h-3.5 w-3.5" />
                SMC Fleet Adherence Portal
              </a>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={handleClearLocalData}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {cleared ? "Preferences cleared!" : "Delete my saved local data"}
              </button>

              <Link
                to="/operator"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0f766e]"
              >
                <Wrench className="h-3.5 w-3.5" />
                Operator Diagnostics
              </Link>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
