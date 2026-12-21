import { Eye, Settings, Shield, Linkedin, Award } from "lucide-react";
import { motion, MotionConfig, type Variants } from "framer-motion";
import type { ReactNode } from "react";

const EASE = [0.16, 1, 0.3, 1] as const;

// Strict surface system (explicit so it holds regardless of shared-class retuning).
// L1 card: white, 1px navy-10 border, 20px radius, soft navy shadow. Hover: lift 2px + navy-20 border.
const CARD_L1 =
  "rounded-[20px] border border-[rgba(22,55,145,0.10)] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(22,55,145,0.06)] transition-[transform,border-color,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:border-[rgba(22,55,145,0.20)] hover:shadow-[0_1px_2px_rgba(16,24,40,0.05),0_12px_32px_rgba(22,55,145,0.10)] motion-reduce:hover:translate-y-0";
const BODY = "text-[rgba(26,34,54,0.72)]";
const MUTED = "text-[rgba(26,34,54,0.56)]";

const services = [
  {
    name: "Nikhil Gawade",
    role: "Co-founder & CEO",
    imageSrc: "/nikhil.jpg",
    description: "Worked as a strategy & AI consultant, delivering operational efficiencies and designing AI investments for several marquee companies in the UK and Middle East.",
    educationLines: [
      "Mechanical BTech, IIT Bombay",
      "MIM, London Business School",
    ],
    linkedin: "https://www.linkedin.com/in/nikhil-gawade-7b20a2102/",
  },
  {
    name: "Jaideep Singh",
    role: "Co-founder & CTO",
    imageSrc: "/jaideep.jpg",
    description:
      "Built scalable AI platforms and deployed edge intelligence across manufacturing sites with strong focus on reliability and safety.",
    educationLines: [
      "PhD, IIT Bombay",
      "MTech, IIT Indore",
    ],
    linkedin: "https://www.linkedin.com/404/",
  },
];

const additionalServices = [
  {
    icon: Eye,
    title: "100% Transparency",
    description:
      "Build AI-native digital twins to unlock 100% transparency and intelligent, real-time decisions across industrial operations.",
  },
  {
    icon: Shield,
    title: "Predictive Intelligence",
    description:
      "Predict failures before they happen and eliminate blind spots across machines and processes.",
  },
  {
    icon: Settings,
    title: "Optimized Operations",
    description:
      "Optimize quality, uptime, and sustainability - so every factory can think and act with the intelligence of the human mind.",
  },
];

const advisors = [
  {
    name: "Prof. Makarand Kulkarni",
    title: "Technical Advisor",
    affiliation: "IIT Bombay",
    description:
      "Distinguished professor at IIT Bombay with decades of research in industrial engineering, production systems, and operations optimization.",
  },
  {
    name: "Prof. Vibhor Pandhare",
    title: "Technical Advisor",
    affiliation: "IIT Bombay",
    description:
      "Faculty at IIT Bombay specializing in advanced manufacturing, predictive maintenance, and AI-driven industrial systems.",
  },
];

const credentials = [
  "IIT Bombay Founded & Advised",
  "Patent-Published",
  "20+ Clients",
  "25+ Factory Locations",
];

// One shared reveal: opacity 0->1, y 24->0, 0.6s, once. MotionConfig below drops the
// transform for users who prefer reduced motion.
const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};
const group: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};
const inView = { initial: "hidden", whileInView: "visible", viewport: { once: true, amount: 0.15 } } as const;

// Same heading anatomy as the home sections and the About hero: eyebrow chip + two-tone title
// (lead words in ink, emphasis word in the brand gradient). Wording is unchanged: `lead` + `emphasis`
// reassemble the original heading text.
function SubHead({
  eyebrow,
  lead,
  emphasis,
  subtitle,
}: {
  eyebrow: string;
  lead: string;
  emphasis: string;
  subtitle?: string;
}) {
  return (
    <motion.div variants={item} {...inView} className="section-head text-center max-w-3xl mx-auto !mb-10 md:!mb-14">
      <span className="eyebrow">
        {eyebrow}
      </span>
      <h2 className="section-title">
        {lead} <span>{emphasis}</span>
      </h2>
      {subtitle && <p className="section-lead">{subtitle}</p>}
    </motion.div>
  );
}

function Block({ children, id }: { children: ReactNode; id?: string }) {
  return <div id={id} className="mt-24 md:mt-32">{children}</div>;
}

export default function AboutComponent() {
  return (
    <MotionConfig reducedMotion="user">
    <section
      id="about"
      className="relative section-y"
      style={{ paddingTop: "calc(var(--header-offset) + var(--section-y))" }}
    >
      <div className="container-site">
        {/* Page header */}
        <motion.div variants={group} initial="hidden" animate="visible" className="section-head !mb-0 text-center max-w-4xl mx-auto">
          <motion.div variants={item}>
            <span className="eyebrow">
              About Us
            </span>
          </motion.div>
          <motion.h1 variants={item} className="section-title">
            Meet <span>Autonex</span>
          </motion.h1>
          <motion.p variants={item} className="section-lead">
            We are a team of engineers, AI researchers, and industrial experts from IIT Bombay, LBS, and leading OEMs.
          </motion.p>
        </motion.div>

        {/* Team */}
        <Block>
          <SubHead eyebrow="Team" lead="Our" emphasis="Team" subtitle="Passionate innovators driving the future of industrial intelligence" />
          <motion.div variants={group} {...inView} className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
            {services.map((member, index) => (
              <motion.div key={index} variants={item} className="h-full">
                <div className={`group ${CARD_L1} h-full flex flex-col items-center text-center p-6 sm:p-8`}>
                  <div className="mb-6 overflow-hidden rounded-[16px] bg-[#f5f7fb] ring-1 ring-inset ring-[#e6ebf5] relative">
                    <img
                      src={member.imageSrc}
                      alt={member.name}
                      loading="lazy"
                      className="block w-44 h-44 sm:w-52 sm:h-52 object-cover object-[center_top] mix-blend-multiply grayscale group-hover:grayscale-0 transition-[filter] duration-reveal ease-brand"
                    />
                  </div>
                  <h3 className="text-2xl md:text-[1.75rem] font-medium tracking-[-0.01em] text-[#1a2236] mb-1.5">{member.name}</h3>
                  <div className="text-sm font-semibold uppercase tracking-[0.12em] text-[#163791] mb-5">{member.role}</div>
                  <p className={`${BODY} text-base md:text-[17px] leading-[1.65] mb-5 max-w-md`}>{member.description}</p>
                  {member.educationLines && (
                    <div className={`text-sm italic ${MUTED} leading-relaxed mb-7`}>
                      {member.educationLines.map((line, i) => (
                        <div key={i}>{line}</div>
                      ))}
                    </div>
                  )}
                  <a href={member.linkedin} target="_blank" rel="noreferrer" className="btn-secondary mt-auto">
                    <Linkedin className="h-4 w-4" aria-hidden="true" />
                    LinkedIn Profile
                  </a>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </Block>

        {/* Vision */}
        <Block id="about-vision">
          <SubHead eyebrow="Vision" lead="Our" emphasis="Vision" />
          <motion.div variants={group} {...inView} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {additionalServices.map((service, index) => {
              const Icon = service.icon;
              return (
                <motion.div key={index} variants={item} className="h-full">
                  <div className={`group ${CARD_L1} h-full p-6 sm:p-7`}>
                    <div className="w-12 h-12 rounded-xl bg-[#eef3fb] flex items-center justify-center mb-5">
                      <Icon className="h-6 w-6 text-[#163791]" aria-hidden="true" />
                    </div>
                    <h3 className="text-xl font-medium tracking-[-0.01em] text-[#1a2236] mb-3">{service.title}</h3>
                    <p className={`${BODY} text-[15px] leading-[1.65]`}>{service.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </Block>

        {/* Advisors */}
        <Block>
          <SubHead eyebrow="Advisors" lead="Technical" emphasis="Advisors" subtitle="Guided by distinguished professors of IIT Bombay" />
          <motion.div variants={group} {...inView} className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {advisors.map((advisor, index) => (
              <motion.div key={index} variants={item} className="h-full">
                <div className={`group ${CARD_L1} h-full p-6 sm:p-7`}>
                  <div className="w-12 h-12 rounded-xl bg-[#eef3fb] flex items-center justify-center mb-5">
                    <Award className="h-6 w-6 text-[#163791]" aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-medium tracking-[-0.01em] text-[#1a2236] mb-2">{advisor.name}</h3>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#163791] mb-1">{advisor.title}</p>
                  <p className="text-[rgba(26,34,54,0.56)] text-xs font-semibold uppercase tracking-[0.12em] mb-4">
                    {advisor.affiliation}
                  </p>
                  <p className={`${BODY} text-[15px] leading-[1.65]`}>{advisor.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </Block>

        {/* Credentials: an inline row of brand chips, no container card */}
        <motion.ul
          variants={item}
          {...inView}
          className="mt-20 md:mt-28 flex flex-wrap justify-center items-center gap-2 sm:gap-3"
          aria-label="Credentials"
        >
          {credentials.map((cred, i) => (
            <li
              key={i}
              className="inline-flex items-center rounded-full bg-[#eef3fb] px-4 py-2 text-sm font-semibold text-[#163791]"
            >
              {cred}
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
    </MotionConfig>
  );
}
