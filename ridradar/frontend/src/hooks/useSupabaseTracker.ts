import { useEffect, useState } from "react";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import type { TrackerLocation, TrackerStatus } from "@/types/telemetry";

export const TRACKER_LIVE_MAX_AGE_MS = 90_000; // <= 90s = Fresh Live GPS
export const TRACKER_EXPIRE_MAX_AGE_MS = 15 * 60_000; // Kept for backwards compat on BRTS

type TrackerState = {
  location: TrackerLocation | null;
  rawLastLocation: TrackerLocation | null;
  status: TrackerStatus;
  loading: boolean;
  error: string | null;
};

function parseLocation(row: Record<string, unknown>): TrackerLocation | null {
  const rawLat = row.lat ?? row.latitude;
  const rawLng = row.lng ?? row.longitude;
  if (
    rawLat === null ||
    rawLat === undefined ||
    rawLat === "" ||
    rawLng === null ||
    rawLng === undefined ||
    rawLng === ""
  ) {
    console.warn("[TrackOurBus] Bus location row missing lat/lng:", row);
    return null;
  }

  const latitude = Number(rawLat);
  const longitude = Number(rawLng);
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180 ||
    (latitude === 0 && longitude === 0)
  ) {
    console.warn("[TrackOurBus] Malformed bus coordinates ignored:", { rawLat, rawLng, row });
    return null;
  }

  const rawTs = row.updated_at ?? row.last_seen ?? row.created_at;
  if (typeof rawTs !== "string" || Number.isNaN(Date.parse(rawTs))) {
    console.warn("[TrackOurBus] Bus row missing valid database timestamp (updated_at):", row);
    return null;
  }

  const deviceId = String(row.device_id ?? row.id ?? "tbeam_001");

  return {
    id: deviceId,
    latitude,
    longitude,
    receivedAt: rawTs,
    speed: row.speed !== undefined && row.speed !== null ? Number(row.speed) : null,
    satellites:
      row.satellites !== undefined && row.satellites !== null
        ? Number(row.satellites)
        : null,
    heading:
      row.heading !== undefined && row.heading !== null ? Number(row.heading) : null,
  };
}

export function useSupabaseTracker(): TrackerState {
  const [state, setState] = useState<TrackerState>({
    location: null,
    rawLastLocation: null,
    status: "CONNECTING",
    loading: true,
    error: null,
  });
  const [nowMs, setNowMs] = useState<number>(0);

  useEffect(() => {
    setNowMs(Date.now());
    const tick = window.setInterval(() => setNowMs(Date.now()), 5_000);

    const client = supabase;
    if (!supabaseConfigured || !client) {
      console.warn("[TrackOurBus] Supabase client is not configured; live bus data unavailable.");
      setState({
        location: null,
        rawLastLocation: null,
        status: "OFFLINE",
        loading: false,
        error: "Location service not configured.",
      });
      return () => window.clearInterval(tick);
    }

    let mounted = true;
    const applyRows = (rows: unknown[], source: "fetch" | "realtime") => {
      if (!rows || rows.length === 0) {
        console.warn("[TrackOurBus] Supabase `buses` query returned 0 rows.");
      }
      const next =
        rows.map((row) => parseLocation(row as Record<string, unknown>)).find(Boolean) ??
        null;
      if (next) {
        console.info(`[TrackOurBus Telemetry:${source}]`, {
          deviceId: next.id,
          lat: next.latitude,
          lng: next.longitude,
          timestamp: next.receivedAt,
        });
      }
      if (!mounted) return;
      const ageMs = next ? Date.now() - Date.parse(next.receivedAt) : Infinity;
      const expired = ageMs > TRACKER_EXPIRE_MAX_AGE_MS;
      const derivedStatus: TrackerStatus = !next
        ? "OFFLINE"
        : ageMs <= TRACKER_LIVE_MAX_AGE_MS
          ? "LIVE"
          : "OFFLINE";

      setState({
        location: expired ? null : next,
        rawLastLocation: next,
        status: derivedStatus,
        loading: false,
        error: null,
      });
    };

    const load = async () => {
      const { data, error } = await client
        .from("buses")
        .select("id, device_id, bus_id, lat, lng, speed, satellites, heading, updated_at")
        .order("updated_at", { ascending: false })
        .limit(1);
      if (!mounted) return;
      if (error) {
        console.warn("[TrackOurBus] Failed to fetch bus telemetry from Supabase:", error.message);
        setState((prev) => ({
          ...prev,
          location: null,
          status: "OFFLINE",
          loading: false,
          error: "Unable to fetch latest GPS location.",
        }));
        return;
      }
      applyRows(data ?? [], "fetch");
    };

    void load();
    const interval = window.setInterval(() => void load(), 10_000);
    const channel = client
      .channel("buses-tracker")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "buses" },
        (payload) => {
          const next = parseLocation((payload.new ?? {}) as Record<string, unknown>);
          if (mounted && next) applyRows([payload.new], "realtime");
        }
      )
      .subscribe();

    return () => {
      mounted = false;
      window.clearInterval(tick);
      window.clearInterval(interval);
      void client.removeChannel(channel);
    };
  }, []);

  if (nowMs > 0 && state.rawLastLocation) {
    const ageMs = nowMs - Date.parse(state.rawLastLocation.receivedAt);
    if (ageMs > TRACKER_EXPIRE_MAX_AGE_MS) {
      return {
        ...state,
        location: null,
        status: "OFFLINE",
      };
    }
    if (ageMs > TRACKER_LIVE_MAX_AGE_MS) {
      return {
        ...state,
        location: state.rawLastLocation,
        status: "OFFLINE",
      };
    }
  }

  return state;
}
