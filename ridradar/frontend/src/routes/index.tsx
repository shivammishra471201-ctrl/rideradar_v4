import { useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BusFront,
  Compass,
  GraduationCap,
  MapPin,
  School,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SplashOverlay } from "@/components/SplashOverlay";
import { SVNIT_ROUTE_META } from "@/data/svnitRoute";
import {
  DATA_VERIFIED_LABEL,
  SURAT_BRTS_ROUTES,
  SURAT_STOPS,
} from "@/data/suratBrts";
import { formatDataAge, useRiderPrefs } from "@/hooks/useRiderPrefs";
import { useSupabaseTracker } from "@/hooks/useSupabaseTracker";

export const Route = createFileRoute("/")({
  component: GatewayHomePage,
});

function GatewayHomePage() {
  const tracker = useSupabaseTracker();
  const prefs = useRiderPrefs();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const rawSvnitLoc = tracker.rawLastLocation;
  const ageInfo = formatDataAge(rawSvnitLoc?.receivedAt, Date.now());
  const isFreshLive = Boolean(rawSvnitLoc) && ageInfo.ageSec <= 120;

  const quickMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return SURAT_BRTS_ROUTES.filter((r) =>
      `${r.routeNo} ${r.serviceType} ${r.origin} ${r.destination} ${r.note ?? ""}`
        .toLowerCase()
        .includes(q)
    )
      .sort((a, b) => (a.serviceType === "BRT" ? 0 : 1) - (b.serviceType === "BRT" ? 0 : 1))
      .slice(0, 5);
  }, [query]);

  return (
    <>
      <SplashOverlay />

      <AppShell
        trackerStatus={tracker.status}
        trackerLocation={tracker.location}
        lang={prefs.lang}
        onLangChange={prefs.setLang}
      >
        {/* Minimalist Deep Navy Hero + Uber/Rapido Instant Destination Search */}
        <section className="relative overflow-hidden rounded-[24px] bg-[#07182D] p-6 text-white shadow-xl shadow-[#07182D]/15 sm:p-8 lg:p-10">
          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#20C997]/30 bg-[#20C997]/10 px-3 py-1 text-xs font-bold text-[#20C997]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>One Platform • Three Dedicated Experiences</span>
            </div>

            <h1 className="font-display mt-3 mb-0 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Every Journey, Predictable.
            </h1>
            <p className="mt-2.5 mb-0 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Choose your transport network below or jump straight to any Surat BRTS &amp; City Bus
              stop, live countdown, or fare estimate.
            </p>

            {/* Instant Search on Gateway */}
            <div className="mt-6">
              <div className="flex items-center gap-2.5 rounded-2xl bg-white px-4 py-2.5 text-[#07182D] shadow-lg focus-within:ring-2 focus-within:ring-[#20C997]">
                <Search className="h-5 w-5 shrink-0 text-[#1677E8]" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Where do you want to go? Search bus # or stop (e.g. 12, SDB-1, SVNIT)"
                  aria-label="Search Surat bus route or stop"
                  className="min-h-[38px] w-full border-0 bg-transparent text-sm font-semibold text-[#07182D] outline-none placeholder:font-normal placeholder:text-slate-400 sm:text-base"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear quick search"
                    className="grid h-8 w-8 place-items-center rounded-xl text-slate-400 hover:bg-slate-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {quickMatches.length > 0 && (
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {quickMatches.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        prefs.setLastRouteKey(r.routeKey);
                        void navigate({ to: "/tracking", search: { route: r.routeKey } });
                      }}
                      className="flex items-center justify-between gap-3 rounded-2xl bg-white/95 px-3.5 py-2.5 text-left text-[#07182D] shadow-md transition hover:bg-white"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`grid h-9 min-w-[46px] shrink-0 place-items-center rounded-xl px-2 text-xs font-extrabold text-white ${
                            r.serviceType === "BRT" ? "bg-[#07182D]" : "bg-[#1677E8]"
                          }`}
                        >
                          {r.routeNo}
                        </span>
                        <div className="min-w-0">
                          <p className="m-0 truncate text-xs font-extrabold">
                            {r.origin} ↔ {r.destination}
                          </p>
                          <p className="m-0 text-[11px] font-semibold text-slate-500">
                            {r.serviceType} • Every {r.peakHeadwayMin} min
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#1677E8]" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Organisation Selection Header */}
        <div className="mt-7 mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#1677E8]">
              Select Your Network
            </span>
            <h2 className="font-display mt-0.5 mb-0 text-2xl font-extrabold text-[#07182D]">
              Where are you travelling today?
            </h2>
          </div>
          <span className="text-xs font-semibold text-slate-500">{DATA_VERIFIED_LABEL}</span>
        </div>

        {/* 3 Separate Experience Cards (SVNIT | Surat BRTS | School Transport) */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Experience 01: SVNIT Campus (Blue Theme) */}
          <Link
            to="/svnit"
            className="group flex flex-col justify-between rounded-[20px] border-2 border-[var(--seg-svnit)] bg-white p-6 shadow-md shadow-blue-600/10 transition hover:-translate-y-0.5 hover:shadow-xl"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--seg-svnit)] text-white">
                  <GraduationCap className="h-6 w-6" />
                </span>
                <span className="rounded-full bg-[var(--seg-svnit-soft)] px-3 py-1 text-xs font-extrabold text-[var(--seg-svnit)]">
                  SVNIT Campus • Live Device
                </span>
              </div>

              <h3 className="font-display mt-4 mb-0 text-xl font-extrabold text-[#07182D]">
                SVNIT Campus
              </h3>
              <p className="mt-1.5 mb-0 text-sm leading-relaxed text-slate-600">
                Built for students &amp; staff. Track the active SVNIT shuttle across the 11-stop
                campus loop.
              </p>

              <div className="mt-4 rounded-2xl border border-blue-200 bg-[var(--seg-svnit-soft)] p-3.5 text-xs">
                <div className="flex items-center justify-between font-bold text-[#07182D]">
                  <span>{SVNIT_ROUTE_META.name}</span>
                  <span className={isFreshLive ? "text-emerald-700" : "text-[var(--seg-svnit)]"}>
                    {isFreshLive
                      ? "Live GPS"
                      : rawSvnitLoc
                        ? `Last seen ${ageInfo.label}`
                        : "Waiting GPS"}
                  </span>
                </div>
                <p className="mt-1 mb-0 text-slate-600">
                  Gate → Swami → Tagore → Bhabha → EWS → Gajjar → Library → Admin → Electrical → ARC → MTB
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between text-sm font-extrabold text-[var(--seg-svnit)]">
              <span>Open Campus Tracker</span>
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </div>
          </Link>

          {/* Experience 02: BRTS City (Orange Theme) */}
          <Link
            to="/tracking"
            className="group flex flex-col justify-between rounded-[20px] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--seg-brts)] hover:shadow-lg"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--seg-brts)] text-white">
                  <BusFront className="h-6 w-6" />
                </span>
                <span className="rounded-full bg-[var(--seg-brts-soft)] px-3 py-1 text-xs font-extrabold text-[var(--seg-brts)]">
                  BRTS City • 85 Routes
                </span>
              </div>

              <h3 className="font-display mt-4 mb-0 text-xl font-extrabold text-[#07182D]">
                BRTS City
              </h3>
              <p className="mt-1.5 mb-0 text-sm leading-relaxed text-slate-600">
                City intelligence across {SURAT_BRTS_ROUTES.length} Sitilink routes &amp;{" "}
                {SURAT_STOPS.length}+ stations. Plan trips, median vs roadside bays, and stage fares.
              </p>

              <div className="mt-4 rounded-2xl border border-orange-200 bg-[var(--seg-brts-soft)] p-3.5 text-xs">
                <div className="flex items-center justify-between font-bold text-[#07182D]">
                  <span>14 BRT + 71 City + SDB Links</span>
                  <span className="tabular-nums text-[var(--seg-brts)]">₹5–₹25 fares</span>
                </div>
                <p className="mt-1 mb-0 text-slate-600">
                  Destination routing • Walk meters • 20% Sitilink app discount guide
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between text-sm font-extrabold text-[#07182D] group-hover:text-[var(--seg-brts)]">
              <span>Open City Bus Guide</span>
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </div>
          </Link>

          {/* Experience 03: School Bus (Green Theme) */}
          <Link
            to="/schools"
            className="group flex flex-col justify-between rounded-[20px] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--seg-schools)] hover:shadow-lg"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--seg-schools)] text-white">
                  <School className="h-6 w-6" />
                </span>
                <span className="rounded-full bg-[var(--seg-schools-soft)] px-3 py-1 text-xs font-extrabold text-[var(--seg-schools)]">
                  School Bus • Pickup
                </span>
              </div>

              <h3 className="font-display mt-4 mb-0 text-xl font-extrabold text-[#07182D]">
                School Bus
              </h3>
              <p className="mt-1.5 mb-0 text-sm leading-relaxed text-slate-600">
                Built for parent peace of mind. Verified boarding events, authorized pickup status,
                and strict child-location privacy.
              </p>

              <div className="mt-4 rounded-2xl border border-green-200 bg-[var(--seg-schools-soft)] p-3.5 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-[#07182D]">
                  <ShieldCheck className="h-4 w-4 text-[var(--seg-schools)]" />
                  <span>Parent-Verified Access Only</span>
                </div>
                <p className="mt-1 mb-0 text-slate-600">
                  Zero public bus location exposure • Authorized pickup/drop confirmation
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between text-sm font-extrabold text-[#07182D] group-hover:text-[var(--seg-schools)]">
              <span>Open School Portal</span>
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </div>
          </Link>
        </div>

        {/* Clean Platform Summary Row */}
        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Link
            to="/routes"
            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-[#1677E8]"
          >
            <Compass className="h-5 w-5 shrink-0 text-[#1677E8]" />
            <div>
              <p className="m-0 text-sm font-extrabold text-[#07182D]">Explore All 85 Routes</p>
              <p className="m-0 text-xs text-slate-500">14 BRT, 71 City, SDB &amp; Circular loops</p>
            </div>
          </Link>

          <Link
            to="/transport"
            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-[#1677E8]"
          >
            <MapPin className="h-5 w-5 shrink-0 text-[#20C997]" />
            <div>
              <p className="m-0 text-sm font-extrabold text-[#07182D]">Nearby Station Finder</p>
              <p className="m-0 text-xs text-slate-500">GPS meter distances &amp; walking times</p>
            </div>
          </Link>

          <Link
            to="/account"
            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-[#1677E8]"
          >
            <Ticket className="h-5 w-5 shrink-0 text-[#1677E8]" />
            <div>
              <p className="m-0 text-sm font-extrabold text-[#07182D]">20% Off Tickets &amp; Fares</p>
              <p className="m-0 text-xs text-slate-500">₹5–₹25 stage fares, passes &amp; advisories</p>
            </div>
          </Link>
        </div>
      </AppShell>
    </>
  );
}
