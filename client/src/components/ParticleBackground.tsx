// src/components/ParticleBackground.tsx
// Global fixed-position canvas, painted BEHIND all content (z-index -1).
// Deliberately subtle and confined to the top of the page: it fades out as
// the user scrolls past the hero, so particles never sit behind/through cards.
// Sparse navy dots, low alpha, no connecting lines. Cursor-reactive.
// Dots only live in the OUTER GUTTERS: a central exclusion zone (~900px wide x
// 70% of the viewport tall) is kept clear so nothing sits behind hero text.
// Not mounted at all on touch devices / viewports narrower than 768px.

import React, { useEffect, useRef } from "react";

interface Particle {
  x: number; y: number; ox: number; oy: number;
  vx: number; vy: number;
  size: number; baseAlpha: number;
}

export const ParticleBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isMobile = window.matchMedia("(pointer: coarse)").matches;
    // Touch devices / narrow screens: no canvas at all (reads as dust on mobile)
    if (isMobile || window.innerWidth < 768) return;
    let raf = 0;
    let running = true;
    let lastFrameTime = 0;
    const mouse = { x: -9999, y: -9999 };
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // 1 at the top of the page -> 0 once scrolled ~70% of a viewport
    let fade = 1;
    let wasHidden = false;
    // Cache vw/vh — reading window.innerWidth/Height inside rAF triggers reflow
    let cachedVW = window.innerWidth;
    let cachedVH = window.innerHeight;

    let particles: Particle[] = [];

    // ─── Setup ────────────────────────────────────────────────────────────
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      cachedVW = window.innerWidth;
      cachedVH = window.innerHeight;
      canvas.width = cachedVW * dpr;
      canvas.height = cachedVH * dpr;
      canvas.style.width = `${cachedVW}px`;
      canvas.style.height = `${cachedVH}px`;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
      buildParticles(cachedVW, cachedVH);
      if (reduceMotion && !running) {
        // resizing clears the canvas — repaint the single static frame
        running = true;
        animate();
        cancelAnimationFrame(raf);
        running = false;
      }
    };

    // Central exclusion zone: 900px (or 70% of narrow screens) x 70% of height.
    // Returns 0 inside the zone, ramping to 1 over FEATHER px outside it.
    const FEATHER = 80;
    const gutterMask = (x: number, y: number) => {
      const halfW = Math.min(450, cachedVW * 0.35);
      const halfH = cachedVH * 0.35;
      const dx = Math.abs(x - cachedVW / 2) - halfW;
      const dy = Math.abs(y - cachedVH / 2) - halfH;
      const outside = Math.max(dx, dy); // >0 means outside the box
      if (outside <= 0) return 0;
      return Math.min(1, outside / FEATHER);
    };

    const buildParticles = (vw: number, vh: number) => {
      particles = [];
      const count = Math.min(40, Math.floor((vw * vh) / 36000));
      let guard = 0;
      while (particles.length < count && guard++ < count * 40) {
        const x = Math.random() * vw;
        const y = Math.random() * vh;
        // Only seed dots in the outer gutters
        if (gutterMask(x, y) < 1) continue;
        particles.push({
          x, y, ox: x, oy: y,
          vx: (Math.random() - 0.5) * 0.18,
          vy: (Math.random() - 0.5) * 0.18,
          size: Math.random() * 1.2 + 0.6,
          baseAlpha: Math.random() * 0.04 + 0.08, // 0.08 - 0.12
        });
      }
    };

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    // ─── Animation loop ───────────────────────────────────────────────────
    const animate = (ts = 0) => {
      if (!running) return;

      // Throttle mobile to ~25 fps (40 ms) instead of 30 fps — easier on low-end GPUs
      if (isMobile && ts - lastFrameTime < 40) {
        raf = requestAnimationFrame(animate);
        return;
      }
      lastFrameTime = ts;

      // Use cached dimensions — avoids reflow on every animation frame
      const vw = cachedVW;
      const vh = cachedVH;

      // Below the hero: clear once, then idle (no drawing behind content)
      if (fade <= 0) {
        if (!wasHidden) {
          ctx.clearRect(0, 0, vw, vh);
          wasHidden = true;
        }
        raf = requestAnimationFrame(animate);
        return;
      }
      wasHidden = false;

      // Clear to transparent — white page background shows through
      ctx.clearRect(0, 0, vw, vh);

      const FLEE_RADIUS = isMobile ? 80 : 140;

      for (const p of particles) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        // Cursor repulsion
        if (dist < FLEE_RADIUS && dist > 0) {
          const force = ((FLEE_RADIUS - dist) / FLEE_RADIUS) * 2.5;
          p.vx -= (dx / dist) * force;
          p.vy -= (dy / dist) * force;
        }

        // Spring back to origin
        p.vx += (p.ox - p.x) * 0.025;
        p.vy += (p.oy - p.y) * 0.025;

        // Damping
        p.vx *= 0.9;
        p.vy *= 0.9;

        p.x += p.vx;
        p.y += p.vy;

        // Color: dark navy-blue → Autonex brand blue near cursor (subtle on white)
        const proximity = dist < FLEE_RADIUS ? 1 - dist / FLEE_RADIUS : 0;
        const r = Math.round(lerp(22, 98, proximity));
        const g = Math.round(lerp(55, 170, proximity));
        const b = Math.round(lerp(145, 222, proximity));
        const alpha = lerp(p.baseAlpha, 0.22, proximity) * fade * gutterMask(p.x, p.y);
        if (alpha <= 0.005) continue;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + proximity * 0.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx.fill();
      }

      raf = requestAnimationFrame(animate);
    };

    // ─── Mouse tracking ───────────────────────────────────────────────────
    const onMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      mouse.x = e.touches[0].clientX;
      mouse.y = e.touches[0].clientY;
    };
    const onMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    const onScroll = () => {
      const limit = cachedVH * 0.7;
      fade = Math.max(0, Math.min(1, 1 - window.scrollY / limit));
      canvas.style.opacity = String(fade);
    };

    const handleVisibility = () => {
      if (reduceMotion) return;
      running = document.visibilityState === "visible";
      if (running) {
        lastFrameTime = 0;
        raf = requestAnimationFrame(animate);
      }
    };

    resize();
    onScroll();
    animate();
    if (reduceMotion) {
      // Static single frame for reduced-motion users — no animation loop
      cancelAnimationFrame(raf);
      running = false;
    }

    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      cancelAnimationFrame(raf);
      running = false;
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none hidden md:block"
      style={{ zIndex: -1, transition: "opacity 200ms linear" }}
      aria-hidden="true"
    />
  );
};