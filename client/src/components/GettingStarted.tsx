import { useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useGSAP } from "@/hooks/useGSAP";
import { Zap } from "lucide-react";

// Steps are not colour-coded: every node, chip and line uses the one brand
// navy family so the timeline reads as a single progression.
const steps = [
  {
    timeframe: "Day 1 – 7",
    heading:   "Free Pilot",
    body:      "Share your priority use cases and a few camera feeds. We run the AI on your footage and get your first use case live within 7 days, with KPIs agreed upfront.",
    // Desktop vertical stagger — the flight path is measured from the nodes
    offsetClass: "lg:mt-[140px]",
  },
  {
    timeframe: "Week 2 – 4",
    heading:   "Site Visit & Tuning",
    body:      "We map cameras, zones and the network on-site, check power, network and the on-site AI computer, and fine-tune models on your plant's footage. Floor speakers, automatic line stops and dashboards connected.",
    offsetClass: "lg:mt-[70px]",
  },
  {
    timeframe: "Week 4+",
    heading:   "Full Plant",
    body:      "Scale from the pilot cameras to every camera, site and use case. Models keep improving as they learn your facility. No IT team needed, no hidden costs beyond AMC.",
    offsetClass: "lg:mt-0",
  },
];

const EASE = "power3.out";

export default function GettingStarted() {
  const sectionRef = useRef<HTMLElement>(null);
  const svgRef     = useRef<SVGSVGElement>(null);
  const railRef    = useRef<SVGPathElement>(null);
  const pathRef    = useRef<SVGPathElement>(null);
  const planeRef   = useRef<SVGGElement>(null);

  useGSAP(() => {
    const section = sectionRef.current;
    const svgEl   = svgRef.current;
    const railEl  = railRef.current;
    const pathEl  = pathRef.current;
    const planeEl = planeRef.current;
    if (!section || !svgEl || !railEl || !pathEl || !planeEl) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let totalLen = 0;
    let progress = reduceMotion ? 1 : 0;

    const placePlane = (p: number) => {
      if (!totalLen) return;
      const dist  = p * totalLen;
      const pt    = pathEl.getPointAtLength(dist);
      const ptAhd = pathEl.getPointAtLength(Math.min(dist + 6, totalLen));
      const ptBhd = pathEl.getPointAtLength(Math.max(dist - 6, 0));
      const a = dist + 6 <= totalLen ? ptAhd : pt;
      const b = dist + 6 <= totalLen ? pt : ptBhd;
      const angle = Math.atan2(a.y - b.y, a.x - b.x) * (180 / Math.PI);
      planeEl.setAttribute("transform", `translate(${pt.x} ${pt.y}) rotate(${angle})`);
      gsap.set(pathEl, { strokeDashoffset: totalLen * (1 - p) });
    };

    // Build the S-curve through the real node centres (rebuilt on resize).
    // Each <li> is position:relative (the node's offsetParent) and the <ol> shares
    // the SVG's origin; offsetLeft/Top ignore the reveal transforms, so the line
    // always meets the dots.
    const buildPath = () => {
      const W = svgEl.getBoundingClientRect().width;
      const nodeEls = Array.from(section.querySelectorAll<HTMLElement>(".gs-node"));
      if (!W || nodeEls.length !== 3) { totalLen = 0; return; }
      const [a, b, c] = nodeEls.map(n => {
        const li = n.parentElement as HTMLElement;
        return {
          x: li.offsetLeft + n.offsetLeft + n.offsetWidth / 2,
          y: li.offsetTop + n.offsetTop + n.offsetHeight / 2,
        };
      });
      const k1 = (b.x - a.x) * 0.5;
      const k2 = (c.x - b.x) * 0.5;
      const d = [
        `M ${a.x} ${a.y}`,
        `C ${a.x + k1} ${a.y}, ${b.x - k1} ${b.y}, ${b.x} ${b.y}`,
        `C ${b.x + k2} ${b.y}, ${c.x - k2} ${c.y}, ${c.x} ${c.y}`,
      ].join(" ");
      railEl.setAttribute("d", d);
      pathEl.setAttribute("d", d);
      totalLen = pathEl.getTotalLength();
      gsap.set(pathEl, { strokeDasharray: totalLen });
      placePlane(progress);
    };

    const rafId = requestAnimationFrame(buildPath);
    window.addEventListener("resize", buildPath);
    ScrollTrigger.addEventListener("refresh", buildPath);

    if (!reduceMotion) {
      // Scrub: draw path + fly plane (desktop only — SVG is hidden below lg)
      ScrollTrigger.create({
        trigger: section,
        start:   "top 55%",
        end:     "bottom 70%",
        scrub:   1,
        onUpdate(self) {
          progress = self.progress;
          placePlane(progress);
        },
      });

      // One coordinated reveal: cards rise in with a short stagger, nodes settle with them
      const cards = section.querySelectorAll<HTMLElement>(".gs-card");
      const nodes = section.querySelectorAll<HTMLElement>(".gs-node");
      const tl = gsap.timeline({
        scrollTrigger: { trigger: section.querySelector(".gs-steps"), start: "top 80%", once: true },
      });
      tl.from(cards, { y: 24, opacity: 0, duration: 0.6, ease: EASE, stagger: 0.08 })
        .from(nodes, { scale: 0.6, opacity: 0, duration: 0.6, ease: EASE, stagger: 0.08 }, 0.1);

      gsap.from(".gs-cta", {
        y: 24, opacity: 0, duration: 0.6, ease: EASE,
        scrollTrigger: { trigger: ".gs-cta", start: "top 90%", once: true },
      });
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", buildPath);
      ScrollTrigger.removeEventListener("refresh", buildPath);
    };
  }, sectionRef, []);

  return (
    <section
      id="getting-started"
      ref={sectionRef}
      className="relative section-y overflow-hidden"
    >
      <div className="container-site relative">

        {/* ── Header ──────────────────────────────────────────────────────────── */}
        <div className="section-head">
          <div className="eyebrow">
            <span>Getting Started</span>
          </div>
          <h2 className="section-title">
            Simple to start.<br />
            <span>Proven to deliver.</span>
          </h2>
          <p className="section-lead [text-wrap:balance]">
            No operational disruption. See AI results on your own cameras before you commit.
          </p>
        </div>

        {/* ── Flight path + staggered cards ───────────────────────────────────── */}
        <div className="gs-steps relative">

          {/* SVG thread — no viewBox, real pixel coordinates set by JS */}
          <svg
            ref={svgRef}
            aria-hidden="true"
            className="hidden lg:block"
            style={{
              position: "absolute",
              top: 0, left: 0,
              width: "100%",
              height: 180,
              overflow: "visible",
              pointerEvents: "none",
              zIndex: 10,
            }}
          >
            {/* Dashed rail — always visible */}
            <path
              ref={railRef}
              fill="none"
              stroke="rgba(22,55,145,0.16)"
              strokeWidth="2"
              strokeDasharray="8 7"
              strokeLinecap="round"
            />

            {/* Animated solid-navy fill — draws in on scroll */}
            <path
              ref={pathRef}
              fill="none"
              stroke="#163791"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Airplane — inside SVG so coordinates match exactly */}
            <g ref={planeRef}>
              <text
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="20"
                fill="#163791"
                style={{ filter: "drop-shadow(0 1px 2px rgba(22,55,145,0.20))" }}
              >
                {"✈︎"}
              </text>
            </g>
          </svg>

          {/* 3 steps — vertical on mobile/tablet, staggered row on lg+ */}
          <ol className="relative z-[5] flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-6 list-none p-0 m-0">
            {steps.map((step, i) => (
              <li key={i} className={`gs-card relative flex-1 min-w-0 ${step.offsetClass}`}>

                {/* Node dot — aligns with SVG NODE_Y on desktop */}
                <div
                  className="gs-node hidden lg:block lg:mx-auto"
                  aria-hidden="true"
                  style={{
                    width: 18, height: 18, borderRadius: "50%",
                    background: "#163791",
                    border: "3px solid #ffffff",
                    boxShadow: "0 0 0 1px rgba(22,55,145,0.20), 0 2px 6px rgba(22,55,145,0.12)",
                    marginBottom: "1.25rem",
                  }}
                />

                {/* Card */}
                <div className="card-surface card-hover p-6 lg:p-7">
                  <span style={{
                    display: "inline-block",
                    fontSize: "0.6875rem", fontWeight: 600, lineHeight: 1,
                    letterSpacing: "0.18em", textTransform: "uppercase" as const,
                    padding: "0.4rem 0.75rem", borderRadius: 999,
                    background: "#eef3fb", border: "1px solid rgba(22,55,145,0.12)",
                    color: "#163791", marginBottom: "1rem",
                  }}>
                    {step.timeframe}
                  </span>
                  <h3 style={{
                    fontSize: "1.375rem", fontWeight: 500, color: "#1a2236",
                    lineHeight: 1.2, letterSpacing: "-0.02em", marginBottom: "0.625rem",
                  }}>
                    {step.heading}
                  </h3>
                  <p style={{ fontSize: "0.9375rem", lineHeight: 1.65, color: "rgba(26,34,54,0.72)" }}>
                    {step.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* ── CTA ─────────────────────────────────────────────────────────────── */}
        <div className="gs-cta mt-14 lg:mt-20 text-center">
          <a href="/contact" className="btn-primary">
            Book a Free Pilot
            <Zap className="w-4 h-4" aria-hidden="true" />
          </a>
          <p className="mt-4 mx-auto max-w-xl text-sm leading-relaxed [text-wrap:balance]" style={{ color: "rgba(26,34,54,0.56)" }}>
            No operational disruption. First use case live on your own cameras in 7 days, full plant in 4+ weeks.
          </p>
        </div>

      </div>
    </section>
  );
}
