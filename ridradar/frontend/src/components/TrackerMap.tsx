import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import type L from "leaflet";
import { Compass, Layers, LocateFixed, Navigation2, Radio } from "lucide-react";
import type { TrackerLocation, TrackerStatus } from "@/types/telemetry";
import { buildBusMarkerHtml } from "./Icons";

export const SURAT_CENTER: [number, number] = [21.1702, 72.8311];

type MapStyleId = "clean" | "street" | "satellite" | "night";

const MAP_STYLES: Record<
  MapStyleId,
  { label: string; url: string; attribution: string; tileClass?: string }
> = {
  clean: {
    label: "Clean",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "© OpenStreetMap contributors",
    tileClass: "map-tiles-clean",
  },
  street: {
    label: "Street",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "© OpenStreetMap contributors",
  },
  satellite: {
    label: "Satellite",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles © Esri",
  },
  night: {
    label: "Night",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "© OpenStreetMap contributors",
    tileClass: "map-tiles-night",
  },
};

export function TrackerMap({
  location,
  status = "CONNECTING",
}: {
  location: TrackerLocation | null;
  status?: TrackerStatus;
}) {
  const mapNode = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const trailLineRef = useRef<L.Polyline | null>(null);
  const trailPointsRef = useRef<[number, number][]>([]);

  const [mapReady, setMapReady] = useState(false);
  const [mapStyle, setMapStyle] = useState<MapStyleId>("clean");
  const [autoFollow, setAutoFollow] = useState(true);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("rideradar_prefs_v1");
      if (raw) {
        const parsed = JSON.parse(raw) as { autoFollow?: boolean };
        if (typeof parsed.autoFollow === "boolean") {
          setAutoFollow(parsed.autoFollow);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Initialize Leaflet map safely on client only
  useEffect(() => {
    let disposed = false;
    void import("leaflet").then(({ default: leaflet }) => {
      if (disposed || !mapNode.current || mapRef.current) return;
      const initialPos: [number, number] = location
        ? [location.latitude, location.longitude]
        : SURAT_CENTER;

      const map = leaflet.map(mapNode.current, {
        zoomControl: false,
        attributionControl: true,
      }).setView(initialPos, 14);

      leaflet.control.zoom({ position: "bottomleft" }).addTo(map);

      const style = MAP_STYLES[mapStyle];
      tileLayerRef.current = leaflet
        .tileLayer(style.url, {
          attribution: style.attribution,
          maxZoom: 19,
          className: style.tileClass ?? "",
        })
        .addTo(map);

      trailLineRef.current = leaflet
        .polyline([], {
          color: "#0d9488",
          weight: 4,
          opacity: 0.72,
          dashArray: "8 8",
          lineCap: "round",
        })
        .addTo(map);

      mapRef.current = map;
      setMapReady(true);
      window.setTimeout(() => map.invalidateSize(), 200);
    });

    return () => {
      disposed = true;
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
      trailLineRef.current = null;
      tileLayerRef.current = null;
    };
  }, []);

  // Switch basemap tiles smoothly
  useEffect(() => {
    if (!mapReady || !mapRef.current) return;
    void import("leaflet").then(({ default: leaflet }) => {
      const map = mapRef.current;
      if (!map) return;
      if (tileLayerRef.current) {
        map.removeLayer(tileLayerRef.current);
      }
      const style = MAP_STYLES[mapStyle];
      tileLayerRef.current = leaflet
        .tileLayer(style.url, {
          attribution: style.attribution,
          maxZoom: 19,
          className: style.tileClass ?? "",
        })
        .addTo(map);
      tileLayerRef.current.bringToBack();
    });
  }, [mapStyle, mapReady]);

  // Update animated Bus marker + route trail
  useEffect(() => {
    if (!mapReady || !location) return;
    const point: [number, number] = [location.latitude, location.longitude];

    void import("leaflet").then(({ default: leaflet }) => {
      const map = mapRef.current;
      if (!map) return;

      // Append to recent breadcrumb trail if moved significantly
      const pts = trailPointsRef.current;
      const last = pts[pts.length - 1];
      if (!last || Math.hypot(last[0] - point[0], last[1] - point[1]) > 0.00004) {
        pts.push(point);
        if (pts.length > 40) pts.shift();
        trailLineRef.current?.setLatLngs(pts);
      }

      const speedText =
        location.speed != null ? `${Math.round(location.speed)} km/h` : "Stationary";

      const popupHtml = `
        <div style="font-family: 'Plus Jakarta Sans', sans-serif; min-width: 190px; padding: 4px 2px;">
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
            <strong style="font-size:13px; color:#0f172a;">RideRadar Bus • ${location.id}</strong>
            <span style="font-size:10px; font-weight:700; color:#047857; background:#d1fae5; padding:2px 7px; border-radius:99px;">${status}</span>
          </div>
          <div style="font-size:12px; color:#475569; line-height:1.55;">
            <div>Speed: <strong style="color:#0f172a;">${speedText}</strong></div>
            ${location.satellites != null ? `<div>GPS Lock: <strong style="color:#0f172a;">${location.satellites} sats</strong></div>` : ""}
            <div style="margin-top:4px; font-family:monospace; font-size:11px; color:#0d9488;">
              ${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}
            </div>
          </div>
        </div>
      `;

      const busIcon = leaflet.divIcon({
        className: "tracker-bus-marker",
        html: buildBusMarkerHtml(location.heading, location.speed),
        iconSize: [72, 72],
        iconAnchor: [36, 36],
      });

      if (!markerRef.current) {
        markerRef.current = leaflet
          .marker(point, { icon: busIcon })
          .addTo(map)
          .bindPopup(popupHtml);
        map.setView(point, 15, { animate: true });
      } else {
        markerRef.current.setLatLng(point);
        markerRef.current.setIcon(busIcon);
        markerRef.current.setPopupContent(popupHtml);
        if (autoFollow) {
          map.panTo(point, { animate: true, duration: 0.7 });
        }
      }
    });
  }, [location, mapReady, autoFollow, status]);

  const speedVal = location?.speed != null ? Math.round(location.speed) : null;
  const isMoving = speedVal !== null && speedVal > 2;

  return (
    <div className="animate-enter relative min-h-[58vh] lg:min-h-[650px] overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-200 shadow-xl shadow-slate-900/10">
      {/* Map Canvas */}
      <div ref={mapNode} className="absolute inset-0 h-full w-full" />

      {/* Top Floating HUD: Live Bus Pill & Map Layer Switcher */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-[500] flex flex-wrap items-start justify-between gap-2 sm:inset-x-4 sm:top-4">
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-white/60 bg-white/90 px-3.5 py-2 shadow-lg shadow-slate-900/10 backdrop-blur-md">
          <span
            className={`grid h-8 w-8 place-items-center rounded-xl ${
              status === "LIVE"
                ? "bg-emerald-500 text-white"
                : status === "CONNECTING"
                ? "bg-amber-500 text-white"
                : "bg-slate-700 text-white"
            }`}
          >
            <Navigation2 className={`h-4 w-4 ${isMoving ? "animate-pulse" : ""}`} />
          </span>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <span>{location ? `Bus ${location.id}` : "Waiting for Bus"}</span>
              {status === "LIVE" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                  LIVE
                </span>
              )}
            </div>
            <p className="m-0 text-[11px] font-medium text-slate-500">
              {location
                ? speedVal !== null
                  ? `${speedVal} km/h • ${isMoving ? "On the move" : "At stop / idle"}`
                  : "GPS lock active in Surat"
                : "Connecting to telemetry stream"}
            </p>
          </div>
        </div>

        {/* Map Theme Switcher */}
        <div
          className="pointer-events-auto inline-flex items-center gap-1 rounded-2xl border border-white/60 bg-white/90 p-1 shadow-lg shadow-slate-900/10 backdrop-blur-md"
          role="group"
          aria-label="Map style"
        >
          <Layers className="ml-2 mr-1 h-3.5 w-3.5 text-slate-400" />
          {(Object.keys(MAP_STYLES) as MapStyleId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setMapStyle(id)}
              className={`rounded-xl px-2.5 py-1 text-[11px] font-semibold transition-all ${
                mapStyle === id
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {MAP_STYLES[id].label}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Right Floating Controls: Auto-Follow & Recenter */}
      <div className="pointer-events-none absolute right-3 bottom-4 z-[500] flex flex-col items-end gap-2 sm:right-4">
        {location && (
          <button
            type="button"
            onClick={() => setAutoFollow((prev) => !prev)}
            className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-semibold shadow-lg backdrop-blur-md transition-all active:scale-95 ${
              autoFollow
                ? "border-emerald-200 bg-emerald-600 text-white shadow-emerald-600/25"
                : "border-white/70 bg-white/92 text-slate-700 hover:bg-white"
            }`}
          >
            <Radio className="h-3.5 w-3.5" />
            {autoFollow ? "Following Bus" : "Follow Paused"}
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            const target: [number, number] = location
              ? [location.latitude, location.longitude]
              : SURAT_CENTER;
            setAutoFollow(true);
            mapRef.current?.flyTo(target, location ? 16 : 13, { duration: 0.9 });
          }}
          className="pointer-events-auto inline-flex items-center gap-2 rounded-2xl border border-white/70 bg-white/95 px-4 py-2.5 text-xs font-bold text-slate-900 shadow-lg shadow-slate-900/15 backdrop-blur-md transition-all hover:border-teal-300 hover:text-teal-700 active:scale-95"
        >
          <LocateFixed className="h-4 w-4 text-teal-600" />
          {location ? "Recenter Bus" : "Center Surat"}
        </button>
      </div>

      {/* Bottom Center/Left Legend Pill */}
      <div className="pointer-events-none absolute left-14 bottom-4 z-[500] hidden sm:flex items-center gap-2 rounded-xl border border-white/60 bg-white/88 px-3 py-1.5 text-[11px] font-medium text-slate-600 shadow-md backdrop-blur-md">
        <Compass className="h-3.5 w-3.5 text-teal-600" />
        <span>Surat Live Corridor • Animated Bus Telemetry</span>
      </div>
    </div>
  );
}
