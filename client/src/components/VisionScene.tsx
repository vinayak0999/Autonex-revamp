import { useState, useEffect, useCallback, useRef } from "react";
import { motion, MotionConfig, useReducedMotion } from "framer-motion";
import { Banknote, Factory, Cctv, Layers, Award, ChevronLeft, ChevronRight } from "lucide-react";

/* ─── Data ──────────────────────────────────────────────────────────────────── */
const CARDS = [
  {
    Icon:        Banknote,
    stat:        "50×",
    statSub:     "lower cost",
    title:       "20–50× Lower Cost",
    description: "Optimised AI pipeline built for Indian industrial scale. Not priced for Fortune 500 budgets.",
    tag:         "COST ADVANTAGE",
  },
  {
    Icon:        Factory,
    stat:        "100%",
    statSub:     "custom-trained",
    title:       "Trained on Your Factory",
    description: "We train on your footage, your machines, your conditions. Nothing generic. Nothing off-the-shelf.",
    tag:         "CUSTOM AI",
  },
  {
    Icon:        Cctv,
    stat:        "₹0",
    statSub:     "new hardware",
    title:       "Works on Existing Cameras",
    description: "No rip-and-replace. No new hardware budget. Your current CCTV is all we need to go live.",
    tag:         "ZERO CAPEX",
  },
  {
    Icon:        Layers,
    stat:        "7",
    statSub:     "days to go live",
    title:       "Start with One Module",
    description: "Pick the product that solves your biggest pain. Prove ROI. Then expand. No big-bang commitment.",
    tag:         "FAST DEPLOY",
  },
  {
    Icon:        Award,
    stat:        "IIT",
    statSub:     "Bombay patent",
    title:       "Patent-Published Tech",
    description: "Digital Twin simulation patent-published at IIT Bombay. Proprietary IP, not a wrapper around someone else's API.",
    tag:         "DEEP TECH",
  },
];

/* ─── Helpers ───────────────────────────────────────────────────────────────── */
const wrap = (i: number, len: number) => ((i % len) + len) % len;

/* ─── Component ─────────────────────────────────────────────────────────────── */
const EASE = [0.16, 1, 0.3, 1] as const;

export default function VisionScene() {
  const [active, setActive]   = useState(0);
  const [paused, setPaused]   = useState(false);   // user interacted recently
  const [hovered, setHovered] = useState(false);   // pointer / focus inside carousel
  const resumeRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduceMotion = useReducedMotion();

  /* Auto-advance (off for reduced motion, paused on hover/focus or after interaction) */
  useEffect(() => {
    if (paused || hovered || reduceMotion) return;
    const id = setInterval(() => {
      setActive(a => wrap(a + 1, CARDS.length));
    }, 5000);
    return () => clearInterval(id);
  }, [paused, hovered, reduceMotion]);

  useEffect(() => () => { if (resumeRef.current) clearTimeout(resumeRef.current); }, []);

  const goTo = useCallback((next: (a: number) => number) => {
    setPaused(true);
    setActive(a => wrap(next(a), CARDS.length));
    if (resumeRef.current) clearTimeout(resumeRef.current);
    resumeRef.current = setTimeout(() => setPaused(false), 8000);
  }, []);

  const goNext = useCallback(() => goTo(a => a + 1), [goTo]);
  const goPrev = useCallback(() => goTo(a => a - 1), [goTo]);

  const prevIdx = wrap(active - 1, CARDS.length);
  const nextIdx = wrap(active + 1, CARDS.length);

  return (
    <MotionConfig reducedMotion="user">
    <section
      id="why-autonex"
      className="relative overflow-hidden section-y"
      style={{ background: "transparent" }}
    >
      <style>{`
        .vs-side {
          background: #ffffff;
          border: 1px solid rgba(22,55,145,0.10);
          border-radius: 20px;
          box-shadow: 0 1px 2px rgba(16,24,40,0.04), 0 8px 24px rgba(22,55,145,0.06);
          transition: transform 250ms ease, border-color 250ms ease, box-shadow 250ms ease;
        }
        .vs-side-btn:hover .vs-side, .vs-side-btn:focus-visible .vs-side {
          transform: translateY(-2px);
          border-color: rgba(22,55,145,0.20);
          box-shadow: 0 2px 4px rgba(16,24,40,0.05), 0 14px 32px rgba(22,55,145,0.10);
        }
        @media (prefers-reduced-motion: reduce) {
          .vs-side-btn:hover .vs-side, .vs-side-btn:focus-visible .vs-side { transform: none; }
        }
      `}</style>

      {/* ── Header ── */}
      <div className="container-site relative z-10">
        <motion.div
          className="section-head"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -20% 0px" }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <span className="eyebrow">
            Why Autonex
          </span>
          <h2 className="section-title">
            Deep tech.<br />
            <span>Nothing generic.</span>
          </h2>
        </motion.div>
      </div>

      {/* ── 3-card carousel ── */}
      <motion.div
        className="relative z-10 flex items-center justify-center px-5 sm:px-6"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -20% 0px" }}
        transition={{ duration: 0.6, ease: EASE, delay: 0.15 }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        aria-roledescription="carousel"
        aria-label="Why Autonex"
      >

        {/* Side: PREV card */}
        <button
          type="button"
          onClick={goPrev}
          aria-label={`Previous: ${CARDS[prevIdx].title}`}
          className="vs-side-btn hidden lg:flex flex-col text-left select-none rounded-[20px]"
          style={{ width: 240, flexShrink: 0, marginRight: 24 }}
        >
          <motion.div
            key={`prev-${prevIdx}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="w-full"
          >
            <SideCard card={CARDS[prevIdx]} />
          </motion.div>
        </button>

        {/* Center: ACTIVE card — all cards stacked in one grid cell so height never jumps */}
        <div style={{ position: "relative", zIndex: 10, flexShrink: 0, display: "grid" }} aria-live="polite">
          {CARDS.map((c, i) => (
            <motion.div
              key={c.tag}
              style={{ gridArea: "1 / 1", pointerEvents: i === active ? "auto" : "none" }}
              initial={false}
              animate={i === active ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.35, ease: EASE }}
              aria-hidden={i !== active}
            >
              <ActiveCard card={c} />
            </motion.div>
          ))}
        </div>

        {/* Side: NEXT card */}
        <button
          type="button"
          onClick={goNext}
          aria-label={`Next: ${CARDS[nextIdx].title}`}
          className="vs-side-btn hidden lg:flex flex-col text-left select-none rounded-[20px]"
          style={{ width: 240, flexShrink: 0, marginLeft: 24 }}
        >
          <motion.div
            key={`next-${nextIdx}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="w-full"
          >
            <SideCard card={CARDS[nextIdx]} />
          </motion.div>
        </button>
      </motion.div>

      {/* ── Controls ── */}
      <div className="relative z-20 mt-10 flex flex-col items-center gap-5">
        {/* Dot indicators */}
        <div className="flex items-center gap-2">
          {CARDS.map((c, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Show ${c.title}`}
              aria-current={i === active}
              onClick={() => goTo(() => i)}
              className="h-2 rounded-full transition-all duration-base ease-out-expo"
              style={{
                width:  i === active ? 28 : 8,
                background: i === active ? "#163791" : "rgba(22,55,145,0.15)",
              }}
            />
          ))}
        </div>

        {/* Prev / Next buttons */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous"
            className="w-11 h-11 rounded-full flex items-center justify-center bg-white text-[#163791] border border-[rgba(22,55,145,0.20)] shadow-card transition-colors duration-fast ease-out-expo hover:bg-[#eef3fb] hover:border-[rgba(22,55,145,0.30)]"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next"
            className="w-11 h-11 rounded-full flex items-center justify-center bg-white text-[#163791] border border-[rgba(22,55,145,0.20)] shadow-card transition-colors duration-fast ease-out-expo hover:bg-[#eef3fb] hover:border-[rgba(22,55,145,0.30)]"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
    </MotionConfig>
  );
}

/* ─── Shared brand tokens (strict system) ───────────────────────────────────── */
const NAVY  = "#163791";
const SKY   = "#62AADE";
const INK   = "#1a2236";
const BODY  = "rgba(26,34,54,0.72)";
const MUTED = "rgba(26,34,54,0.56)";
const TINT  = "#eef3fb";

/* ─── Active (center) card ───────────────────────────────────────────────────── */
function ActiveCard({ card }: { card: typeof CARDS[0] }) {
  const { Icon, stat, statSub, title, description, tag } = card;
  return (
    <div style={{
      width: "min(calc(100vw - 40px), 420px)",
      height: "100%",
      borderRadius: 20,
      background: "#ffffff",
      border: "1px solid rgba(22,55,145,0.10)",
      boxShadow: "0 1px 2px rgba(16,24,40,0.04), 0 8px 24px rgba(22,55,145,0.06)",
      position: "relative",
      display: "flex", flexDirection: "column",
    }}>
      {/* Tag label */}
      <div style={{ padding: "24px 24px 0" }}>
        <span style={{
          display: "inline-block",
          fontSize: 10, fontWeight: 600, letterSpacing: "0.2em", lineHeight: 1.4,
          color: NAVY, background: TINT,
          padding: "4px 10px", borderRadius: 99,
        }}>
          {tag}
        </span>
      </div>

      {/* Content */}
      <div style={{ padding: "20px 24px 24px", display: "flex", flexDirection: "column", gap: 20, flex: 1 }}>
        {/* Icon + Stat row */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
          {/* Icon tile */}
          <div style={{
            width: 48, height: 48, borderRadius: 12, flexShrink: 0,
            background: TINT,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Icon size={24} style={{ color: NAVY }} strokeWidth={1.75} />
          </div>

          {/* Big stat */}
          <div style={{ textAlign: "right", minWidth: 0 }}>
            <div style={{
              fontFamily: "var(--font-title)",
              fontSize: 52, fontWeight: 500, lineHeight: 1,
              color: NAVY,
              letterSpacing: "-0.03em",
              whiteSpace: "nowrap",
            }}>
              {stat}
            </div>
            <div style={{ marginTop: 6, fontSize: 11, color: MUTED, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>
              {statSub}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: "rgba(22,55,145,0.10)" }} />

        {/* Text */}
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: "1.35rem", fontWeight: 500, color: INK, lineHeight: 1.25, marginBottom: 10 }}>
            {title}
          </h3>
          <p style={{ fontSize: "0.9rem", lineHeight: 1.65, color: BODY }}>
            {description}
          </p>
        </div>

        {/* Bottom status strip (L2 inset) */}
        <div style={{
          display: "flex", alignItems: "center", gap: 8,
          padding: "10px 16px", borderRadius: 14,
          background: "#f5f7fb", border: "1px solid rgba(22,55,145,0.08)",
        }}>
          <span className="animate-pulse" style={{
            width: 6, height: 6, borderRadius: "50%", flexShrink: 0,
            background: SKY,
          }} />
          <span style={{ fontSize: "0.75rem", color: BODY, fontWeight: 600 }}>
            Live across Indian factories
          </span>
        </div>
      </div>
    </div>
  );
}

/* ─── Side (prev/next) card ──────────────────────────────────────────────────── */
function SideCard({ card }: { card: typeof CARDS[0] }) {
  const { Icon, stat, title } = card;
  return (
    <div className="vs-side" style={{
      padding: "24px 20px",
      display: "flex", flexDirection: "column", gap: 14,
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{
          width: 40, height: 40, borderRadius: 12,
          background: TINT,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Icon size={20} style={{ color: NAVY }} strokeWidth={1.5} />
        </div>
        <div style={{
          fontFamily: "var(--font-title)",
          fontSize: 26, fontWeight: 500, color: NAVY,
          letterSpacing: "-0.03em", lineHeight: 1,
        }}>
          {stat}
        </div>
      </div>
      <div style={{ fontSize: "0.875rem", fontWeight: 600, color: INK, lineHeight: 1.3 }}>
        {title}
      </div>
    </div>
  );
}
