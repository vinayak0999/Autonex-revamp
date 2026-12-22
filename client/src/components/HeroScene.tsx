// Hero option 1 — "Cinematic": our own site footage fills the first screen,
// crossfading clip to clip, with the approved copy in white on a navy grade.
// Playback rules: at most 2 <video> in the DOM (current + the one fading out),
// only the current one plays; everything pauses off-screen / tab hidden /
// on the visitor's pause. Reduced motion: a single still poster, no rotation.
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Pause, Play, Users } from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;
const SHOT_MS = 6500;
const FADE_MS = 700;

type Clip = {
  key: string;
  label: string;
  place: string;
  /** object-position on wide screens / on phones (portrait crop) */
  pos: string;
  posMobile: string;
  /** light colour grade only (no sharpening) */
  filter: string;
  /** extra crop to push burned-in captions / timestamps out of frame */
  zoom?: number;
  origin?: string;
};

const CLIPS: Clip[] = [
  { key: "hq-warehouse", label: "Idle tracking", place: "Warehouse", pos: "68% 50%", posMobile: "66% 50%", filter: "contrast(1.07) saturate(0.92)" },
  { key: "hq-fire", label: "Fire detection", place: "Plant floor", pos: "50% 55%", posMobile: "42% 50%", filter: "contrast(1.07) saturate(0.92)" },
  { key: "hq-paving", label: "Helmet check", place: "Construction site", pos: "62% 50%", posMobile: "56% 50%", filter: "contrast(1.07) saturate(0.92)" },
  { key: "hq-board", label: "Board count", place: "Board line", pos: "55% 55%", posMobile: "50% 50%", filter: "saturate(0.72) brightness(0.96)" },
];

const N = CLIPS.length;

export default function HeroScene() {
  const reduced = !!useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const videos = useRef<Record<string, HTMLVideoElement | null>>({});

  const [cur, setCur] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [userPaused, setUserPaused] = useState(false);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches,
  );
  // Data saver / very slow connection: show still frames only, no video downloads
  const [lite] = useState(() => {
    if (typeof navigator === "undefined") return false;
    const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    return !!c && (c.saveData === true || /(^|-)2g$/.test(c.effectiveType ?? ""));
  });

  const running = !reduced && !lite && inView && tabVisible && !userPaused;

  // Off-screen + tab visibility + breakpoint.
  useEffect(() => {
    const el = sectionRef.current;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.05 });
    if (el) io.observe(el);
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    const mq = window.matchMedia("(max-width: 767px)");
    const onMq = () => setIsMobile(mq.matches);
    onMq();
    mq.addEventListener?.("change", onMq);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      mq.removeEventListener?.("change", onMq);
    };
  }, []);

  // Play only the current clip; let the outgoing one finish its fade, then drop it.
  useEffect(() => {
    if (reduced) return;
    const v = videos.current[CLIPS[cur].key];
    if (v) {
      if (running) v.play()?.catch(() => {});
      else v.pause();
    }
    if (prev === null) return;
    const t = window.setTimeout(() => setPrev(null), FADE_MS + 100);
    return () => window.clearTimeout(t);
  }, [cur, prev, running, reduced]);

  const goTo = (i: number) => {
    if (i === cur) return;
    setPrev(cur);
    setCur(i);
  };
  const advance = () => goTo((cur + 1) % N);

  const rise = (delay: number) =>
    reduced
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.3 } }
      : {
          initial: { opacity: 0, y: 22 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, ease: EASE, delay },
        };

  const shot = CLIPS[cur];

  return (
    <section
      ref={sectionRef}
      id="home"
      aria-label="Autonex AI"
      className="relative w-full bg-white px-3 pb-3 pt-[76px] sm:px-5 sm:pb-5 md:pt-[92px] lg:px-8"
    >
      {/* Inset rounded video card (Encord-style): white margins, soft-focus footage, centred copy */}
      <div
        className="relative isolate mx-auto w-full max-w-[1680px] overflow-hidden rounded-[20px] bg-[#05070c] text-white sm:rounded-[28px]"
        style={{ height: "calc(100svh - 92px - 20px)", minHeight: 560, maxHeight: 960 }}
      >
      {/* ── Footage ─────────────────────────────────────────────── */}
      <div
        className="absolute inset-0 -z-10"
        aria-hidden="true"
        style={{ filter: "blur(2.5px) saturate(1.05)", transform: "scale(1.05)" }}
      >
        {CLIPS.map((c, i) => {
          const isCur = i === cur;
          const isPrev = i === prev;
          // keep the next clip mounted (hidden) so it is buffered before its turn — no black gap
          const isNext = i === (cur + 1) % N;
          if (!isCur && !isPrev && !isNext) return null;
          const media: React.CSSProperties = {
            objectPosition: isMobile ? c.posMobile : c.pos,
            filter: c.filter,
            transform: c.zoom ? `scale(${c.zoom})` : undefined,
            transformOrigin: c.origin,
          };
          return (
            <div
              key={c.key}
              className="absolute inset-0"
              style={{
                // true crossfade: outgoing stays fully visible underneath while the new clip blends in on top
                opacity: isCur || isPrev ? 1 : 0,
                zIndex: isCur ? 2 : isPrev ? 1 : 0,
                transition: isCur && !reduced ? `opacity ${FADE_MS}ms cubic-bezier(0.4,0,0.2,1)` : "none",
              }}
            >
              <div
                className="absolute inset-0"
                style={{
                  transform: isCur && running ? "scale(1)" : "scale(1.03)",
                  transition: reduced ? undefined : `transform ${SHOT_MS + FADE_MS}ms linear`,
                }}
              >
                <img
                  src={`/assets/hero/${c.key}${isMobile ? "-m" : ""}.jpg`}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover"
                  style={media}
                  decoding="async"
                  {...(i === 0 ? { fetchpriority: "high" } : {})}
                />
                {!reduced && !lite && (
                  <video
                    ref={(el) => (videos.current[c.key] = el)}
                    className="absolute inset-0 h-full w-full object-cover"
                    style={media}
                    src={`/assets/hero/${c.key}${isMobile ? "-m" : ""}.mp4`}
                    poster={`/assets/hero/${c.key}${isMobile ? "-m" : ""}.jpg`}
                    muted
                    loop
                    playsInline
                    autoPlay={isCur && running}
                    disablePictureInPicture
                    preload={isCur || isNext ? "auto" : "none"}
                  />
                )}
              </div>
            </div>
          );
        })}

        {/* Soft spotlight behind the copy so the text stands out */}
        <div
          className="absolute inset-0 z-[11]"
          style={{ background: "radial-gradient(52% 42% at 50% 47%, rgba(5,7,12,0.58) 0%, rgba(5,7,12,0.28) 55%, rgba(5,7,12,0) 80%)" }}
        />
        {/* Navy grade */}
        <div
          className="absolute inset-0 z-10 hidden md:block"
          style={{
            background:
              "radial-gradient(120% 95% at 50% 48%, rgba(6,9,15,0.46) 0%, rgba(6,9,15,0.60) 60%, rgba(6,9,15,0.78) 100%)",
          }}
        />
        <div
          className="absolute inset-0 z-10 md:hidden"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,9,15,0.62) 0%, rgba(6,9,15,0.56) 45%, rgba(6,9,15,0.74) 100%)",
          }}
        />
        {/* top shade under the header + bottom grounding */}
        <div
          className="absolute inset-x-0 bottom-0 z-10 h-[38%]"
          style={{ background: "linear-gradient(0deg, rgba(6,9,15,0.70), rgba(6,9,15,0))" }}
        />
      </div>

      {/* ── Copy ─────────────────────────────────────────────────── */}
      <div className="relative z-[2] flex h-full flex-col px-5 pb-20 sm:px-10 sm:pb-24">
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <div className="mx-auto flex max-w-[60rem] flex-col items-center">
            <motion.div
              {...rise(0)}
              className="mb-5 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] sm:mb-7 sm:px-4 sm:text-xs sm:tracking-[0.16em]"
              style={{
                background: "rgba(255,255,255,0.10)",
                border: "1px solid rgba(255,255,255,0.22)",
                color: "rgba(255,255,255,0.92)",
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",
              }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: "#8cc3ec" }} aria-hidden="true" />
              Bringing AI to Indian factories
            </motion.div>

            <h1
              aria-label="AI PRODUCTS FOR INDIAN FACTORIES"
              className="font-title mb-5 font-medium sm:mb-7"
              style={{
                fontSize: "clamp(2.375rem, 0.9rem + 5vw, 5.5rem)",
                lineHeight: 1.02,
                letterSpacing: "-0.035em",
                textShadow: "0 2px 6px rgba(4,8,24,0.35), 0 8px 40px rgba(4,8,24,0.55)",
              }}
            >
              <motion.span aria-hidden="true" {...rise(0.08)} className="mx-auto block text-white md:w-max md:whitespace-nowrap">
                AI PRODUCTS
              </motion.span>
              <motion.span
                aria-hidden="true"
                {...rise(0.16)}
                className="mx-auto block pb-[0.06em] md:w-max md:whitespace-nowrap"
                style={{
                  backgroundImage: "linear-gradient(90deg, #ffffff 0%, #cfe6f8 55%, #9fcdf0 100%)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  color: "#8cc3ec",
                  textShadow: "none",
                  filter: "drop-shadow(0 2px 4px rgba(4,8,24,0.35)) drop-shadow(0 8px 28px rgba(4,8,24,0.5))",
                }}
              >
                FOR INDIAN FACTORIES
              </motion.span>
            </h1>

            <motion.p
              {...rise(0.24)}
              className="mx-auto mb-8 max-w-[40rem] text-base leading-[1.6] [text-wrap:balance] sm:mb-10 sm:text-xl"
              style={{ color: "rgba(255,255,255,0.94)", textShadow: "0 1px 18px rgba(4,8,24,0.6)" }}
            >
              Deep-tech products that turn your existing CCTV into a real-time intelligence layer for safety,
              productivity and dispatch. No new floor hardware.
            </motion.p>

            <motion.div {...rise(0.32)} className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center sm:justify-center sm:gap-4">
              <a
                id="hero-cta-primary"
                href="/contact"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-7 text-[15px] font-semibold text-[#163791] shadow-[0_8px_28px_rgba(6,9,15,0.35)] transition-[transform,background-color] duration-200 hover:-translate-y-px hover:bg-[#eef4fc] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-w-[12rem]"
              >
                Talk to Us
                <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </a>
              <a
                id="hero-cta-secondary"
                href="/contact"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/55 px-7 text-[15px] font-semibold text-white transition-colors duration-200 hover:border-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-w-[12rem]"
                style={{ backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" }}
              >
                <Users aria-hidden="true" className="h-4 w-4" />
                Join as a Partner
              </a>
            </motion.div>

            <motion.div
              {...rise(0.4)}
              className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs font-medium tracking-wide sm:mt-8 sm:text-sm"
              style={{ color: "rgba(255,255,255,0.66)" }}
            >
              <span>IIT Bombay Founders</span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-white/40" />
              <span>Patent-Published Technology</span>
            </motion.div>
          </div>
        </div>
        {/* ── Shot caption + progress ─────────────────────────────── */}
        <motion.div {...rise(0.5)} className="absolute bottom-4 left-4 right-4 z-[3] sm:bottom-6 sm:left-6 sm:right-auto">
          <div className="flex items-center">
            <div
              className="inline-flex max-w-full items-center gap-3 rounded-full py-1.5 pl-1.5 pr-4"
              style={{
                background: "rgba(6,9,15,0.55)",
                border: "1px solid rgba(255,255,255,0.14)",
                backdropFilter: "blur(10px)",
                WebkitBackdropFilter: "blur(10px)",
              }}
            >
              {!reduced && (
                <button
                  type="button"
                  onClick={() => setUserPaused((p) => !p)}
                  aria-pressed={userPaused}
                  aria-label={userPaused ? "Play footage" : "Pause footage"}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {userPaused ? <Play aria-hidden="true" className="h-3 w-3" /> : <Pause aria-hidden="true" className="h-3 w-3" />}
                </button>
              )}
              <span aria-live="polite" className="min-w-0 truncate text-[12.5px] font-medium sm:text-[13px]">
                <span className="text-white">{shot.label}</span>
                <span className="mx-1.5 text-white/40">·</span>
                <span className="text-white/65">{shot.place}</span>
              </span>
              {!reduced && (
                <span className="ml-1 hidden shrink-0 items-center gap-1.5 sm:flex" role="group" aria-label="Choose shot">
                  {CLIPS.map((c, i) => (
                    <button
                      key={c.key}
                      type="button"
                      onClick={() => goTo(i)}
                      aria-label={`${c.label} · ${c.place}`}
                      aria-current={i === cur ? "true" : undefined}
                      className="group relative flex h-5 w-7 items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                    >
                      <span className="relative block h-[2px] w-full overflow-hidden rounded-full bg-white/25 group-hover:bg-white/40">
                        <span
                          key={i === cur ? `on-${cur}` : `off-${i}`}
                          className="absolute inset-y-0 left-0 rounded-full bg-white"
                          style={
                            i === cur
                              ? {
                                  width: "100%",
                                  transformOrigin: "left",
                                  animation: `cine-bar ${SHOT_MS}ms linear forwards`,
                                  animationPlayState: running ? "running" : "paused",
                                }
                              : { width: i < cur ? "100%" : "0%", opacity: i < cur ? 0.55 : 1 }
                          }
                          onAnimationEnd={i === cur ? advance : undefined}
                        />
                      </span>
                    </button>
                  ))}
                </span>
              )}
            </div>
          </div>
          {/* phones: thin segmented bars under the chip */}
          {!reduced && (
            <div className="mt-2.5 sm:hidden" aria-hidden="true">
              <div className="flex max-w-[15rem] gap-1.5 pl-1">
                {CLIPS.map((c, i) => (
                  <span key={c.key} className="relative block h-[2px] flex-1 overflow-hidden rounded-full bg-white/25">
                    <span
                      key={i === cur ? `m-on-${cur}` : `m-off-${i}`}
                      className="absolute inset-y-0 left-0 w-full rounded-full bg-white"
                      style={
                        i === cur
                          ? {
                              transformOrigin: "left",
                              animation: `cine-bar ${SHOT_MS}ms linear forwards`,
                              animationPlayState: running ? "running" : "paused",
                            }
                          : { transform: i < cur ? "scaleX(1)" : "scaleX(0)", opacity: i < cur ? 0.55 : 1 }
                      }
                      onAnimationEnd={i === cur ? advance : undefined}
                    />
                  </span>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      <style>{`
        @keyframes cine-bar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
      `}</style>
      </div>
    </section>
  );
}
