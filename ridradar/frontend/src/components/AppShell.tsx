import { Link, useRouterState } from "@tanstack/react-router";
import { BusFront, Compass, MapPinned, Route as RouteIcon, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { BrandBusRadarIcon } from "./Icons";

const links = [
  { to: "/tracking", matchPaths: ["/", "/tracking"], label: "Live Map", shortLabel: "Map", icon: MapPinned },
  { to: "/transport", matchPaths: ["/transport"], label: "Nearby Buses", shortLabel: "Buses", icon: BusFront },
  { to: "/routes", matchPaths: ["/routes"], label: "Plan Route", shortLabel: "Routes", icon: RouteIcon },
  { to: "/account", matchPaths: ["/account"], label: "Account", shortLabel: "Account", icon: UserRound },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Glassmorphic Navigation Bar */}
      <header className="sticky top-0 z-[900] border-b border-slate-200/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/tracking" className="group flex items-center gap-3">
            <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-md shadow-teal-600/25 transition-transform duration-300 group-hover:scale-105">
              <BrandBusRadarIcon className="h-6 w-6" />
            </span>
            <div className="leading-tight">
              <span className="block text-[17px] font-extrabold tracking-tight text-slate-900">
                Rideradar
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-teal-700">
                Surat Smart Transit
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1.5 rounded-2xl bg-slate-100/80 p-1 border border-slate-200/60" aria-label="Primary navigation">
            {links.map(({ to, matchPaths, label, icon: Icon }) => {
              const isActive = (matchPaths as readonly string[]).includes(pathname);
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-white text-teal-700 shadow-sm ring-1 ring-slate-200/70"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                  }`}
                >
                  <Icon className={`h-4 w-4 transition-transform duration-200 ${isActive ? "scale-110 text-teal-600" : ""}`} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/90 px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-xs">
              <span className="live-dot-ring text-emerald-500" />
              <span className="hidden sm:inline">Live GPS Network</span>
              <span className="sm:hidden">Live</span>
            </div>
            <Link
              to="/routes"
              className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-slate-800 active:scale-95"
            >
              <Compass className="h-3.5 w-3.5 text-emerald-400" />
              Find Bus
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-5 pb-24 sm:px-6 sm:pt-7 md:pb-12 lg:px-8">
        {children}
      </main>

      {/* Mobile Bottom Floating Dock Navigation (Uber/Rapido style) */}
      <nav
        className="fixed inset-x-3 bottom-3 z-[950] grid grid-cols-4 gap-1 rounded-2xl border border-slate-200/90 bg-white/92 p-1.5 shadow-xl shadow-slate-900/10 backdrop-blur-xl md:hidden"
        aria-label="Mobile navigation"
      >
        {links.map(({ to, matchPaths, shortLabel, icon: Icon }) => {
          const isActive = (matchPaths as readonly string[]).includes(pathname);
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-all duration-200 ${
                isActive
                  ? "bg-teal-50 text-teal-700 shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon className={`h-[18px] w-[18px] transition-transform duration-200 ${isActive ? "scale-110 text-teal-600" : ""}`} />
              <span>{shortLabel}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
