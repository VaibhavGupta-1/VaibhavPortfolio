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
 * the space:warp event. With reduced motion it's a plain scroll.
 */

const ACCEL = 0.85; // s, speeding up
const DECEL = 0.75; // s, arriving
const STARS = 460;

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
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    let raf = 0;
    let running = false;

    const warp = (id: string) => {
      if (!document.getElementById(id)) return;
      if (prefersReducedMotion()) {
        document.getElementById(id)!.scrollIntoView({ block: "start" });
        return;
      }
      if (running) return;
      running = true;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const W = window.innerWidth;
      const H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.visibility = "visible";
      const cx = W / 2;
      const cy = H / 2;
      const maxR = Math.hypot(cx, cy);
      const stars: Star[] = Array.from({ length: STARS }, () => ({
        a: Math.random() * Math.PI * 2,
        r: Math.random() * maxR,
        v: 0.6 + Math.random() * 0.8,
        w: 0.5 + Math.random() * 1.3,
        tint: Math.floor(Math.random() * TINTS.length),
      }));

      const t0 = performance.now();
      let jumped = false;
      let last = t0;

      const frame = (now: number) => {
        const t = (now - t0) / 1000;
        const dt = Math.min((now - last) / 1000, 1 / 20);
        last = now;
        // speed 0 → 1 while accelerating, 1 → 0 arriving
        const speed = t < ACCEL ? Math.pow(t / ACCEL, 1.5) : Math.max(0, 1 - (t - ACCEL) / DECEL);
        const dim = t < ACCEL ? Math.min(1, t / ACCEL) * 0.88 : Math.max(0, 1 - (t - ACCEL) / DECEL) * 0.88;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = `rgba(2, 6, 4, ${dim})`;
        ctx.fillRect(0, 0, W, H);

        ctx.lineCap = "round";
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
          ctx.globalAlpha = Math.min(1, 0.45 + speed) * Math.min(1, s.r / 40) * (t < ACCEL ? 1 : speed + 0.2);
          ctx.lineWidth = s.w * (0.6 + speed);
          ctx.beginPath();
          ctx.moveTo(cx + cos * r0, cy + sin * r0);
          ctx.lineTo(cx + cos * s.r, cy + sin * s.r);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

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
      className="fixed inset-0 w-screen h-screen z-[80] pointer-events-none"
      style={{ visibility: "hidden" }}
    />
  );
}
