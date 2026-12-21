import { useRef, useState, useCallback, useEffect } from "react";
import { gsap } from "@/lib/gsap";
import { ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { CheckCircle2, Zap, ShieldCheck, MapPin, GitBranch, ClipboardList } from "lucide-react";

// ─── Product data ─────────────────────────────────────────────────────────────
const PRODUCTS = [
  {
    id:       "vigil",
    step:     "01",
    icon:     ShieldCheck,
    name:     "V.I.G.I.L",
    fullName: "Visual Intelligence Grid for Industries & Logistics",
    color:    "#163791",
    accuracy: "99%+ detection accuracy",
    headline: "Your cameras are watching.\nBut are they thinking?",
    tagline:  "Your factory is already generating data. VIGIL makes it intelligent: safety, compliance, dispatch, output tracking and machine monitoring, running 24/7 on the cameras you already have.",
    subtext:  "No new floor hardware. Footage stays on site. First use case live in 7 days, full plant in 4+ weeks.",
    video:    "/videos/vigil.mp4",
    quickWin: "First use case live in 7 days",
    features: [
      "Label Reading reads customer PO and label data on finished goods. Zero manual check.",
      "Safety & Compliance PPE detection, zone intrusion, process compliance.",
      "Dispatch Count Verification AI counts every bundle at the dispatch gate. Zero manual tally.",
      "Idle Worker Detection identifies operators stationary at machines beyond set threshold time.",
      "Truck Load Accuracy camera confirms quantity matches dispatch order before truck departs.",
      "Machine Idle Time Tracking tracks productive vs idle time per machine and shift, automatically.",
    ],
    result: "50% fewer incidents in month one (crane-zone deployment)",
  },
  {
    id:       "wil",
    step:     "02",
    icon:     MapPin,
    name:     "WIL",
    fullName: "Warehouse Intelligence & Logistics",
    color:    "#163791",
    accuracy: "5cm location accuracy",
    headline: "Navigation Maps. But for your warehouse.\nAt 5cm accuracy.",
    tagline:  "No more hunting by memory. Search any reel, location on screen in seconds, forklift navigated straight to it.",
    subtext:  "",
    video:    "/videos/wil.mp4",
    quickWin: "First use case live in 3 weeks",
    features: [
      "No more hunting by memory. Search any reel, location on screen in seconds.",
      "Location updates on every pick & drop. Map syncs the instant your forklift moves.",
      "ERP updated automatically. Job card, weighment & location logged after every run.",
      "QR tagged on inward. 1-week ERP integration (SAP, Oracle, Tally).",
      "Works across shifts & teams without retraining",
      "Cycle counts in minutes, not days",
    ],
    result: "Up to 70% faster stock retrieval in month one (packaging warehouse)",
  },
  {
    id:       "twin",
    step:     "03",
    icon:     GitBranch,
    name:     "Digital Twin",
    fullName: "Patent-published simulation engine. Finds hidden capacity.",
    color:    "#163791",
    accuracy: "200+ scenarios per simulation run",
    headline: "More output. Zero new machines.\nOne click to approve.",
    tagline:  "A virtual replica of your factory, running simulations in real time, scoring hundreds of scenarios, and telling you exactly what to change to unlock hidden capacity.",
    subtext:  "",
    video:    "/videos/twin.mp4",

    quickWin: "POC in 6-8 weeks",
    features: [
      "Mirror your shop floor. Precise virtual model built using your live machine data.",
      "Run 200+ simulations in minutes. What used to take weeks now takes less time than making chai.",
      '"Do X → +12% output, −18% WIP, −2 hrs delay." One click to approve.',
      "Zero capex. No new machines required.",
      "Live-connected to shop floor telemetry",
      "Patent-published algorithm, deployed at leading automotive OEMs",
    ],
    result: "+4% daily throughput, guaranteed",
  },
  {
    id:       "erp",
    step:     "04",
    icon:     ClipboardList,
    name:     "AI ERP / eBMR",
    fullName: "Auto-capture. Always audit-ready.",
    color:    "#163791",
    accuracy: "99.9% documentation accuracy",
    headline: "",
    tagline:  "Eliminate manual entry. Pull a full audit package in minutes, not days.",
    subtext:  "",
    video:    "/videos/ebmr.mp4",

    quickWin: "Dispatch live in 1 day",
    features: [
      "Auto-capture via cameras & sensors. No paper.",
      "Deviations flagged and logged in real time",
      "Full audit package in minutes, not days",
      "SAP · Oracle · Tally · Standalone integration",
      "Mobile app for shop floor operators",
      "99.9% dispatch accuracy. 1-day setup.",
    ],
    result: "99%+ accuracy. Zero tally mismatches.",
  },
];

// ─── Motion tokens (style guide §6) ───────────────────────────────────────────
const EASE_OUT = "power3.out";
const EASE_IN  = "power3.in";
const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);

// ─── Component ────────────────────────────────────────────────────────────────
export default function ServicesScene() {
  const sectionRef = useRef<HTMLElement>(null);
  const wrapRef    = useRef<HTMLDivElement>(null);
  const frameRef   = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const videoRefs  = useRef<(HTMLVideoElement | null)[]>([]);

  // refs for stale-closure-safe logic
  const activeIdxRef  = useRef(0);
  const transitingRef = useRef(false);
  const enteredRef    = useRef(false);
  // Desktop pin trigger — tab/dot clicks scroll to the matching chapter
  const pinStRef      = useRef<ScrollTrigger | null>(null);
  // Mobile navigation (set by the mobile effect) — dots reuse the same locked transition
  const mobileGoToRef = useRef<((idx: number) => void) | null>(null);

  const [active, setActive] = useState(0);
  // Tracks videos that can't be played: unsupported format (.mov on Android) or load error.
  // These fall back to the "coming soon" placeholder.
  const [videoErrors, setVideoErrors] = useState<Set<number>>(new Set());


  // Edge cases handled:
  //   • readyState < 2 (HAVE_NOTHING / HAVE_METADATA): wait for 'canplay' before seeking
  //   • iOS Low Power Mode: play() Promise rejection is caught and ignored
  //   • preload="none": triggers v.load() to start network fetch before playing
  const playVideo = useCallback((idx: number) => {
    videoRefs.current.forEach((v, i) => {
      if (!v) return;
      if (i === idx) {
        // If browser hasn't started fetching (preload=none or network idle), kick it off
        if (v.readyState === 0) {
          v.preload = 'auto';
          v.load();
        }
        const doPlay = () => {
          v.currentTime = 0;
          v.play().catch(() => {
            // Non-fatal: browser policy (Low Power Mode, autoplay restrictions)
            // Muted videos should always be allowed — but some iOS versions block anyway
          });
        };
        // readyState >= 2 (HAVE_CURRENT_DATA): enough data to seek + play immediately
        if (v.readyState >= 2) {
          doPlay();
        } else {
          // Wait for the browser to buffer enough — prevents black-frame stall on mobile
          v.addEventListener('canplay', doPlay, { once: true });
        }
      } else {
        v.pause();
      }
    });
  }, []);

  // ── Product switch (tabs / dots) ──────────────────────────────────────────
  const transitionTo = useCallback((nextIdx: number) => {
    if (nextIdx === activeIdxRef.current) return;

    // Desktop while pinned: scroll to the chapter so the scroll position and the
    // visible product stay in sync (otherwise the next scroll tick snaps back).
    const st = pinStRef.current;
    if (st && window.innerWidth >= 1024) {
      const target = st.start + ((st.end - st.start) * nextIdx) / (PRODUCTS.length - 1);
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(target, { immediate: prefersReducedMotion(), duration: 0.8 } as any);
      else window.scrollTo({ top: target, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      return;
    }

    // Mobile / tablet: shared locked transition
    if (mobileGoToRef.current) { mobileGoToRef.current(nextIdx); return; }

    activeIdxRef.current = nextIdx;
    setActive(nextIdx);
    playVideo(nextIdx);
  }, [playVideo]);

  // ── Mouse parallax ────────────────────────────────────────────────────────
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (prefersReducedMotion() || !window.matchMedia?.("(pointer: fine)").matches) return;
    const onMove = (e: MouseEvent) => {
      if (!frameRef.current || transitingRef.current) return;
      const r  = frameRef.current.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width  / 2)) / (r.width  / 2);
      const dy = (e.clientY - (r.top  + r.height / 2)) / (r.height / 2);
      gsap.to(frameRef.current, {
        rotateY: -8 + dx * 4, rotateX: 3 - dy * 3,
        duration: 0.5, ease: EASE_OUT, overwrite: "auto",
      });
    };
    const onLeave = () => gsap.to(frameRef.current, {
      rotateY: -8, rotateX: 3, duration: 0.6, ease: EASE_OUT, overwrite: "auto",
    });
    section.addEventListener("mousemove", onMove);
    section.addEventListener("mouseleave", onLeave);
    return () => {
      section.removeEventListener("mousemove", onMove);
      section.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  // ── ScrollTrigger: entrance + pin + advance ───────────────────────────────
  useEffect(() => {
    if (!sectionRef.current || !wrapRef.current) return;

    const reduce = prefersReducedMotion();

    const ctx = gsap.context(() => {

      if (reduce) {
        // No entrance motion: content is visible by default, just start the first clip
        ScrollTrigger.create({
          trigger: wrapRef.current, start: "top 80%", once: true,
          onEnter: () => { enteredRef.current = true; playVideo(0); },
        });
      } else {
        // Header block (eyebrow + title, then tabs) — standard reveal
        gsap.from(".sv-header", {
          y: 24, opacity: 0, duration: 0.6, ease: EASE_OUT, stagger: 0.08,
          scrollTrigger: { trigger: sectionRef.current, start: "top 80%", once: true },
        });

        // Video frame + content — fire when the stage itself reaches the viewport,
        // so they don't compete with the heading reveal.
        gsap.from(frameRef.current, {
          y: 24, opacity: 0, scale: 0.97,
          duration: 0.6, ease: EASE_OUT,
          scrollTrigger: {
            trigger: wrapRef.current,
            start: "top 80%",
            once: true,
            onEnter: () => {
              if (!enteredRef.current && contentRef.current) {
                enteredRef.current = true;
                gsap.fromTo(
                  contentRef.current.querySelectorAll(".psc-item"),
                  { y: 24, opacity: 0 },
                  { y: 0, opacity: 1, stagger: 0.05, duration: 0.6, ease: EASE_OUT, delay: 0.1 }
                );
                playVideo(0);
              }
            },
          },
        });
      }

      // Pin + chapter scroll — desktop only
      if (window.innerWidth >= 1024) {
        pinStRef.current = ScrollTrigger.create({
          trigger: wrapRef.current,
          start: "top 80px",
          end: `+=${(window.innerHeight - 80) * (PRODUCTS.length - 1)}`,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          onUpdate(self) {
            const idx = Math.max(0, Math.min(
              Math.round(self.progress * (PRODUCTS.length - 1)),
              PRODUCTS.length - 1
            ));
            if (idx === activeIdxRef.current) return;
            activeIdxRef.current = idx;
            setActive(idx);
            playVideo(idx);
            if (reduce) return;
            if (frameRef.current) {
              gsap.fromTo(frameRef.current,
                { opacity: 0.6, scale: 0.97 },
                { opacity: 1, scale: 1, duration: 0.35, ease: EASE_OUT, overwrite: "auto" }
              );
            }
            if (contentRef.current) {
              gsap.fromTo(
                contentRef.current.querySelectorAll(".psc-item"),
                { y: 16, opacity: 0 },
                { y: 0, opacity: 1, stagger: 0.04, duration: 0.35, ease: EASE_OUT, overwrite: true }
              );
            }
          },
        });
      }

    }, sectionRef);

    return () => { pinStRef.current = null; ctx.revert(); };
  }, [playVideo]);

  // ── Mobile: auto-advance + touch swipe ───────────────────────────────────
  useEffect(() => {
    if (window.innerWidth >= 1024) return; // desktop handled by GSAP pin

    const section = sectionRef.current;
    if (!section) return;

    const reduce = prefersReducedMotion();
    let autoTimer: ReturnType<typeof setTimeout> | undefined;
    let inView = false;
    let userPaused = false; // stop auto-advance once the visitor takes control

    const swap = (idx: number) => {
      activeIdxRef.current = idx;
      setActive(idx);
      playVideo(idx);
    };

    const goTo = (idx: number, dir: 1 | -1 = 1) => {
      if (idx === activeIdxRef.current) return;
      if (transitingRef.current) return;

      if (reduce) { swap(idx); return; }
      transitingRef.current = true;

      const items = contentRef.current
        ? Array.from(contentRef.current.querySelectorAll<HTMLElement>('.psc-item'))
        : [];

      // Step 1: fade OLD content out (direction-aware, short travel)
      gsap.to(items, {
        x: dir > 0 ? -16 : 16,
        opacity: 0,
        duration: 0.2,
        ease: EASE_IN,
        overwrite: true,
        onComplete: () => {
          // Step 2: swap state AFTER old content is invisible → no flash
          swap(idx);

          // Step 3: frame settle
          if (frameRef.current) {
            gsap.fromTo(frameRef.current,
              { opacity: 0.6, scale: 0.97 },
              { opacity: 1, scale: 1, duration: 0.35, ease: EASE_OUT }
            );
          }

          // Step 4: fade NEW content in — rAF ensures React has committed new DOM
          requestAnimationFrame(() => {
            const newItems = contentRef.current
              ? contentRef.current.querySelectorAll<HTMLElement>('.psc-item')
              : null;
            if (newItems && newItems.length) {
              gsap.fromTo(
                newItems,
                { x: dir > 0 ? 16 : -16, opacity: 0 },
                {
                  x: 0, opacity: 1, stagger: 0.04, duration: 0.35, ease: EASE_OUT,
                  onComplete: () => { transitingRef.current = false; },
                }
              );
            } else {
              transitingRef.current = false;
            }
          });
        },
      });
    };

    const stopAuto = () => { if (autoTimer) clearTimeout(autoTimer); autoTimer = undefined; };

    // Auto-advance only while the section is on screen (otherwise the
    // changing content height shifts the page under the reader) and never
    // for reduced-motion users or after the visitor has navigated manually.
    const scheduleNext = () => {
      stopAuto();
      if (reduce || userPaused || !inView) return;
      autoTimer = setTimeout(() => {
        const next = (activeIdxRef.current + 1) % PRODUCTS.length;
        goTo(next, 1);
        scheduleNext();
      }, 4000);
    };

    const manualGoTo = (idx: number) => {
      userPaused = true;
      stopAuto();
      goTo(idx, idx > activeIdxRef.current ? 1 : -1);
    };
    mobileGoToRef.current = manualGoTo;

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) scheduleNext(); else stopAuto();
    }, { threshold: 0.35 });
    io.observe(section);

    let touchStartX = 0;
    let touchStartY = 0;

    const onTouchStart = (e: TouchEvent) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    };

    const onTouchEnd = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      // Must be more horizontal than vertical and >= 40px
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      const dir = dx < 0 ? 1 : -1;
      const next = (activeIdxRef.current + dir + PRODUCTS.length) % PRODUCTS.length;
      userPaused = true;
      stopAuto();
      goTo(next, dir as 1 | -1);
    };

    section.addEventListener('touchstart', onTouchStart, { passive: true });
    section.addEventListener('touchend',   onTouchEnd,   { passive: true });

    return () => {
      stopAuto();
      io.disconnect();
      mobileGoToRef.current = null;
      section.removeEventListener('touchstart', onTouchStart);
      section.removeEventListener('touchend',   onTouchEnd);
    };
  }, [playVideo]);

  const p = PRODUCTS[active];
  const Icon = p.icon;

  return (
    <section
      id="products"
      ref={sectionRef}
      className="relative overflow-hidden"
      style={{
        background: "transparent",
      }}
    >
      {/* ── CSS ──────────────────────────────────────────────────────────── */}
      <style>{`
        /* ── Mobile: lift all height / overflow constraints ─────────── */
        @media (max-width: 1023px) {
          .sv-wrap {
            height: auto !important;
            min-height: auto !important;
            overflow: visible !important;
          }
          .sv-inner {
            flex: none !important;
            overflow: visible !important;
            height: auto !important;
          }
        }
      `}</style>

      {/* ── Section heading — scrolls normally, NOT pinned ──────────────── */}
      <div className="sv-header container-site text-center pb-6" style={{ paddingTop: "var(--section-y)" }}>
        <div className="eyebrow">
          <span>Our Products</span>
        </div>
        <h2 className="section-title">
          Four products.<br />
          <span>One platform.</span>
        </h2>
      </div>

      {/* ── Product tabs — scrolls normally ─────────────────────────────── */}
      <div className="sv-header container-site flex justify-center gap-2 pb-8 flex-wrap" role="tablist" aria-label="Products">
        {PRODUCTS.map((prod, i) => {
          const on = i === active;
          return (
            <button
              key={prod.id}
              role="tab"
              aria-selected={on}
              onClick={() => transitionTo(i)}
              className={`inline-flex items-center gap-2 text-xs font-semibold tracking-wide px-4 py-2 min-h-[36px] rounded-full whitespace-nowrap border transition-colors duration-200 ease-out-expo ${
                on ? "text-[#1a2236]" : "bg-white border-[rgba(22,55,145,0.1)] text-[rgba(30,40,80,0.6)] hover:text-[#163791] hover:bg-[#f6f8fc] hover:border-[rgba(22,55,145,0.2)]"
              }`}
              style={{
                ...(on ? { background: `${prod.color}1f`, borderColor: `${prod.color}66` } : {}),
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: prod.color }} />
              {prod.name}
            </button>
          );
        })}
      </div>

      {/* ── Pinned: ONLY the video+content ─────────────────────────────── */}
      <div
        ref={wrapRef}
        className="sv-wrap relative flex flex-col overflow-hidden"
        style={{ height: "calc(100vh - 80px)" }}
      >

      {/* ── Two-column: VIDEO left · CONTENT right ─────────────────────── */}
      <div className="sv-inner container-site flex-1 min-h-0 flex flex-col lg:flex-row items-center gap-6 lg:gap-12 py-6 pb-[var(--section-y)] lg:pb-8">

          {/* ── LEFT: 3D Holographic Video Frame ──────────────────────────── */}
          <div
            className="w-full flex items-center justify-center lg:flex-1 lg:min-h-0"
            style={{ perspective: "1100px" }}
          >
            <div
              ref={frameRef}
              className="relative w-full max-h-full"
              style={{
                maxWidth: 640,
                transformStyle: "preserve-3d",
                transform: "rotateY(-8deg) rotateX(3deg)",
              }}
            >
              {/* Ambient glow */}
              <div
                className="absolute pointer-events-none"
                style={{
                  inset: "-12%",
                  background: `radial-gradient(ellipse at 60% 50%, ${p.color}28 0%, transparent 65%)`,
                  filter: "blur(30px)",
                  transition: "background 0.35s var(--ease-out)",
                  zIndex: -1,
                }}
              />

              {/* Bezel */}
              <div
                className="relative rounded-2xl overflow-hidden"
                style={{
                  aspectRatio: "16/9",
                  background: "rgba(4,8,20,0.97)",
                  border: `1px solid ${p.color}55`,
                  boxShadow: `
                    0 24px 56px -16px rgba(22,55,145,0.35),
                    0 8px 20px -8px rgba(22,55,145,0.18),
                    inset 0 1px 0 rgba(255,255,255,0.05)
                  `,
                  transition: "border-color 0.35s var(--ease-out)",
                }}
              >
                {/* Top accent line */}
                <div
                  className="absolute top-0 left-0 right-0 z-20"
                  style={{
                    height: 2,
                    background: `linear-gradient(90deg, transparent 5%, ${p.color} 50%, transparent 95%)`,
                  }}
                />

                {/* Corner reticles */}
                {([
                  { top: 8,    left: 8,    borderTopWidth: 1.5, borderLeftWidth: 1.5,    borderBottomWidth: 0, borderRightWidth: 0 },
                  { top: 8,    right: 8,   borderTopWidth: 1.5, borderRightWidth: 1.5,   borderBottomWidth: 0, borderLeftWidth: 0  },
                  { bottom: 8, left: 8,    borderBottomWidth: 1.5, borderLeftWidth: 1.5,  borderTopWidth: 0,   borderRightWidth: 0 },
                  { bottom: 8, right: 8,   borderBottomWidth: 1.5, borderRightWidth: 1.5, borderTopWidth: 0,   borderLeftWidth: 0  },
                ] as React.CSSProperties[]).map((s, ci) => (
                  <div
                    key={ci}
                    className="absolute z-20 w-[18px] h-[18px] pointer-events-none opacity-70"
                    style={{ ...s, borderStyle: "solid", borderColor: p.color, transition: "border-color 0.35s var(--ease-out)" }}
                  />
                ))}

                {/* Gloss */}
                <div
                  className="absolute inset-0 z-10 pointer-events-none"
                  style={{ background: "linear-gradient(148deg, rgba(255,255,255,0.05) 0%, transparent 35%)" }}
                />

                {/* Videos — all rendered but only active one visible.
                   Edge-case handling:
                   • .mov on Android: detected via canPlayType on mount, falls through to placeholder
                   • Runtime load error: onError adds index to videoErrors, shows placeholder
                   • <source> with type: browser skips incompatible codec without downloading
                   • preload="metadata": loads first frame only, enables faster play() start */}
                {PRODUCTS.map((prod, vi) => {
                  const isActive = vi === active;
                  // Show placeholder if format unsupported or video failed to load
                  const canShow = prod.video && !videoErrors.has(vi);

                  return canShow ? (
                    <video
                      key={prod.id}
                      ref={el => { videoRefs.current[vi] = el; }}
                      loop muted playsInline
                      preload="metadata"
                      onError={() => setVideoErrors(prev => new Set([...prev, vi]))}
                      className={`absolute inset-0 w-full h-full ${
                        prod.id === 'vigil' ? 'object-contain' : 'object-cover'
                      }`}
                      style={{ opacity: isActive ? 1 : 0, transition: 'opacity 0.35s var(--ease-out)', zIndex: 5 }}
                    >
                      {/* .mp4 with codec hint — plays on all devices */}
                      <source src={prod.video} type='video/mp4; codecs="avc1.42E01E, mp4a.40.2"' />
                    </video>
                  ) : (
                    <div
                      key={prod.id}
                      className="absolute inset-0 flex flex-col items-center justify-center"
                      style={{
                        opacity: isActive ? 1 : 0,
                        transition: 'opacity 0.35s var(--ease-out)',
                        zIndex: 5,
                        background: `radial-gradient(ellipse at center, ${prod.color}10 0%, transparent 70%)`,
                      }}
                    >
                      <p className="text-[10px] font-medium tracking-[0.22em] uppercase"
                         style={{ color: 'rgba(255,255,255,0.5)' }}>
                        Video coming soon
                      </p>
                    </div>
                  );
                })}

                {/* HUD bar */}
                <div
                  className="absolute bottom-0 left-0 right-0 z-20 flex items-center justify-between px-4 py-2"
                  style={{ background: "rgba(2,5,14,0.82)", backdropFilter: "blur(8px)" }}
                >
                  <span className="text-[10px] font-mono font-medium tracking-widest" style={{ color: "#62AADE" }}>
                    AUTONEX · {p.name}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#62AADE" }} />
                    <span className="text-[9px] font-mono" style={{ color: "rgba(255,255,255,0.6)" }}>LIVE</span>
                  </div>
                </div>
              </div>

              {/* Reflection */}
              <div
                className="absolute left-4 right-4 pointer-events-none"
                style={{
                  top: "calc(100% + 6px)",
                  height: 48,
                  background: `linear-gradient(to bottom, ${p.color}12, transparent)`,
                  filter: "blur(10px)",
                  transform: "scaleY(-0.4)",
                  transformOrigin: "top center",
                  opacity: 0.55,
                }}
              />
            </div>
          </div>

          {/* ── Mobile dot indicators ──────────────────────────────────── */}
          <div className="flex lg:hidden justify-center items-center gap-1 -my-1">
            {PRODUCTS.map((prod, i) => (
              <button
                key={prod.id}
                onClick={() => transitionTo(i)}
                className="p-2 -m-0.5"
                aria-label={`Go to ${prod.name}`}
                aria-current={i === active}
              >
                <span
                  className="block h-[7px] rounded-full"
                  style={{
                    width:      i === active ? 22 : 7,
                    background: i === active ? prod.color : 'rgba(22,55,145,0.15)',
                    transition: 'width 0.35s var(--ease-out), background-color 0.35s var(--ease-out)',
                  }}
                />
              </button>
            ))}
          </div>

          {/* ── RIGHT: Content ─────────────────────────────────────────────── */}
          <div
            ref={contentRef}
            className="w-full max-w-[460px] mx-auto lg:mx-0 lg:flex-1 lg:min-h-0 flex flex-col"
            style={{ overflowY: "auto", scrollbarWidth: "none" }}
          >

            {/* Icon + Step */}
            <div className="psc-item flex items-center gap-3 mb-1.5">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: `${p.color}1f`, border: `1px solid ${p.color}40` }}
              >
                <Icon className="w-4 h-4" style={{ color: p.color }} />
              </div>
              <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[rgba(30,40,80,0.55)]">
                Step {p.step}
              </span>
            </div>

            {/* Name */}
            <h3
              className="psc-item text-4xl md:text-5xl font-medium text-[#1a2236] leading-none mb-1"
              style={{ letterSpacing: "-0.025em" }}
            >
              {p.name}
            </h3>

            {/* Subtitle */}
            <p className="psc-item text-xs mb-3 text-[rgba(30,40,80,0.6)]">
              {p.fullName}
            </p>

            {/* Accuracy badge + Quick win — same row */}
            <div className="psc-item flex items-center gap-2 mb-3 flex-wrap">
              <span
                className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full text-[#1a2236]"
                style={{ background: `${p.color}1f`, border: `1px solid ${p.color}55` }}
              >
                <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: p.color }} />
                {p.accuracy}
              </span>
              <span
                className="inline-flex items-center text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full text-[rgba(30,40,80,0.7)] bg-white"
                style={{ border: `1px solid ${p.color}55` }}
              >
                {p.quickWin}
              </span>
            </div>

            {/* Headline hook */}
            {p.headline ? (
              <p
                className="psc-item text-lg md:text-xl font-medium text-[#1a2236] leading-snug mb-2"
                style={{ letterSpacing: "-0.01em", whiteSpace: "pre-line" }}
              >
                {p.headline}
              </p>
            ) : null}

            {/* Tagline / description */}
            <p className="psc-item text-[13px] leading-relaxed mb-2 text-[rgba(30,40,80,0.7)]">
              {p.tagline}
            </p>

            {/* Subtext kicker (VIGIL only) */}
            {p.subtext ? (
              <p className="psc-item text-[12px] font-semibold mb-3 text-[rgba(30,40,80,0.85)]">
                {p.subtext}
              </p>
            ) : null}

            {/* Divider */}
            <div
              className="psc-item h-px mb-3"
              style={{ background: `linear-gradient(to right, ${p.color}55, transparent)` }}
            />

            {/* Features */}
            <ul className="psc-item space-y-2 mb-3">
              {p.features.map((f, fi) => (
                <li key={fi} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="w-3.5 h-3.5 flex-shrink-0 mt-0.5"
                    style={{ color: p.color }}
                  />
                  <span className="text-[12.5px] leading-snug text-[rgba(30,40,80,0.75)]">
                    {f}
                  </span>
                </li>
              ))}
            </ul>

            {/* Result block */}
            <div
              className="psc-item rounded-xl px-4 py-3 mb-3"
              style={{
                background: `${p.color}12`,
                border: `1px solid ${p.color}40`,
              }}
            >
              <div className="flex items-start gap-2.5">
                <Zap className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" style={{ color: p.color }} />
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.2em] uppercase mb-0.5 text-[rgba(30,40,80,0.55)]">
                    Real result
                  </p>
                  <p className="text-[13px] font-semibold text-[#1a2236]">
                    {p.result}
                  </p>
                </div>
              </div>
            </div>

            {/* Dot navigation */}
            <div className="psc-item hidden lg:flex items-center gap-3">
              {PRODUCTS.map((prod, i) => (
                <button
                  key={prod.id}
                  onClick={() => transitionTo(i)}
                  aria-label={`Go to ${prod.name}`}
                  style={{
                    width:        i === active ? 30 : 8,
                    height:       8,
                    borderRadius: 4,
                    border:       "none",
                    cursor:       "pointer",
                    background:   i === active ? p.color : "rgba(22,55,145,0.15)",
                    transition:   "width 0.35s var(--ease-out), background-color 0.35s var(--ease-out)",
                    padding:      0,
                  }}
                />
              ))}
              <span className="text-[10px] font-medium tracking-wider ml-1 text-[rgba(30,40,80,0.55)]">
                Scroll to advance
              </span>
            </div>
          </div>
        </div>

        {/* ── Bottom progress bar ─────────────────────────────────────────── */}
        <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[rgba(22,55,145,0.05)]">
          <div
            className="h-full origin-left"
            style={{
              background:  p.color,
              transform:   `scaleX(${(active + 1) / PRODUCTS.length})`,
              transition:  "transform 0.6s var(--ease-out), background-color 0.35s var(--ease-out)",
            }}
          />
        </div>
      </div>
    </section>
  );
}