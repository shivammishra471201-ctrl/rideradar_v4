import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  BusFront,
  GraduationCap,
  HelpCircle,
  MapPin,
  Moon,
  Navigation,
  Phone,
  School,
  Sun,
} from "lucide-react";
import { BrandBusRadarIcon } from "./Icons";
import { COPY, getSavedLang, saveLang, type Lang } from "@/lib/i18n";
import { DATA_VERIFIED_LABEL, OFFICIAL_SITILINK_LINKS } from "@/data/suratBrts";
import { formatDataAge, useRiderPrefs } from "@/hooks/useRiderPrefs";
import type { TrackerLocation, TrackerStatus } from "@/types/telemetry";

export function AppShell({
  children,
  trackerStatus,
  trackerLocation,
  lang: controlledLang,
  onLangChange,
}: {
  children: ReactNode;
  trackerStatus?: TrackerStatus;
  trackerLocation?: TrackerLocation | null;
  lang?: Lang;
  onLangChange?: (lang: Lang) => void;
}) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const prefs = useRiderPrefs();
  const [internalLang, setInternalLang] = useState<Lang>("en");
  const [nowMs, setNowMs] = useState(0);

  useEffect(() => {
    setInternalLang(getSavedLang());
    setNowMs(Date.now());
    const t = window.setInterval(() => setNowMs(Date.now()), 5000);
    const onPrefs = () => setInternalLang(getSavedLang());
    window.addEventListener("rideradar-prefs-change", onPrefs);
    return () => {
      window.clearInterval(t);
      window.removeEventListener("rideradar-prefs-change", onPrefs);
    };
  }, []);

  const lang = controlledLang ?? internalLang;
  const t = COPY[lang];

  const handleLang = (next: Lang) => {
    setInternalLang(next);
    saveLang(next);
    onLangChange?.(next);
    window.dispatchEvent(new CustomEvent("rideradar-prefs-change"));
  };

  // Single truthful status: Live only <= 90s; otherwise cleanly shows Scheduled / Delayed
  const ageInfo = formatDataAge(trackerLocation?.receivedAt, nowMs);
  const isFreshLive =
    Boolean(trackerLocation) && trackerStatus === "LIVE" && ageInfo.ageSec <= 90;
  const isRecentDelay =
    Boolean(trackerLocation) && !isFreshLive && ageInfo.ageSec <= 15 * 60;

  const statusPill = isFreshLive
    ? {
        label: `${t.statusLive} • ${ageInfo.label}`,
        cls: "border-emerald-200 bg-emerald-50 text-emerald-800",
        dotCls: "bg-emerald-600",
      }
    : isRecentDelay
      ? {
          label: `${t.statusDelayed} • ${ageInfo.label}`,
          cls: "border-amber-200 bg-amber-50 text-[#b45309]",
          dotCls: "bg-[#b45309]",
        }
      : {
          label: t.statusScheduled,
          cls: "border-teal-200 bg-teal-50 text-[#0f766e]",
          dotCls: "bg-[#0f766e]",
        };

  const links = [
    { to: "/tracking" as const, matchPaths: ["/", "/tracking"], label: t.navHome, icon: Navigation },
    { to: "/routes" as const, matchPaths: ["/routes", "/transport"], label: t.navRoutes, icon: BusFront },
    { to: "/alerts" as const, matchPaths: ["/alerts"], label: t.navAlerts, icon: Bell },
    { to: "/account" as const, matchPaths: ["/account", "/operator"], label: t.navMore, icon: HelpCircle },
  ];

  const isSvnit = pathname === "/svnit";
  const isSchools = pathname === "/schools";

  return (
    <div className="min-h-screen flex flex-col text-base">
      <header className="sticky top-0 z-[900] border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/tracking" className="group flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#0f766e] text-white shadow-sm">
              <BrandBusRadarIcon className="h-6 w-6" />
            </span>
            <div className="leading-tight">
              <span className="block text-[17px] font-extrabold tracking-tight text-slate-900">
                TrackOurBus
              </span>
              <span className="block text-[11px] font-semibold text-[#0f766e]">
                Surat BRTS &amp; City Bus
              </span>
            </div>
          </Link>

          <nav
            className="hidden md:flex items-center gap-1 rounded-2xl bg-slate-100 p-1 border border-slate-200/70"
            aria-label="Primary navigation"
          >
            {links.map(({ to, matchPaths, label, icon: Icon }) => {
              const isActive = matchPaths.includes(pathname);
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-1.5 text-sm font-bold transition-all ${
                    isActive
                      ? "bg-white text-[#0f766e] shadow-xs ring-1 ring-slate-200"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/70"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {/* Consistent Language Switcher across all pages */}
            <div
              className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5"
              role="group"
              aria-label="Language"
            >
              {(
                [
                  { id: "en", label: "EN", title: "English" },
                  { id: "gu", label: "ગુજરાતી", title: "Gujarati" },
                  { id: "hi", label: "हिन्दी", title: "Hindi" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  title={item.title}
                  onClick={() => handleLang(item.id)}
                  className={`min-h-[34px] rounded-lg px-2 text-xs font-bold transition ${
                    lang === item.id
                      ? "bg-[#0f766e] text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Site-wide Dark Mode toggle */}
            <button
              type="button"
              onClick={() => prefs.setDarkMode(!prefs.darkMode)}
              aria-label={prefs.darkMode ? "Switch to light mode" : "Switch to dark mode"}
              title={prefs.darkMode ? "Light mode" : "Dark mode"}
              className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-[#0f766e] hover:text-[#0f766e]"
            >
              {prefs.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {trackerStatus !== undefined && (
              <div
                className={`hidden lg:inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${statusPill.cls}`}
              >
                <span className={`h-2 w-2 rounded-full ${statusPill.dotCls}`} />
                <span>{statusPill.label}</span>
              </div>
            )}
          </div>
        </div>

        {/* Clean, quiet secondary bar for City Services & Campus/School Shuttles */}
        <div className="border-t border-slate-100 bg-slate-50/80">
          <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 overflow-x-auto px-4 py-1.5 sm:px-6">
            <div className="flex items-center gap-1.5">
              <Link
                to="/tracking"
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  !isSvnit && !isSchools
                    ? "bg-[#0f766e] text-white"
                    : "text-slate-600 hover:bg-white hover:text-[#0f766e]"
                }`}
              >
                <BusFront className="h-3.5 w-3.5" />
                <span>Surat Network (85 routes)</span>
              </Link>
              <Link
                to="/transport"
                className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  pathname === "/transport"
                    ? "bg-teal-100 text-[#0f766e]"
                    : "text-slate-600 hover:bg-white hover:text-[#0f766e]"
                }`}
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>Stations &amp; Stops</span>
              </Link>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <span className="hidden sm:inline text-[11px] font-semibold text-slate-400">
                Shuttles:
              </span>
              <Link
                to="/svnit"
                className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  isSvnit
                    ? "bg-[#0f766e] text-white"
                    : "text-slate-600 hover:bg-white hover:text-[#0f766e]"
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                <span>SVNIT</span>
              </Link>
              <Link
                to="/schools"
                className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  isSchools
                    ? "bg-indigo-700 text-white"
                    : "text-slate-600 hover:bg-white hover:text-indigo-700"
                }`}
              >
                <School className="h-3.5 w-3.5" />
                <span>Schools</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 pt-5 pb-24 sm:px-6 sm:pt-6 md:pb-10">
        {children}
      </main>

      {/* Public Transit Trust Footer (Legal, Support, Official Sitilink & Currency) */}
      <footer className="hidden md:block border-t border-slate-200/80 bg-white/90 py-5 text-xs text-slate-600">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6">
          <div>
            <p className="m-0 font-bold text-slate-800">
              TrackOurBus • Surat BRTS &amp; Sitilink Transit Guide
            </p>
            <p className="mt-0.5 mb-0 text-slate-500">{DATA_VERIFIED_LABEL}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-semibold">
            <a
              href={OFFICIAL_SITILINK_LINKS.timetable}
              target="_blank"
              rel="noreferrer"
              className="text-[#0f766e] hover:underline"
            >
              Official Sitilink Timetable
            </a>
            <a
              href={OFFICIAL_SITILINK_LINKS.liveBusInfo}
              target="_blank"
              rel="noreferrer"
              className="text-[#0f766e] hover:underline"
            >
              Sitilink Live Status
            </a>
            <a
              href={`tel:${OFFICIAL_SITILINK_LINKS.tollFree}`}
              className="inline-flex items-center gap-1 text-slate-700 hover:text-[#0f766e]"
            >
              <Phone className="h-3.5 w-3.5" />
              SMC Helpline: {OFFICIAL_SITILINK_LINKS.tollFree}
            </a>
            <Link to="/account" className="text-slate-700 hover:text-[#0f766e] hover:underline">
              Fares, Privacy &amp; Terms
            </Link>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Nav (only shown below md breakpoint) */}
      <nav
        className="fixed inset-x-2 bottom-2 z-[950] grid grid-cols-4 gap-1 rounded-2xl border border-slate-200 bg-white/96 p-1.5 shadow-xl shadow-slate-900/10 backdrop-blur-xl md:hidden"
        aria-label="Mobile navigation"
      >
        {links.map(({ to, matchPaths, label, icon: Icon }) => {
          const isActive = matchPaths.includes(pathname);
          return (
            <Link
              key={to}
              to={to}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-xs font-bold transition ${
                isActive ? "bg-teal-50 text-[#0f766e]" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
