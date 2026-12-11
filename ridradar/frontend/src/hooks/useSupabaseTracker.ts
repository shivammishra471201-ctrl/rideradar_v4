import { useEffect, useState } from "react";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import type { TrackerLocation, TrackerStatus } from "@/types/telemetry";

export const TRACKER_LIVE_MAX_AGE_MS = 90_000; // <= 90s = Fresh Live GPS
export const TRACKER_EXPIRE_MAX_AGE_MS = 15 * 60_000; // > 15m = Expired, hide dead pin & show schedule!

type TrackerState = {
  location: TrackerLocation | null;
  rawLastLocation: TrackerLocation | null;
  status: TrackerStatus;
  loading: boolean;
  error: string | null;
};

function parseLocation(row: Record<string, unknown>): TrackerLocation | null {
  const latitude = Number(row.lat);
  const longitude = Number(row.lng);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return {
    id: String(row.id ?? "unit_01"),
    latitude,
    longitude,
    receivedAt:
      typeof row.updated_at === "string"
        ? row.updated_at
        : new Date().toISOString(),
    speed: row.speed !== undefined && row.speed !== null ? Number(row.speed) : null,
    satellites:
      row.satellites !== undefined && row.satellites !== null
        ? Number(row.satellites)
        : null,
    heading:
      row.heading !== undefined && row.heading !== null ? Number(row.heading) : null,
  };
}

// Phones with a wrong clock make fresh GPS look minutes old (or "in the future"),
// which hid the bus pin. We measure that offset whenever a realtime update arrives
// (it reaches us ~instantly after the device writes) and correct timestamps with it.
let clockOffsetMs = 0;

function correctedReceivedAt(loc: TrackerLocation): TrackerLocation {
  if (clockOffsetMs === 0) return loc;
  const ts = Date.parse(loc.receivedAt);
  if (!Number.isFinite(ts)) return loc;
  return { ...loc, receivedAt: new Date(ts + clockOffsetMs).toISOString() };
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
      setState({
        location: null,
        rawLastLocation: null,
        status: "OFFLINE",
        loading: false,
        error: null,
      });
      return () => window.clearInterval(tick);
    }

    let mounted = true;
    const applyRows = (rows: unknown[]) => {
      const parsed =
        rows.map((row) => parseLocation(row as Record<string, unknown>)).find(Boolean) ??
        null;
      const next = parsed ? correctedReceivedAt(parsed) : null;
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
        .select("id, lat, lng, speed, satellites, heading, updated_at")
        .order("updated_at", { ascending: false })
        .limit(1);
      if (!mounted) return;
      if (error) {
        setState((prev) => ({
          ...prev,
          location: null,
          status: "OFFLINE",
          loading: false,
          error: "Live feed temporarily unavailable — showing official schedules.",
        }));
        return;
      }
      applyRows(data ?? []);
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
          if (mounted && next) {
            const serverTs = Date.parse(next.receivedAt);
            if (Number.isFinite(serverTs)) {
              const offset = Date.now() - serverTs;
              // Only correct real clock errors, not normal network delay
              clockOffsetMs = Math.abs(offset) > 20_000 ? offset : 0;
            }
            applyRows([payload.new]);
          }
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

  // Re-evaluate freshness smoothly on client ticks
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
