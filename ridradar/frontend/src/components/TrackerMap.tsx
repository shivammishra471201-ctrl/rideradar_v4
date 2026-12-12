import { useEffect, useState, useRef } from "react";
import { Compass, Layers, LocateFixed, Navigation2, Radio } from "lucide-react";
import { SURAT_STOPS } from "@/data/suratBrts";
import type { TrackerLocation, TrackerStatus } from "@/types/telemetry";
import "leaflet/dist/leaflet.css";

// Configurable distance-based camera framing thresholds (BRTS & School intelligent auto-zoom)
export const CAMERA_ZOOM_TIERS = {
  farMeters: 5000,       // > 5 km: wide view
  mediumMeters: 2000,    // 2 km – 5 km: medium-wide view
  closeMeters: 500,      // 500 m – 2 km: closer view; <= 500 m: street-level view
  minMoveThresholdM: 80, // Ignore tiny GPS jitter < 80 m to prevent oscillation
} as const;

export const SURAT_CENTER: [number, number] = [21.1702, 72.8311];

type MapStyleId = "clean" | "satellite" | "night" | "street" | "topo";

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
    label: "Map",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "© OpenStreetMap contributors",
    tileClass: "map-tiles-clean",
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
  street: {
    label: "Street",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "© OpenStreetMap contributors",
    maxNativeZoom: 19,
  },
  topo: {
    label: "Topo",
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution: "© OpenTopoMap (CC-BY-SA)",
    maxNativeZoom: 17,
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

function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function compassDirection(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number
): string {
  const brng = computeBearing([fromLat, fromLng], [toLat, toLng]);
  const dirs = ["North", "NE", "East", "SE", "South", "SW", "West", "NW"];
  return dirs[Math.round(brng / 45) % 8];
}

function lerpAngle(startDeg: number, endDeg: number, t: number): number {
  const delta = ((((endDeg - startDeg) % 360) + 540) % 360) - 180;
  return (startDeg + delta * t + 360) % 360;
}

function buildBusMarkerHtml(
  heading: number,
  speed: number | null | undefined,
  isOffline = false
): string {
  const moving = !isOffline && typeof speed === "number" && speed > 2;
  const bodyColor = isOffline ? "#64748b" : "#1677e8";
  const roofColor = isOffline ? "#475569" : "#0e5cc0";
  const ringStyle = isOffline ? 'style="display:none;"' : "";
  const rootStyle = isOffline ? 'style="opacity:0.7;filter:grayscale(0.8);"' : "";
  return `
    <div class="bus-marker-root ${moving ? "is-moving" : ""}" ${rootStyle}>
      <span class="bus-radar-ring" ${ringStyle}></span>
      <span class="bus-radar-ring ring-2" ${ringStyle}></span>
      <div class="bus-heading-wrap" style="transform: rotate(${heading}deg);">
        <span class="bus-heading-arrow"></span>
        <div class="bus-pill">
          <svg width="46" height="46" viewBox="0 0 46 46" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="23" cy="23" r="21" fill="#ffffff" stroke="${bodyColor}" stroke-width="2.5"/>
            <rect x="14.5" y="9.5" width="17" height="27" rx="5" fill="${bodyColor}"/>
            <rect x="16.5" y="12" width="13" height="6.5" rx="2" fill="#e0f2fe"/>
            <rect x="18" y="20.5" width="10" height="8" rx="1.5" fill="${roofColor}"/>
            <rect x="12.5" y="13.5" width="2" height="4" rx="1" fill="${roofColor}"/>
            <rect x="31.5" y="13.5" width="2" height="4" rx="1" fill="${roofColor}"/>
            <circle cx="17.5" cy="33.5" r="1.4" fill="#fef08a"/>
            <circle cx="28.5" cy="33.5" r="1.4" fill="#fef08a"/>
          </svg>
        </div>
      </div>
    </div>
  `;
}

function formatPopupIstTime(iso: string): string {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return "Unknown time";
  const istFmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const isToday = istFmt.format(new Date(ms)) === istFmt.format(new Date());
  const timeStr = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(ms));
  if (isToday) return `today at ${timeStr} IST`;
  const dateStr = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
  }).format(new Date(ms));
  return `${dateStr} at ${timeStr} IST`;
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export type MapPoint = {
  id?: string;
  order?: number;
  name: string;
  lat: number;
  lng: number;
  mode?: "brts" | "interchange" | "city";
};

export type HighlightedRoute = {
  label: string;
  busName?: string;
  serviceType?: "BRT" | "City";
  color?: string;
  numbered?: boolean;
  stops: MapPoint[];
};

export function TrackerMap({
  location,
  status = "OFFLINE",
  userLocation = null,
  userAccuracy = null,
  nearestStop = null,
  focusStop = null,
  highlightedRoute = null,
  showDefaultBrtsStops = true,
  showOfflineMarker = false,
  intelligentCamera = false,
  lastSeenRelative,
  lastSeenExact,
  locationUnavailableMessage,
}: {
  location: TrackerLocation | null;
  status?: TrackerStatus;
  userLocation?: { lat: number; lng: number } | null;
  userAccuracy?: number | null;
  nearestStop?: MapPoint | null;
  focusStop?: MapPoint | null;
  highlightedRoute?: HighlightedRoute | null;
  showDefaultBrtsStops?: boolean;
  showOfflineMarker?: boolean;
  intelligentCamera?: boolean;
  lastSeenRelative?: string;
  lastSeenExact?: string;
  locationUnavailableMessage?: string;
}) {
  const mapNode = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const tileLayerRef = useRef<import("leaflet").TileLayer | null>(null);
  const markerRef = useRef<import("leaflet").Marker | null>(null);
  const trailLineRef = useRef<import("leaflet").Polyline | null>(null);
  const trailPointsRef = useRef<[number, number][]>([]);
  const routeLayerRef = useRef<import("leaflet").LayerGroup | null>(null);
  const userLayerRef = useRef<import("leaflet").LayerGroup | null>(null);

  const animFrameRef = useRef<number | null>(null);
  const currentPosRef = useRef<[number, number] | null>(null);
  const currentHeadingRef = useRef<number>(0);
  const lastPingMsRef = useRef<number>(0);
  const autoFollowRef = useRef<boolean>(true);
  const lastCameraFramingRef = useRef<{
    busLat: number;
    busLng: number;
    targetLat: number;
    targetLng: number;
    tier: string;
  } | null>(null);

  const [mapReady, setMapReady] = useState(false);
  const [mapStyle, setMapStyle] = useState<MapStyleId>("clean");
  const [showExtraLayers, setShowExtraLayers] = useState(false);
  const [autoFollow, setAutoFollow] = useState(true);
  const [exploreMode, setExploreMode] = useState(false);

  // Show marker when LIVE, or at last known position (greyed out) when showOfflineMarker is enabled
  const hasActiveLivePin = Boolean(location) && status === "LIVE";
  const shouldShowBusMarker = Boolean(location) && (status === "LIVE" || showOfflineMarker);
  const isOfflineMarker = Boolean(location) && status !== "LIVE" && showOfflineMarker;

  useEffect(() => {
    autoFollowRef.current = autoFollow;
  }, [autoFollow]);

  useEffect(() => {
    try {
      const savedStyle = window.localStorage.getItem(
        "trackourbus_map_style_v1"
      ) as MapStyleId | null;
      if (savedStyle && savedStyle in MAP_STYLES) {
        setMapStyle(savedStyle);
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
        .setView(initialPos, 13);

      leaflet.control.zoom({ position: "bottomleft" }).addTo(map);

      // On touch/mobile devices, disable single-finger map dragging by default so page vertical scroll works naturally
      const isTouch =
        typeof window !== "undefined" &&
        ("ontouchstart" in window || navigator.maxTouchPoints > 0);
      if (isTouch) {
        map.dragging.disable();
      }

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

      // Visual distinction: Teal BRTS median bays vs Amber interchanges vs Slate City stops
      if (showDefaultBrtsStops) {
        for (const stop of SURAT_STOPS) {
          const fillColor =
            stop.mode === "interchange"
              ? "#d97706"
              : stop.mode === "brts"
                ? "#0f766e"
                : "#2563eb";
          const modeLabel =
            stop.mode === "interchange"
              ? "BRTS + City Hub"
              : stop.mode === "brts"
                ? "BRTS Median Station"
                : "City Bus Stop";
          leaflet
            .circleMarker([stop.lat, stop.lng], {
              radius: stop.mode === "interchange" ? 5.5 : 4,
              color: "#ffffff",
              weight: 1.5,
              fillColor,
              fillOpacity: 0.78,
            })
            .bindTooltip(`${stop.name} (${modeLabel})`, { direction: "top", offset: [0, -6] })
            .addTo(map);
        }
      }

      routeLayerRef.current = leaflet.layerGroup().addTo(map);
      userLayerRef.current = leaflet.layerGroup().addTo(map);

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
      routeLayerRef.current = null;
      userLayerRef.current = null;
      tileLayerRef.current = null;
    };
  }, []);

  // Draw selected bus route corridor & stops cleanly on map
  useEffect(() => {
    if (!mapReady || !mapRef.current || !routeLayerRef.current) return;
    void import("leaflet").then(({ default: leaflet }) => {
      const map = mapRef.current;
      const layer = routeLayerRef.current;
      if (!map || !layer) return;

      layer.clearLayers();
      if (!highlightedRoute || highlightedRoute.stops.length === 0) return;

      const isCity = highlightedRoute.serviceType === "City";
      const routeColor = highlightedRoute.color ?? (isCity ? "#1d4ed8" : "#0f766e");
      const latlngs = highlightedRoute.stops.map(
        (s) => [s.lat, s.lng] as [number, number]
      );

      if (latlngs.length >= 2) {
        leaflet
          .polyline(latlngs, {
            color: "#ffffff",
            weight: 9,
            opacity: 0.92,
            lineCap: "round",
            lineJoin: "round",
          })
          .addTo(layer);

        leaflet
          .polyline(latlngs, {
            color: routeColor,
            weight: 5,
            opacity: 0.95,
            dashArray: isCity ? "10 6" : undefined,
            lineCap: "round",
            lineJoin: "round",
          })
          .bindTooltip(highlightedRoute.label, { sticky: true })
          .addTo(layer);
      }

      highlightedRoute.stops.forEach((stop, idx) => {
        const isFirst = idx === 0;
        const isLast = idx === highlightedRoute.stops.length - 1;
        const stopNum = stop.order ?? idx + 1;

        if (highlightedRoute.numbered) {
          const pinIcon = leaflet.divIcon({
            className: "numbered-stop-pin",
            html: `<div style="width:24px;height:24px;border-radius:9999px;background:${routeColor};color:#fff;font-weight:800;font-size:11px;display:grid;place-items:center;border:2px solid #fff;box-shadow:0 2px 6px rgba(15,23,42,0.35);">${stopNum}</div>`,
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          });
          leaflet
            .marker([stop.lat, stop.lng], { icon: pinIcon })
            .bindTooltip(`${stopNum}. ${stop.name}`, { direction: "top", offset: [0, -10] })
            .addTo(layer);
        } else {
          leaflet
            .circleMarker([stop.lat, stop.lng], {
              radius: isFirst || isLast ? 8 : 5.5,
              color: "#ffffff",
              weight: 2.5,
              fillColor: isFirst ? "#059669" : isLast ? "#dc2626" : routeColor,
              fillOpacity: 1,
            })
            .bindTooltip(
              `${stopNum}. ${stop.name}${isFirst ? " (Start)" : isLast ? " (End)" : ""}`,
              { direction: "top", offset: [0, -8] }
            )
            .addTo(layer);
        }
      });

      if (!hasActiveLivePin && latlngs.length >= 2) {
        map.fitBounds(leaflet.latLngBounds(latlngs), {
          padding: [42, 42],
          maxZoom: 14,
          animate: true,
        });
      }
    });
  }, [highlightedRoute, mapReady, hasActiveLivePin]);

  // Fly straight to focused stop when user selects or taps a stop junction (#68)
  useEffect(() => {
    if (!mapReady || !mapRef.current || !focusStop) return;
    setAutoFollow(false);
    autoFollowRef.current = false;
    mapRef.current.flyTo([focusStop.lat, focusStop.lng], 15.5, {
      duration: 0.65,
    });
  }, [focusStop?.id, mapReady]);

  // Draw optional user location + nearest station + walking path in meters/walk-minutes
  useEffect(() => {
    if (!mapReady || !mapRef.current || !userLayerRef.current) return;
    void import("leaflet").then(({ default: leaflet }) => {
      const map = mapRef.current;
      const layer = userLayerRef.current;
      if (!map || !layer) return;

      layer.clearLayers();
      if (!userLocation) return;

      const userLatLng: [number, number] = [userLocation.lat, userLocation.lng];

      const userIcon = leaflet.divIcon({
        className: "user-location-pin",
        html: `
          <div style="position:relative;width:24px;height:24px;display:grid;place-items:center;">
            <span style="position:absolute;inset:-6px;border-radius:9999px;background:rgba(37,99,235,0.22);border:1.5px solid rgba(37,99,235,0.5);"></span>
            <span style="width:14px;height:14px;border-radius:9999px;background:#2563eb;border:2.5px solid #fff;box-shadow:0 2px 6px rgba(15,23,42,0.35);"></span>
          </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      leaflet
        .marker(userLatLng, { icon: userIcon })
        .bindTooltip("You are here", { direction: "top", offset: [0, -10] })
        .addTo(layer);

      if (typeof userAccuracy === "number" && Number.isFinite(userAccuracy) && userAccuracy > 0) {
        leaflet
          .circle(userLatLng, {
            radius: Math.min(250, Math.max(20, userAccuracy)),
            color: "#2563eb",
            weight: 1,
            opacity: 0.35,
            fillColor: "#3b82f6",
            fillOpacity: 0.12,
          })
          .addTo(layer);
      }

      if (nearestStop) {
        const stopLatLng: [number, number] = [nearestStop.lat, nearestStop.lng];
        const meters = Math.round(
          haversineMeters(
            userLocation.lat,
            userLocation.lng,
            nearestStop.lat,
            nearestStop.lng
          )
        );
        const walkMins = Math.max(1, Math.round(meters / 75));
        const dir = compassDirection(
          userLocation.lat,
          userLocation.lng,
          nearestStop.lat,
          nearestStop.lng
        );

        leaflet
          .polyline([userLatLng, stopLatLng], {
            color: "#2563eb",
            weight: 4,
            opacity: 0.9,
            dashArray: "7 7",
          })
          .bindTooltip(
            `Walk ${dir} • ${meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${meters} m`} (~${walkMins} min)`,
            { permanent: true, direction: "center" }
          )
          .addTo(layer);

        leaflet
          .circleMarker(stopLatLng, {
            radius: 10,
            color: "#ffffff",
            weight: 3,
            fillColor: "#2563eb",
            fillOpacity: 1,
          })
          .bindPopup(
            `<div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:12px;">
              <strong>Nearest Station:</strong><br/>${nearestStop.name}<br/>
              <span style="color:#2563eb;font-weight:700;">Head ${dir} • ${meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${meters} m`} (~${walkMins} min walk)</span>
            </div>`
          )
          .addTo(layer);

        map.fitBounds(leaflet.latLngBounds([userLatLng, stopLatLng]), {
          padding: [56, 56],
          maxZoom: 16,
          animate: true,
        });
      }

      // Connect a dotted line between user GPS and bus location
      if (location && shouldShowBusMarker) {
        const busLatLng: [number, number] = [location.latitude, location.longitude];
        const busMeters = Math.round(
          haversineMeters(
            userLocation.lat,
            userLocation.lng,
            location.latitude,
            location.longitude
          )
        );
        const distLabel =
          busMeters >= 1000 ? `${(busMeters / 1000).toFixed(1)} km` : `${busMeters} m`;

        leaflet
          .polyline([userLatLng, busLatLng], {
            color: "#1677e8",
            weight: 3.5,
            opacity: 0.85,
            dashArray: "6 8",
            lineCap: "round",
          })
          .bindTooltip(`${distLabel} to bus`, { permanent: true, direction: "center" })
          .addTo(layer);
      }
    });
  }, [userLocation, nearestStop, location, shouldShowBusMarker, mapReady]);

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

  // Render live bus marker OR faded greyed-out last known position when offline
  useEffect(() => {
    if (!mapReady || !mapRef.current) return;
    if (!shouldShowBusMarker || !location) {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      trailPointsRef.current = [];
      trailLineRef.current?.setLatLngs([]);
      currentPosRef.current = null;
      return;
    }

    const targetPoint: [number, number] = [location.latitude, location.longitude];

    void import("leaflet").then(({ default: leaflet }) => {
      const map = mapRef.current;
      if (!map) return;

      const speedText =
        location.speed != null ? `${Math.round(location.speed)} km/h` : "Stationary";
      const busDisplayName = highlightedRoute?.busName ?? "Shuttle Bus";
      const exactTimeLabel = lastSeenExact ?? `Last seen ${formatPopupIstTime(location.receivedAt)}`;
      const relativeLabel = lastSeenRelative ?? "Offline";

      const popupHtml = isOfflineMarker
        ? `
        <div style="font-family: 'Inter', sans-serif; min-width: 195px;">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:4px;">
            <strong style="font-size:13px; color:#0f172a;">${busDisplayName}</strong>
            <span style="display:inline-flex; align-items:center; gap:5px; font-size:10px; font-weight:700; color:#475569; background:#f1f5f9; padding:2px 8px; border-radius:99px;">
              <span style="width:7px;height:7px;border-radius:9999px;background:#94a3b8;display:inline-block;"></span>
              Stale
            </span>
          </div>
          <div style="font-size:12px; color:#475569;">Speed: <strong style="color:#0f172a;">${speedText}</strong></div>
          <div style="font-size:12px; font-weight:700; color:#334155; margin-top:2px;">${relativeLabel}</div>
          <div style="font-size:11px; color:#64748b; margin-top:2px;">${exactTimeLabel}</div>
        </div>
      `
        : `
        <div style="font-family: 'Inter', sans-serif; min-width: 185px;">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:4px;">
            <strong style="font-size:13px; color:#0f172a;">${busDisplayName}</strong>
            <span style="display:inline-flex; align-items:center; gap:5px; font-size:10px; font-weight:700; color:#047857; background:#d1fae5; padding:2px 8px; border-radius:99px;">
              <span style="width:7px;height:7px;border-radius:9999px;background:#059669;display:inline-block;"></span>
              Live
            </span>
          </div>
          <div style="font-size:12px; color:#475569;">
            Speed: <strong style="color:#0f172a;">${speedText}</strong>
          </div>
          <div style="font-size:11px; color:#64748b; margin-top:2px;">Updated ${formatPopupIstTime(location.receivedAt)}</div>
        </div>
      `;

      const initialHeading =
        typeof location.heading === "number" && Number.isFinite(location.heading)
          ? location.heading
          : 0;

      const desiredIcon = leaflet.divIcon({
        className: "tracker-bus-marker",
        html: buildBusMarkerHtml(initialHeading, location.speed, isOfflineMarker),
        iconSize: [72, 72],
        iconAnchor: [36, 36],
      });

      if (!markerRef.current) {
        markerRef.current = leaflet
          .marker(targetPoint, { icon: desiredIcon })
          .addTo(map)
          .bindPopup(popupHtml)
          .bindTooltip(isOfflineMarker ? `${relativeLabel} • ${exactTimeLabel}` : "Live Bus", {
            direction: "top",
            offset: [0, -18],
          });

        currentPosRef.current = targetPoint;
        currentHeadingRef.current = initialHeading;
        lastPingMsRef.current = performance.now();
        trailPointsRef.current = isOfflineMarker ? [] : [targetPoint];
        trailLineRef.current?.setLatLngs(isOfflineMarker ? [] : [targetPoint]);
        if (!userLocation && !intelligentCamera) {
          map.setView(targetPoint, 15, { animate: true });
        }
        return;
      }

      markerRef.current.setIcon(desiredIcon);
      markerRef.current.setPopupContent(popupHtml);
      markerRef.current.setTooltipContent(
        isOfflineMarker ? `${relativeLabel} • ${exactTimeLabel}` : "Live Bus"
      );

      if (isOfflineMarker) {
        markerRef.current.setLatLng(targetPoint);
        currentPosRef.current = targetPoint;
        trailLineRef.current?.setLatLngs([]);
        return;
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

        if (autoFollowRef.current && !userLocation && !intelligentCamera) {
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
  }, [shouldShowBusMarker, isOfflineMarker, lastSeenRelative, lastSeenExact, location, mapReady, highlightedRoute?.busName]);

  // Toggle explicit Explore Map mode (enables/disables 1-finger map dragging so page scroll stays smooth)
  useEffect(() => {
    if (!mapReady || !mapRef.current) return;
    if (exploreMode) {
      mapRef.current.dragging.enable();
      setAutoFollow(false);
      autoFollowRef.current = false;
    } else {
      const isTouch =
        typeof window !== "undefined" &&
        ("ontouchstart" in window || navigator.maxTouchPoints > 0);
      if (isTouch) {
        mapRef.current.dragging.disable();
      }
    }
  }, [exploreMode, mapReady]);

  // ONE coordinated camera controller: always keeps both passenger GPS and bus visible together
  useEffect(() => {
    if (!mapReady || !mapRef.current || !shouldShowBusMarker || !location) return;
    if (!autoFollowRef.current || exploreMode) return;

    // Intelligent camera mode (BRTS & School): only auto-zoom on fresh LIVE GPS
    if (intelligentCamera && status !== "LIVE") return;

    const targetPoint = userLocation
      ? userLocation
      : focusStop
        ? { lat: focusStop.lat, lng: focusStop.lng }
        : null;
    if (!targetPoint) return;

    const distMeters = haversineMeters(
      location.latitude,
      location.longitude,
      targetPoint.lat,
      targetPoint.lng
    );

    if (intelligentCamera) {
      const tier =
        distMeters > CAMERA_ZOOM_TIERS.farMeters
          ? "wide"
          : distMeters > CAMERA_ZOOM_TIERS.mediumMeters
            ? "medium"
            : distMeters > CAMERA_ZOOM_TIERS.closeMeters
              ? "closer"
              : "street";

      const prev = lastCameraFramingRef.current;
      if (prev && prev.tier === tier) {
        const busMoved = haversineMeters(prev.busLat, prev.busLng, location.latitude, location.longitude);
        const targetMoved = haversineMeters(prev.targetLat, prev.targetLng, targetPoint.lat, targetPoint.lng);
        if (
          busMoved < CAMERA_ZOOM_TIERS.minMoveThresholdM &&
          targetMoved < CAMERA_ZOOM_TIERS.minMoveThresholdM
        ) {
          return;
        }
      }

      lastCameraFramingRef.current = {
        busLat: location.latitude,
        busLng: location.longitude,
        targetLat: targetPoint.lat,
        targetLng: targetPoint.lng,
        tier,
      };
    }

    void import("leaflet").then(({ default: leaflet }) => {
      const map = mapRef.current;
      if (!map || !autoFollowRef.current) return;

      const maxZoom = intelligentCamera
        ? distMeters > CAMERA_ZOOM_TIERS.farMeters
          ? 12
          : distMeters > CAMERA_ZOOM_TIERS.mediumMeters
            ? 14
            : distMeters > CAMERA_ZOOM_TIERS.closeMeters
              ? 15.5
              : 16.5
        : 16;

      // Always frame BOTH passenger/stop AND bus together with fitBounds
      const bounds = leaflet.latLngBounds([
        [location.latitude, location.longitude],
        [targetPoint.lat, targetPoint.lng],
      ]);
      map.fitBounds(bounds, {
        paddingTopLeft: [56, 76],
        paddingBottomRight: [56, 96],
        maxZoom,
        animate: true,
      });
    });
  }, [
    mapReady,
    shouldShowBusMarker,
    intelligentCamera,
    status,
    exploreMode,
    location?.latitude,
    location?.longitude,
    userLocation?.lat,
    userLocation?.lng,
    focusStop?.lat,
    focusStop?.lng,
    autoFollow,
  ]);

  const speedVal = hasActiveLivePin && location?.speed != null ? Math.round(location.speed) : null;
  const isMoving = speedVal !== null && speedVal > 2;

  const setAndSaveStyle = (id: MapStyleId) => {
    setMapStyle(id);
    try {
      window.localStorage.setItem("trackourbus_map_style_v1", id);
    } catch {
      // ignore
    }
  };

  const primaryStyles: MapStyleId[] = ["clean", "satellite", "night"];
  const secondaryStyles: MapStyleId[] = ["street", "topo"];

  return (
    <div className="animate-enter relative h-[420px] sm:h-[520px] lg:h-[580px] overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-200 shadow-xl shadow-slate-900/10">
      <div
        ref={mapNode}
        className="absolute inset-0"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          touchAction: exploreMode ? "none" : "pan-y",
        }}
      />

      {/* Top Floating HUD */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-[500] flex flex-wrap items-start justify-between gap-2 sm:inset-x-4 sm:top-4">
        <div
          title={isOfflineMarker && lastSeenExact ? lastSeenExact : undefined}
          className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-white/60 bg-white/92 px-3.5 py-2 shadow-lg shadow-slate-900/10 backdrop-blur-md"
        >
          <span
            className={`grid h-8 w-8 place-items-center rounded-xl ${
              hasActiveLivePin
                ? "bg-emerald-600 text-white"
                : isOfflineMarker
                  ? "bg-slate-500 text-white"
                  : "bg-[#0f766e] text-white"
            }`}
          >
            <Navigation2 className={`h-4 w-4 ${isMoving ? "animate-pulse" : ""}`} />
          </span>
          <div className="leading-tight">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <span>
                {hasActiveLivePin
                  ? "Live Bus GPS"
                  : isOfflineMarker
                    ? "Bus Offline (Last Position)"
                    : locationUnavailableMessage
                      ? "Location unavailable"
                      : "Route & Station Map"}
              </span>
              {hasActiveLivePin && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  Live
                </span>
              )}
              {isOfflineMarker && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
                  Offline
                </span>
              )}
            </div>
            <p className="m-0 text-[11px] font-medium text-slate-600">
              {hasActiveLivePin
                ? speedVal !== null
                  ? `${speedVal} km/h • ${isMoving ? "Moving" : "Stopped at station"}`
                  : "Live telemetry active"
                : isOfflineMarker
                  ? `${lastSeenRelative ?? "Offline"}${lastSeenExact ? ` • ${lastSeenExact}` : ""}`
                  : locationUnavailableMessage
                    ? locationUnavailableMessage
                    : highlightedRoute?.serviceType === "City"
                      ? "Blue dots: Curbside stops • Orange: Interchanges"
                      : "Teal: BRTS median bays • Orange: Interchanges"}
            </p>
          </div>
        </div>

        {/* Clean 3-button Map Style Bar + Optional Extra Layers */}
        <div className="pointer-events-auto relative flex items-center gap-1 rounded-2xl border border-white/60 bg-white/92 p-1 shadow-lg shadow-slate-900/10 backdrop-blur-md">
          <Layers className="ml-2 mr-1 h-3.5 w-3.5 text-slate-500" />
          {primaryStyles.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setAndSaveStyle(id)}
              className={`min-h-[32px] rounded-xl px-2.5 py-1 text-xs font-bold transition ${
                mapStyle === id
                  ? "bg-slate-900 text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {MAP_STYLES[id].label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowExtraLayers((prev) => !prev)}
            className={`min-h-[32px] rounded-xl px-2 py-1 text-xs font-bold transition ${
              secondaryStyles.includes(mapStyle)
                ? "bg-[#0f766e] text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            More
          </button>

          {showExtraLayers && (
            <div className="absolute right-0 top-11 flex gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
              {secondaryStyles.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setAndSaveStyle(id);
                    setShowExtraLayers(false);
                  }}
                  className={`min-h-[32px] rounded-xl px-3 py-1 text-xs font-bold transition ${
                    mapStyle === id
                      ? "bg-slate-900 text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {MAP_STYLES[id].label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Right Controls (Only show GPS Following/Recenter when telemetry is LIVE!) */}
      <div className="pointer-events-none absolute right-3 bottom-4 z-[500] flex flex-col items-end gap-2 sm:right-4">
        {hasActiveLivePin && (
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

        {focusStop && (
          <button
            type="button"
            onClick={() => {
              setAutoFollow(false);
              autoFollowRef.current = false;
              mapRef.current?.flyTo([focusStop.lat, focusStop.lng], 15.5, {
                duration: 0.6,
              });
            }}
            className="pointer-events-auto inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl border border-white/70 bg-white/95 px-3.5 text-xs font-bold text-slate-800 shadow-lg backdrop-blur-md hover:border-[#0f766e] hover:text-[#0f766e]"
          >
            <LocateFixed className="h-3.5 w-3.5 text-[#0f766e]" />
            Zoom to station
          </button>
        )}

        {highlightedRoute && highlightedRoute.stops.length >= 2 && (
          <button
            type="button"
            onClick={() => {
              void import("leaflet").then(({ default: leaflet }) => {
                if (!mapRef.current) return;
                setAutoFollow(false);
                autoFollowRef.current = false;
                const bounds = leaflet.latLngBounds(
                  highlightedRoute.stops.map((s) => [s.lat, s.lng] as [number, number])
                );
                mapRef.current.fitBounds(bounds, {
                  padding: [42, 42],
                  maxZoom: 14,
                  animate: true,
                });
              });
            }}
            className="pointer-events-auto inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border border-white/70 bg-white/94 px-3.5 text-xs font-bold text-slate-800 shadow-lg backdrop-blur-md transition hover:border-[#0f766e] hover:text-[#0f766e] active:scale-95"
          >
            <Compass className="h-3.5 w-3.5 text-[#0f766e]" />
            Fit corridor
          </button>
        )}

        <button
          type="button"
          onClick={() => setExploreMode((prev) => !prev)}
          className={`pointer-events-auto inline-flex min-h-[42px] items-center gap-1.5 rounded-2xl border px-3.5 text-xs font-bold shadow-lg backdrop-blur-md transition active:scale-95 ${
            exploreMode
              ? "border-blue-600 bg-blue-600 text-white"
              : "border-white/70 bg-white/95 text-slate-800 hover:border-[#0f766e]"
          }`}
        >
          <Compass className="h-3.5 w-3.5" />
          {exploreMode ? "Done (Lock map)" : "Explore map"}
        </button>

        {shouldShowBusMarker && (
          <button
            type="button"
            onClick={() => {
              const target: [number, number] =
                currentPosRef.current ??
                (location ? [location.latitude, location.longitude] : SURAT_CENTER);
              setAutoFollow(true);
              autoFollowRef.current = true;
              mapRef.current?.flyTo(target, 16, {
                duration: 0.75,
                easeLinearity: 0.25,
              });
            }}
            className="pointer-events-auto inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-white/70 bg-white/96 px-4 text-xs font-extrabold text-slate-900 shadow-lg backdrop-blur-md transition hover:border-[#0f766e] hover:text-[#0f766e] active:scale-95"
          >
            <LocateFixed className="h-4 w-4 text-[#0f766e]" />
            {isOfflineMarker ? "Center last position" : "Recenter bus"}
          </button>
        )}
      </div>

      {/* Bottom Left Label */}
      <div className="pointer-events-none absolute left-14 bottom-4 z-[500] hidden sm:flex items-center gap-2 rounded-xl border border-white/60 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-md backdrop-blur-md">
        <Compass className="h-3.5 w-3.5 text-[#0f766e]" />
        <span>{highlightedRoute ? highlightedRoute.label : "Surat BRTS & City Map"}</span>
      </div>
    </div>
  );
}
