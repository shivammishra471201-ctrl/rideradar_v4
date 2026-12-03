import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpDown,
  Clock,
  MapPin,
  Navigation,
  Search,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { TransitBusIcon } from "@/components/Icons";
import { PageIntro } from "./-pageParts";

export const Route = createFileRoute("/routes")({
  component: RoutesPage,
});

const QUICK_PLACES = [
  "Surat Railway Station",
  "SVNIT Ichchhanath",
  "VR Mall Dumas",
  "Adajan Gam",
  "Athwa Gate",
  "Surat Airport",
];

const SAMPLE_ROUTES = [
  {
    id: "r1",
    line: "BRTS 101 • Express",
    from: "Surat Railway Station",
    to: "VR Mall Dumas",
    duration: "24 mins",
    distance: "11.4 km",
    fare: "₹20",
    stops: ["Railway Station", "Majura Gate", "Athwa Gate", "SVNIT", "Piplod", "VR Mall"],
  },
  {
    id: "r2",
    line: "CITY 14 • Direct",
    from: "Adajan Gam",
    to: "Athwa Gate",
    duration: "14 mins",
    distance: "5.2 km",
    fare: "₹10",
    stops: ["Adajan Gam", "Gujarat Gas Circle", "Sardar Bridge", "Athwa Gate"],
  },
  {
    id: "r3",
    line: "AIRPORT SHUTTLE",
    from: "Surat Railway Station",
    to: "Surat Airport",
    duration: "32 mins",
    distance: "15.8 km",
    fare: "₹30",
    stops: ["Railway Station", "Athwa Gate", "SVNIT", "Dumas Road", "Surat Airport"],
  },
  {
    id: "r4",
    line: "BRTS 108 • Campus Link",
    from: "Athwa Gate",
    to: "SVNIT Ichchhanath",
    duration: "11 mins",
    distance: "4.1 km",
    fare: "₹10",
    stops: ["Athwa Gate", "Parle Point", "Ichchhanath Circle", "SVNIT"],
  },
];

function RoutesPage() {
  const [origin, setOrigin] = useState("Surat Railway Station");
  const [destination, setDestination] = useState("");

  const swapLocations = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  const filteredRoutes = useMemo(() => {
    const qOrigin = origin.trim().toLowerCase();
    const qDest = destination.trim().toLowerCase();
    if (!qOrigin && !qDest) return SAMPLE_ROUTES;

    const matches = SAMPLE_ROUTES.filter((route) => {
      const hay = `${route.from} ${route.to} ${route.stops.join(" ")} ${route.line}`.toLowerCase();
      const okOrigin = !qOrigin || hay.includes(qOrigin);
      const okDest = !qDest || hay.includes(qDest);
      return okOrigin && okDest;
    });

    return matches.length > 0 ? matches : SAMPLE_ROUTES;
  }, [origin, destination]);

  return (
    <AppShell>
      <PageIntro
        eyebrow="Trip Planner"
        title="Find Your Bus Route"
        description="Uber & Rapido-inspired trip search for Surat transit stops. Pick a destination to explore corridors and jump to live bus tracking."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[420px_minmax(0,1fr)]">
        {/* Left Uber/Ola Style Pickup -> Drop Card */}
        <section className="animate-enter rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xl shadow-slate-900/5 sm:p-6">
          <h2 className="m-0 text-base font-extrabold text-slate-900">Where to?</h2>
          <p className="mt-1 mb-5 text-xs text-slate-500">
            Enter pickup stop and destination in Surat
          </p>

          <div className="relative flex flex-col gap-3">
            {/* Pickup Field */}
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 focus-within:border-teal-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-teal-500/15">
              <span className="h-3 w-3 shrink-0 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
              <div className="w-full">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Pickup Stop
                </label>
                <input
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder="Enter starting point"
                  className="w-full border-0 bg-transparent p-0 text-sm font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Swap Button */}
            <button
              type="button"
              onClick={swapLocations}
              title="Swap pickup and destination"
              className="absolute top-1/2 right-4 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition hover:border-teal-400 hover:text-teal-700 active:scale-90"
            >
              <ArrowUpDown className="h-4 w-4" />
            </button>

            {/* Destination Field */}
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 focus-within:border-teal-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-teal-500/15">
              <span className="h-3 w-3 shrink-0 rounded-xs bg-slate-900 ring-4 ring-slate-200" />
              <div className="w-full">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Destination
                </label>
                <input
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Search destination (e.g. VR Mall)"
                  className="w-full border-0 bg-transparent p-0 text-sm font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
                />
              </div>
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
            </div>
          </div>

          {/* Quick Destination Chips */}
          <div className="mt-5">
            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Popular Surat Stops
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_PLACES.map((place) => (
                <button
                  key={place}
                  type="button"
                  onClick={() => setDestination(place)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                    destination.toLowerCase() === place.toLowerCase()
                      ? "border-teal-500 bg-teal-50 text-teal-800"
                      : "border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-slate-900"
                  }`}
                >
                  <MapPin className="h-3 w-3 text-teal-600" />
                  {place}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right Suggested Corridors List */}
        <section className="animate-enter-delay-1 flex flex-col gap-3.5">
          <div className="flex items-center justify-between px-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Sparkles className="h-4 w-4 text-teal-600" />
              Suggested Transit Corridors ({filteredRoutes.length})
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              Estimated Surat travel times
            </span>
          </div>

          {filteredRoutes.map((route) => (
            <div
              key={route.id}
              className="group rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all duration-200 hover:border-teal-300 hover:shadow-lg"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-teal-50 text-teal-700">
                    <TransitBusIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-700">
                      {route.line}
                    </span>
                    <h3 className="m-0 text-base font-bold text-slate-900">
                      {route.from} → {route.to}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800">
                    <Clock className="h-3.5 w-3.5 text-teal-600" />
                    {route.duration}
                  </span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                    {route.fare}
                  </span>
                </div>
              </div>

              {/* Stop Steps */}
              <div className="mt-4 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-600">
                {route.stops.map((stop, idx) => (
                  <span key={stop} className="inline-flex items-center gap-1.5">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                      {stop}
                    </span>
                    {idx < route.stops.length - 1 && (
                      <span className="text-slate-300">•</span>
                    )}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Navigation className="h-3.5 w-3.5 text-teal-600" />
                  Approx. {route.distance}
                </span>
                <Link
                  to="/tracking"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-teal-700 active:scale-95"
                >
                  Track Live Bus
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </section>
      </div>
    </AppShell>
  );
}
