import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { motion, AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import {
  ShieldCheck,
  MapPin,
  GitBranch,
  ArrowRight,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Gauge,
  Package,
  ScanLine,
  Monitor,
} from "lucide-react";

/* ─── Product data ───────────────────────────────────────────────── */
const products = [
  {
    id: "vigil",
    icon: ShieldCheck,
    name: "V.I.G.I.L",
    fullName: "Visual Intelligence Grid for Industries & Logistics",
    tagline: "See → Decide → Act. Real-time AI on the CCTV you already have.",
    description:
      "V.I.G.I.L is your virtual safety officer that never blinks. It reads your existing CCTV 24/7, checks every zone against its rules, alerts workers on floor speakers and WhatsApp, stops the line automatically when it must, and keeps an audit trail of every event. Runs on a closed network, footage stays on site.",
    detections: [
      "Safety & PPE: helmets, vests, gloves, harness at height, no helmet near crane",
      "Fire, smoke & hot work: early flame, welding sparks, missing fire watch or extinguisher",
      "Zones & access: restricted-zone intrusion, blocked passageways, face recognition, visitors",
      "Vehicles & logistics: number plates, entry/exit, no-parking zones, loading & unloading",
      "Production & quality: bundle/box count, colour mismatch, cycle time, machine idle",
      "Plant & assets: reads machine screens and pressure gauges, camera tamper, SOP compliance",
    ],
    setup: "First use case live in 7 days",
    cost: "No new floor hardware · footage stays on site",
    result: "50% fewer incidents in month one · 99%+ detection accuracy",
    caseStudy:
      "Client needed safety violations caught only inside active crane operating zones. We fine-tuned the model on 2 weeks of site footage and configured zone-specific detection. Result: 99%+ accuracy, 50% fewer incidents in month one, every flag logged with photo and timestamp.",
    industry: "Energy Sector",
    images: [
      "/assets/products/vigil/img_1.jpeg",
      "/assets/products/vigil/img_2.jpeg",
      "/assets/products/vigil/img_3.jpeg",
    ],
  },
  {
    id: "wil",
    icon: MapPin,
    name: "WIL",
    fullName: "Warehouse Intelligence & Logistics",
    tagline: "Navigation Maps for your warehouse. Find any item in seconds.",
    description:
      "WIL gives every item in your warehouse a precise, live location — accurate to 5cm. Forklifts navigate turn-by-turn to the item. Workers search on mobile and go straight there. No more roaming, no more guessing.",
    detections: [
      "5cm item location accuracy across any warehouse size",
      "Turn-by-turn directions to any item on a screen in the forklift",
      "Auto-links item weight via camera — no manual entry",
      "1-week ERP integration: SAP, Oracle, Tally, or standalone",
      "Works across shifts and teams with no retraining",
      "Cycle counts done on mobile — results immediate",
    ],
    setup: "First use case live in 3 weeks",
    cost: "One-time setup + low AMC",
    result: "Up to 70% faster stock retrieval in month one",
    caseStudy:
      "100,000+ heavy raw materials across 20,000 sq ft+ multi-aisle warehouse. Stock audits took 2–3 days monthly. After WIL: retrieval in seconds, forklift idle time down 40%.",
    industry: "Packaging Industry",
    images: [
      "/assets/products/wil/warehouse.jpeg",
      "/assets/products/wil/forklift-ai-system.jpeg",
      "/assets/products/wil/side-view.jpeg",
      "/assets/products/wil/forklift-ai-system-3.jpeg",
    ],
  },
  {
    id: "digital-twin",
    icon: GitBranch,
    name: "Digital Twin",
    fullName: "Virtual replica of your factory — finds hidden capacity",
    tagline: "Test hundreds of scenarios in minutes. Find what's costing you throughput.",
    description:
      "Digital Twin builds a live virtual replica of your shop floor. It runs hundreds of production scenarios in minutes — identifying bottlenecks, WIP buildup, and missed throughput — and tells you exactly what to change.",
    detections: [
      "Mirror: precise virtual model built from machine data and flow",
      "Simulate: test hundreds of scenarios in minutes, not weeks",
      "Score: measure throughput, WIP, and bottlenecks for each scenario",
      "Recommend: 'Do X → +12% output, –18% WIP' — one click to approve",
      "Patent-published simulation algorithm — IIT Bombay",
      "Live-connected to your shop floor in real time",
    ],
    setup: "POC in 6–8 weeks",
    cost: "Zero capex — no new machines",
    result: "+4% daily throughput — delivered at leading automotive OEMs",
    caseStudy:
      "Automotive OEM wanted to increase throughput without new capex. Digital Twin identified three bottlenecks invisible to the production team. Result: +4% daily throughput, zero new equipment.",
    industry: "Automotive OEM",
    images: [
      "/assets/products/digital-twin/img_1.png",
      "/assets/products/digital-twin/img_2.png",
      "/assets/products/digital-twin/img_3.png",
      "/assets/products/digital-twin/img_4.png",
    ],
  },
];

/* ─── VIGIL detection clips ─────────────────────────────────────── */
const vigilClips = [
  { id: "helmet",       title: "Helmet Detection",            desc: "Every worker in frame checked for a helmet near heavy machinery. Violation flagged the instant it happens." },
  { id: "fire",         title: "Fire Detection",              desc: "Early flame flagged straight from camera footage, even amid sparks, glare and steam. Alert escalates as fire spreads." },
  { id: "extinguisher", title: "No Fire Extinguisher Present", desc: "Designated mount points checked continuously. An empty mount is flagged before it is needed." },
  { id: "passageway",   title: "Passageway Blocked",          desc: "Aisles and emergency passageways checked against a clear baseline. Stock or debris in the way is flagged." },
  { id: "gloves",       title: "Safety Gloves Detection",     desc: "Glove compliance checked at the workstation during manual handling. Missing gloves raise an instant alert." },
  { id: "vest",         title: "Safety Vest Detection",       desc: "High-visibility vest compliance across the monitored zone, without manual patrolling." },
  { id: "gauge",        title: "Pressure Gauge Monitoring",   desc: "The gauge dial is read from the camera feed. Out-of-range readings are flagged before they become failures." },
  { id: "parking",      title: "No Parking Zone",             desc: "Marked no-parking zones watched round the clock. A vehicle stopping in the zone is flagged right away." },
  { id: "welding",      title: "Welding Spark Detection",     desc: "Welding sparks tracked live from the camera feed. Sparks spraying beyond the work zone raise an instant alert." },
];

/* Per-clip poster/video framing for non-16:9 sources (gauge is portrait). */
const clipFraming: Record<string, string> = {
  gauge: "50% 68%",
};

/* Baked-in pillarbox bars / top caption strips in the source: zoom past them so
   no black bars show. Top-strip clips zoom from the bottom edge so only the top
   (the dark strip) is pushed out of frame. */
const clipZoom: Record<string, number> = {
  fire: 1.61,
  passageway: 1.05,
  gloves: 1.08,
  vest: 1.08,
};
const clipOrigin: Record<string, string> = {
  passageway: "50% 100%",
  gloves: "50% 100%",
  vest: "50% 100%",
};

/* ERP screen recordings carry black pillar bars, a dark app sidebar and a fade
   to black along the bottom. Each one is cropped to its light content area
   (fractions of the source: left x, top y, visible width w; source aspect a)
   and shown in a 16:9 frame so the screenshot fills it edge to edge. */
type Crop = { x: number; y: number; w: number; a: number };
const ERP_APP: Omit<Crop, "a"> = { x: 0.165, y: 0.008, w: 0.815 };
const galleryCrops: Record<string, Crop> = {
  "/assets/products/erp/img_1.png": { x: 0.14, y: 0.005, w: 0.72, a: 3020 / 1496 },
  "/assets/products/erp/img_2.png": { ...ERP_APP, a: 3020 / 1684 },
  "/assets/products/erp/img_3.png": { ...ERP_APP, a: 3020 / 1684 },
  "/assets/products/erp/img_4.png": { ...ERP_APP, a: 3020 / 1684 },
};
/* Products whose gallery is screen recordings (16:9 frame instead of 4:3). */
const screenGallery: Record<string, boolean> = { "ai-erp": true };

/* Absolute positioning that shows exactly the crop region inside a 16:9 box. */
function cropStyle(c: Crop): CSSProperties {
  const frameAspect = 16 / 9;
  return {
    position: "absolute",
    width: `${100 / c.w}%`,
    height: "auto",
    maxWidth: "none",
    left: `${(-c.x / c.w) * 100}%`,
    top: `${-c.y * (frameAspect / (c.w * c.a)) * 100}%`,
  };
}

const EASE = [0.16, 1, 0.3, 1] as const;

/* ─── Strict surface system (explicit so it holds regardless of shared tokens) ─── */
const NAVY = "#163791";
const INK = "#1a2236";
const BODY = "rgba(26,34,54,0.72)";
const MUTED = "rgba(26,34,54,0.56)";
/* L1 card */
const L1 =
  "bg-white border border-[rgba(22,55,145,0.10)] rounded-[20px] shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(22,55,145,0.06)]";
const L1_HOVER =
  "transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-[rgba(22,55,145,0.20)] hover:shadow-[0_2px_4px_rgba(16,24,40,0.05),0_14px_32px_rgba(22,55,145,0.10)]";
/* L2 inset panel */
const L2 = "bg-[#f5f7fb] border border-[rgba(22,55,145,0.08)] rounded-[14px]";
/* Chip */
const CHIP = "bg-[#eef3fb] border border-[rgba(22,55,145,0.12)] rounded-full";

/* Plays only while on screen; never autoplays under reduced motion. */
function ClipVideo({ id, title }: { id: string; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const v = ref.current;
    if (!v || reduce) return;
    v.muted = true;
    if (typeof IntersectionObserver === "undefined") {
      v.play().catch(() => {});
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduce]);

  const zoom = clipZoom[id];
  return (
    <div className="relative aspect-video overflow-hidden bg-[#f5f7fb]">
    <video
      ref={ref}
      src={`/assets/products/vigil/clips/${id}.mp4`}
      poster={`/assets/products/vigil/clips/${id}.jpg`}
      className="block w-full h-full object-cover"
      style={{
        objectPosition: clipFraming[id] ?? "50% 50%",
        transform: zoom ? `scale(${zoom})` : undefined,
        transformOrigin: clipOrigin[id] ?? "50% 50%",
      }}
      muted
      loop
      playsInline
      controls={!!reduce}
      preload="none"
      aria-label={`${title} demo clip`}
    />
    </div>
  );
}

/* ─── VIGIL for corrugated packaging (from the Corrugated Industries deck) ── */
const corrugatedModules = [
  {
    icon: Gauge,
    name: "VIGIL Productivity",
    where: "Board line & print line",
    points: [
      "Counts every board and print, with over 99% accuracy",
      "Logs uptime and every stoppage",
      "Tracks OEE and output against plan",
      "Detects operator presence at the machine",
      "Tracks QC rejections and wastage per job",
    ],
    before: "Boards tallied by hand on sheets",
    after: "Every board counted by the camera",
  },
  {
    icon: Package,
    name: "VIGIL Bundle Quality",
    where: "Bundling, before dispatch",
    points: [
      "Counts the boxes in every bundle",
      "Flags a short bundle instantly",
      "Spots misaligned or uneven boxes",
      "Hooter, light and optional machine stop",
      "Shows run time, idle time and the running job",
    ],
    before: "Short bundles reach dispatch",
    after: "Alert the moment a bundle count is off",
  },
  {
    icon: ScanLine,
    name: "VIGIL FPA",
    where: "First Pass Approval · offline print QC station",
    points: [
      "Checks the first box, then every 50th or 100th",
      "Checks font, colour, size and design at mm level",
      "Compares the print with the artwork or a good sample",
      "Marks each error and suggests a fix",
      "Pass releases the run; image saved to the job card",
    ],
    before: "Print errors caught late, after the run",
    after: "First box checked before the run continues",
  },
  {
    icon: Monitor,
    name: "VIGIL HMI OCR",
    where: "Any machine with an HMI screen",
    points: [
      "A dedicated camera reads the machine's HMI screen",
      "Reads speed, metres, counts and temperatures live",
      "Logs every reading into your system",
      "Alert when a value crosses its threshold",
      "e.g. reel consumption on a BHS corrugator",
    ],
    before: "HMI readings noted down by hand",
    after: "Values read off the screen automatically",
  },
];

const corrugatedResults = [
  { value: "100%", label: "of boards and bundles counted by camera" },
  { value: "0", label: "manual tally sheets" },
  { value: "24 × 7", label: "uptime, downtime and wastage record" },
  { value: "Seconds", label: "per first-box print check" },
];

function VigilClips() {
  return (
    <motion.div
      id="vigil-clips"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.6, ease: EASE }}
    >
      <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
        <div className="eyebrow max-w-full whitespace-normal sm:whitespace-nowrap">
          V.I.G.I.L · Detection clips
        </div>
        <h3 className="font-title text-[1.75rem] sm:text-4xl font-medium tracking-[-0.02em] leading-tight" style={{ color: INK }}>
          See it run on real shop floors
        </h3>
        <p className="mt-4 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed" style={{ color: BODY }}>
          Live edge AI, processed on-site, with an instant alert on every violation. All on existing CCTV, no new cameras needed.
        </p>
      </div>
      {/* Centred flex-wrap: 8 clips = 3/3/2 (last row centred), 9 clips = 3/3/3 */}
      <div className="flex flex-wrap justify-center gap-5 lg:gap-6">
        {vigilClips.map((clip) => (
          <div
            key={clip.id}
            className={`${L1} ${L1_HOVER} overflow-hidden flex flex-col w-full sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3rem)/3)]`}
          >
            <ClipVideo id={clip.id} title={clip.title} />
            <div className="p-5 flex-1 border-t border-[#e6ebf5]">
              <p
                className="text-[17px] font-medium leading-snug tracking-[-0.01em] mb-1.5"
                style={{ color: INK, fontFamily: "var(--font-title)" }}
              >
                {clip.title}
              </p>
              <p className="text-sm leading-relaxed" style={{ color: BODY }}>{clip.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

/* ─── Image Gallery sub-component ───────────────────────────────── */
function CorrugatedSection() {
  return (
    <motion.div
      id="corrugated"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="scroll-mt-28"
    >
      <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
        <div className="eyebrow max-w-full whitespace-normal sm:whitespace-nowrap">
          V.I.G.I.L · Corrugated packaging
        </div>
        <h3 className="font-title text-[1.75rem] sm:text-4xl font-medium tracking-[-0.02em] leading-tight" style={{ color: INK }}>
          Every board counted. Every print checked.
        </h3>
        <p className="mt-4 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed" style={{ color: BODY }}>
          AI vision that counts every board, checks every print and verifies every bundle, from board line to dispatch.
          Every module reports into one live production dashboard and sends counts to your ERP.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
        {corrugatedModules.map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.name} className={`${L1} ${L1_HOVER} p-6 sm:p-7 flex flex-col`}>
              <div className="flex items-center gap-3.5 mb-5">
                <div className="w-11 h-11 rounded-xl bg-[#eef3fb] flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5" style={{ color: NAVY }} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-lg font-medium leading-snug tracking-[-0.01em]" style={{ color: INK, fontFamily: "var(--font-title)" }}>
                    {m.name}
                  </p>
                  <p className="text-[11px] font-semibold tracking-[0.14em] uppercase" style={{ color: MUTED }}>
                    {m.where}
                  </p>
                </div>
              </div>
              <ul className="space-y-2.5 mb-6 flex-1">
                {m.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 text-[15px] leading-snug" style={{ color: BODY }}>
                    <CheckCircle className="w-4 h-4 flex-shrink-0 mt-[3px]" style={{ color: NAVY }} aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
              <div className={`${L2} px-4 py-3.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm`}>
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase pt-[3px]" style={{ color: MUTED }}>Before</span>
                <span style={{ color: BODY }}>{m.before}</span>
                <span className="text-[10px] font-semibold tracking-[0.16em] uppercase pt-[3px]" style={{ color: NAVY }}>With VIGIL</span>
                <span className="font-medium" style={{ color: INK }}>{m.after}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className={`${L1} mt-5 lg:mt-6 grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-[rgba(22,55,145,0.08)] overflow-hidden`}>
        {corrugatedResults.map((r) => (
          <div key={r.label} className="px-5 py-6 text-center">
            <p className="font-title text-2xl sm:text-3xl font-semibold tracking-[-0.02em]" style={{ color: NAVY }}>{r.value}</p>
            <p className="mt-1.5 text-sm leading-snug" style={{ color: BODY }}>{r.label}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function ProductGallery({
  images,
  name,
  screen,
}: {
  images: string[];
  name: string;
  screen?: boolean;
}) {
  const [active, setActive] = useState(0);

  const prev = () => setActive((a) => (a - 1 + images.length) % images.length);
  const next = () => setActive((a) => (a + 1) % images.length);

  const arrowCls =
    "absolute top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border border-[rgba(22,55,145,0.12)] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.06)] flex items-center justify-center text-[#163791] transition-[border-color] duration-200 ease-out hover:border-[rgba(22,55,145,0.24)]";

  return (
    <div className="flex flex-col gap-3">
      {/* Main image — fixed 4:3 frame so every product's gallery matches */}
      <div
        className={`relative ${screen ? "aspect-video" : "aspect-[4/3]"} rounded-[16px] overflow-hidden border border-[#e6ebf5] bg-[#f5f7fb]`}
      >
        <AnimatePresence initial={false}>
          <motion.img
            key={active}
            src={images[active]}
            alt={`${name} screenshot ${active + 1}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className={galleryCrops[images[active]] ? "block" : "absolute inset-0 w-full h-full object-cover"}
            style={galleryCrops[images[active]] ? cropStyle(galleryCrops[images[active]]) : undefined}
          />
        </AnimatePresence>

        {images.length > 1 && (
          <>
            <button onClick={prev} aria-label="Previous image" className={`${arrowCls} left-3`}>
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={next} aria-label="Next image" className={`${arrowCls} right-3`}>
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Dot indicator */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1.5 border border-[rgba(22,55,145,0.10)]">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  aria-label={`Go to image ${i + 1}`}
                  aria-current={i === active}
                  className="h-1.5 rounded-full transition-[width,background-color] duration-base ease-out-expo"
                  style={{
                    width: i === active ? 18 : 6,
                    background: i === active ? NAVY : "rgba(22,55,145,0.22)",
                  }}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${images.length}, minmax(0, 1fr))` }}>
          {images.map((src, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1}`}
              className="relative block rounded-[10px] overflow-hidden border-2 bg-[#f5f7fb] transition-[opacity,border-color] duration-200 ease-out hover:!opacity-100"
              style={{
                borderColor: i === active ? NAVY : "#e6ebf5",
                opacity: i === active ? 1 : 0.7,
              }}
            >
              {galleryCrops[src] ? (
                <span className="relative block w-full aspect-video">
                  <img
                    src={src}
                    alt={`${name} thumbnail ${i + 1}`}
                    loading="lazy"
                    className="block"
                    style={cropStyle(galleryCrops[src])}
                  />
                </span>
              ) : (
                <img
                  src={src}
                  alt={`${name} thumbnail ${i + 1}`}
                  loading="lazy"
                  className="block w-full h-14 sm:h-16 object-cover"
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Product Block ──────────────────────────────────────────────── */
function ProductBlock({
  product,
  index,
}: {
  product: (typeof products)[0];
  index: number;
}) {
  const Icon = product.icon;
  const isReversed = index % 2 !== 0;
  const labelCls =
    "text-[11px] uppercase tracking-[0.16em] font-semibold text-[#163791]";

  return (
    <motion.div
      id={product.id}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.6, ease: EASE }}
      className={`relative ${L1} overflow-clip`}
    >

      <div className="p-6 sm:p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
        {/* ── Info ── */}
        <div className="min-w-0">
          {/* Header */}
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-[14px] flex items-center justify-center flex-shrink-0 bg-[#eef3fb]">
              <Icon className="w-7 h-7" style={{ color: NAVY }} />
            </div>
            <div className="min-w-0">
              <h2 className="font-title text-[1.75rem] sm:text-3xl font-semibold tracking-[-0.02em] leading-tight" style={{ color: INK }}>
                {product.name}
              </h2>
              <p className="mt-1 text-sm leading-snug" style={{ color: MUTED }}>{product.fullName}</p>
            </div>
          </div>

          <p className="text-lg sm:text-xl font-semibold mb-4 leading-snug" style={{ color: INK }}>
            {product.tagline}
          </p>
          <p className="leading-relaxed mb-8" style={{ color: BODY }}>
            {product.description}
          </p>

          {/* Capabilities */}
          <ul className="space-y-3 mb-8">
            {product.detections.map((feature, fi) => (
              <li
                key={fi}
                className="flex items-start gap-3 text-[15px] leading-relaxed"
                style={{ color: BODY }}
              >
                <CheckCircle
                  className="w-4 h-4 mt-[0.3rem] flex-shrink-0"
                  style={{ color: NAVY }}
                />
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          {/* Stat badges */}
          <div className="flex flex-wrap gap-2.5 mb-8">
            <span className={`inline-flex items-center text-xs font-semibold leading-snug px-4 py-2 ${CHIP} text-[#163791]`}>
              {product.setup}
            </span>
            <span className={`inline-flex items-center text-xs font-semibold leading-snug px-4 py-2 ${CHIP} text-[#163791]`}>
              {product.cost}
            </span>
          </div>

          {/* Real result */}
          <div className={`${L2} p-5 sm:p-6 mb-3`}>
            <p className={`${labelCls} mb-2`}>
              Real Result
            </p>
            <p className="font-semibold text-base leading-snug" style={{ color: INK }}>
              {product.result}
            </p>
          </div>

          {/* Case study — highlighted */}
          <div className={`${L2} p-5 sm:p-6 mb-8`}>
            <p className={`${labelCls} mb-2`}>
              Case Study — {product.industry}
            </p>

            <p className="text-sm sm:text-[15px] leading-relaxed" style={{ color: BODY }}>
              {product.caseStudy}
            </p>
          </div>

          {/* CTA */}
          <a href="/contact" id={`cta-${product.id}`} className="btn-primary group">
            Book a Free Pilot
            <ArrowRight className="w-4 h-4 transition-transform duration-fast ease-out-expo group-hover:translate-x-0.5" />
          </a>
        </div>

        {/* ── Image Gallery (alternates side on desktop, sticks while reading) ── */}
        <div
          className={`min-w-0 lg:sticky lg:top-[calc(var(--header-offset)+1.5rem)] ${
            isReversed ? "lg:order-first" : ""
          }`}
        >
          <ProductGallery images={product.images} name={product.name} screen={screenGallery[product.id]} />
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Page ───────────────────────────────────────────────────────── */
export default function Products() {
  return (
    <MotionConfig reducedMotion="user">
      <div>
        <Header />
        <main>
          {/* Page Hero */}
          <section
            className="relative pb-10 sm:pb-14"
            style={{ paddingTop: "calc(var(--header-offset) + clamp(2rem, 5vw, 4rem))" }}
          >
            <div className="container-site text-center">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE }}
              >
                <div className="eyebrow max-w-full whitespace-normal sm:whitespace-nowrap">
                  Three products. One platform.
                </div>
                <h1 className="section-title">
                  Every factory problem.
                  <br />
                  <span>Solved.</span>
                </h1>
                <p className="section-lead">
                  Start with the product that solves your biggest pain. Each
                  module is standalone. Prove ROI before expanding.
                </p>
              </motion.div>

              {/* Jump links */}
              <motion.nav
                aria-label="Products"
                className="flex flex-wrap justify-center gap-2.5 sm:gap-3 mt-10"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE, delay: 0.16 }}
              >
                {products.map((p) => (
                  <a
                    key={p.id}
                    href={`#${p.id}`}
                    className={`inline-flex items-center min-h-[40px] px-4 sm:px-5 text-sm font-semibold ${CHIP} text-[#163791] transition-[transform,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-[rgba(22,55,145,0.20)]`}
                  >
                    {p.name}
                  </a>
                ))}
              </motion.nav>
            </div>
          </section>

          {/* Products */}
          <section className="relative pt-6 sm:pt-8 pb-16 lg:pb-24">
            <div className="container-site flex flex-col gap-16 lg:gap-24">
              {products.map((product, index) => (
                <Fragment key={product.id}>
                  <ProductBlock product={product} index={index} />
                  {product.id === "vigil" && <VigilClips />}
                  {product.id === "vigil" && <CorrugatedSection />}
                </Fragment>
              ))}
            </div>
          </section>

          {/* Bottom CTA */}
          <section className="pb-2 sm:pb-4">
            <div className="container-site">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, ease: EASE }}
                className="px-2 sm:px-12 pt-4 sm:pt-8 text-center"
              >
                <h2 className="section-title text-[clamp(1.875rem,1.3rem+2.2vw,3rem)]">
                  Not sure where to start?
                </h2>
                <p className="section-lead">
                  Tell us your biggest pain point. We'll recommend the right product
                  and design a free POC around it.
                </p>
                <a href="/contact" id="products-bottom-cta" className="btn-primary group mt-8">
                  Book a Free Pilot
                  <ArrowRight className="w-4 h-4 transition-transform duration-fast ease-out-expo group-hover:translate-x-0.5" />
                </a>
              </motion.div>
            </div>
          </section>
        </main>
        <Footer hideCta />
      </div>
    </MotionConfig>
  );
}
