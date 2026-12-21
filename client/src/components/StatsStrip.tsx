import { useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useGSAP } from "@/hooks/useGSAP";

const stats = [
  { value: 100, suffix: "%",  prefix: "", label: "ROI delivered in 3 months" },
  { value: 40,  suffix: "+",  prefix: "", label: "Clients across Indian industry" },
  { value: 2,   suffix: "",   prefix: "", label: "Patents published" },
  { value: 99,  suffix: "%+", prefix: "", label: "Detection accuracy in live deployments" },
];

function formatNum(n: number) {
  return n >= 1000 ? n.toLocaleString() : String(n);
}

// Vertical dividers: 2-up grid on mobile (divider only between the pair),
// 4-up from md (divider before every item except the first).
const dividerClass = [
  "",
  "border-l",
  "md:border-l",
  "border-l",
];

export default function StatsStrip() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const lineTopRef = useRef<HTMLDivElement>(null);
  const lineBotRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return;
      const mm = gsap.matchMedia();

      // Final values are rendered in the markup, so if JS motion is skipped
      // (reduced motion, or the trigger never fires) the real numbers show.
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const section = sectionRef.current!;
        const items = Array.from(section.querySelectorAll<HTMLElement>(".stat-item"));

        const tl = gsap.timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: { trigger: section, start: "top 80%", toggleActions: "play none none none" },
        });

        // Separator lines draw from centre
        tl.from([lineTopRef.current, lineBotRef.current], {
          scaleX: 0,
          transformOrigin: "center",
          duration: 0.8,
        }, 0);

        // Cards rise in together with a tight stagger
        tl.from(items, { y: 24, opacity: 0, duration: 0.6, stagger: 0.08 }, 0.05);

        // Count numbers up from 0 to their real value
        items.forEach((item, i) => {
          const numEl = item.querySelector<HTMLElement>(".stat-num");
          if (!numEl) return;
          const obj = { val: 0 };
          numEl.textContent = "0";
          tl.to(obj, {
            val: stats[i].value,
            duration: 1,
            onUpdate: () => {
              numEl.textContent = formatNum(Math.round(obj.val));
            },
          }, 0.1 + i * 0.08);
        });

        return () => {
          items.forEach((item, i) => {
            const numEl = item.querySelector<HTMLElement>(".stat-num");
            if (numEl) numEl.textContent = formatNum(stats[i].value);
          });
        };
      });

      return () => mm.revert();
    },
    sectionRef,
    []
  );

  return (
    <section ref={sectionRef} className="relative py-12 md:py-16 overflow-hidden">
      {/* Separator lines */}
      <div ref={lineTopRef} className="absolute inset-x-0 top-0 h-px" style={{ background: "rgba(22,55,145,0.10)" }} />
      <div ref={lineBotRef} className="absolute inset-x-0 bottom-0 h-px" style={{ background: "rgba(22,55,145,0.10)" }} />

      <div className="container-wide relative">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-y-10 md:gap-y-0">
          {stats.map((stat, i) => (
            <div
              key={i}
              className={`stat-item flex flex-col items-center text-center px-3 sm:px-6 py-2 md:py-4 border-[rgba(22,55,145,0.10)] ${dividerClass[i]}`}
            >
              <div className="font-title text-4xl md:text-5xl font-semibold tracking-[-0.025em] mb-3 leading-none tabular-nums whitespace-nowrap">
                {stat.prefix && (
                  <span className="text-2xl md:text-3xl font-semibold" style={{ color: "rgba(26,34,54,0.72)" }}>{stat.prefix}</span>
                )}
                {/* Number + suffix in one solid brand navy — metrics are never colour-coded */}
                <span style={{ color: "#163791" }}>
                  <span className="stat-num">{formatNum(stat.value)}</span>
                  {stat.suffix}
                </span>
              </div>
              <p className="stat-label text-sm md:text-base font-medium leading-snug max-w-[12rem] [text-wrap:balance]" style={{ color: "rgba(26,34,54,0.72)" }}>
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
