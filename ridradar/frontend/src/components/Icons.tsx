import type { SVGProps } from "react";

/** Custom Rideradar brand emblem: sleek bus silhouette inside radar waves */
export function BrandBusRadarIcon({ className = "", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <path
        d="M6.5 9.5C9.2 6.8 12.5 5.5 16 5.5C19.5 5.5 22.8 6.8 25.5 9.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M9.8 12.2C11.5 10.5 13.7 9.7 16 9.7C18.3 9.7 20.5 10.5 22.2 12.2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.85"
      />
      <rect x="8.5" y="13.5" width="15" height="12.5" rx="3.5" fill="currentColor" />
      <rect x="10.5" y="15.5" width="11" height="5" rx="1.5" fill="#0f766e" />
      <circle cx="11.5" cy="23" r="1.3" fill="#fde68a" />
      <circle cx="20.5" cy="23" r="1.3" fill="#fde68a" />
      <rect x="10.5" y="25.5" width="2.4" height="2" rx="0.8" fill="currentColor" />
      <rect x="19.1" y="25.5" width="2.4" height="2" rx="0.8" fill="currentColor" />
    </svg>
  );
}

/** Crisp custom transit bus badge icon for cards & headers */
export function TransitBusIcon({ className = "", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect x="4" y="3.5" width="16" height="15" rx="4" stroke="currentColor" strokeWidth="1.9" />
      <path d="M4 11H20" stroke="currentColor" strokeWidth="1.7" />
      <path d="M9.5 3.5V11" stroke="currentColor" strokeWidth="1.5" opacity="0.55" />
      <path d="M7.5 18.5V20.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M16.5 18.5V20.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="8" cy="14.75" r="1.2" fill="currentColor" />
      <circle cx="16" cy="14.75" r="1.2" fill="currentColor" />
      <path d="M2.5 8.5V10.5M21.5 8.5V10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** GPS Satellite Signal Bars */
export function SignalBarsIcon({
  satellites,
  className = "",
}: {
  satellites: number | null | undefined;
  className?: string;
}) {
  const count = satellites ?? 0;
  const activeBars = count >= 8 ? 4 : count >= 5 ? 3 : count >= 3 ? 2 : count >= 1 ? 1 : 0;

  return (
    <span className={`inline-flex items-end gap-[2.5px] h-3.5 ${className}`} aria-hidden="true">
      {[5, 8, 11, 14].map((height, idx) => {
        const active = idx < activeBars;
        return (
          <span
            key={height}
            style={{ height: `${height}px` }}
            className={`w-[3px] rounded-full transition-colors duration-300 ${
              active ? "bg-emerald-500" : "bg-slate-200"
            }`}
          />
        );
      })}
    </span>
  );
}

/** HTML generator for the animated Leaflet custom Bus marker */
export function buildBusMarkerHtml(heading: number | null | undefined, speed: number | null | undefined) {
  const rotation = typeof heading === "number" && Number.isFinite(heading) ? heading : 0;
  const isMoving = typeof speed === "number" && speed > 2;

  return `
    <div class="bus-marker-root ${isMoving ? "is-moving" : ""}">
      <span class="bus-radar-ring ring-1"></span>
      <span class="bus-radar-ring ring-2"></span>
      <div class="bus-heading-wrap" style="transform: rotate(${rotation}deg);">
        <span class="bus-heading-arrow"></span>
        <div class="bus-pill">
          <svg viewBox="0 0 36 44" width="32" height="38" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="busBody" x1="18" y1="2" x2="18" y2="42" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#10b981"/>
                <stop offset="100%" stop-color="#047857"/>
              </linearGradient>
            </defs>
            <!-- Side Mirrors -->
            <rect x="2" y="9" width="3" height="5" rx="1.2" fill="#065f46"/>
            <rect x="31" y="9" width="3" height="5" rx="1.2" fill="#065f46"/>
            <!-- Bus Chassis -->
            <rect x="5" y="3" width="26" height="38" rx="7" fill="url(#busBody)" stroke="#ffffff" stroke-width="2.5"/>
            <!-- Front Windshield -->
            <path d="M8.5 8.5C8.5 6.8 9.8 5.5 11.5 5.5H24.5C26.2 5.5 27.5 6.8 27.5 8.5V14.5C27.5 15.6 26.6 16.5 25.5 16.5H10.5C9.4 16.5 8.5 15.6 8.5 14.5V8.5Z" fill="#0f172a"/>
            <path d="M10.5 7.5L15 7.5L11.5 14.5H9.8L10.5 7.5Z" fill="#38bdf8" opacity="0.35"/>
            <!-- Roof AC Pod -->
            <rect x="11" y="20" width="14" height="11" rx="3" fill="#ecfdf5" opacity="0.92"/>
            <line x1="13.5" y1="23.5" x2="22.5" y2="23.5" stroke="#059669" stroke-width="1.5" stroke-linecap="round"/>
            <line x1="13.5" y1="27" x2="22.5" y2="27" stroke="#059669" stroke-width="1.5" stroke-linecap="round"/>
            <!-- Rear Window -->
            <rect x="10" y="34" width="16" height="3.5" rx="1.5" fill="#0f172a" opacity="0.85"/>
            <!-- Headlights -->
            <circle cx="9.5" cy="4.2" r="1.6" fill="#fde047"/>
            <circle cx="26.5" cy="4.2" r="1.6" fill="#fde047"/>
          </svg>
        </div>
      </div>
    </div>
  `;
}
