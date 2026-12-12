import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  BusFront,
  Compass,
  GraduationCap,
  HelpCircle,
  LayoutGrid,
  MapPin,
  Moon,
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
  fullBleed = false,
}: {
  children: ReactNode;
  trackerStatus?: TrackerStatus;
  trackerLocation?: TrackerLocation | null;
  lang?: Lang;
  onLangChange?: (lang: Lang) => void;
  fullBleed?: boolean;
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

  // Truthful status derived strictly from 90s telemetry freshness
  const ageInfo = formatDataAge(trackerLocation?.receivedAt, nowMs);
  const isFreshLive =
    Boolean(trackerLocation) && trackerStatus === "LIVE" && ageInfo.ageSec <= 90;
  const isRecentDelay =
    Boolean(trackerLocation) && !isFreshLive && ageInfo.ageSec <= 15 * 60;

  const statusPill = isFreshLive
    ? {
        label: `${t.statusLive} • ${ageInfo.label}`,
        cls: "border-[#20C997]/40 bg-[#20C997]/15 text-[#065f46]",
        dotCls: "bg-[#20C997]",
      }
    : isRecentDelay
      ? {
          label: `${t.statusDelayed} • ${ageInfo.label}`,
          cls: "border-amber-200 bg-amber-50 text-[#b45309]",
          dotCls: "bg-[#b45309]",
        }
      : {
          label: t.statusScheduled,
          cls: "border-[#1677E8]/25 bg-[#1677E8]/10 text-[#07182D]",
          dotCls: "bg-[#1677E8]",
        };

  // Unified bottom/desktop navigation (5 sleek items matching RideRadar architecture)
  const links = [
    { to: "/" as const, matchPaths: ["/"], label: "Networks", icon: LayoutGrid },
    { to: "/tracking" as const, matchPaths: ["/tracking"], label: "Live Map", icon: Compass },
    { to: "/routes" as const, matchPaths: ["/routes"], label: t.navRoutes, icon: BusFront },
    { to: "/transport" as const, matchPaths: ["/transport"], label: "Stops", icon: MapPin },
    { to: "/alerts" as const, matchPaths: ["/alerts"], label: t.navAlerts, icon: Bell },
    { to: "/account" as const, matchPaths: ["/account", "/operator"], label: "More", icon: HelpCircle },
  ];

  const mobileLinks = links.slice(0, 5); // Clean 5-tab bar on mobile (Networks, Live Map, Routes, Stops, Alerts)

  const isSvnit = pathname === "/svnit";
  const isSchools = pathname === "/schools";
  const isBrts = !isSvnit && !isSchools && pathname !== "/";

  return (
    <div className="min-h-screen flex flex-col text-base">
      <header className="sticky top-0 z-[900] border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="group flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#07182D] text-[#20C997] shadow-sm transition group-hover:bg-[#1677E8] group-hover:text-white">
              <BrandBusRadarIcon className="h-6 w-6" />
            </span>
            <div className="leading-tight">
              <span className="font-display block text-[17px] font-extrabold tracking-tight text-[#07182D]">
                mubility <span className="text-[#1677E8]">μ</span>
              </span>
              <span className="block text-[11px] font-semibold text-[#1677E8]">
                Every Journey, Predictable
              </span>
            </div>
          </Link>

          <nav
            className="hidden lg:flex items-center gap-1 rounded-2xl bg-[#F5F7FA] p-1 border border-slate-200/80"
            aria-label="Primary navigation"
          >
            {links.map(({ to, matchPaths, label, icon: Icon }) => {
              const isActive = matchPaths.includes(pathname);
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all ${
                    isActive
                      ? "bg-[#07182D] text-white shadow-xs"
                      : "text-slate-600 hover:text-[#07182D] hover:bg-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {/* Consistent Language Switcher across all pages */}
            <div
              className="inline-flex items-center rounded-xl border border-slate-200 bg-[#F5F7FA] p-0.5"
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
                  className={`min-h-[32px] rounded-lg px-2 text-xs font-bold transition ${
                    lang === item.id
                      ? "bg-[#1677E8] text-white"
                      : "text-slate-600 hover:text-[#07182D]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => prefs.setDarkMode(!prefs.darkMode)}
              aria-label={prefs.darkMode ? "Switch to light mode" : "Switch to dark mode"}
              title={prefs.darkMode ? "Light mode" : "Dark mode"}
              className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-[#F5F7FA] text-[#07182D] transition hover:border-[#1677E8] hover:text-[#1677E8]"
            >
              {prefs.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              to="/account"
              aria-label="Settings, Fares & More"
              className="lg:hidden grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-[#F5F7FA] text-[#07182D] hover:border-[#1677E8]"
            >
              <HelpCircle className="h-4 w-4" />
            </Link>

            {trackerStatus !== undefined && (
              <div
                className={`hidden xl:inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${statusPill.cls}`}
              >
                <span className={`h-2 w-2 rounded-full ${statusPill.dotCls}`} />
                <span>{statusPill.label}</span>
              </div>
            )}
          </div>
        </div>

        {/* Clean 3-Experience Network Bar */}
        <div className="border-t border-slate-100 bg-[#F5F7FA]/90">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 overflow-x-auto px-4 py-1.5 sm:px-6">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="hidden sm:inline text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                Experience:
              </span>
              <Link
                to="/svnit"
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 font-bold transition ${
                  isSvnit
                    ? "bg-[var(--seg-svnit)] text-white"
                    : "text-slate-600 hover:bg-white hover:text-[var(--seg-svnit)]"
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                <span>SVNIT Campus</span>
              </Link>
              <Link
                to="/tracking"
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 font-bold transition ${
                  isBrts
                    ? "bg-[var(--seg-brts)] text-white"
                    : "text-slate-600 hover:bg-white hover:text-[var(--seg-brts)]"
                }`}
              >
                <BusFront className="h-3.5 w-3.5" />
                <span>BRTS City</span>
              </Link>
              <Link
                to="/schools"
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 font-bold transition ${
                  isSchools
                    ? "bg-[var(--seg-schools)] text-white"
                    : "text-slate-600 hover:bg-white hover:text-[var(--seg-schools)]"
                }`}
              >
                <School className="h-3.5 w-3.5" />
                <span>School Bus</span>
              </Link>
            </div>

            <Link
              to="/operator"
              className="hidden sm:inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-[#1677E8]"
            >
              Operator Login
            </Link>
          </div>
        </div>
      </header>

      <main
        className={
          fullBleed
            ? "mx-auto w-full max-w-[1440px] flex-1 px-3 pt-3 pb-24 sm:px-5 sm:pt-4 md:pb-8"
            : "mx-auto w-full max-w-[1280px] flex-1 px-4 pt-5 pb-24 sm:px-6 sm:pt-6 md:pb-10"
        }
      >
        {children}
      </main>

      {/* Public Transit Trust Footer */}
      <footer className="hidden md:block border-t border-slate-200/80 bg-white/95 py-4 text-xs text-slate-600">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6">
          <div>
            <span className="font-display font-extrabold text-[#07182D]">
              mubility (μ) • trackourbus.com
            </span>
            <span className="mx-2 text-slate-300">•</span>
            <span className="text-slate-500">{DATA_VERIFIED_LABEL}</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-semibold">
            <a
              href={OFFICIAL_SITILINK_LINKS.timetable}
              target="_blank"
              rel="noreferrer"
              className="text-[#1677E8] hover:underline"
            >
              Sitilink Timetable
            </a>
            <a
              href={OFFICIAL_SITILINK_LINKS.liveBusInfo}
              target="_blank"
              rel="noreferrer"
              className="text-[#1677E8] hover:underline"
            >
              Sitilink Live Feed
            </a>
            <a
              href={`tel:${OFFICIAL_SITILINK_LINKS.tollFree}`}
              className="inline-flex items-center gap-1 text-slate-700 hover:text-[#1677E8]"
            >
              <Phone className="h-3.5 w-3.5" />
              SMC Helpline: {OFFICIAL_SITILINK_LINKS.tollFree}
            </a>
            <Link to="/account" className="text-slate-700 hover:text-[#1677E8] hover:underline">
              Fares, Privacy &amp; Terms
            </Link>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation (5 clean thumb targets) */}
      <nav
        className="fixed inset-x-2 bottom-2 z-[950] grid grid-cols-5 gap-1 rounded-2xl border border-slate-200 bg-white/96 p-1.5 shadow-xl shadow-[#07182D]/15 backdrop-blur-xl md:hidden"
        aria-label="Mobile navigation"
      >
        {mobileLinks.map(({ to, matchPaths, label, icon: Icon }) => {
          const isActive = matchPaths.includes(pathname);
          return (
            <Link
              key={to}
              to={to}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[11px] font-bold transition ${
                isActive ? "bg-[#07182D] text-[#20C997]" : "text-slate-600 hover:text-[#07182D]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
