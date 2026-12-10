import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Compass, LocateFixed, MapPin, Search, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { distanceKm, findRouteByParam, SURAT_STOPS, type StopMode } from "@/data/suratBrts";
import { useRiderPrefs } from "@/hooks/useRiderPrefs";
import { useSupabaseTracker } from "@/hooks/useSupabaseTracker";
import { COPY } from "@/lib/i18n";
import { PageIntro } from "./-pageParts";

export const Route = createFileRoute("/transport")({
  component: NearbyStopsPage,
});

function NearbyStopsPage() {
  const tracker = useSupabaseTracker();
  const prefs = useRiderPrefs();
  const t = COPY[prefs.lang];

  const [query, setQuery] = useState("");
  const [modeFilter, setModeFilter] = useState<StopMode | "all">("all");
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locRefused, setLocRefused] = useState(false);

  const requestLocation = () => {
    setLocRefused(false);
    if (!navigator.geolocation) {
      setLocRefused(true);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => setLocRefused(true),
      { enableHighAccuracy: false, timeout: 6000 }
    );
  };

  const stopsList = useMemo(() => {
    const q = query.trim().toLowerCase();
    const refLat = userCoords?.lat ?? 21.1702;
    const refLng = userCoords?.lng ?? 72.8311;

    return SURAT_STOPS.filter((stop) => {
      if (modeFilter !== "all" && stop.mode !== modeFilter) return false;
      if (!q) return true;
      return `${stop.name} ${stop.area} ${stop.metroLink ?? ""} ${stop.routes.join(" ")}`
        .toLowerCase()
        .includes(q);
    })
      .map((stop) => {
        const km = distanceKm(refLat, refLng, stop.lat, stop.lng);
        const meters = Math.round(km * 1000);
        return {
          ...stop,
          km,
          meters,
          walkMin: Math.max(1, Math.round(meters / 75)),
        };
      })
      .sort((a, b) => a.km - b.km);
  }, [userCoords, query, modeFilter]);

  return (
    <AppShell
      trackerStatus={tracker.status}
      trackerLocation={tracker.location}
      lang={prefs.lang}
      onLangChange={prefs.setLang}
    >
      <PageIntro
        eyebrow="Surat Station & Hub Directory"
        title="Stations & Nearby Stops"
        description="Find BRTS median turnstile stations, Railway/Metro interchanges, and City Bus roadside stops with GPS walking distance."
        rightSlot={
          <button
            type="button"
            onClick={requestLocation}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#0f766e] px-4 text-sm font-bold text-white shadow-sm hover:bg-[#115e59]"
          >
            <LocateFixed className="h-4 w-4" />
            {userCoords ? "Refresh GPS distance" : t.nearMe}
          </button>
        }
      />

      {/* Search & Boarding Type Filter */}
      <section className="mb-5 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-center gap-2.5 rounded-2xl border border-slate-300 bg-slate-50 px-3.5 py-2 focus-within:border-[#0f766e] focus-within:bg-white">
          <Search className="h-4 w-4 shrink-0 text-[#0f766e]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search station, area, Metro link, or bus # (e.g. Kosad EWS H2, Kosad Depot, Majura Gate)"
            className="min-h-[36px] w-full border-0 bg-transparent text-sm font-semibold outline-none sm:text-base"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear station search">
              <X className="h-4 w-4 text-slate-400" />
            </button>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: `All (${SURAT_STOPS.length})` },
              { id: "brts", label: "BRTS Median Stations" },
              { id: "interchange", label: "Interchanges & Metro Hubs" },
              { id: "city", label: "City Bus Stops" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setModeFilter(f.id)}
              className={`min-h-[36px] rounded-full px-3.5 text-xs font-bold transition ${
                modeFilter === f.id
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-[#0f766e]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      {locRefused && (
        <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-[#b45309]">
          Location access denied — search any station name or area above.
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {stopsList.map((stop) => (
          <div
            key={stop.id}
            className="flex flex-col justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#0f766e]" />
                  <div>
                    <h2 className="m-0 text-base font-extrabold text-slate-900">
                      {stop.name}
                    </h2>
                    <p className="mt-0.5 mb-0 text-xs font-semibold text-slate-500">
                      {stop.area} •{" "}
                      {stop.mode === "brts"
                        ? "BRTS Median Station (Turnstile)"
                        : stop.mode === "interchange"
                          ? "Multi-Modal Hub (BRTS + City)"
                          : "City Bus Roadside Stop"}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                  {userCoords
                    ? `${stop.meters >= 1000 ? `${stop.km.toFixed(1)} km` : `${stop.meters} m`} (${stop.walkMin}m walk)`
                    : stop.mode.toUpperCase()}
                </span>
              </div>

              {(stop.metroLink || stop.advisory) && (
                <p className="mt-2.5 mb-0 rounded-xl bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900">
                  {stop.metroLink ? `${stop.metroLink}. ` : ""}
                  {stop.advisory ?? ""}
                </p>
              )}

              <div className="mt-3 flex flex-wrap gap-1.5">
                {stop.routes.map((routeNo) => {
                  const matched = findRouteByParam(routeNo);
                  const isBrt = matched?.serviceType === "BRT";
                  return (
                    <Link
                      key={routeNo}
                      to="/tracking"
                      search={{ route: matched?.routeKey ?? routeNo }}
                      onClick={() => prefs.setLastRouteKey(matched?.routeKey ?? routeNo)}
                      className={`rounded-xl px-2.5 py-1 text-xs font-extrabold transition ${
                        isBrt
                          ? "bg-teal-50 text-[#0f766e] hover:bg-teal-100"
                          : "bg-blue-50 text-blue-800 hover:bg-blue-100"
                      }`}
                    >
                      {matched?.serviceType ?? "Bus"} {routeNo}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => prefs.setSelectedStopId(stop.id)}
                className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-2xl border px-4 text-sm font-bold transition ${
                  prefs.selectedStopId === stop.id
                    ? "border-[#0f766e] bg-[#0f766e] text-white"
                    : "border-slate-300 bg-white text-slate-800 hover:border-[#0f766e]"
                }`}
              >
                {prefs.selectedStopId === stop.id ? "My boarding stop" : "Set as boarding stop"}
                <ArrowRight className="h-4 w-4" />
              </button>

              {userCoords && (
                <a
                  href={`https://www.google.com/maps/dir/?api=1&origin=${userCoords.lat},${userCoords.lng}&destination=${stop.lat},${stop.lng}&travelmode=walking`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-blue-200 bg-blue-50 px-3.5 text-xs font-extrabold text-blue-800 hover:bg-blue-100"
                >
                  <Compass className="h-4 w-4" />
                  Walk
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
