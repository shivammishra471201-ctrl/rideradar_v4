import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Bell, BusFront, GraduationCap, Home, Menu, School } from "lucide-react";
import { BrandBusRadarIcon } from "./Icons";
import { COPY, getSavedLang, saveLang, type Lang } from "@/lib/i18n";
import { formatDataAge } from "@/hooks/useRiderPrefs";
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
  const [internalLang, setInternalLang] = useState<Lang>("en");
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    setInternalLang(getSavedLang());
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

  // Single truthful status derived strictly from tracker state and position age (90s GTFS rule)
  const ageInfo = formatDataAge(trackerLocation?.receivedAt, nowMs);
  const isFreshLive = trackerStatus === "LIVE" && ageInfo.ageSec <= 90;
  const isDelayed = Boolean(trackerLocation && !isFreshLive && trackerStatus !== "CONNECTING");

  const statusPill = isFreshLive
    ? {
        label: `${t.statusLive} • ${ageInfo.label}`,
        cls: "border-emerald-200 bg-emerald-50 text-emerald-800",
        dotCls: "bg-emerald-600",
      }
    : trackerStatus === "CONNECTING"
      ? {
          label: t.statusChecking,
          cls: "border-amber-200 bg-amber-50 text-[#b45309]",
          dotCls: "bg-[#b45309]",
        }
      : isDelayed
        ? {
            label: `${t.statusDelayed} • ${ageInfo.label}`,
            cls: "border-amber-200 bg-amber-50 text-[#b45309]",
            dotCls: "bg-[#b45309]",
          }
        : {
            label: t.statusOffline,
            cls: "border-slate-300 bg-slate-100 text-[#4b5563]",
            dotCls: "bg-[#4b5563]",
          };

  // Unified 4 tabs: identical names on desktop and mobile
  const links = [
    { to: "/tracking" as const, matchPaths: ["/", "/tracking"], label: t.navHome, icon: Home },
    { to: "/routes" as const, matchPaths: ["/routes", "/transport"], label: t.navRoutes, icon: BusFront },
    { to: "/alerts" as const, matchPaths: ["/alerts"], label: t.navAlerts, icon: Bell },
    { to: "/account" as const, matchPaths: ["/account", "/operator"], label: t.navMore, icon: Menu },
  ];

  // 3 Organisation Segments — each opens its own dedicated view
  const segments = [
    {
      to: "/tracking" as const,
      matchPaths: ["/", "/tracking", "/routes", "/transport", "/alerts", "/account", "/operator"],
      label: "BRTS City",
      badge: "55 routes",
      icon: BusFront,
    },
    {
      to: "/svnit" as const,
      matchPaths: ["/svnit"],
      label: "SVNIT Campus",
      badge: "Shuttle",
      icon: GraduationCap,
    },
    {
      to: "/schools" as const,
      matchPaths: ["/schools"],
      label: "Schools",
      badge: "Buses",
      icon: School,
    },
  ];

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
                Rideradar
              </span>
              <span className="block text-[11px] font-semibold text-[#0f766e]">
                Surat Bus Tracker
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
                  className={`flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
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
            {/* Language Switcher: EN / GU / HI */}
            <div
              className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5"
              role="group"
              aria-label="Language"
            >
              {(
                [
                  { id: "en", label: "EN" },
                  { id: "gu", label: "ગુજ" },
                  { id: "hi", label: "हिं" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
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

            {trackerStatus !== undefined && (
              <div
                className={`hidden sm:inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${statusPill.cls}`}
              >
                <span className={`h-2 w-2 rounded-full ${statusPill.dotCls}`} />
                <span>{statusPill.label}</span>
              </div>
            )}
          </div>
        </div>

        {/* 3-Organisation Segment Switcher: BRTS / SVNIT / Schools */}
        <div className="border-t border-slate-100 bg-slate-50/80">
          <div className="mx-auto flex max-w-[1280px] items-center gap-2 overflow-x-auto px-4 py-2 sm:px-6">
            <span className="hidden sm:inline text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Segment
            </span>
            <div className="inline-flex items-center gap-1.5" role="navigation" aria-label="Transit segments">
              {segments.map(({ to, matchPaths, label, badge, icon: Icon }) => {
                const isActive = matchPaths.includes(pathname);
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold transition ${
                      isActive
                        ? "bg-[#0f766e] text-white shadow-xs"
                        : "border border-slate-200/90 bg-white text-slate-700 hover:border-[#0f766e] hover:text-[#0f766e]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                        isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {badge}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 pt-5 pb-24 sm:px-6 sm:pt-6 md:pb-12">
        {children}
      </main>

      {/* Unified Mobile Bottom Bar (same 4 names: Home, Routes, Alerts, More) */}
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
