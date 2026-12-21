import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useLocation } from "wouter";
import { useState, useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { stopLenis, startLenis, scrollTo, HEADER_OFFSET } from "@/lib/lenis";

export default function Header() {
  const [location, navigate] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const headerRef    = useRef<HTMLElement>(null);
  const logoRef      = useRef<HTMLImageElement>(null);
  const menuBtnRef   = useRef<HTMLButtonElement>(null);
  // Menu DOM refs (always mounted — no conditional render = no flash)
  const overlayRef   = useRef<HTMLDivElement>(null);
  const scrimRef     = useRef<HTMLButtonElement>(null);
  const menuPanelRef = useRef<HTMLDivElement>(null);
  const menuItemsRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Header entrance is a single CSS animation on the <header> itself (see <style> below);
  // the global prefers-reduced-motion rule neutralises it. No extra logo / button tweens.

  // ── Menu open / close animation (GSAP drives BOTH directions) ────────────
  const isFirstRun = useRef(true);
  useEffect(() => {
    const overlay = overlayRef.current;
    const scrim   = scrimRef.current;
    const panel   = menuPanelRef.current;
    const list    = menuItemsRef.current;
    if (!overlay || !scrim || !panel) return;

    // Initial mount: overlay is already hidden via inline styles — don't steal focus
    // or toggle Lenis on page load.
    if (isFirstRun.current) {
      isFirstRun.current = false;
      overlay.setAttribute("inert", "");
      return;
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = (v: number) => (reduce ? 0 : v);
    const items = list ? Array.from(list.querySelectorAll("li")) : [];

    if (menuOpen) {
      // ── OPEN ────────────────────────────────────────────────────
      stopLenis();
      overlay.removeAttribute("inert"); // allow focus inside the menu
      gsap.set(overlay, { visibility: "visible", pointerEvents: "auto" });
      gsap.to(scrim, { opacity: 1, duration: d(0.35), ease: "power3.out", overwrite: true });
      gsap.fromTo(panel,
        { x: "100%", opacity: 0 },
        { x: "0%", opacity: 1, duration: d(0.5), ease: "power3.out", overwrite: true, clearProps: "transform" }
      );
      if (items.length) {
        // fromTo (not from) so an interrupted open/close never leaves items stuck invisible
        gsap.fromTo(items,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: d(0.4), stagger: reduce ? 0 : 0.06, ease: "power3.out", delay: d(0.12), overwrite: true }
        );
      }
    } else {
      // ── CLOSE ────────────────────────────────────────────────────────────
      // Move focus OUT of the overlay before aria-hidden is set — prevents the
      // "Blocked aria-hidden on element because its descendant retained focus" warning.
      overlay.setAttribute("inert", "");
      menuBtnRef.current?.focus({ preventScroll: true });
      gsap.to(scrim, { opacity: 0, duration: d(0.25), ease: "power3.out", overwrite: true });
      gsap.to(panel, {
        x: "100%", opacity: 0, duration: d(0.3), ease: "power3.in", overwrite: true,
        onComplete: () => {
          gsap.set(overlay, { visibility: "hidden", pointerEvents: "none" });
          startLenis(); // re-enable body scroll after overlay is gone
        },
      });
    }
  }, [menuOpen]);

  // Never leave page scroll locked if the header unmounts (route change) mid-animation
  useEffect(() => () => startLenis(), []);

  // Close the menu with Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const isActive = (path: string) => location === path;
  const navItemClass = (path: string) =>
    `justify-start w-full text-lg font-medium nav-item-hover${isActive(path) ? " nav-item-active" : ""}`;

  const handleNavClick = (sectionId: string) => {
    setMenuOpen(false);
    if (window.location.pathname === "/") {
      const element = document.getElementById(sectionId);
      if (element) { scrollTo(element, { offset: HEADER_OFFSET }); return; }
    }
    navigate(`/#${sectionId}`);
  };

  const goToTopAndClose = (path: string) => {
    setMenuOpen(false);
    if (window.location.pathname === path) {
      scrollTo(0);
      return;
    }
    navigate(path);
    setTimeout(() => scrollTo(0, { immediate: true }), 50);
  };

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 left-0 right-0 z-50 border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-base ease-brand ${
        scrolled
          ? "bg-white/95 backdrop-blur-md border-[rgba(22,55,145,0.08)] shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
          : "bg-white/80 backdrop-blur-sm border-transparent"
      }`}
      style={{ animation: "headerEntrance 0.6s cubic-bezier(0.16,1,0.3,1) 0.05s both" }}
    >
      <div className="container-wide">
        <div className="flex items-center justify-between h-16 md:grid md:grid-cols-[1fr_auto_1fr] md:h-20">
          <div className="hidden md:flex items-center">
            {/* Desktop navigation (left) — logo stays centred */}
            <nav aria-label="Main" className="hidden lg:flex items-center gap-1 -ml-4">
              {[
                { label: "Home", path: "/", onClick: () => handleNavClick("home") },
                { label: "Products", path: "/products", onClick: () => goToTopAndClose("/products") },
                { label: "About", path: "/about", onClick: () => goToTopAndClose("/about") },
              ].map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={item.onClick}
                  aria-current={isActive(item.path) ? "page" : undefined}
                  className={`px-4 py-2 rounded-full text-[15px] font-medium transition-colors duration-fast ease-brand ${
                    isActive(item.path)
                      ? "text-[#163791] bg-[rgba(22,55,145,0.06)]"
                      : "text-[#1a2236] hover:text-[#163791] hover:bg-[rgba(22,55,145,0.06)]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>
          <div className="flex items-center justify-start md:justify-center">
            <button
              type="button"
              aria-label="Autonex home"
              onClick={() => handleNavClick("home")}
              className="flex items-center rounded-md transition-opacity duration-fast ease-brand hover:opacity-80"
            >
              <img
                ref={logoRef}
                src="/autonex_logo.png"
                alt="Autonex Logo"
                className="h-[22px] md:h-10 w-auto object-contain"
              />
            </button>
          </div>
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => goToTopAndClose("/contact")}
              className="hidden lg:inline-flex btn-primary !min-h-0 !py-2.5 !px-5 !text-[14px]"
            >
              Contact
            </button>
            <button
              ref={menuBtnRef}
              type="button"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
              className="lg:hidden -mr-2 flex h-11 w-11 items-center justify-center rounded-full text-[#1a2236] transition-colors duration-fast ease-brand hover:bg-[rgba(22,55,145,0.06)] hover:text-[#163791]"
            >
              <Menu className="h-7 w-7" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>

      {/* ── Menu overlay — ALWAYS MOUNTED, GSAP controls visibility ─────────
          Initial state via inline CSS so it’s invisible from frame 0.    */}
      <div
        ref={overlayRef}
        className="fixed inset-0 z-[60]"
        style={{ visibility: "hidden", pointerEvents: "none" }}
        aria-hidden={!menuOpen}
      >
        {/* Scrim — solid background, no backdrop-blur (avoids GPU repaint) */}
        <button
          ref={scrimRef}
          aria-label="Close menu overlay"
          onClick={() => setMenuOpen(false)}
          className="absolute inset-0 bg-[rgba(26,34,54,0.32)]"
          style={{ opacity: 0, border: "none", cursor: "pointer" }}
        />

        {/* Quarter-circle panel */}
        <div className="pointer-events-none absolute top-0 right-0 w-[85vw] max-w-[520px] aspect-square overflow-hidden rounded-bl-[100%]">
          <div
            ref={menuPanelRef}
            className="pointer-events-auto absolute inset-0 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_8px_24px_rgba(22,55,145,0.06)] flex flex-col"
            style={{
              background: "#ffffff",
              border: "1px solid rgba(22,55,145,0.10)",
              // Initial state: invisible at frame 0 — GSAP will animate from here
              opacity: 0,
              transform: "translateX(100%)",
            }}
          >
            <div className="p-3 self-end">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close menu"
                className="h-11 w-11 rounded-full text-[#1a2236] hover:bg-[rgba(22,55,145,0.06)] hover:text-[#163791]"
                onClick={() => setMenuOpen(false)}
              >
                <X className="h-6 w-6" strokeWidth={1.75} />
              </Button>
            </div>
            <nav className="flex-1 overflow-y-auto p-8 pt-10 pr-12 pl-32 md:pl-40 lg:pl-44">
              <ul ref={menuItemsRef} className="space-y-3">
                <li className="ml-0 md:ml-2">
                  <Button
                    variant="ghost"
                    className={navItemClass("/")}
                    aria-current={isActive("/") ? "page" : undefined}
                    onClick={() => handleNavClick("home")}
                  >
                    Home
                  </Button>
                </li>
                <li className="ml-6 md:ml-8">
                  <Button
                    variant="ghost"
                    className={navItemClass("/products")}
                    aria-current={isActive("/products") ? "page" : undefined}
                    onClick={() => goToTopAndClose("/products")}
                  >
                    Products
                  </Button>
                </li>
                <li className="ml-10 md:ml-14">
                  <Button
                    variant="ghost"
                    className={navItemClass("/about")}
                    aria-current={isActive("/about") ? "page" : undefined}
                    onClick={() => goToTopAndClose("/about")}
                  >
                    About
                  </Button>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes headerEntrance {
          from { transform: translateY(-16px); opacity: 0; }
          to   { transform: translateY(0px);  opacity: 1; }
        }
        .nav-item-hover {
          color: #1a2236 !important;
          border-radius: 9999px;
          transition: background-color 200ms cubic-bezier(0.16,1,0.3,1), color 200ms cubic-bezier(0.16,1,0.3,1);
        }
        .nav-item-active {
          color: #163791 !important;
          background-color: rgba(22,55,145,0.06) !important;
        }
        .nav-item-hover:hover {
          background-color: rgba(22,55,145,0.06) !important;
          color: #163791 !important;
        }
      `}</style>
    </header>
  );
}
