import { useRef } from "react";
import { ChevronRight, CheckCircle2, Hexagon, Activity, Eye, Crosshair } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@/hooks/useGSAP";

// ─── Journey Data ───────────────────────────────────────────────────────────

type StepSolution = {
  name: string;
  tagline: string;
  icon: React.ElementType;
  wins: string[];
  proof: string;
  quickWin: string;
};

type Step = {
  step: string;
  problem: { headline: string; pain: string; stat?: string; statLabel?: string };
  solution: StepSolution;
};

const STEPS: Step[] = [
  {
    step: "01",
    problem: {
      headline: "Safety blind spots discovered too late",
      pain: "Workers bypass PPE protocols. Zone violations go unnoticed until an incident occurs. There is no record of violations that nobody can change.",
    },
    solution: {
      name: "V.I.G.I.L",
      tagline: "Visual Intelligence Grid for Industries & Logistics",
      icon: Eye,
      wins: [
        "Real-time PPE & restricted-zone detection on existing CCTV",
        "Floor-speaker alerts, and the line stops automatically when it must",
        "Instant alerts via WhatsApp & SMS, with a full audit trail",
      ],
      proof: "Crane-zone deployment: 50% fewer incidents in month one · 99%+ detection accuracy",
      quickWin: "First use case live in 7 days",
    },
  },
  {
    step: "02",
    problem: {
      headline: "Critical shift time lost to search",
      pain: "Forklifts navigate on human memory. Inventory audits consume days. ERP data drifts rapidly from physical reality.",
    },
    solution: {
      name: "WIL",
      tagline: "Warehouse Intelligence & Logistics",
      icon: Crosshair,
      wins: [
        "5cm precision tracking. Find anything in one click",
        "Turn-by-turn directions on a screen in the forklift",
        "Stock records update in your ERP automatically",
      ],
      proof: "Packaging warehouse: up to 70% faster retrieval · forklift idle time down 40%",
      quickWin: "First use case live in 3 weeks",
    },
  },
  {
    step: "03",
    problem: {
      headline: "Invisible bottlenecks capping throughput",
      pain: "Production planning relies on intuition rather than data. Throughput losses occur without identifiable root causes.",
    },
    solution: {
      name: "Digital Twin",
      tagline: "Patent-Published Simulation Engine",
      icon: Activity,
      wins: [
        "Simulate hundreds of scenarios in minutes",
        "Live machine data from your shop floor",
        'Actionable directives: "Adjust X to gain +12% output"',
      ],
      proof: "Automotive OEM: +4% daily throughput · zero new hardware",
      quickWin: "+4% output in 6 weeks",
    },
  },
  {
    step: "04",
    problem: {
      headline: "Manual compliance drains engineering hours",
      pain: "Reliance on paper batch records. Audit preparation takes days of manual collation. Legacy AI fails at compliance.",
    },
    solution: {
      name: "AI eBMR",
      tagline: "Autonomous Enterprise Resource Planning",
      icon: Hexagon,
      wins: [
        "Zero-paper auto-capture via existing cameras",
        "Process deviations flagged and isolated in real-time",
        "Comprehensive audit packages generated in minutes",
      ],
      proof: "Packaging plant: 99%+ dispatch accuracy · zero tally mismatches in 4 months",
      quickWin: "Audit-ready instantly",
    },
  },
];

// ─── Component ───────────────────────────────────────────────────────────────

export default function PainPoints() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef   = useRef<(HTMLDivElement | null)[]>([]);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    const cards = cardsRef.current.filter(Boolean) as HTMLDivElement[];

    // Stacking — only where cards are sticky (lg+) and motion is allowed.
    // The card one level back recedes to a single clean 8px top edge (lighter
    // border, no centre divider); two levels back it fades out entirely so no
    // parallel hairlines stack up above the active card.
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      cards.forEach((card, index) => {
        if (index === cards.length - 1) return;
        const panel = card.querySelector<HTMLElement>(".pp-card");
        const divider = card.querySelector<HTMLElement>(".pp-divider");
        if (!panel) return;
        gsap.to(panel, {
          scale: 0.96,
          y: -8,
          transformOrigin: "50% 0%",
          borderColor: "rgba(22,55,145,0.06)",
          ease: "none",
          scrollTrigger: {
            trigger: cards[index + 1],
            start: "top bottom",
            end: "top top",
            scrub: true,
          },
        });
        if (divider) {
          gsap.to(divider, {
            borderRightColor: "rgba(22,55,145,0)",
            ease: "none",
            scrollTrigger: {
              trigger: cards[index + 1],
              start: "top 60%",
              end: "top top",
              scrub: true,
            },
          });
        }
        if (cards[index + 2]) {
          gsap.to(panel, {
            autoAlpha: 0,
            ease: "none",
            scrollTrigger: {
              trigger: cards[index + 2],
              start: "top bottom",
              end: "top 40%",
              scrub: true,
            },
          });
        }
      });
    });

    // One-time content reveal per card (guide: y 24 → 0, 0.6s, power3.out, top 80%).
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      cards.forEach((card) => {
        const elements = card.querySelectorAll(".reveal-element");
        gsap.fromTo(
          elements,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power3.out",
            stagger: { amount: 0.4 },
            scrollTrigger: {
              trigger: card,
              start: "top 80%",
              toggleActions: "play none none none",
            },
          }
        );
      });
    });
  }, sectionRef, []);

  return (
    <section
      id="pain-points"
      ref={sectionRef}
      className="relative text-[#1a2236]"
      style={{ background: "transparent" }}
    >
      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div className="container-site section-head pt-[var(--section-y)]">
        <div className="eyebrow">
          Start Where It Hurts
        </div>

        <h2 className="section-title">
          Identify the Friction.<br />
          <span>Deploy the Solution.</span>
        </h2>
      </div>

      {/* ── Stacking Cards ──────────────────────────────────────────────────── */}
      <div className="relative pb-[var(--section-y)] space-y-6 lg:space-y-0">
        {STEPS.map((step, i) => {
          const Icon = step.solution.icon;
          return (
            <div
              key={step.step}
              ref={(el) => { cardsRef.current[i] = el; }}
              className="lg:sticky lg:top-0 lg:h-screen w-full flex items-center justify-center px-5 sm:px-6 lg:px-8 origin-top"
            >
              <div
                className="pp-card relative w-full max-w-site grid grid-cols-1 lg:grid-cols-2 overflow-hidden bg-white rounded-[20px] border border-[rgba(22,55,145,0.10)]"
                style={{ boxShadow: "0 1px 2px rgba(16,24,40,0.04), 0 8px 24px rgba(22,55,145,0.06)" }}
              >
                {/* ── Problem column ── */}
                <div className="pp-divider relative p-6 sm:p-10 lg:p-14 flex flex-col justify-center lg:border-r border-[rgba(22,55,145,0.10)]">
                  <div className="relative z-10">
                    {/* Phase label */}
                    <div className="reveal-element flex items-center gap-3 mb-6 lg:mb-8">
                      <span className="text-xs font-semibold tracking-[0.2em] uppercase text-[#163791]">
                        Phase {step.step}
                      </span>
                      <div className="h-px w-12 bg-[rgba(22,55,145,0.20)]" />
                    </div>

                    <h3
                      className="reveal-element text-[1.75rem] sm:text-3xl md:text-4xl font-medium text-[#1a2236] mb-5 leading-tight"
                      style={{ letterSpacing: "-0.02em" }}
                    >
                      {step.problem.headline}
                    </h3>
                    <p
                      className={`reveal-element text-base leading-relaxed max-w-md text-[rgba(26,34,54,0.72)] ${step.problem.stat ? "mb-10 lg:mb-12" : ""}`}
                    >
                      {step.problem.pain}
                    </p>

                    {/* Stat (optional) */}
                    {step.problem.stat && (
                      <div className="reveal-element flex flex-col gap-1">
                        <div
                          className="font-medium tracking-tight leading-none text-[3.5rem] sm:text-[5rem]"
                          style={{ color: "#163791", letterSpacing: "-0.04em" }}
                        >
                          {step.problem.stat}
                        </div>
                        <div className="text-sm font-medium uppercase tracking-wider max-w-[220px] text-[rgba(26,34,54,0.56)]">
                          {step.problem.statLabel}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* ── Solution column ── */}
                <div className="relative p-6 sm:p-10 lg:p-14 flex flex-col justify-center border-t border-[rgba(22,55,145,0.10)] lg:border-t-0">
                  <div className="relative z-10">

                    {/* Solution header */}
                    <div className="reveal-element flex flex-wrap items-center justify-between gap-x-4 gap-y-3 mb-3">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-[#eef3fb] text-[#163791]">
                          <Icon className="w-6 h-6" />
                        </div>
                        <h4
                          className="text-2xl md:text-3xl font-medium text-[#1a2236]"
                          style={{ letterSpacing: "-0.01em" }}
                        >
                          {step.solution.name}
                        </h4>
                      </div>
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-semibold tracking-[0.14em] uppercase text-[#163791] bg-[#eef3fb]">
                        <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 bg-[#163791]" />
                        {step.solution.quickWin}
                      </div>
                    </div>

                    {/* Tagline */}
                    <p className="reveal-element text-sm tracking-wide mb-8 pb-6 border-b border-[rgba(22,55,145,0.10)] text-[rgba(26,34,54,0.56)]">
                      {step.solution.tagline}
                    </p>

                    {/* Wins */}
                    <ul className="reveal-element space-y-4 mb-10">
                      {step.solution.wins.map((win) => (
                        <li key={win} className="flex items-start gap-4">
                          <div className="mt-0.5 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 bg-[#eef3fb]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#163791]" />
                          </div>
                          <span className="text-base leading-snug text-[rgba(26,34,54,0.72)]">
                            {win}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {/* Deployment result */}
                    <div className="reveal-element rounded-[14px] p-5 border border-[rgba(22,55,145,0.08)] bg-[#f5f7fb]">
                      <div className="text-[11px] uppercase tracking-[0.18em] mb-2 font-semibold flex items-center gap-1.5 text-[#163791]">
                        <ChevronRight className="w-3 h-3 flex-shrink-0 text-[#163791]" aria-hidden="true" />
                        Deployment result
                      </div>
                      <div className="text-base font-semibold leading-snug text-[#1a2236]">
                        {step.solution.proof}
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
