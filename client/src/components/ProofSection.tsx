import { useRef, useEffect } from "react";
import { gsap } from "@/lib/gsap";

// ─── Data ──────────────────────────────────────────────────────────────────────
const results = [
  {
    metric:      "99%+",
    suffix:      "",
    countTo:     99,
    label:       "Dispatch Accuracy",
    description: "Tally dispatch via CCTV. Zero tally mismatches after go-live.",
    product:     "AI ERP / eBMR",
    industry:    "Packaging",
  },
  {
    metric:      "– 50%",
    suffix:      "%",
    countTo:     50,
    label:       "Safety Incidents",
    description: "Machine anomalies and helmet violations caught in real time, every shift.",
    product:     "V.I.G.I.L",
    industry:    "Energy Sector",
  },
  {
    metric:      "+4%",
    suffix:      "%",
    countTo:     4,
    label:       "Daily Throughput",
    description: "Zero capex. No new machines. The hidden capacity was already there.",
    product:     "Digital Twin",
    industry:    "Automotive OEM",
  },
  {
    metric:      "– 70%",
    suffix:      "%",
    countTo:     70,
    label:       "Stock Retrieval Time",
    description: "Any item found in seconds. Forklift idle time dropped 40% in month one.",
    product:     "WIL",
    industry:    "Packaging",
  },
];

const testimonials = [
  {
    quote:   "We want your system for internal vehicle detection - our current one just isn't reliable.",
    client:  "Automotive OEM",
  },
  {
    quote:   "Sounds perfect - let's finalize and complete this as soon as possible.",
    client:  "Steel manufacturer",
  },
];

// ─── Component ─────────────────────────────────────────────────────────────────
const metricPrefix = (m: string) => (m.startsWith("+") ? "+" : m.startsWith("–") ? "– " : "");

export default function ProofSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef    = useRef<HTMLDivElement>(null);
  const wrapRefs   = useRef<(HTMLDivElement | null)[]>([]);
  const metricRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // ── Scroll reveal + counter (motion-safe only; final values render by default) ──
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const wraps = wrapRefs.current.filter(Boolean) as HTMLDivElement[];
      if (!gridRef.current || !wraps.length) return;

      const tl = gsap.timeline({
        scrollTrigger: { trigger: gridRef.current, start: "top 80%", toggleActions: "play none none none" },
      });

      tl.from(wraps, { y: 24, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.08 }, 0);

      metricRefs.current.forEach((el, i) => {
        if (!el) return;
        const r = results[i];
        const obj = { val: 0 };
        const prefix = metricPrefix(r.metric);
        el.textContent = `${prefix}0${r.suffix}`;
        tl.to(obj, {
          val: r.countTo,
          duration: 1.2,
          ease: "power3.out",
          onUpdate() { el.textContent = `${prefix}${Math.round(obj.val)}${r.suffix}`; },
          onComplete() { el.textContent = r.metric; },
        }, 0.15 + i * 0.08);
      });

      return () => {
        metricRefs.current.forEach((el, i) => { if (el) el.textContent = results[i].metric; });
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      id="proof"
      ref={sectionRef}
      className="relative section-y overflow-hidden"
      style={{ background: "transparent" }}
    >
      <div className="container-site relative">

        {/* ── Header ────────────────────────────────────────────────── */}
        <div className="section-head">
          <span className="eyebrow">
            Proof, Not Promises
          </span>
          <h2 className="section-title">
            Live results.
            <br />
            <span>Real factories.</span> Real numbers.
          </h2>
          <p className="section-lead">
            Every number below comes from a live Autonex deployment across steel,
            automotive, energy and packaging plants. Measured from day one.
          </p>
        </div>

        {/* ── Cards ─────────────────────────────────────────────────────────── */}
        <style>{`
          .pv-card {
            background: #ffffff;
            border: 1px solid rgba(22,55,145,0.10);
            border-radius: 20px;
            box-shadow: 0 1px 2px rgba(16,24,40,0.04), 0 8px 24px rgba(22,55,145,0.06);
            transition: transform 250ms ease, border-color 250ms ease, box-shadow 250ms ease;
          }
          .pv-card:hover {
            transform: translateY(-2px);
            border-color: rgba(22,55,145,0.20);
            box-shadow: 0 2px 4px rgba(16,24,40,0.05), 0 14px 32px rgba(22,55,145,0.10);
          }
          @media (prefers-reduced-motion: reduce) { .pv-card:hover { transform: none; } }
        `}</style>

        <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {results.map((r, i) => (
            <div key={i} ref={el => { wrapRefs.current[i] = el; }} className="h-full">
              <div
                className="pv-card relative flex flex-col h-full"
                style={{ minHeight: 320, padding: "28px 24px" }}
              >
                <div className="relative z-10 flex flex-col h-full">

                  {/* Product + Industry — stacked so long names never crowd */}
                  <div className="flex flex-col gap-2 mb-8">
                    <span
                      className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase px-3 py-1.5 rounded-full whitespace-nowrap self-start"
                      style={{ background: "#eef3fb", color: "#163791" }}
                    >
                      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "#163791" }} aria-hidden />
                      {r.product}
                    </span>
                    <span className="text-[11px] font-medium tracking-[0.18em] uppercase text-[rgba(26,34,54,0.56)]">
                      {r.industry}
                    </span>
                  </div>

                  {/* Metric — giant */}
                  <div className="mb-2">
                    <span
                      ref={el => { metricRefs.current[i] = el; }}
                      className="text-[3.5rem] sm:text-[4rem] font-medium leading-none tabular-nums whitespace-nowrap"
                      style={{ color: "#163791", letterSpacing: "-0.04em", fontFamily: "var(--font-title)" }}
                    >
                      {r.metric}
                    </span>
                  </div>

                  {/* Label */}
                  <div className="text-sm font-semibold uppercase tracking-[0.15em] mb-5 text-[#1a2236]">
                    {r.label}
                  </div>

                  {/* Divider */}
                  <div className="h-px mb-5"
                    style={{ background: "rgba(22,55,145,0.10)" }} aria-hidden />

                  {/* Description */}
                  <p className="text-sm leading-relaxed flex-1 text-[rgba(26,34,54,0.72)]">
                    {r.description}
                  </p>

                  {/* Bottom dot */}
                  <div className="flex items-center gap-2 mt-6">
                    <span
                      className="w-1.5 h-1.5 rounded-full animate-pulse"
                      style={{ background: "#62AADE" }}
                      aria-hidden
                    />
                    <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[rgba(26,34,54,0.56)]">
                      Live result
                    </span>
                  </div>

                </div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Client testimonials ─────────────────────────────────────── */}
        <div className="mt-16 sm:mt-20">
          <p className="text-center text-xs font-semibold tracking-[0.2em] uppercase mb-6 text-[rgba(26,34,54,0.56)]">
            In our clients' words
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {testimonials.map((t, i) => (
              <figure
                key={i}
                className="pv-card relative p-6 sm:p-8 flex flex-col"
              >
                <span
                  className="block text-5xl leading-none select-none h-6 mb-3"
                  style={{ color: "#62AADE", fontFamily: "Georgia, serif" }}
                  aria-hidden
                >
                  &ldquo;
                </span>
                <blockquote className="text-base leading-relaxed flex-1 text-[#1a2236]">
                  {t.quote}
                </blockquote>
                <figcaption className="mt-6 pt-5 border-t border-[rgba(22,55,145,0.10)] flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-[#163791]">
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "#62AADE" }} aria-hidden />
                  {t.client}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* ── Bottom callout ─────────────────────────────────────────────── */}
        <div className="mt-12 sm:mt-16 flex justify-center">
          <div className="flex flex-col sm:flex-row flex-wrap justify-center items-center gap-x-4 gap-y-2 text-center">
            <span className="flex flex-wrap justify-center items-center gap-x-3 gap-y-1">
              {["Pharma", "Textile", "Packaging", "Automotive"].map((sector, i, arr) => (
                <span key={sector} className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-[rgba(26,34,54,0.72)]">{sector}</span>
                  {i < arr.length - 1 && <span className="w-1 h-1 rounded-full bg-[#62AADE]" aria-hidden />}
                </span>
              ))}
            </span>
            <span className="hidden sm:block w-px h-4 bg-[rgba(22,55,145,0.20)]" aria-hidden />
            <span className="text-sm font-semibold text-[#163791]">All standalone. Start with one module.</span>
          </div>
        </div>

      </div>
    </section>
  );
}
