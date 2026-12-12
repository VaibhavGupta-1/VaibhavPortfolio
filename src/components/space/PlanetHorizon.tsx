"use client";

import { useEffect, useRef } from "react";

/*
 * The planet rising at the bottom of the intro. It lives in the fixed sky
 * layer (not inside the intro section), so no section edge ever cuts it:
 * on scroll it drifts up slower than the page (parallax) and fades out
 * over the next screen.
 *
 * Two tall figures stand on its rim, silhouetted against the glow. Their
 * eyes follow the cursor and brighten as it comes close.
 */

const PARALLAX = 0.3; // planet moves at 30% of the scroll speed
const FADE_START = 0.35; // in viewport heights of scroll
const FADE_END = 1.5;

// Where the watchers stand, as a fraction of the viewport width from centre,
// and their height in px (desktop / phone)
const WATCHERS = [
  { at: -0.31, atPhone: -0.37, h: 96, hPhone: 56 },
  { at: 0.36, atPhone: 0.4, h: 74, hPhone: 44 },
];

function Watcher({ staff }: { staff?: boolean }) {
  return (
    <svg viewBox="0 0 40 160" className="h-full w-auto overflow-visible">
      {staff && (
        <g>
          <path d="M36.5 10 V160" className="watcher-staff" />
          <path d="M36.5 2 L39 8 L36.5 14 L34 8 Z" className="watcher-tip" />
        </g>
      )}
      {/* Long cloak with sharp shoulders */}
      <path d="M20 47 L32 53 L30.5 66 L33.5 154 L20 159 L6.5 154 L9.5 66 L8 53 Z" className="watcher-body" />
      <path d="M20 52 V156" className="watcher-seam" />
      {/* Neck */}
      <path d="M18.8 38 H21.2 V49 H18.8 Z" className="watcher-body" />
      {/* Faceted head, cranium swept back */}
      <g className="watcher-head">
        <path d="M21 0 L28.5 5 L29.5 17 L25.5 31 L20 39 L14.5 31 L11 18 L13.5 6 Z" className="watcher-body" />
        <g className="watcher-eyes">
          <path d="M13.8 22.5 L18.4 25.6 M26.2 22.5 L21.6 25.6" />
        </g>
      </g>
    </svg>
  );
}

export default function PlanetHorizon() {
  const ref = useRef<HTMLDivElement>(null);
  const figRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const figX: number[] = []; // each figure's x on screen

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

    // Stand the figures on the curved rim, upright relative to the surface
    const place = () => {
      const vw = window.innerWidth;
      const phone = vw < 640;
      const R = el.offsetWidth / 2;
      WATCHERS.forEach((w, i) => {
        const fig = figRefs.current[i];
        if (!fig) return;
        const dx = (phone ? w.atPhone : w.at) * vw;
        const drop = R - Math.sqrt(R * R - dx * dx);
        // Lean with only half the curve: fully normal to the rim reads as toppling
        const angle = Math.asin(dx / R) * 0.5;
        fig.style.left = `${R + dx}px`;
        fig.style.top = `${drop + 1}px`;
        fig.style.height = `${phone ? w.hPhone : w.h}px`;
        fig.style.transform = `translate(-50%, -100%) rotate(${angle}rad)`;
        figX[i] = vw / 2 + dx;
      });
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      place();
      onScroll();
    };
    const onPointer = (e: PointerEvent) => {
      figRefs.current.forEach((fig, i) => {
        if (!fig) return;
        const dx = e.clientX - figX[i];
        const look = Math.max(-1, Math.min(1, dx / 320));
        const rect = fig.getBoundingClientRect();
        const dist = Math.hypot(dx, e.clientY - (rect.top + rect.height * 0.15));
        fig.style.setProperty("--look", look.toFixed(3));
        fig.style.setProperty("--near", Math.max(0, 1 - dist / 420).toFixed(3));
      });
    };

    place();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    if (!reduced.matches) window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="planet-horizon fixed left-1/2 z-0 pointer-events-none">
      {WATCHERS.map((_, i) => (
        <div key={i} ref={(n) => { figRefs.current[i] = n; }} className="watcher absolute" style={{ transformOrigin: "50% 100%" }}>
          <Watcher staff={i === 0} />
        </div>
      ))}
    </div>
  );
}
