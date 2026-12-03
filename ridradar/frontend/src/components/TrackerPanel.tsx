import { useEffect, useState, type ReactNode } from "react";
import {
  AlertCircle,
  Check,
  Clock3,
  Compass,
  Copy,
  ExternalLink,
  Gauge,
  MapPin,
  Radio,
  Satellite,
  Wifi,
} from "lucide-react";
import type { TrackerLocation, TrackerStatus } from "@/types/telemetry";
import { SignalBarsIcon, TransitBusIcon } from "./Icons";

function statusCopy(status: TrackerStatus) {
  return status === "LIVE"
    ? "Receiving real-time GPS telemetry from bus"
    : status === "CONNECTING"
      ? "Connecting to live bus stream..."
      : "No recent GPS ping (Tracker offline)";
}

function compassLabel(deg: number | null | undefined) {
  if (deg == null || !Number.isFinite(deg)) return null;
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const idx = Math.round(((deg % 360) / 45)) % 8;
  return `${dirs[idx]} (${Math.round(deg)}°)`;
}

function formatRelativeAge(isoDate: string, nowMs: number) {
  const diffSec = Math.max(0, Math.floor((nowMs - Date.parse(isoDate)) / 1000));
  if (diffSec < 5) return "Just now";
  if (diffSec < 60) return `${diffSec}s ago`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  return `${Math.floor(mins / 60)}h ago`;
}

export function TrackerPanel({
  location,
  status,
  error,
}: {
  location: TrackerLocation | null;
  status: TrackerStatus;
  error: string | null;
}) {
  const [copied, setCopied] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 5000);
    return () => window.clearInterval(timer);
  }, []);

  const speed = location?.speed != null ? Math.round(location.speed) : null;
  const isMoving = speed !== null && speed > 2;
  const headingText = compassLabel(location?.heading);
  const sats = location?.satellites ?? null;

  const handleCopyCoords = () => {
    if (!location) return;
    const text = `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`;
    void navigator.clipboard?.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const mapsUrl = location
    ? `https://www.google.com/maps?q=${location.latitude},${location.longitude}`
    : null;

  return (
    <aside className="animate-enter-delay-1 flex flex-col gap-4 rounded-3xl border border-slate-200/90 bg-white/95 p-5 shadow-xl shadow-slate-900/5 backdrop-blur-xl sm:p-6">
      {/* Header: Bus Identity & Live Status */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-700 text-white shadow-md shadow-teal-600/20">
            <TransitBusIcon className="h-6 w-6" />
          </div>
          <div>
            <p className="m-0 text-[11px] font-bold uppercase tracking-[0.12em] text-teal-700">
              Active Fleet Unit
            </p>
            <h2 className="m-0 text-lg font-extrabold tracking-tight text-slate-900">
              T-Beam Bus Tracker
            </h2>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold tracking-wide ${
            status === "LIVE"
              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
              : status === "CONNECTING"
                ? "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                : "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
          }`}
        >
          {status === "LIVE" ? (
            <span className="live-dot-ring text-emerald-500" />
          ) : status === "CONNECTING" ? (
            <Clock3 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <AlertCircle className="h-3.5 w-3.5" />
          )}
          {status}
        </span>
      </div>

      <p className="m-0 text-[13px] leading-relaxed text-slate-500">
        {error ?? statusCopy(status)}
      </p>

      {/* Hero Speedometer & Motion Card (Ola / Uber style) */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 p-4 text-white shadow-lg">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="m-0 text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-300/90">
              Live Speed & Motion
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold tracking-tight">
                {speed !== null ? speed : "--"}
              </span>
              <span className="text-xs font-semibold text-slate-300">km/h</span>
            </div>
          </div>

          <div className="text-right">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                isMoving
                  ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30"
                  : "bg-white/10 text-slate-200"
              }`}
            >
              <Gauge className="h-3.5 w-3.5" />
              {speed === null ? "Waiting" : isMoving ? "In Transit" : "Stationary"}
            </span>
            {headingText && (
              <p className="mt-1.5 mb-0 flex items-center justify-end gap-1 text-[11px] text-slate-300">
                <Compass className="h-3 w-3 text-emerald-400" />
                Heading {headingText}
              </p>
            )}
          </div>
        </div>

        {/* Speed bar visual */}
        <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 transition-all duration-700"
            style={{ width: `${Math.min(100, Math.max(speed ? 8 : 0, ((speed ?? 0) / 80) * 100))}%` }}
          />
        </div>
      </div>

      {/* Coordinates & Quick Actions */}
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500">
            <MapPin className="h-3.5 w-3.5 text-teal-600" />
            Live GPS Coordinates
          </span>
          {location && (
            <button
              type="button"
              onClick={handleCopyCoords}
              className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 shadow-2xs ring-1 ring-slate-200 transition hover:text-teal-700 active:scale-95"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copy
                </>
              )}
            </button>
          )}
        </div>

        {location ? (
          <p className="font-mono-code mt-2 mb-0 text-[17px] font-bold tracking-tight text-teal-700">
            {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
          </p>
        ) : (
          <div className="mt-2 h-6 w-48 rounded-lg skeleton-shimmer" />
        )}

        {mapsUrl && (
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-teal-600/20 transition-all hover:bg-teal-700 active:scale-[0.98]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open Bus Location in Google Maps
          </a>
        )}
      </div>

      {/* Telemetry Cards Grid */}
      <div className="grid grid-cols-2 gap-3">
        <TelemetryTile
          icon={<Clock3 className="h-4 w-4 text-teal-600" />}
          label="Last Ping"
          value={location ? formatRelativeAge(location.receivedAt, nowMs) : "Waiting..."}
          sub={location ? new Date(location.receivedAt).toLocaleTimeString() : undefined}
        />
        <TelemetryTile
          icon={<Radio className="h-4 w-4 text-teal-600" />}
          label="Bus / Unit ID"
          value={location?.id ?? "Unassigned"}
          sub="LilyGO T-Beam"
        />
        <TelemetryTile
          icon={<Satellite className="h-4 w-4 text-teal-600" />}
          label="GPS Satellites"
          value={sats !== null ? `${sats} locked` : "Searching"}
          trailing={<SignalBarsIcon satellites={sats} />}
        />
        <TelemetryTile
          icon={<Wifi className="h-4 w-4 text-teal-600" />}
          label="Stream Link"
          value={status === "LIVE" ? "Realtime" : status}
          sub="Supabase WS"
        />
      </div>
    </aside>
  );
}

function TelemetryTile({
  icon,
  label,
  value,
  sub,
  trailing,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  sub?: string;
  trailing?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs transition-all hover:border-teal-200 hover:shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-teal-50">
          {icon}
        </span>
        {trailing}
      </div>
      <p className="mt-2.5 mb-0 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
        {label}
      </p>
      <p className="mt-0.5 mb-0 truncate text-[13px] font-bold text-slate-900">{value}</p>
      {sub && <p className="mt-0.5 mb-0 truncate text-[11px] text-slate-500">{sub}</p>}
    </div>
  );
}
