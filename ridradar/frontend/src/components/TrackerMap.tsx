import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import type L from "leaflet";
import { Compass, Layers, LocateFixed, Navigation2, Radio } from "lucide-react";
import { SURAT_STOPS } from "@/data/suratBrts";
import type { TrackerLocation, TrackerStatus } from "@/types/telemetry";
import { buildBusMarkerHtml } from "./Icons";

export const SURAT_CENTER: [number, number] = [21.1702, 72.8311];

type MapStyleId = "clean" | "street" | "satellite" | "night";

const MAP_STYLES: Record<
  MapStyleId,
  {
    label: string;
    url: string;
    attribution: string;
    tileClass?: string;
    maxNativeZoom: number;
  }
> = {
  clean: {
    label: "Clean",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "© OpenStreetMap contributors",
    tileClass: "map-tiles-clean",
    maxNativeZoom: 19,
  },
  street: {
    label: "Street",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "© OpenStreetMap contributors",
    maxNativeZoom: 19,
  },
  satellite: {
    label: "Satellite",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles © Esri",
    maxNativeZoom: 17,
  },
  night: {
    label: "Night",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "© OpenStreetMap contributors",
    tileClass: "map-tiles-night",
    maxNativeZoom: 19,
  },
};

function computeBearing(from: [number, number], to: [number, number]): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const lat1 = toRad(from[0]);
  const lat2 = toRad(to[0]);
  const dLng = toRad(to[1] - from[1]);
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function lerpAngle(startDeg: number, endDeg: number, t: number): number {
  const delta = ((((endDeg - startDeg) % 360) + 540) % 360) - 180;
  return (startDeg + delta * t + 360) % 360;
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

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

  const animFrameRef = useRef<number | null>(null);
  const currentPosRef = useRef<[number, number] | null>(null);
  const currentHeadingRef = useRef<number>(0);
  const lastPingMsRef = useRef<number>(0);
  const autoFollowRef = useRef<boolean>(true);

  const [mapReady, setMapReady] = useState(false);
  const [mapStyle, setMapStyle] = useState<MapStyleId>("clean");
  const [autoFollow, setAutoFollow] = useState(true);

  useEffect(() => {
    autoFollowRef.current = autoFollow;
  }, [autoFollow]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("rideradar_prefs_v1");
      if (raw) {
        const parsed = JSON.parse(raw) as { autoFollow?: boolean };
        if (typeof parsed.autoFollow === "boolean") {
          setAutoFollow(parsed.autoFollow);
          autoFollowRef.current = parsed.autoFollow;
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Initialize lightweight Leaflet map safely on client only
  useEffect(() => {
    let disposed = false;
    void import("leaflet").then(({ default: leaflet }) => {
      if (disposed || !mapNode.current || mapRef.current) return;
      const initialPos: [number, number] = location
        ? [location.latitude, location.longitude]
        : SURAT_CENTER;

      const map = leaflet
        .map(mapNode.current, {
          zoomControl: false,
          attributionControl: true,
          zoomSnap: 0.25,
          zoomDelta: 0.5,
          wheelPxPerZoomLevel: 120,
          inertia: true,
          inertiaDeceleration: 2400,
          fadeAnimation: true,
          zoomAnimation: true,
          markerZoomAnimation: true,
        })
        .setView(initialPos, 15);

      leaflet.control.zoom({ position: "bottomleft" }).addTo(map);

      map.on("dragstart", () => {
        autoFollowRef.current = false;
        setAutoFollow(false);
      });

      const style = MAP_STYLES[mapStyle];
      tileLayerRef.current = leaflet
        .tileLayer(style.url, {
          attribution: style.attribution,
          maxZoom: 19,
          maxNativeZoom: style.maxNativeZoom,
          keepBuffer: 4,
          updateWhenIdle: false,
          className: style.tileClass ?? "",
        })
        .addTo(map);

      // Lightweight Surat BRTS stop pins for instant spatial context
      for (const stop of SURAT_STOPS) {
        leaflet
          .circleMarker([stop.lat, stop.lng], {
            radius: 5,
            color: "#ffffff",
            weight: 2,
            fillColor: "#0f766e",
            fillOpacity: 0.85,
          })
          .bindTooltip(stop.name, { direction: "top", offset: [0, -6] })
          .addTo(map);
      }

      trailLineRef.current = leaflet
        .polyline([], {
          color: "#0f766e",
          weight: 4,
          opacity: 0.78,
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
      if (animFrameRef.current !== null) {
        window.cancelAnimationFrame(animFrameRef.current);
      }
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
          maxNativeZoom: style.maxNativeZoom,
          keepBuffer: 4,
          updateWhenIdle: false,
          className: style.tileClass ?? "",
        })
        .addTo(map);
      tileLayerRef.current.bringToBack();
    });
  }, [mapStyle, mapReady]);

  // Smooth 60fps DOM marker glide without WebGL lag
  useEffect(() => {
    if (!mapReady || !location) return;
    const targetPoint: [number, number] = [location.latitude, location.longitude];

    void import("leaflet").then(({ default: leaflet }) => {
      const map = mapRef.current;
      if (!map) return;

      const speedText =
        location.speed != null ? `${Math.round(location.speed)} km/h` : "Stationary";

      const popupHtml = `
        <div style="font-family: 'Plus Jakarta Sans', sans-serif; min-width: 170px;">
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:4px;">
            <strong style="font-size:13px; color:#0f172a;">Live Bus</strong>
            <span style="font-size:10px; font-weight:700; color:#047857; background:#d1fae5; padding:2px 7px; border-radius:99px;">${status}</span>
          </div>
          <div style="font-size:12px; color:#475569;">
            Speed: <strong style="color:#0f172a;">${speedText}</strong>
          </div>
        </div>
      `;

      const initialHeading =
        typeof location.heading === "number" && Number.isFinite(location.heading)
          ? location.heading
          : 0;

      if (!markerRef.current) {
        const busIcon = leaflet.divIcon({
          className: "tracker-bus-marker",
          html: buildBusMarkerHtml(initialHeading, location.speed),
          iconSize: [72, 72],
          iconAnchor: [36, 36],
        });

        markerRef.current = leaflet
          .marker(targetPoint, { icon: busIcon })
          .addTo(map)
          .bindPopup(popupHtml);

        currentPosRef.current = targetPoint;
        currentHeadingRef.current = initialHeading;
        lastPingMsRef.current = performance.now();
        trailPointsRef.current = [targetPoint];
        trailLineRef.current?.setLatLngs([targetPoint]);
        map.setView(targetPoint, 15, { animate: true });
        return;
      }

      markerRef.current.setPopupContent(popupHtml);

      const rootEl = markerRef.current.getElement()?.querySelector(".bus-marker-root");
      if (rootEl) {
        const moving = typeof location.speed === "number" && location.speed > 2;
        rootEl.classList.toggle("is-moving", moving);
      }

      const startPos = currentPosRef.current ?? targetPoint;
      const startHeading = currentHeadingRef.current;
      const dist = Math.hypot(
        targetPoint[0] - startPos[0],
        targetPoint[1] - startPos[1]
      );

      const hasDeviceHeading =
        typeof location.heading === "number" &&
        Number.isFinite(location.heading) &&
        location.heading !== 0;
      const targetHeading = hasDeviceHeading
        ? (location.heading as number)
        : dist > 0.00002
          ? computeBearing(startPos, targetPoint)
          : startHeading;

      const pts = trailPointsRef.current;
      const last = pts[pts.length - 1];
      if (!last || Math.hypot(last[0] - startPos[0], last[1] - startPos[1]) > 0.00003) {
        pts.push(startPos);
        if (pts.length > 40) pts.shift();
      }

      const now = performance.now();
      const sinceLast = now - lastPingMsRef.current;
      lastPingMsRef.current = now;

      const durationMs =
        dist > 0.02 ? 900 : Math.min(4500, Math.max(1200, sinceLast * 0.9));

      if (animFrameRef.current !== null) {
        window.cancelAnimationFrame(animFrameRef.current);
      }

      const animStart = performance.now();

      const step = (frameNow: number) => {
        const rawT = Math.min(1, (frameNow - animStart) / durationMs);
        const t = easeInOutQuad(rawT);

        const lat = startPos[0] + (targetPoint[0] - startPos[0]) * t;
        const lng = startPos[1] + (targetPoint[1] - startPos[1]) * t;
        const heading = lerpAngle(startHeading, targetHeading, t);

        currentPosRef.current = [lat, lng];
        currentHeadingRef.current = heading;

        markerRef.current?.setLatLng([lat, lng]);

        const headingEl = markerRef.current
          ?.getElement()
          ?.querySelector(".bus-heading-wrap") as HTMLElement | null;
        if (headingEl) {
          headingEl.style.transform = `rotate(${heading.toFixed(1)}deg)`;
        }

        if (trailLineRef.current && dist > 0.00001) {
          trailLineRef.current.setLatLngs([...pts, [lat, lng]]);
        }

        if (autoFollowRef.current) {
          const center = map.getCenter();
          if (Math.hypot(center.lat - lat, center.lng - lng) > 0.00002) {
            map.panTo([lat, lng], { animate: false });
          }
        }

        if (rawT < 1) {
          animFrameRef.current = window.requestAnimationFrame(step);
        } else {
          animFrameRef.current = null;
        }
      };

      animFrameRef.current = window.requestAnimationFrame(step);
    });
  }, [location, mapReady, status]);

  const speedVal = location?.speed != null ? Math.round(location.speed) : null;
  const isMoving = speedVal !== null && speedVal > 2;

  return (
    <div className="animate-enter relative h-[420px] sm:h-[520px] lg:h-[600px] overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-200 shadow-xl shadow-slate-900/10">
      <div
        ref={mapNode}
        className="absolute inset-0"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      />

      {/* Top Floating HUD */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-[500] flex flex-wrap items-start justify-between gap-2 sm:inset-x-4 sm:top-4">
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-white/60 bg-white/92 px-3.5 py-2 shadow-lg shadow-slate-900/10 backdrop-blur-md">
          <span
            className={`grid h-8 w-8 place-items-center rounded-xl ${
              status === "LIVE"
                ? "bg-emerald-600 text-white"
                : status === "CONNECTING"
                  ? "bg-[#b45309] text-white"
                  : "bg-[#4b5563] text-white"
            }`}
          >
            <Navigation2 className={`h-4 w-4 ${isMoving ? "animate-pulse" : ""}`} />
          </span>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <span>{location ? "Live Bus" : "No live bus"}</span>
              {status === "LIVE" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                  Live
                </span>
              )}
            </div>
            <p className="m-0 text-[11px] font-medium text-slate-600">
              {location
                ? speedVal !== null
                  ? `${speedVal} km/h • ${isMoving ? "Moving" : "At stop"}`
                  : "Surat bus route"
                : "Route view"}
            </p>
          </div>
        </div>

        {/* Map Theme Switcher */}
        <div
          className="pointer-events-auto inline-flex items-center gap-1 rounded-2xl border border-white/60 bg-white/92 p-1 shadow-lg shadow-slate-900/10 backdrop-blur-md"
          role="group"
          aria-label="Map style"
        >
          <Layers className="ml-2 mr-1 h-3.5 w-3.5 text-slate-500" />
          {(Object.keys(MAP_STYLES) as MapStyleId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setMapStyle(id)}
              className={`min-h-[32px] rounded-xl px-2.5 py-1 text-xs font-bold transition ${
                mapStyle === id
                  ? "bg-slate-900 text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {MAP_STYLES[id].label}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Right Controls */}
      <div className="pointer-events-none absolute right-3 bottom-4 z-[500] flex flex-col items-end gap-2 sm:right-4">
        {location && (
          <button
            type="button"
            onClick={() => {
              const next = !autoFollow;
              setAutoFollow(next);
              autoFollowRef.current = next;
              if (next && currentPosRef.current) {
                mapRef.current?.panTo(currentPosRef.current, { animate: true });
              }
            }}
            className={`pointer-events-auto inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border px-3.5 text-xs font-bold shadow-lg backdrop-blur-md transition active:scale-95 ${
              autoFollow
                ? "border-emerald-200 bg-[#0f766e] text-white"
                : "border-white/70 bg-white/94 text-slate-800"
            }`}
          >
            <Radio className="h-3.5 w-3.5" />
            {autoFollow ? "Following bus" : "Follow paused"}
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            const target: [number, number] =
              currentPosRef.current ??
              (location ? [location.latitude, location.longitude] : SURAT_CENTER);
            setAutoFollow(true);
            autoFollowRef.current = true;
            mapRef.current?.flyTo(target, location ? 16 : 13, {
              duration: 0.75,
              easeLinearity: 0.25,
            });
          }}
          className="pointer-events-auto inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-white/70 bg-white/96 px-4 text-xs font-extrabold text-slate-900 shadow-lg backdrop-blur-md transition hover:border-[#0f766e] hover:text-[#0f766e] active:scale-95"
        >
          <LocateFixed className="h-4 w-4 text-[#0f766e]" />
          {location ? "Recenter bus" : "Center Surat"}
        </button>
      </div>

      {/* Bottom Left Label */}
      <div className="pointer-events-none absolute left-14 bottom-4 z-[500] hidden sm:flex items-center gap-2 rounded-xl border border-white/60 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-md backdrop-blur-md">
        <Compass className="h-3.5 w-3.5 text-[#0f766e]" />
        <span>Surat Bus Map</span>
      </div>
    </div>
  );
}
