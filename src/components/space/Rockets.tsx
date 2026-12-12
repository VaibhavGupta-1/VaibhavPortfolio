"use client";

import { useEffect, useRef } from "react";

/*
 * Small rockets that launch from below the screen edge, arc across the sky
 * and leave a fading exhaust trail. They sit behind the content, so they
 * show crisp in the gaps and blurred through the glass cards.
 *
 * Driven imperatively (one rAF per rocket, no React re-renders).
 * Other code can launch one with: window.dispatchEvent(new Event("space:launch"))
 */

const ROCKET_SVG = `
<svg viewBox="0 0 40 84" width="100%" height="100%" aria-hidden="true">
  <defs>
    <linearGradient id="rk-body" x1="0" x2="1">
      <stop offset="0" stop-color="#b9cfc4"/><stop offset="0.45" stop-color="#f2fbf6"/><stop offset="1" stop-color="#8fa89c"/>
    </linearGradient>
    <linearGradient id="rk-flame" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fffbe0"/><stop offset="0.35" stop-color="#9dffcb"/><stop offset="1" stop-color="#3ddc84" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <g class="rk-flame"><path d="M13 62 Q20 92 27 62 Z" fill="url(#rk-flame)"/><path d="M16 62 Q20 76 24 62 Z" fill="#ffffff"/></g>
  <path d="M8 44 L1 64 L9 60 Z M32 44 L39 64 L31 60 Z" fill="#3ddc84"/>
  <rect x="13" y="57" width="14" height="6" rx="1.5" fill="#4b5d55"/>
  <path d="M20 2 C30 12 32 28 32 46 L32 58 L8 58 L8 46 C8 28 10 12 20 2 Z" fill="url(#rk-body)"/>
  <path d="M20 2 C25 7 28 13 29.6 19 L10.4 19 C12 13 15 7 20 2 Z" fill="#3ddc84"/>
  <circle cx="20" cy="32" r="6" fill="#06231a" stroke="#3ddc84" stroke-width="2"/>
  <circle cx="18" cy="30" r="1.8" fill="#9dffcb" opacity="0.8"/>
  <path d="M20 44 L20 58" stroke="#3ddc84" stroke-width="3"/>
</svg>`;

type Vec = { x: number; y: number };

const bez = (a: Vec, c: Vec, b: Vec, t: number): Vec => ({
  x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x,
  y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y,
});
const bezTangent = (a: Vec, c: Vec, b: Vec, t: number): Vec => ({
  x: 2 * (1 - t) * (c.x - a.x) + 2 * t * (b.x - c.x),
  y: 2 * (1 - t) * (c.y - a.y) + 2 * t * (b.y - c.y),
});
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export default function Rockets() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer = 0;
    let alive = true;
    let flying = 0;
    const rafs = new Set<number>();

    const launch = () => {
      if (!alive || reduced.matches || document.hidden || flying >= 2) return;
      flying++;
      const W = window.innerWidth, H = window.innerHeight;
      const small = W < 640;
      const size = small ? 18 : rand(22, 30);
      const fromLeft = Math.random() < 0.5;
      const a = { x: fromLeft ? rand(-0.05, 0.3) * W : rand(0.7, 1.05) * W, y: H + 80 };
      const b = { x: fromLeft ? W + 120 : -120, y: rand(-0.1, 0.35) * H };
      const c = { x: (a.x + b.x) / 2 + rand(-0.1, 0.1) * W, y: rand(0.05, 0.4) * H };
      const duration = rand(7000, 10500) * (small ? 0.8 : 1);

      const el = document.createElement("div");
      el.className = "rocket";
      el.style.width = `${size}px`;
      el.style.height = `${size * 2.1}px`;
      el.innerHTML = ROCKET_SVG;
      layer.appendChild(el);

      const t0 = performance.now();
      let lastPuff = 0;
      let frame = 0;
      const step = (now: number) => {
        rafs.delete(frame);
        const t = Math.min((now - t0) / duration, 1);
        const e = easeInOut(t);
        const p = bez(a, c, b, e);
        const v = bezTangent(a, c, b, e);
        const angle = Math.atan2(v.y, v.x) * (180 / Math.PI) + 90;
        el.style.transform = `translate(${p.x - size / 2}px, ${p.y - size * 1.05}px) rotate(${angle}deg)`;

        // Exhaust puffs from the nozzle, a little behind the rocket
        if (now - lastPuff > (small ? 70 : 45)) {
          lastPuff = now;
          const len = Math.hypot(v.x, v.y) || 1;
          const back = size * 0.95;
          const puff = document.createElement("span");
          puff.className = "rocket-puff";
          const s = rand(0.6, 1.1) * size * 0.45;
          puff.style.width = puff.style.height = `${s}px`;
          puff.style.left = `${p.x - (v.x / len) * back - s / 2 + rand(-2, 2)}px`;
          puff.style.top = `${p.y - (v.y / len) * back - s / 2 + rand(-2, 2)}px`;
          puff.addEventListener("animationend", () => puff.remove(), { once: true });
          layer.appendChild(puff);
        }

        if (t < 1 && alive) {
          frame = requestAnimationFrame(step);
          rafs.add(frame);
        } else {
          el.remove();
          flying--;
        }
      };
      frame = requestAnimationFrame(step);
      rafs.add(frame);
    };

    const schedule = (delay: number) => {
      timer = window.setTimeout(() => {
        launch();
        schedule(rand(10000, 18000));
      }, delay);
    };
    schedule(2500);

    const onLaunch = () => launch();
    window.addEventListener("space:launch", onLaunch);

    return () => {
      alive = false;
      clearTimeout(timer);
      rafs.forEach(cancelAnimationFrame);
      window.removeEventListener("space:launch", onLaunch);
      layer.replaceChildren();
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
    />
  );
}
