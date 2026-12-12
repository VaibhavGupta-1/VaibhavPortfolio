"use client";

import { useEffect, useRef } from "react";

/*
 * A derelict alien craft drifting across the sky: a long, dark, angular hull
 * that's mostly silhouette, with faint seams, pulsing core slits and a
 * cracked mid-section trailing debris. It crosses very slowly (CSS animation)
 * and sits a little "further away" than the page on scroll (parallax).
 */

const PARALLAX = 0.06;

/** The craft's artwork; idPrefix keeps gradient ids unique per copy. */
export function CraftSvg({ idPrefix }: { idPrefix: string }) {
  return (
    <svg viewBox="0 0 640 180" className="w-full h-auto overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`${idPrefix}-hull`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d1a14" />
          <stop offset="0.45" stopColor="#040907" />
          <stop offset="1" stopColor="#010202" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-rim`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9dffcb" stopOpacity="0.55" />
          <stop offset="0.6" stopColor="#9dffcb" stopOpacity="0.12" />
          <stop offset="1" stopColor="#9dffcb" stopOpacity="0.35" />
        </linearGradient>
        <filter id={`${idPrefix}-glow`} x="-50%" y="-200%" width="200%" height="500%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      {/* Fore hull */}
      <path
        d="M6 92 L150 71 L262 55 L300 52 L312 66 L304 78 L318 90 L304 104 L312 116 L300 128 L262 125 L150 111 Z"
        fill={`url(#${idPrefix}-hull)`} stroke={`url(#${idPrefix}-rim)`} strokeWidth="0.8"
      />
      {/* Aft hull, split from the fore section by the fracture */}
      <path
        d="M326 60 L338 50 L380 46 L470 30 L522 38 L560 60 L634 72 L602 90 L634 108 L560 120 L522 142 L470 150 L380 134 L338 130 L326 120 L336 104 L322 90 L336 76 Z"
        fill={`url(#${idPrefix}-hull)`} stroke={`url(#${idPrefix}-rim)`} strokeWidth="0.8"
      />
      {/* Dorsal and ventral fins */}
      <path d="M470 30 L452 8 L496 34 Z M470 150 L452 172 L496 146 Z" fill="#030605" stroke={`url(#${idPrefix}-rim)`} strokeWidth="0.6" />

      {/* Seams */}
      <g stroke="#9dffcb" strokeOpacity="0.1" strokeWidth="0.7" fill="none">
        <path d="M150 71 V111 M262 55 V125 M380 46 V134 M470 30 V150 M522 38 V142" />
        <path d="M14 92 H300 M336 90 H600" strokeOpacity="0.07" />
        <path d="M200 64 L230 92 L200 118 M420 40 L440 90 L420 140" strokeOpacity="0.06" />
      </g>

      {/* Core slits */}
      <g className="ac-slits">
        {[176, 214, 360, 404, 440].map((x) => (
          <rect key={x} x={x} y={89} width={22} height={2} fill="#3ddc84" />
        ))}
      </g>
      <g className="ac-slits" filter={`url(#${idPrefix}-glow)`}>
        {[176, 214, 360, 404, 440].map((x) => (
          <rect key={x} x={x} y={88} width={22} height={4} fill="#3ddc84" />
        ))}
      </g>

      {/* Fracture glow + drifting debris */}
      <path d="M312 66 L304 78 L318 90 L304 104 L312 116" fill="none" stroke="#3ddc84" strokeOpacity="0.4" strokeWidth="1" filter={`url(#${idPrefix}-glow)`} />
      <g className="ac-debris" fill="#050a08" stroke="#9dffcb" strokeOpacity="0.25" strokeWidth="0.5">
        <path d="M650 70 l8 -3 l3 6 l-7 3 Z" />
        <path d="M672 102 l5 -2 l2 4 l-5 2 Z" />
        <path d="M700 84 l3 -1 l1 3 l-3 1 Z" />
        <path d="M318 40 l6 -2 l2 4 l-5 2 Z" />
      </g>

      {/* Aft drive */}
      <ellipse cx="606" cy="90" rx="5" ry="15" fill="#3ddc84" className="ac-drive" filter={`url(#${idPrefix}-glow)`} />
      <ellipse cx="606" cy="90" rx="1.6" ry="9" fill="#d9ffe9" className="ac-drive" />

      {/* Running lights */}
      <circle cx="8" cy="92" r="1.6" fill="#d9ffe9" className="ac-light" />
      <circle cx="452" cy="9" r="1.3" fill="#d9ffe9" className="ac-light ac-light-2" />
      <circle cx="452" cy="171" r="1.3" fill="#d9ffe9" className="ac-light ac-light-3" />
    </svg>
  );
}


export default function AlienCraft() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      el.style.transform = reduced.matches ? "" : `translate3d(0, ${-window.scrollY * PARALLAX}px, 0)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="fixed inset-x-0 top-0 h-0 z-0 pointer-events-none">
      <div className="alien-craft">
        <CraftSvg idPrefix="ac" />
      </div>
    </div>
  );
}
