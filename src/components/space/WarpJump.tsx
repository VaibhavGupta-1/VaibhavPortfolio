"use client";

import { track } from "@/lib/analytics";
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/spaceEvents";

/*
 * Hyperspace jump between sections. Stars stretch into streaks rushing
 * past, a flash hides the jump (an instant scroll), then the streaks slow
 * and clear on arrival.
 *
 * Triggered by clicking any link marked data-warp (href="#section"), or by
 * the space:warp event. With reduced motion it's a plain jump.
 *
 * Timing runs on the animation frames' own clock, starting at the first
 * frame. Browsers stamp a frame with the time it began, which is often a
 * moment *before* the click that asked for it (Safari does this, and so
 * does Chrome on a busy page). Measuring from the click instead gave the
 * first frame a negative time, every star's radius became NaN, and only
 * the flash was left on screen.
 */

const ACCEL = 0.85; // s, speeding up
const DECEL = 0.75; // s, arriving
const MAX_DPR = 1.5;

type Star = { a: number; r: number; v: number; w: number; tint: number };
const TINTS = ["#ffffff", "#c9ffe2", "#3ddc84", "#5eead4"];

function jump(id: string) {
  track("warp", { to: id });
  const el = document.getElementById(id);
  if (!el) return;
  const html = document.documentElement;
  const prev = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";
  el.scrollIntoView({ block: "start" });
  html.style.scrollBehavior = prev;
  history.replaceState(null, "", `#${id}`);
}

export default function WarpJump() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let raf = 0;
    let running = false;

    const warp = (id: string) => {
      if (!document.getElementById(id)) return;
      if (prefersReducedMotion()) {
        jump(id);
        return;
      }
      if (running) return;
      running = true;

      // The canvas is fixed to the viewport (inset-0), so its own box is the
      // visible area, also on phones where the toolbars resize the viewport.
      const W = canvas.clientWidth || window.innerWidth;
      const H = canvas.clientHeight || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.visibility = "visible";
      const cx = W / 2;
      const cy = H / 2;
      const maxR = Math.hypot(cx, cy);
      // About 460 streaks on a laptop screen, fewer on a phone
      const count = Math.round(Math.min(460, Math.max(220, (W * H) / 2800)));
      const stars: Star[] = Array.from({ length: count }, () => ({
        a: Math.random() * Math.PI * 2,
        r: Math.random() * maxR,
        v: 0.6 + Math.random() * 0.8,
        w: 0.5 + Math.random() * 1.3,
        tint: Math.floor(Math.random() * TINTS.length),
      }));

      let start = -1;
      let last = 0;
      let jumped = false;

      const frame = (now: number) => {
        if (start < 0) start = last = now;
        const t = (now - start) / 1000;
        const dt = Math.min(Math.max((now - last) / 1000, 0), 1 / 20);
        last = now;
        // speed 0 → 1 while accelerating, 1 → 0 arriving
        const speed = t < ACCEL ? Math.pow(t / ACCEL, 1.5) : Math.max(0, 1 - (t - ACCEL) / DECEL);
        const dim = (t < ACCEL ? t / ACCEL : Math.max(0, 1 - (t - ACCEL) / DECEL)) * 0.88;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = `rgba(2, 6, 4, ${dim})`;
        ctx.fillRect(0, 0, W, H);

        // Streaks add up where they overlap, so the tunnel glows toward its centre
        ctx.globalCompositeOperation = "lighter";
        ctx.lineCap = "round";
        const fadeOut = t < ACCEL ? 1 : speed + 0.2;
        for (const s of stars) {
          s.r += (40 + speed * 2600 * s.v) * dt * (0.15 + s.r / maxR);
          if (s.r > maxR) {
            s.r = Math.random() * maxR * 0.15;
            s.a = Math.random() * Math.PI * 2;
          }
          const len = 3 + speed * 420 * s.v * Math.pow(s.r / maxR, 0.8);
          const cos = Math.cos(s.a);
          const sin = Math.sin(s.a);
          const r0 = Math.max(0, s.r - len);
          ctx.strokeStyle = TINTS[s.tint];
          ctx.globalAlpha = Math.min(1, 0.45 + speed) * Math.min(1, s.r / 40) * fadeOut;
          ctx.lineWidth = s.w * (0.6 + speed);
          ctx.beginPath();
          ctx.moveTo(cx + cos * r0, cy + sin * r0);
          ctx.lineTo(cx + cos * s.r, cy + sin * s.r);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";

        // The flash that covers the jump
        const flash = Math.max(0, 1 - Math.abs(t - ACCEL) / 0.14);
        if (flash > 0) {
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
          g.addColorStop(0, `rgba(230, 255, 242, ${flash})`);
          g.addColorStop(0.5, `rgba(61, 220, 132, ${flash * 0.55})`);
          g.addColorStop(1, `rgba(2, 6, 4, ${flash * 0.3})`);
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, W, H);
        }

        if (!jumped && t >= ACCEL) {
          jumped = true;
          jump(id);
        }
        if (t < ACCEL + DECEL) {
          raf = requestAnimationFrame(frame);
        } else {
          ctx.clearRect(0, 0, W, H);
          canvas.style.visibility = "hidden";
          running = false;
        }
      };
      raf = requestAnimationFrame(frame);
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[data-warp]");
      const href = a?.getAttribute("href");
      if (!href?.startsWith("#")) return;
      e.preventDefault();
      warp(href.slice(1));
    };
    const onEvent = (e: Event) => {
      const target = (e as CustomEvent<{ target: string }>).detail?.target;
      if (target) warp(target);
    };

    document.addEventListener("click", onClick);
    window.addEventListener("space:warp", onEvent);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("click", onClick);
      window.removeEventListener("space:warp", onEvent);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-[80] pointer-events-none"
      style={{ visibility: "hidden" }}
    />
  );
}
