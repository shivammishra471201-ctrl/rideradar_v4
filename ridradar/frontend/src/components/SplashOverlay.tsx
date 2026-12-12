import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

const SPLASH_KEY = "rr_splash_seen_v1";

export function SplashOverlay({ onDone }: { onDone?: () => void }) {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    try {
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      const alreadySeen = window.sessionStorage.getItem(SPLASH_KEY) === "1";

      if (reducedMotion || alreadySeen) {
        onDone?.();
        return;
      }

      setVisible(true);
      const fadeTimer = window.setTimeout(() => setFading(true), 1300);
      const closeTimer = window.setTimeout(() => {
        window.sessionStorage.setItem(SPLASH_KEY, "1");
        setVisible(false);
        onDone?.();
      }, 1580);

      return () => {
        window.clearTimeout(fadeTimer);
        window.clearTimeout(closeTimer);
      };
    } catch {
      onDone?.();
    }
  }, [onDone]);

  const handleSkip = () => {
    try {
      window.sessionStorage.setItem(SPLASH_KEY, "1");
    } catch {
      // ignore
    }
    setFading(true);
    window.setTimeout(() => {
      setVisible(false);
      onDone?.();
    }, 150);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="RideRadar welcome animation"
      className={`fixed inset-0 z-[2000] flex flex-col items-center justify-center bg-[#07182D] px-6 text-white transition-opacity duration-300 ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <button
        type="button"
        onClick={handleSkip}
        className="absolute right-5 top-5 inline-flex min-h-[38px] items-center gap-1 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-bold text-white/90 backdrop-blur-md transition hover:bg-white/20"
      >
        Skip <ArrowRight className="h-3.5 w-3.5" />
      </button>

      {/* Radar Point + Expanding Waves + Route Line Drawing to Pin */}
      <div className="relative mb-7 flex h-36 w-52 items-center justify-center">
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 208 144"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M 24 108 C 58 106, 74 44, 104 72"
            stroke="#1677E8"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="splash-route-path"
          />
          <circle cx="24" cy="108" r="5" fill="#1677E8" opacity="0.85" />
        </svg>

        <span
          className="splash-wave-1 absolute h-12 w-12 rounded-full border-2 border-[#20C997]/70"
          aria-hidden="true"
        />
        <span
          className="splash-wave-2 absolute h-12 w-12 rounded-full border border-[#1677E8]/70"
          aria-hidden="true"
        />

        <span className="splash-dot relative grid h-11 w-11 place-items-center rounded-full bg-[#20C997] shadow-[0_0_28px_rgba(32,201,151,0.65)] ring-4 ring-[#07182D]">
          <span className="h-3.5 w-3.5 rounded-full bg-[#07182D]" />
        </span>
      </div>

      <h1 className="splash-wordmark font-display m-0 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
        Ride<span className="text-[#20C997]">Radar</span>
      </h1>

      <p className="splash-tagline mt-3 mb-0 text-center text-sm font-semibold tracking-wide text-slate-300 sm:text-base">
        Removing uncertainty. Creating possibilities.
      </p>
    </div>
  );
}
