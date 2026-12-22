// Home hero — approved copy on the left, a V.I.G.I.L "camera wall" of our
// own site footage on the right (below the copy on mobile).
// Layout + tile placement live in index.css (.hero-*).
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Pause, Play, Users } from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;

type Tone = "alert" | "check";

type Clip = {
  key: string;
  place: string;
  label: string;
  tone: Tone;
  /** object-position for the footage */
  position?: string;
  /** extra crop (scale) + its origin, to frame the useful part */
  zoom?: number;
  origin?: string;
  /** subtle desaturation for very saturated footage */
  filter?: string;
  /** shown on phones (others are desktop-only) */
  mobile: boolean;
};

// DOM order = visual reading order (top-left to bottom-right), so the
// CSS counter numbers the CAMs correctly at every breakpoint.
const CLIPS: Clip[] = [
  { key: "site", place: "Construction site", label: "PPE check", tone: "check", position: "56% 55%", mobile: true },
  { key: "night", place: "Night shift", label: "Helmet check", tone: "check", position: "0% 100%", zoom: 1.28, origin: "4% 100%", mobile: false },
  { key: "helmet", place: "Shop floor", label: "No-helmet alert", tone: "alert", position: "60% 45%", mobile: true },
  { key: "fire", place: "Plant floor", label: "Fire detection", tone: "alert", position: "62% 55%", mobile: true },
  { key: "board", place: "Board line", label: "Board count", tone: "check", position: "50% 60%", filter: "saturate(0.72) brightness(0.96)", mobile: true },
  { key: "bundle", place: "Packing line", label: "Bundle check", tone: "check", position: "58% 50%", mobile: false },
];

const DOT: Record<Tone, string> = { alert: "#e5484d", check: "#2F5FB3" };

/* ── Playback manager ─────────────────────────────────────────────────────
   One IntersectionObserver for every tile. The big site feed (index 0) is
   pinned; the rest share the remaining decode slots and rotate every few
   seconds so no feed stays frozen for long. Budget: 4 decoding on desktop,
   2 on phones. Everything pauses when the wall is off-screen, the tab is
   hidden, or the visitor presses pause. Reduced motion: no <video> at all. */
const ROTATE_MS = 5200;

function useCameraWall(reduced: boolean, paused: boolean) {
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const [focus, setFocus] = useState<number | null>(null);

  useEffect(() => {
    if (reduced) return;
    const visible = new Set<number>();
    const desktop = window.matchMedia("(min-width: 1024px)");
    let tick = 0;

    const sync = (advance = false) => {
      const max = desktop.matches ? 4 : 2;
      const on = Array.from(visible).sort((a, b) => a - b);
      const pinned = on.includes(0) ? [0] : [];
      const rest = on.filter((i) => i !== 0);
      const slots = max - pinned.length;
      let allowed = pinned;
      if (rest.length) {
        const start = tick % rest.length;
        const rotated = [...rest.slice(start), ...rest.slice(0, start)];
        allowed = [...pinned, ...rotated.slice(0, slots)];
      }
      const active = !paused && !document.hidden;
      videos.current.forEach((v, i) => {
        if (!v) return;
        if (active && allowed.includes(i)) {
          if (v.paused) v.play()?.catch(() => {});
        } else if (!v.paused) {
          v.pause();
        }
      });
      // The feed that just came on gets the focus ring.
      if (!active || !allowed.length) setFocus(null);
      else if (advance && rest.length > slots) setFocus(allowed[allowed.length - 1]);
      else if (advance) setFocus(allowed[(tick % allowed.length)]);
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const i = Number((e.target as HTMLElement).dataset.idx);
          if (e.isIntersecting) visible.add(i);
          else visible.delete(i);
        });
        sync();
      },
      { threshold: 0.2 },
    );
    videos.current.forEach((v) => v && io.observe(v));

    const timer = window.setInterval(() => {
      if (paused || document.hidden || !visible.size) return;
      tick += 1;
      sync(true);
    }, ROTATE_MS);

    const onVis = () => sync();
    const onMq = () => sync();
    document.addEventListener("visibilitychange", onVis);
    desktop.addEventListener?.("change", onMq);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVis);
      desktop.removeEventListener?.("change", onMq);
    };
  }, [reduced, paused]);

  return { videos, focus };
}

export default function HeroScene() {
  const reduced = !!useReducedMotion();
  const [paused, setPaused] = useState(false);
  const { videos, focus } = useCameraWall(reduced, paused);
  const [playing, setPlaying] = useState<Record<string, boolean>>({});

  const rise = (delay: number) =>
    reduced
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.3 } }
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, ease: EASE, delay },
        };

  return (
    <section id="home" className="hero-section">
      <div className="container-wide w-full">
        <div className="hero-grid">
          {/* ── Copy ─────────────────────────────────────────────── */}
          <div className="max-w-[40rem]">
            <motion.div {...rise(0)} className="eyebrow mb-5 sm:mb-7 tracking-[0.12em] sm:tracking-[0.16em]">
              <span>Bringing AI to Indian factories</span>
            </motion.div>

            <h1 aria-label="AI PRODUCTS FOR INDIAN FACTORIES" className="hero-title mb-4 sm:mb-6">
              <motion.span aria-hidden="true" {...rise(0.08)}>
                AI PRODUCTS
              </motion.span>
              <motion.span aria-hidden="true" {...rise(0.16)} className="text-gradient-brand pb-[0.06em]">
                FOR INDIAN FACTORIES
              </motion.span>
            </h1>

            <motion.p
              {...rise(0.24)}
              className="text-base sm:text-lg leading-[1.65] mb-6 sm:mb-9 max-w-[29.5rem] [text-wrap:pretty]"
              style={{ color: "rgba(26,34,54,0.72)" }}
            >
              Deep-tech products that turn your existing CCTV into a real-time intelligence layer for safety,
              productivity and dispatch. No new floor hardware.
            </motion.p>

            <motion.div {...rise(0.32)} className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center">
              <a id="hero-cta-primary" href="/contact" className="btn-primary group w-full sm:w-auto sm:min-w-[12rem]">
                Talk to Us
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </a>
              <a id="hero-cta-secondary" href="/contact" className="btn-secondary w-full sm:w-auto sm:min-w-[12rem]">
                <Users aria-hidden="true" className="h-4 w-4" />
                Join as a Partner
              </a>
            </motion.div>

            <motion.div
              {...rise(0.4)}
              className="mt-6 sm:mt-9 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm font-medium tracking-wide"
              style={{ color: "rgba(26,34,54,0.56)" }}
            >
              <span>IIT Bombay Founders</span>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[rgba(22,55,145,0.30)]" />
              <span>Patent-Published Technology</span>
            </motion.div>
          </div>

          {/* ── V.I.G.I.L camera wall ────────────────────────────── */}
          <motion.div
            {...rise(0.12)}
            role="group"
            aria-label="V.I.G.I.L running on existing factory cameras"
            className="hero-panel w-full"
          >
            <div className="flex items-center justify-between gap-3 px-1.5 pt-0.5 pb-2 sm:px-2 sm:pb-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="font-title text-[13px] font-semibold tracking-[0.06em]" style={{ color: "#8cc3ec" }}>
                  V.I.G.I.L
                </span>
                <span className="h-3 w-px shrink-0" style={{ background: "rgba(255,255,255,0.18)" }} aria-hidden="true" />
                <span className="truncate text-[12.5px] font-medium" style={{ color: "rgba(255,255,255,0.62)" }}>
                  On your existing CCTV
                </span>
              </div>
              {!reduced && (
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-pressed={paused}
                  aria-label={paused ? "Play footage" : "Pause footage"}
                  className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-semibold transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#62AADE]"
                  style={{ background: "rgba(255,255,255,0.08)", color: "#ffffff" }}
                >
                  {paused ? <Play aria-hidden="true" className="h-3 w-3" /> : <Pause aria-hidden="true" className="h-3 w-3" />}
                  <span>{paused ? "Play" : "Pause"}</span>
                </button>
              )}
            </div>

            <div className="hero-wall">
              {CLIPS.map((c, i) => {
                const media = {
                  objectPosition: c.position,
                  transform: c.zoom ? `scale(${c.zoom})` : undefined,
                  transformOrigin: c.origin,
                  filter: c.filter,
                };
                return (
                  <motion.figure
                    key={c.key}
                    data-tile={c.key}
                    data-focus={focus === i ? "true" : undefined}
                    className="hero-tile"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: EASE, delay: reduced ? 0 : 0.24 + i * 0.06 }}
                  >
                    <img
                      src={`/assets/hero/${c.key}.jpg`}
                      alt=""
                      aria-hidden="true"
                      className="hero-media"
                      style={{ ...media, opacity: playing[c.key] && !reduced ? 0 : 1, transition: "opacity 400ms ease" }}
                      loading={i === 0 ? "eager" : "lazy"}
                      decoding="async"
                      {...(i === 0 ? { fetchpriority: "high" } : {})}
                    />
                    {!reduced && (
                      <video
                        ref={(el) => (videos.current[i] = el)}
                        data-idx={i}
                        className="hero-media"
                        style={{ ...media, zIndex: -1 }}
                        src={`/assets/hero/${c.key}.mp4`}
                        poster={`/assets/hero/${c.key}.jpg`}
                        muted
                        loop
                        playsInline
                        disablePictureInPicture
                        preload={i === 0 ? "auto" : "none"}
                        aria-hidden="true"
                        tabIndex={-1}
                        onPlaying={() => setPlaying((s) => (s[c.key] ? s : { ...s, [c.key]: true }))}
                      />
                    )}
                    {/* soft scrim so the chips stay legible on bright footage */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(10,16,32,0.34) 0%, rgba(10,16,32,0) 30%, rgba(10,16,32,0) 64%, rgba(10,16,32,0.40) 100%)",
                      }}
                    />
                    <span
                      className="pointer-events-none absolute left-2 top-2 inline-flex max-w-[calc(100%-1rem)] items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-[3px] text-[10.5px] font-medium text-white sm:left-2.5 sm:top-2.5"
                      style={{ background: "rgba(10,16,32,0.58)", backdropFilter: "blur(6px)" }}
                    >
                      <span className="hero-cam" aria-hidden="true" />
                      <span className="truncate">{c.place}</span>
                    </span>
                    <figcaption
                      className="hero-label pointer-events-none absolute bottom-2 left-2 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold leading-none sm:bottom-2.5 sm:left-2.5 sm:text-[12px]"
                      style={{ color: "#1a2236", boxShadow: "0 2px 8px rgba(10,16,32,0.18)" }}
                    >
                      <i className="h-1.5 w-1.5 rounded-full not-italic" style={{ background: DOT[c.tone] }} aria-hidden="true" />
                      {c.label}
                    </figcaption>
                  </motion.figure>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
