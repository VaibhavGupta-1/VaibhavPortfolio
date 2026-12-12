"use client";

import { useEffect, useRef } from "react";

/*
 * The planet rising at the bottom of the intro. It lives in the fixed sky
 * layer (not inside the intro section), so no section edge ever cuts it:
 * on scroll it drifts up slower than the page (parallax) and fades out
 * over the next screen.
 */

const PARALLAX = 0.3; // planet moves at 30% of the scroll speed
const FADE_START = 0.35; // in viewport heights of scroll
const FADE_END = 1.5;

export default function PlanetHorizon() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const vh = window.innerHeight;
      const fade = Math.min(Math.max((y / vh - FADE_START) / (FADE_END - FADE_START), 0), 1);
      const shift = reduced.matches ? 0 : -y * PARALLAX;
      el.style.transform = `translate(-50%, ${shift}px)`;
      el.style.opacity = String(1 - fade);
      el.style.visibility = fade >= 1 ? "hidden" : "visible";
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return <div ref={ref} aria-hidden="true" className="planet-horizon fixed left-1/2 z-0 pointer-events-none" />;
}
