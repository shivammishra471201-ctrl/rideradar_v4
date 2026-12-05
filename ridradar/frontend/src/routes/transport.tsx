import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, LocateFixed, MapPin } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { distanceKm, SURAT_STOPS } from "@/data/suratBrts";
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

  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(
    null
  );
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

  const sortedStops = useMemo(() => {
    const refLat = userCoords?.lat ?? 21.1702;
    const refLng = userCoords?.lng ?? 72.8311;
    return SURAT_STOPS.map((stop) => ({
      ...stop,
      km: distanceKm(refLat, refLng, stop.lat, stop.lng),
    })).sort((a, b) => a.km - b.km);
  }, [userCoords]);

  return (
    <AppShell
      trackerStatus={tracker.status}
      trackerLocation={tracker.location}
      lang={prefs.lang}
      onLangChange={prefs.setLang}
    >
      <PageIntro
        eyebrow="Stops"
        title="Nearby Stops"
        description="Find the closest Surat BRTS stop to your location and see which buses serve it."
        rightSlot={
          <button
            type="button"
            onClick={requestLocation}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#0f766e] px-4 text-sm font-bold text-white shadow-sm hover:bg-[#115e59]"
          >
            <LocateFixed className="h-4 w-4" />
            {t.nearMe}
          </button>
        }
      />

      {locRefused && (
        <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-bold text-[#b45309]">
          {t.chooseStop}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {sortedStops.map((stop) => (
          <div
            key={stop.id}
            className="flex flex-col justify-between gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-5 w-5 text-[#0f766e]" />
                  <h2 className="m-0 text-base font-extrabold text-slate-900">
                    {stop.name}
                  </h2>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                  {userCoords ? `${stop.km.toFixed(1)} km` : "Surat stop"}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {stop.routes.map((routeNo) => (
                  <Link
                    key={routeNo}
                    to="/tracking"
                    search={{ route: routeNo }}
                    className="rounded-xl bg-teal-50 px-2.5 py-1 text-xs font-extrabold text-[#0f766e] hover:bg-teal-100"
                  >
                    Bus {routeNo}
                  </Link>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => prefs.setSelectedStopId(stop.id)}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border px-4 text-sm font-bold transition ${
                prefs.selectedStopId === stop.id
                  ? "border-[#0f766e] bg-[#0f766e] text-white"
                  : "border-slate-300 bg-white text-slate-800 hover:border-[#0f766e]"
              }`}
            >
              {prefs.selectedStopId === stop.id ? "Selected as my stop" : "Set as my stop"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
