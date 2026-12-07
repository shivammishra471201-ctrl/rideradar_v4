import { useEffect, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import type * as maplibregl from "maplibre-gl";
import type { StyleSpecification } from "maplibre-gl";
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { Compass, Layers, LocateFixed, Navigation2, Radio } from "lucide-react";
import type { TrackerLocation, TrackerStatus } from "@/types/telemetry";
import { buildBusMarkerHtml } from "./Icons";

export const SURAT_CENTER: [number, number] = [21.1702, 72.8311];

type MapStyleId = "clean" | "night" | "satellite";

const STYLE_LABELS: Record<MapStyleId, string> = {
  clean: "Clean",
  night: "Night",
  satellite: "Satellite",
};

function resolvePmtilesUrl(): string {
  const configured = import.meta.env.VITE_PMTILES_URL as string | undefined;
  if (configured && configured.trim().length > 0) {
    return configured.trim();
  }
  if (typeof window !== "undefined") {
    return `${window.location.origin}/surat.pmtiles`;
  }
  return "/surat.pmtiles";
}

function buildMapStyle(
  styleId: MapStyleId,
  pmtilesUrl: string,
  basemaps: typeof import("@protomaps/basemaps")
): StyleSpecification {
  if (styleId === "satellite") {
    return {
      version: 8,
      sources: {
        satellite: {
          type: "raster",
          tiles: [
            "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          ],
          tileSize: 256,
          attribution: "Tiles © Esri",
        },
      },
      layers: [
        {
          id: "satellite-layer",
          type: "raster",
          source: "satellite",
        },
      ],
    };
  }

  const flavor = basemaps.namedFlavor(styleId === "night" ? "dark" : "light");

  return {
    version: 8,
    glyphs: "https://protomaps.github.io/basemaps-assets/fonts/{fontstack}/{range}.pbf",
    sources: {
      protomaps: {
        type: "vector",
        url: `pmtiles://${pmtilesUrl}`,
        attribution: "© OpenStreetMap © Protomaps",
      },
    },
    layers: basemaps.layers("protomaps", flavor, { lang: "en" }) as StyleSpecification["layers"],
  };
}

function buildOsmFallbackStyle(): StyleSpecification {
  return {
    version: 8,
    sources: {
      osm: {
        type: "raster",
        tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
        tileSize: 256,
        attribution: "© OpenStreetMap contributors",
      },
    },
    layers: [{ id: "osm-layer", type: "raster", source: "osm" }],
  };
}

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
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const trailPointsRef = useRef<[number, number][]>([]);
  const basemapsModRef = useRef<typeof import("@protomaps/basemaps") | null>(null);
  const usingFallbackRef = useRef(false);

  // Smooth marker glide refs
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

  const ensureTrailLayer = (map: maplibregl.Map, coords: [number, number][]) => {
    const lngLatCoords = coords.map(([lat, lng]) => [lng, lat]);
    const geojson = {
      type: "Feature" as const,
      properties: {},
      geometry: {
        type: "LineString" as const,
        coordinates: lngLatCoords,
      },
    };

    const existingSource = map.getSource("bus-trail") as
      | maplibregl.GeoJSONSource
      | undefined;
    if (existingSource) {
      existingSource.setData(geojson);
      return;
    }

    if (!map.isStyleLoaded()) return;
    map.addSource("bus-trail", {
      type: "geojson",
      data: geojson,
    });
    map.addLayer({
      id: "bus-trail-line",
      type: "line",
      source: "bus-trail",
      paint: {
        "line-color": "#0f766e",
        "line-width": 4,
        "line-opacity": 0.78,
        "line-dasharray": [2, 2],
      },
      layout: {
        "line-cap": "round",
        "line-join": "round",
      },
    });
  };

  // Initialize MapLibre GL + PMTiles safely on client only
  useEffect(() => {
    let disposed = false;

    void Promise.all([
      import("maplibre-gl"),
      import("pmtiles"),
      import("@protomaps/basemaps"),
    ]).then(([ml, pmtilesMod, basemapsMod]) => {
      if (disposed || !mapNode.current || mapRef.current) return;
      basemapsModRef.current = basemapsMod;
      ml.setWorkerUrl(maplibreWorkerUrl);

      const protocol = new pmtilesMod.Protocol();
      try {
        ml.addProtocol("pmtiles", protocol.tile);
      } catch {
        // protocol already registered on hot reload
      }

      const pmtilesUrl = resolvePmtilesUrl();
      const initialPos: [number, number] = location
        ? [location.longitude, location.latitude]
        : [SURAT_CENTER[1], SURAT_CENTER[0]];

      const map = new ml.Map({
        container: mapNode.current,
        center: initialPos,
        zoom: 14,
        style: buildMapStyle(mapStyle, pmtilesUrl, basemapsMod),
        attributionControl: false,
      });

      map.addControl(new ml.NavigationControl({ showCompass: false }), "bottom-left");
      map.addControl(new ml.AttributionControl({ compact: true }), "bottom-left");

      // Automatic fallback to OSM raster if surat.pmtiles is missing or unreachable
      map.on("error", (ev: { sourceId?: string; error?: { message?: string } }) => {
        const msg = String(ev?.error?.message ?? "");
        if (
          !usingFallbackRef.current &&
          (ev?.sourceId === "protomaps" ||
            msg.includes("pmtiles") ||
            msg.includes("404") ||
            msg.includes("Failed to fetch"))
        ) {
          usingFallbackRef.current = true;
          map.setStyle(buildOsmFallbackStyle());
        }
      });

      map.on("style.load", () => {
        ensureTrailLayer(map, trailPointsRef.current);
      });

      map.on("dragstart", () => {
        autoFollowRef.current = false;
        setAutoFollow(false);
      });

      map.on("load", () => {
        if (!disposed) {
          map.resize();
          ensureTrailLayer(map, trailPointsRef.current);
        }
      });

      mapRef.current = map;
      setMapReady(true);

      const ro = new ResizeObserver(() => map.resize());
      if (mapNode.current) ro.observe(mapNode.current);
      (map as unknown as { __ro?: ResizeObserver }).__ro = ro;
      window.setTimeout(() => map.resize(), 250);
    });

    return () => {
      disposed = true;
      if (animFrameRef.current !== null) {
        window.cancelAnimationFrame(animFrameRef.current);
      }
      const ro = (mapRef.current as unknown as { __ro?: ResizeObserver } | null)?.__ro;
      ro?.disconnect();
      markerRef.current?.remove();
      markerRef.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  // Switch map styles (Clean / Night / Satellite)
  useEffect(() => {
    const map = mapRef.current;
    const basemaps = basemapsModRef.current;
    if (!map || !basemaps) return;
    if (usingFallbackRef.current && mapStyle !== "satellite") return;

    const pmtilesUrl = resolvePmtilesUrl();
    map.setStyle(buildMapStyle(mapStyle, pmtilesUrl, basemaps));
  }, [mapStyle]);

  // Update animated Bus marker with 60fps smooth glide
  useEffect(() => {
    if (!mapReady || !location || !mapRef.current) return;
    const targetPoint: [number, number] = [location.latitude, location.longitude];

    void import("maplibre-gl").then((ml) => {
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
        const el = document.createElement("div");
        el.className = "tracker-bus-marker";
        el.innerHTML = buildBusMarkerHtml(initialHeading, location.speed);

        const popup = new ml.Popup({ offset: 26 }).setHTML(popupHtml);
        popupRef.current = popup;

        markerRef.current = new ml.Marker({ element: el, anchor: "center" })
          .setLngLat([targetPoint[1], targetPoint[0]])
          .setPopup(popup)
          .addTo(map);

        currentPosRef.current = targetPoint;
        currentHeadingRef.current = initialHeading;
        lastPingMsRef.current = performance.now();
        trailPointsRef.current = [targetPoint];
        ensureTrailLayer(map, [targetPoint]);

        map.flyTo({ center: [targetPoint[1], targetPoint[0]], zoom: 15, duration: 900 });
        return;
      }

      popupRef.current?.setHTML(popupHtml);

      const markerEl = markerRef.current.getElement();
      const rootEl = markerEl.querySelector(".bus-marker-root");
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

        markerRef.current?.setLngLat([lng, lat]);

        const headingEl = markerEl.querySelector(".bus-heading-wrap") as HTMLElement | null;
        if (headingEl) {
          headingEl.style.transform = `rotate(${heading.toFixed(1)}deg)`;
        }

        ensureTrailLayer(map, [...pts, [lat, lng]]);

        if (autoFollowRef.current) {
          const center = map.getCenter();
          if (Math.hypot(center.lat - lat, center.lng - lng) > 0.00002) {
            map.setCenter([lng, lat]);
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
            className={`grid h-8 w-8 place-items-center rounded-xl ${status === "LIVE"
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
          {(Object.keys(STYLE_LABELS) as MapStyleId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setMapStyle(id)}
              className={`min-h-[32px] rounded-xl px-2.5 py-1 text-xs font-bold transition ${mapStyle === id
                ? "bg-slate-900 text-white"
                : "text-slate-700 hover:bg-slate-100"
                }`}
            >
              {STYLE_LABELS[id]}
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
                mapRef.current?.panTo([
                  currentPosRef.current[1],
                  currentPosRef.current[0],
                ]);
              }
            }}
            className={`pointer-events-auto inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border px-3.5 text-xs font-bold shadow-lg backdrop-blur-md transition active:scale-95 ${autoFollow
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
            mapRef.current?.flyTo({
              center: [target[1], target[0]],
              zoom: location ? 16 : 13,
              duration: 900,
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
