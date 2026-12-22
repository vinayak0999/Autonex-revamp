import {
  useRef, useState, useEffect, useLayoutEffect, useCallback, type CSSProperties
} from "react";
import {
  Package, Beaker, GitBranch, Activity, FileText, Factory, ChevronRight
} from "lucide-react";
import { gsap, Flip, ScrollTrigger } from "@/lib/gsap";

// ─── Industry data ────────────────────────────────────────────────────────────
const industries = [
  {
    id: 0,
    icon: Package,
    name: "Corrugated Packaging",
    features: [
      "Board & print line counts, uptime and OEE",
      "Bundle Quality: every bundle counted before dispatch",
      "FPA: first box checked against the artwork",
    ],
  },
  {
    id: 1,
    icon: Beaker,
    name: "Plastics Manufacturing",
    features: [
      "Predictive quality control",
      "Energy optimisation per run",
      "Process uptime monitoring",
    ],
  },
  {
    id: 2,
    icon: GitBranch,
    name: "Automotive OEM",
    stat: "+4%",
    statLabel: "Daily Throughput",
    features: [
      "Patent-published Digital Twin",
      "Line balancing with zero capex",
      "Deployed at leading automotive OEMs",
    ],
  },
  {
    id: 3,
    icon: Activity,
    name: "Energy Sector",
    stat: "50%",
    statLabel: "Safety Incident Drop",
    features: [
      "Live PPE & helmet monitoring",
      "Zone breach & proximity alerts",
      "Machine anomaly detection",
    ],
  },
  {
    id: 4,
    icon: FileText,
    name: "Pharma / Life Sciences",
    features: [
      "PPE & SOP compliance monitoring",
      "Pressure gauge & machine screen reading",
      "Instant alerts with a full audit trail",
    ],
  },
  {
    id: 5,
    icon: Factory,
    name: "Textile Industry",
    features: [
      "5 cm item location accuracy",
      "Turn-by-turn forklift navigation",
      "1-week ERP integration",
    ],
  },
];

// Industries are not colour-coded: one brand family for every card.
const NAVY      = "#163791";
const INK       = "#1a2236";
const BODY      = "rgba(26,34,54,0.72)";
const MUTED     = "rgba(26,34,54,0.56)";
const SKY       = "#62AADE";
const TINT      = "#eef3fb";                 // chip / icon-tile fill
const TINT_LINE = "rgba(22,55,145,0.12)";    // chip border (info-panel stat pill only)

const BASE_CARD_W = 460;
const BASE_CARD_H = 340;
const STACK_OFFSET = 12; // px per layer, back cards peek out above the front card
const MOBILE_STACK_OFFSET = 8;
// Only a couple of back cards are ever visible so the deck reads as one object
// (the rest sit hidden directly behind the last visible one).
const VISIBLE_BACK = 2;
const MOBILE_VISIBLE_BACK = 1;
const AUTO_INTERVAL = 4200; // ms
const MOBILE_MIN_H = 272;   // keeps 3 bullets + hint from clipping when scaled down
const EASE = "power3.out";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Compute card dimensions that fit within the available content width.
// Back cards peek out ABOVE the front card (narrower, centred), so the front
// card always spans the full content width and the deck stays centred.
function calcDims(availW?: number) {
  const isMob   = typeof window !== "undefined" && window.innerWidth < 640;
  const offset  = isMob ? MOBILE_STACK_OFFSET : STACK_OFFSET;
  const visible = isMob ? MOBILE_VISIBLE_BACK : VISIBLE_BACK;
  const fallback = typeof window !== "undefined" ? window.innerWidth - (isMob ? 32 : 48) : BASE_CARD_W;
  const padded  = Math.floor(availW && availW > 0 ? availW : fallback);
  if (padded >= BASE_CARD_W) return { w: BASE_CARD_W, h: BASE_CARD_H, offset, visible };
  const scale = padded / BASE_CARD_W;
  return {
    w:      padded,
    h:      Math.max(Math.floor(BASE_CARD_H * scale), isMob ? MOBILE_MIN_H : 0),
    offset,
    visible,
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
/** pos=0 → back (most stacked), pos=N-1 → front (fully visible) */
function getCardStyle(pos: number, total: number, w: number, h: number, offset: number, visible: number): CSSProperties {
  const fromFront = total - 1 - pos;            // 0 = front
  const layer     = Math.min(fromFront, visible); // hidden cards park behind the last visible one
  const inset     = layer * offset * 1.5;       // back cards are narrower, centred
  return {
    position: "absolute",
    width: w - inset * 2,
    height: h,
    left: inset,
    top:  -layer * offset,
    zIndex: pos + 1,
    cursor: "pointer",
    opacity: fromFront > visible ? 0 : 1,
  };
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function IndustriesScene() {
  const rootRef     = useRef<HTMLElement>(null);
  const headRef     = useRef<HTMLDivElement>(null);
  const sectionRef  = useRef<HTMLDivElement>(null);
  const sliderRef   = useRef<HTMLDivElement>(null);
  const infoRef     = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const timerRef    = useRef<ReturnType<typeof setInterval> | null>(null);
  const flipRef     = useRef<ReturnType<typeof Flip.getState> | null>(null);

  // Responsive card dimensions
  const [dims, setDims] = useState(() => calcDims());
  useLayoutEffect(() => {
    const update = () => setDims(calcDims(sectionRef.current?.clientWidth));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const maxOffset = dims.visible * dims.offset;

  // order[N-1] = front card index, order[0] = back card index
  const [order, setOrder] = useState(() => industries.map((_, i) => i));
  const frontIdx = order[order.length - 1];
  const current  = industries[frontIdx];

  // ── Advance to next card ────────────────────────────────────────────────
  const advance = useCallback(() => {
    if (!sliderRef.current) return;
    // Hide info panel BEFORE state change so old content never flashes
    if (infoRef.current && !prefersReducedMotion()) gsap.set(infoRef.current, { opacity: 0, y: 8 });
    // 1. Capture current DOM positions BEFORE state change
    const cards = sliderRef.current.querySelectorAll<HTMLElement>(".ind-card");
    flipRef.current = Flip.getState(cards);
    // 2. Rotate order: front → back
    setOrder(prev => {
      const next = [...prev];
      const front = next.pop()!;
      next.unshift(front);
      return next;
    });
  }, []);

  // 3. After React commits DOM with new positions → run Flip
  useLayoutEffect(() => {
    if (!flipRef.current || !sliderRef.current) return;
    const cards = sliderRef.current.querySelectorAll<HTMLElement>(".ind-card");
    const isMob = window.innerWidth < 640;
    if (prefersReducedMotion()) { flipRef.current = null; return; }
    Flip.from(flipRef.current, {
      targets: cards,
      ease: "power3.inOut",
      // Shorter on mobile — less janky, faster to settle
      duration: isMob ? 0.45 : 0.6,
      stagger: { amount: isMob ? 0.06 : 0.1, from: "end" },
    });
    flipRef.current = null;
  }, [order]);

  // ── Animate info panel on card change ──────────────────────────────────
  useEffect(() => {
    if (!infoRef.current) return;
    if (prefersReducedMotion()) { gsap.set(infoRef.current, { opacity: 1, y: 0 }); return; }
    // Small delay so info fades in AFTER Flip starts (not simultaneously)
    gsap.fromTo(
      infoRef.current,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.35, ease: EASE, delay: 0.1 }
    );
  }, [frontIdx]);

  // ── Progress bar + auto-advance ────────────────────────────────────────
  const resetTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (progressRef.current) {
      gsap.killTweensOf(progressRef.current);
      gsap.fromTo(
        progressRef.current,
        { scaleX: 0 },
        { scaleX: 1, duration: AUTO_INTERVAL / 1000, ease: "none", transformOrigin: "left center" }
      );
    }
    timerRef.current = setInterval(() => advance(), AUTO_INTERVAL);
  }, [advance]);

  useEffect(() => {
    resetTimer();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [resetTimer]);

  // ── Section entrance ──────────────────────────────────────────────────
  // Header reveals first (its own trigger); the deck + info panel reveal
  // together with a short stagger once the content row itself reaches 80%.
  useEffect(() => {
    if (!sectionRef.current || !headRef.current) return;
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(headRef.current!.children, {
        opacity: 0,
        y: 24,
        duration: 0.6,
        ease: EASE,
        stagger: 0.08,
        scrollTrigger: { trigger: headRef.current, start: "top 80%", once: true },
      });
      gsap.from([".ind-deck-wrapper", ".ind-info-wrapper"], {
        opacity: 0,
        y: 24,
        duration: 0.6,
        ease: EASE,
        stagger: 0.08,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
          invalidateOnRefresh: true,
        },
      });
    }, rootRef);
    // Force ScrollTrigger to recalculate all positions after any section height changes
    const rafId = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, []);

  const handleClick = () => { advance(); resetTimer(); };

  return (
    <section id="industries" ref={rootRef} className="relative section-y">
      <div className="container-site">
      <div ref={headRef} className="section-head">
        <div className="eyebrow">
          <span>Industries We Serve</span>
        </div>
        <h2 className="section-title">
          Built for every<br />
          <span>factory floor.</span>
        </h2>
        <p className="section-lead [text-wrap:balance]">
          Click through to explore how Autonex powers each industry with custom AI, not off-the-shelf software.
        </p>
      </div>

      <div ref={sectionRef} className="flex flex-col lg:flex-row items-center lg:items-start lg:justify-center gap-10 lg:gap-16">

        {/* ── Stacked Card Deck ────────────────────────────────────────── */}
        <div className="flex justify-center lg:justify-start">
        <div
          className="ind-deck-wrapper flex-shrink-0 select-none"
          style={{
            paddingTop: maxOffset,
            position: "relative",
          }}
        >
          <div
            ref={sliderRef}
            style={{ position: "relative", width: dims.w, height: dims.h }}
            onClick={handleClick}
            title="Click to advance"
          >
            {order.map((industryIdx, pos) => {
              const ind = industries[industryIdx];
              const Icon = ind.icon;
              const isFront = pos === order.length - 1;
              return (
                <div
                  key={ind.id}
                  className="ind-card"
                  data-flip-id={`ind-${ind.id}`}
                  style={{
                    ...getCardStyle(pos, order.length, dims.w, dims.h, dims.offset, dims.visible),
                    borderRadius: 20,
                    overflow: "hidden",
                    // Solid white so back-card text never bleeds through the front card.
                    // Front = L1 card; back cards = flat white slabs, hairline only, no shadow.
                    background: "#ffffff",
                    border: `1px solid ${isFront ? "rgba(22,55,145,0.10)" : "rgba(22,55,145,0.08)"}`,
                    boxShadow: isFront
                      ? "0 1px 2px rgba(16,24,40,0.04), 0 8px 24px rgba(22,55,145,0.06)"
                      : "none",
                    // will-change promotes card to its own compositor layer —
                    // prevents box-shadow / opacity changes from repainting siblings
                    willChange: "transform",
                    // Cards leaving/entering the visible part of the deck fade instead of popping
                    transition: "opacity 0.35s var(--ease-out)",
                  }}
                >
                  {/* Content — only the front card shows it; cards behind are plain
                      white slabs so no faded stats/text peek out of the stack */}
                  <div aria-hidden={!isFront} style={{
                    opacity: isFront ? 1 : 0,
                    transition: "opacity 0.3s var(--ease-out)",
                    position: "relative", zIndex: 1, height: "100%",
                    padding: dims.w < BASE_CARD_W ? "22px 22px" : "28px 32px", display: "flex", flexDirection: "column",
                    justifyContent: "space-between", gap: 16,
                  }}>

                    {/* Row 1: icon / name | stat */}
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                      <div>
                        <div style={{
                          width: dims.w < BASE_CARD_W ? 40 : 48, height: dims.w < BASE_CARD_W ? 40 : 48, borderRadius: 12,
                          background: TINT,
                          display: "flex", alignItems: "center", justifyContent: "center", marginBottom: dims.w < BASE_CARD_W ? 12 : 14,
                        }}>
                          <Icon style={{ width: dims.w < BASE_CARD_W ? 20 : 24, height: dims.w < BASE_CARD_W ? 20 : 24, color: NAVY }} />
                        </div>
                        <h3 style={{ fontSize: dims.w < BASE_CARD_W ? 19 : 22, fontWeight: 500, color: INK, lineHeight: 1.2, letterSpacing: "-0.01em", margin: 0 }}>
                          {ind.name}
                        </h3>
                      </div>

                      {/* Big stat badge */}
                      {ind.stat && (
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <div style={{
                          fontFamily: "var(--font-title)",
                          fontSize: dims.w < BASE_CARD_W ? 30 : 36, fontWeight: 500, color: NAVY, lineHeight: 1,
                          letterSpacing: "-0.02em",
                        }}>
                          {ind.stat}
                        </div>
                        <div style={{
                          fontSize: 11, fontWeight: 600, color: MUTED, marginTop: 6,
                          textTransform: "uppercase", letterSpacing: "0.08em",
                        }}>
                          {ind.statLabel}
                        </div>
                      </div>
                      )}
                    </div>

                    {/* Row 2: feature bullets */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                      {ind.features.map((f, fi) => (
                        <div key={fi} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{
                            width: 6, height: 6, borderRadius: "50%", flexShrink: 0,
                            background: NAVY,
                          }} />
                          <span style={{ fontSize: dims.w < BASE_CARD_W ? 13 : 14, color: BODY, lineHeight: 1.4 }}>
                            {f}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Row 3: click hint */}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span style={{
                        fontSize: 12, fontWeight: 600, color: NAVY,
                        textTransform: "uppercase", letterSpacing: "0.08em",
                      }}>
                        {isFront ? "Click to explore next →" : ""}
                      </span>
                      {isFront && (
                        <div style={{
                          width: 30, height: 30, borderRadius: "50%",
                          background: TINT,
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          <ChevronRight style={{ width: 14, height: 14, color: NAVY }} />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        </div>

        {/* ── Info panel ────────────────────────────────────────── */}
        <div
          className="ind-info-wrapper flex flex-col justify-between w-full max-w-[560px] lg:max-w-[380px]"
          style={{
            paddingTop: dims.w < BASE_CARD_W ? 0 : maxOffset,
            minHeight: dims.w < BASE_CARD_W ? "auto" : dims.h,
          }}
        >
          <div ref={infoRef}>
            {/* Counter */}
            <div style={{
              fontSize: 12, fontWeight: 600, letterSpacing: "0.2em",
              textTransform: "uppercase", color: NAVY, marginBottom: 14,
              fontVariantNumeric: "tabular-nums",
            }}>
              {String(frontIdx + 1).padStart(2, "0")} / {String(industries.length).padStart(2, "0")}
            </div>

            {/* Industry name */}
            <h3 style={{ fontSize: "clamp(1.625rem, 1.3rem + 1vw, 2rem)", fontWeight: 500, color: INK, lineHeight: 1.15, letterSpacing: "-0.02em", marginBottom: 16 }}>
              {current.name}
            </h3>

            {/* Description */}
            <p className="mb-6" style={{ color: BODY, fontSize: 15, lineHeight: 1.65 }}>
              Autonex deploys custom-trained AI models for{" "}
              {current.name.toLowerCase()}, running on your existing cameras, sensors, and ERP without disruption.
            </p>

            {/* Stat highlight — only for industries with a stat; the slot keeps
                its height either way so the layout below doesn't jump on rotate */}
            {/* On narrow screens the front card already shows the stat, so the
                duplicate pill (and its reserved empty slot) is dropped there. */}
            <div className="hidden sm:block" style={{ minHeight: 46, marginBottom: 32 }}>
              {current.stat && (
                <div style={{
                  display: "inline-flex", alignItems: "center", gap: 10,
                  padding: "10px 20px", borderRadius: 999,
                  background: TINT, border: `1px solid ${TINT_LINE}`,
                }}>
                  <span style={{ fontFamily: "var(--font-title)", fontSize: 22, fontWeight: 500, lineHeight: 1, color: NAVY }}>{current.stat}</span>
                  <span style={{ fontSize: 13, color: BODY }}>{current.statLabel}</span>
                </div>
              )}
            </div>
          </div>

          {/* Progress + dots nav — the timer track is limited to the dot row width */}
          <div style={{ display: "inline-flex", flexDirection: "column", alignSelf: "flex-start" }}>
            {/* Progress bar */}
            <div style={{
              height: 2, borderRadius: 2, overflow: "hidden",
              background: "rgba(22,55,145,0.08)", marginBottom: 12,
            }}>
              <div
                ref={progressRef}
                style={{
                  height: "100%", background: SKY,
                  transform: "scaleX(0)", transformOrigin: "left center",
                }}
              />
            </div>

            {/* Dots */}
            <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
              {industries.map((ind, i) => {
                const isActive = ind.id === current.id;
                return (
                  <button
                    key={ind.id}
                    aria-label={`Go to ${ind.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!sliderRef.current) return;
                      const cards = sliderRef.current.querySelectorAll<HTMLElement>(".ind-card");
                      flipRef.current = Flip.getState(cards);
                      // Rotate until the clicked industry is front
                      setOrder(prev => {
                        const next = [...prev];
                        while (next[next.length - 1] !== ind.id) {
                          next.push(next.shift()!);
                        }
                        return next;
                      });
                      resetTimer();
                    }}
                    style={{
                      width: isActive ? 28 : 8, height: 8, borderRadius: 4, border: "none", cursor: "pointer",
                      background: isActive ? NAVY : "rgba(22,55,145,0.15)",
                      transition: "width 0.35s var(--ease-out), background-color 0.35s var(--ease-out)", padding: 0,
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>

      </div>
      </div>
    </section>
  );
}