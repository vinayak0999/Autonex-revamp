import { scrollTo, HEADER_OFFSET } from "@/lib/lenis";
import { Separator } from "@/components/ui/separator";

export default function Footer({ hideCta = false }: { hideCta?: boolean }) {
  const pathname = typeof window !== "undefined" ? window.location.pathname : "";
  const isProducts = pathname === "/products";
  const isAbout = pathname === "/about";
  const isDataServices = pathname === "/data-services";

  const goToContact = () => {
    window.location.href = "/contact";
  };

  const bookACall = () => {
    const mail = "nikhilg@autonexai360.com";
    const subject = encodeURIComponent("Book a Call - Data Annotation Services");
    const body = encodeURIComponent("Hi Autonex AI team,\n\nI would like to book a call to discuss data annotation needs.\n\nThanks,");
    window.location.href = `mailto:${mail}?subject=${subject}&body=${body}`;
  };

  const handleNavClick = (sectionId: string) => {
    if (window.location.pathname === "/") {
      const el = document.getElementById(sectionId);
      if (el) { scrollTo(el, { offset: HEADER_OFFSET }); return; }
    }
    window.location.href = `/#${sectionId}`;
  };



  // Footer hero copy (page-specific overrides)
  const titleText = isAbout
    ? "Ready to Connect?"
    : isDataServices
      ? "Ready to Scale Your AI Training?"
      : isProducts
        ? "Ready To Transform Your Operations?"
        : "Ready to get started?";
  const subtitleText = isAbout
    ? "Reach out to us to discuss how we can transform your industrial operations"
    : isDataServices
      ? "Contact us to discuss your data annotation needs. We'll get back within 24 hours with a customized solution."
      : isProducts
        ? "Discover how our AI-powered solutions can revolutionize your industrial processess."
        : "Schedule a consultation to discuss your industrial automation needs";
  const primaryLabel = isDataServices
    ? "Book a Call"
    : isProducts || isAbout
      ? "Contact Us"
      : "Schedule Consultation";
  const currentYear = new Date().getFullYear();

  const linkCls =
    "rounded-sm text-[rgba(26,34,54,0.72)] transition-colors duration-fast ease-brand hover:text-[#163791]";

  return (
    <footer className="relative w-full">
      {/* ── CTA — LET'S GET STARTED TOGETHER ─────────────────────────── */}
      {!hideCta && (
        <div className="relative w-full overflow-hidden section-y flex flex-col items-center justify-center">
          {/* ── Headline ─────────────────────────────────────────────── */}
          <div className="relative z-10 container-site text-center">
            <h2 className="section-title">
              <span className="block">Let&apos;s get started</span>
              <span className="block pb-[0.08em]">together.</span>
            </h2>

            {/* ── Schedule Consultation button ──────────────────────── */}
            <div className="mt-10 md:mt-12">
              <a href="/contact" className="btn-primary">
                Schedule Consultation
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Secondary footer — flat band (L0 wash + hairline), not a floating card */}
      <div className={`relative z-10 border-t border-[rgba(22,55,145,0.08)] bg-[#f7f9fc] ${hideCta ? "mt-10 md:mt-14" : ""}`}>
        <div className="container-wide py-10 md:py-12">
          {/* Link groups — centred on mobile, single row from lg */}
          <nav
            aria-label="Footer"
            className="flex flex-col items-center gap-5 text-sm lg:flex-row lg:justify-between lg:gap-8"
          >
            {/* Navigation + socials share one row */}
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2.5 lg:justify-start lg:gap-x-8">
              <button type="button" className={linkCls} onClick={() => handleNavClick('home')}>Home</button>
              <button type="button" className={linkCls} onClick={() => handleNavClick('why-autonex')}>Our Vision</button>
              <button type="button" className={linkCls} onClick={() => handleNavClick('products')}>Services</button>
              <button type="button" className={linkCls} onClick={() => handleNavClick('industries')}>Industries</button>
              <button type="button" className={linkCls} onClick={goToContact}>Contact</button>
              <a
                href="https://www.linkedin.com/company/autonex-ai/posts/?feedView=all"
                target="_blank"
                rel="noopener noreferrer"
                className={linkCls}
              >
                LinkedIn
              </a>
            </div>

            {/* Legal */}
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2.5 lg:gap-x-8">
              <a href="/terms" className={linkCls}>Terms of Service</a>
              <a href="/privacy" className={linkCls}>Privacy Policy</a>
            </div>
          </nav>

          <Separator className="my-6 md:my-8 bg-[rgba(22,55,145,0.08)]" />

          {/* Bottom bar */}
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-start">
            <button
              type="button"
              aria-label="Autonex home"
              onClick={() => handleNavClick('home')}
              className="flex-shrink-0 rounded-sm transition-opacity duration-fast ease-brand hover:opacity-80"
            >
              <img src="/autonex_logo.png" alt="Autonex Home" className="h-5 xl:h-6 w-auto object-contain" />
            </button>
            <span aria-hidden="true" className="hidden sm:inline text-[rgba(22,55,145,0.20)]">|</span>
            <p className="text-xs sm:text-sm text-[rgba(26,34,54,0.56)] text-center sm:text-left">
              © {currentYear} Autonex. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
