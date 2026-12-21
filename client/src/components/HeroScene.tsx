import { useRef, useLayoutEffect } from "react";
import { ArrowRight, Users } from "lucide-react";
import { gsap } from "@/lib/gsap";

// ─── Cursor Mouse Tracker (feeds into ParticleBackground) ─────────────────
// We expose mouse position globally so the full-page ParticleBackground
// can react to cursor movement across ALL sections.
export const globalMouse = { x: -9999, y: -9999 };

if (typeof window !== "undefined") {
  window.addEventListener("mousemove", (e) => {
    globalMouse.x = e.clientX;
    globalMouse.y = e.clientY;
  }, { passive: true });
}


// ─── Ambient Mirror Glitch ─────────────────────────────────────────────
// Starts ~2.5 s after mount (well after entry animation is done).
// Picks characters ONLY from line 2 and briefly swaps them
// with their Cyrillic mirror equivalent (R→Я, N→И)
// then snaps back. Slow, intentional, feels like live encrypted data.
function startMirrorGlitch(el: HTMLElement, fullText: string): () => void {
  // Mirrored equivalents limited to Cyrillic glyphs that Montserrat ships,
  // so the swap never falls back to a mismatched system font.
  const MIRROR: Record<string, string> = {
    R: '\u042f', // Я
    N: '\u0418', // И
  };

  // Only glitch characters from index 4 onward ("FOR " = 4 chars),
  // i.e. the N's in INDIAN and the R in FACTORIES.
  const TARGET_OFFSET = 4;
  const validIdx: number[] = [];
  Array.from(fullText).forEach((ch, i) => {
    if (i >= TARGET_OFFSET && ch !== ' ' && MIRROR[ch]) validIdx.push(i);
  });

  let raf: number;
  let timer: ReturnType<typeof setTimeout>;
  let running = true;

  function glitch() {
    if (!running) return;
    const pos = validIdx[Math.floor(Math.random() * validIdx.length)];
    const mirror = MIRROR[fullText[pos]];
    // Hold mirror char for 8–14 frames (~130–230 ms at 60fps) — brief, deliberate
    let frames = 8 + Math.floor(Math.random() * 7);

    function flicker() {
      if (!running) { el.textContent = fullText; return; }
      const chars = Array.from(el.textContent ?? fullText);
      if (frames-- > 0) {
        chars[pos] = mirror;
        el.textContent = chars.join('');
        raf = requestAnimationFrame(flicker);
      } else {
        // Snap back to correct char
        chars[pos] = fullText[pos];
        el.textContent = chars.join('');
        // Wait 4–7 s before next glitch — occasional accent, not constant noise
        timer = setTimeout(
          () => { if (running) raf = requestAnimationFrame(glitch); },
          4000 + Math.random() * 3000
        );
      }
    }
    raf = requestAnimationFrame(flicker);
  }

  // Start 2.5 s after mount — entry animation will be done by then
  timer = setTimeout(() => { if (running) raf = requestAnimationFrame(glitch); }, 2500);

  return () => {
    running = false;
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    el.textContent = fullText;
  };
}

// ─── Main Hero ──────────────────────────────────────────────────────────────
export default function HeroScene() {
  const sectionRef = useRef<HTMLElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const trustRef = useRef<HTMLDivElement>(null);
  const scrambleStop = useRef<(() => void) | null>(null);

  // ── Entrance timeline ──
  // useLayoutEffect so the "from" states apply before first paint (no flash).
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 0.6 } });

      // Badge
      tl.from(badgeRef.current, { y: 16, opacity: 0 }, 0);

      // Headline lines — clip reveal from below, tight stagger
      tl.from(line1Ref.current, { yPercent: 100, opacity: 0, duration: 0.8 }, 0.1);
      tl.from(line2Ref.current, { yPercent: 100, opacity: 0, duration: 0.8 }, 0.18);

      // Supporting copy, CTAs and trust line follow as one group
      tl.from(subRef.current, { y: 24, opacity: 0 }, 0.4);
      tl.from(ctaRef.current?.children ?? [], { y: 24, opacity: 0, stagger: 0.08 }, 0.48);
      tl.from(trustRef.current, { y: 16, opacity: 0 }, 0.64);

      // Subtle parallax — the whole content block drifts as one unit
      if (parallaxRef.current && sectionRef.current) {
        gsap.to(parallaxRef.current, {
          y: 70,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      // Mirror glitch only when motion is allowed
      if (line2Ref.current) {
        scrambleStop.current = startMirrorGlitch(line2Ref.current, "FOR INDIAN FACTORIES");
      }

      return () => {
        scrambleStop.current?.();
        scrambleStop.current = null;
      };
    }, sectionRef);

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <>

      <section id="home" ref={sectionRef} className="relative min-h-[100svh] overflow-hidden pt-24 pb-6 sm:pb-8">

        {/* Content */}
        <div className="relative min-h-[calc(100svh-10rem)] flex items-center justify-center" style={{ zIndex: 2 }}>
          <div className="container-wide text-center">
            <div ref={parallaxRef} className="max-w-6xl mx-auto">

              {/* Badge — static brand eyebrow */}
              <div ref={badgeRef} className="eyebrow mb-7 sm:mb-8 tracking-[0.12em] sm:tracking-[0.2em]">
                <span>Bringing AI to Indian factories</span>
              </div>

              {/* Headline — each line wrapped in overflow:hidden container for clip-reveal */}
              <h1
                aria-label="AI PRODUCTS FOR INDIAN FACTORIES"
                className="font-title font-medium text-[clamp(2.25rem,1rem+5.2vw,5.25rem)] leading-[1.06] tracking-[-0.025em] mb-6"
                style={{ color: "#1a2236" }}
              >
                <span aria-hidden="true" className="block overflow-hidden pb-[0.04em]">
                  <span ref={line1Ref} className="block">AI PRODUCTS</span>
                </span>
                <span aria-hidden="true" className="block overflow-hidden pb-[0.06em]">
                  <span ref={line2Ref} className="block text-gradient-brand">
                    FOR INDIAN FACTORIES
                  </span>
                </span>
              </h1>

              {/* Sub */}
              <p ref={subRef} className="text-base sm:text-lg md:text-xl max-w-2xl mx-auto leading-[1.65] mb-10 [text-wrap:pretty]" style={{ color: "rgba(26,34,54,0.72)" }}>
                Deep-tech products that turn your existing CCTV into a real-time intelligence layer for safety, productivity and dispatch. No new floor hardware.
              </p>

              {/* CTAs */}
              <div ref={ctaRef} className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-stretch sm:items-center max-w-sm sm:max-w-none mx-auto">
                <a id="hero-cta-primary" href="/contact" className="btn-primary group w-full sm:w-auto sm:min-w-[12.5rem]">
                  Talk to Us
                  <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </a>
                <a id="hero-cta-secondary" href="/contact" className="btn-secondary w-full sm:w-auto sm:min-w-[12.5rem]">
                  <Users aria-hidden="true" className="h-4 w-4" />
                  Join as a Partner
                </a>
              </div>

              {/* Trust line */}
              <div
                ref={trustRef}
                className="mt-10 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs sm:text-sm font-medium tracking-wide"
                style={{ color: "rgba(26,34,54,0.56)" }}
              >
                <span>IIT Bombay Founders</span>
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[rgba(22,55,145,0.30)]" />
                <span>Patent-Published Technology</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
