"use client";

import { useEffect, useRef, useState } from "react";

/*
 * The page's closing piece.
 *  1. Decode: when it scrolls into view, each letter cycles through random
 *     glyphs and locks in, left to right.
 *  2. Gravity: a click scatters the letters away from the click; they fall,
 *     tumble and pile up on the floor. Grab and throw them.
 *  3. Rebuild: a second click calls an AGV (the warehouse robots Vaibhav
 *     builds software for). It sweeps the floor, scoops every letter into
 *     its cargo bed, rolls to the centre and launches them back into place.
 *
 * Small custom physics (boxes vs floor/walls, circles between letters);
 * everything is driven imperatively from one rAF loop that only runs while
 * something moves.
 */

const NAME = "VAIBHAV GUPTA";
const WORDS = NAME.split(" ");
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+/<>=?@";

const GRAVITY = 2600; // px/s²
const FLOOR_INSET = 46; // px from the stage bottom to the floor line
const HALF_PI = Math.PI / 2;

type Mode = "home" | "free" | "drag" | "carried" | "flying";
type Phase = "decoding" | "assembled" | "fallen" | "rebuilding";

interface Body {
  el: HTMLSpanElement;
  index: number;
  w: number; h: number;
  homeX: number; homeY: number;
  x: number; y: number; a: number; s: number;
  vx: number; vy: number; va: number;
  mode: Mode;
  slot: number; slotA: number;
  fromX: number; fromY: number; fromA: number; fromS: number; t: number; spin: number;
}

interface Robot {
  x: number; dir: 1 | -1;
  step: "off" | "sweep" | "center" | "launch" | "exit";
  carried: number; launched: number; nextLaunch: number; wheel: number;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const HINTS: Record<Phase, string> = {
  decoding: "Receiving transmission…",
  assembled: "Click the name to switch gravity on",
  fallen: "Drag & throw · click to call the AGV",
  rebuilding: "AGV-01 redeploying letters…",
};

function AgvRobot() {
  return (
    <svg viewBox="0 0 120 60" width="100%" height="100%" overflow="visible" aria-hidden="true">
      <defs>
        <linearGradient id="agv-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#174a33" />
          <stop offset="1" stopColor="#0a1d14" />
        </linearGradient>
        <linearGradient id="agv-beam" x1="0" x2="1">
          <stop offset="0" stopColor="#fffbe0" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fffbe0" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M114 30 L178 16 L178 56 Z" fill="url(#agv-beam)" />
      {/* lift tray (cargo bed) */}
      <rect x="22" y="21" width="4" height="5" fill="#3ddc84" opacity="0.7" />
      <rect x="78" y="21" width="4" height="5" fill="#3ddc84" opacity="0.7" />
      <rect x="12" y="15" width="82" height="7" rx="2" fill="#24443a" stroke="#3ddc84" strokeWidth="1" />
      {/* chassis */}
      <rect x="6" y="24" width="108" height="22" rx="8" fill="url(#agv-body)" stroke="rgba(157,255,203,0.45)" strokeWidth="1" />
      <rect x="12" y="38" width="96" height="3" rx="1.5" fill="#3ddc84" opacity="0.85" />
      <text className="agv-label" x="15" y="33.5" fontSize="6.5" fontFamily="monospace" fill="#9dffcb" opacity="0.75">AGV-01</text>
      {/* sensor head with eyes */}
      <rect x="95" y="11" width="19" height="15" rx="4" fill="#06120d" stroke="#3ddc84" strokeWidth="1.2" />
      <g className="agv-eyes">
        <circle cx="101" cy="18.5" r="1.8" fill="#9dffcb" />
        <circle cx="108" cy="18.5" r="1.8" fill="#9dffcb" />
      </g>
      <rect x="99" y="5" width="11" height="6" rx="3" fill="#1c3a2d" />
      <circle className="agv-beacon" cx="104.5" cy="5" r="1.6" fill="#3ddc84" />
      <ellipse cx="114" cy="31" rx="2" ry="3" fill="#fffbe0" />
      {/* wheels */}
      {[28, 92].map((cx) => (
        <g key={cx} className="agv-wheel" style={{ transformOrigin: `${cx}px 50px` }}>
          <circle cx={cx} cy="50" r="9" fill="#0b1612" stroke="#3ddc84" strokeWidth="2" />
          <path d={`M${cx - 6} 50 H${cx + 6} M${cx} 44 V56`} stroke="#3ddc84" strokeWidth="1.5" opacity="0.6" />
        </g>
      ))}
    </svg>
  );
}

/* ── Engine: plain class, outside React ───────────────────── */
class FinaleEngine {
  private bodies: Body[];
  private robot: Robot = { x: -200, dir: 1, step: "off", carried: 0, launched: 0, nextLaunch: 0, wheel: 0 };
  private phase: Phase = "assembled";
  private raf = 0;
  private lastFrame = 0;
  private restTime = 0;
  private drag: {
    body: Body | null; ox: number; oy: number; sx: number; sy: number;
    moved: boolean; lx: number; ly: number; lt: number; vx: number; vy: number;
  } | null = null;
  private decodeTimer = 0;
  private ro: ResizeObserver;
  private io: IntersectionObserver;
  readonly reduced: boolean;

  constructor(
    private stage: HTMLDivElement,
    private robotEl: HTMLDivElement,
    private onPhase: (p: Phase) => void,
  ) {
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.bodies = Array.from(stage.querySelectorAll<HTMLSpanElement>("[data-letter]")).map((el, index) => ({
      el, index, w: 0, h: 0, homeX: 0, homeY: 0, x: 0, y: 0, a: 0, s: 1,
      vx: 0, vy: 0, va: 0, mode: "home" as Mode, slot: 0, slotA: 0,
      fromX: 0, fromY: 0, fromA: 0, fromS: 1, t: 0, spin: 1,
    }));
    this.measure();
    this.render();

    this.ro = new ResizeObserver(() => this.onResize());
    this.ro.observe(stage);
    this.io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || this.reduced) return;
      this.io.disconnect();
      this.decode();
    }, { threshold: 0.45 });
    this.io.observe(stage);
  }

  destroy() {
    this.ro.disconnect();
    this.io.disconnect();
    clearInterval(this.decodeTimer);
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    for (const b of this.bodies) b.el.style.transform = "";
  }

  private setPhase(p: Phase) {
    this.phase = p;
    this.onPhase(p);
  }

  // Robot grows with the stage so it stays in proportion to the letters
  private get robotScale() {
    return Math.min(1.6, Math.max(0.8, this.stage.clientWidth / 820));
  }

  // ── Layout ───────────────────────────────────────────────
  private measure() {
    for (const b of this.bodies) {
      b.w = b.el.offsetWidth;
      b.h = b.el.offsetHeight;
      b.homeX = b.el.offsetLeft + b.w / 2;
      b.homeY = b.el.offsetTop + b.h / 2;
      if (b.mode === "home") { b.x = b.homeX; b.y = b.homeY; }
    }
  }

  private onResize() {
    this.measure();
    const W = this.stage.clientWidth, H = this.stage.clientHeight;
    for (const b of this.bodies) {
      if (b.mode === "free") {
        b.x = Math.min(b.x, W - 10);
        b.y = Math.min(b.y, H - FLOOR_INSET - 10);
      }
    }
    this.render();
    if (this.phase === "fallen") this.wake();
  }

  private render() {
    for (const b of this.bodies) {
      b.el.style.transform = b.mode === "home"
        ? ""
        : `translate(${b.x - b.homeX}px, ${b.y - b.homeY}px) rotate(${b.a}rad) scale(${b.s})`;
    }
    const r = this.robot, re = this.robotEl, k = this.robotScale;
    re.style.width = `${120 * k}px`;
    re.style.height = `${60 * k}px`;
    re.style.marginLeft = `${-60 * k}px`;
    re.style.transform = `translateX(${r.x}px) scaleX(${r.dir})`;
    re.style.visibility = r.step === "off" ? "hidden" : "visible";
    // The robot mirrors when reversing; keep its label readable
    re.querySelector<SVGTextElement>(".agv-label")?.style.setProperty("transform", `scaleX(${r.dir})`);
    re.querySelectorAll<SVGGElement>(".agv-wheel").forEach((g) => (g.style.transform = `rotate(${r.wheel}rad)`));
  }

  // ── Decode ───────────────────────────────────────────────
  private decode() {
    this.setPhase("decoding");
    const els = this.bodies.map((b) => b.el);
    const finals = els.map((el) => el.textContent ?? "");
    const start = performance.now();
    this.decodeTimer = window.setInterval(() => {
      const t = performance.now() - start;
      let done = true;
      els.forEach((el, i) => {
        if (t > 350 + i * 85) el.textContent = finals[i];
        else { done = false; el.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]; }
      });
      if (done) {
        clearInterval(this.decodeTimer);
        this.measure(); // glyph widths changed while decoding
        this.setPhase("assembled");
      }
    }, 45);
  }

  // ── Simulation ───────────────────────────────────────────
  private step(dt: number) {
    const W = this.stage.clientWidth, H = this.stage.clientHeight;
    const floorY = H - FLOOR_INSET;
    const all = this.bodies;
    const k = this.robotScale;
    const bedTop = floorY - 45 * k;
    const r = this.robot;

    const driveTo = (target: number, speed: number) => {
      const d = target - r.x;
      const dx = Math.sign(d) * Math.min(Math.abs(d), speed * dt);
      r.x += dx;
      r.wheel += dx / (9 * k);
      if (Math.abs(dx) > 0.01) r.dir = dx > 0 ? 1 : -1;
      return Math.abs(d) < 1;
    };
    const collect = (b: Body) => {
      b.mode = "carried";
      b.slot = r.carried++;
      b.slotA = rand(-0.5, 0.5) + Math.round(rand(-1, 1)) * HALF_PI;
      b.vx = b.vy = b.va = 0;
    };

    // Robot behaviour
    if (r.step === "sweep") {
      const done = driveTo(W * 0.9, 760);
      for (const b of all) if (b.mode === "free" && b.x < r.x + 50 * k) collect(b);
      if (done) r.step = "center";
    } else if (r.step === "center") {
      for (const b of all) if (b.mode === "free") collect(b);
      if (driveTo(W / 2, 620)) { r.step = "launch"; r.nextLaunch = 0.25; }
    } else if (r.step === "launch") {
      r.nextLaunch -= dt;
      if (r.nextLaunch <= 0 && r.launched < all.length) {
        const b = all[r.launched++]; // name order: V, A, I, B, …
        b.mode = "flying";
        b.fromX = b.x; b.fromY = b.y; b.fromA = b.a; b.fromS = b.s; b.t = 0;
        b.spin = Math.random() < 0.5 ? -1 : 1;
        r.nextLaunch = 0.11;
      }
      if (all.every((b) => b.mode === "home")) r.step = "exit";
    } else if (r.step === "exit") {
      if (driveTo(W + 220, 820)) {
        r.step = "off";
        this.setPhase("assembled");
      }
    }

    // Letters
    for (const b of all) {
      if (b.mode === "carried") {
        // Ride in the cargo bed, shrunk down and jumbled
        const col = b.slot % 4, row = Math.floor(b.slot / 4);
        const tx = r.x + (-24 + col * 15 + row * 5) * k * r.dir;
        // Sit on the tray: half the shrunken letter height, rows stacked
        const ty = bedTop - (b.h * 0.3) / 2 - row * b.h * 0.3 * 0.55;
        const f = Math.min(1, dt * 14);
        b.x += (tx - b.x) * f;
        b.y += (ty - b.y) * f;
        b.a += (b.slotA - b.a) * f;
        b.s += (0.3 - b.s) * f;
      } else if (b.mode === "flying") {
        b.t = Math.min(1, b.t + dt / 0.75);
        const e = easeInOut(b.t);
        const cx = (b.fromX + b.homeX) / 2, cy = Math.min(b.fromY, b.homeY) - 140;
        b.x = (1 - e) * (1 - e) * b.fromX + 2 * (1 - e) * e * cx + e * e * b.homeX;
        b.y = (1 - e) * (1 - e) * b.fromY + 2 * (1 - e) * e * cy + e * e * b.homeY;
        b.a = (b.fromA + b.spin * 2 * Math.PI) * (1 - e);
        b.s = b.fromS + (1 - b.fromS) * e;
        if (b.t >= 1) {
          b.mode = "home"; b.a = 0; b.s = 1; b.x = b.homeX; b.y = b.homeY;
          b.el.classList.remove("locked");
          void b.el.offsetWidth; // restart the lock-in flash
          b.el.classList.add("locked");
        }
      } else if (b.mode === "free") {
        b.vy += GRAVITY * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.a += b.va * dt;
        b.va *= 1 - Math.min(1, 0.8 * dt);
        const c = Math.abs(Math.cos(b.a)), s = Math.abs(Math.sin(b.a));
        const hx = (b.w / 2) * c + (b.h / 2) * s;
        const hy = (b.w / 2) * s + (b.h / 2) * c;
        if (b.y + hy > floorY) {
          b.y = floorY - hy;
          b.vy = b.vy > 90 ? -b.vy * 0.32 : 0;
          b.vx *= 1 - Math.min(1, 5 * dt);
          // Tip over onto the nearest flat side
          const snap = Math.round(b.a / HALF_PI) * HALF_PI;
          b.va += (snap - b.a) * 60 * dt + b.vx * 0.0025;
          b.va *= 1 - Math.min(1, 9 * dt);
        }
        if (b.x - hx < 0) { b.x = hx; b.vx = Math.abs(b.vx) * 0.5; b.va *= -0.5; }
        if (b.x + hx > W) { b.x = W - hx; b.vx = -Math.abs(b.vx) * 0.5; b.va *= -0.5; }
      }
    }

    // Letter-letter collisions (circles); a dragged letter is immovable
    const solid = all.filter((b) => b.mode === "free" || b.mode === "drag");
    for (let i = 0; i < solid.length; i++) {
      for (let j = i + 1; j < solid.length; j++) {
        const p = solid[i], q = solid[j];
        const dx = q.x - p.x, dy = q.y - p.y;
        const d = Math.hypot(dx, dy) || 0.01;
        const overlap = 0.3 * (p.w + p.h) + 0.3 * (q.w + q.h) - d;
        if (overlap <= 0) continue;
        const nx = dx / d, ny = dy / d;
        const pFixed = p.mode === "drag", qFixed = q.mode === "drag";
        const wp = pFixed ? 0 : qFixed ? 1 : 0.5;
        const wq = qFixed ? 0 : pFixed ? 1 : 0.5;
        p.x -= nx * overlap * wp; p.y -= ny * overlap * wp;
        q.x += nx * overlap * wq; q.y += ny * overlap * wq;
        const rv = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
        if (rv < 0) {
          const imp = -1.2 * rv;
          p.vx -= nx * imp * wp; p.vy -= ny * imp * wp;
          q.vx += nx * imp * wq; q.vy += ny * imp * wq;
          p.va += (Math.random() - 0.5) * 0.02 * imp * wp;
          q.va += (Math.random() - 0.5) * 0.02 * imp * wq;
        }
      }
    }
  }

  private tick = (now: number) => {
    const dt = this.lastFrame ? Math.min((now - this.lastFrame) / 1000, 1 / 30) : 1 / 60;
    this.lastFrame = now;
    for (let i = 0; i < 3; i++) this.step(dt / 3);
    this.render();

    // Sleep once everything has settled and nothing is happening
    const busy = this.phase === "rebuilding" || !!this.drag?.body ||
      this.bodies.some((b) => b.mode === "free" && (Math.abs(b.vx) + Math.abs(b.vy) > 6 || Math.abs(b.va) > 0.05));
    this.restTime = busy ? 0 : this.restTime + dt;
    if (this.restTime > 0.6 || this.phase === "assembled") {
      this.raf = 0;
      this.lastFrame = 0;
      return;
    }
    this.raf = requestAnimationFrame(this.tick);
  };

  private wake() {
    this.restTime = 0;
    if (!this.raf) this.raf = requestAnimationFrame(this.tick);
  }

  // ── Actions ──────────────────────────────────────────────
  private drop(px?: number, py?: number) {
    this.measure();
    const cx = px ?? this.stage.clientWidth / 2;
    const cy = py ?? this.stage.clientHeight * 0.3;
    for (const b of this.bodies) {
      const dx = b.homeX - cx, dy = b.homeY - cy;
      const d = Math.hypot(dx, dy) || 1;
      const push = 900 * Math.max(0.15, 1 - d / 700);
      b.mode = "free";
      b.x = b.homeX; b.y = b.homeY; b.a = 0; b.s = 1;
      b.vx = (dx / d) * push + rand(-120, 120);
      b.vy = (dy / d) * push * 0.6 - rand(150, 450);
      b.va = rand(-7, 7);
    }
    this.setPhase("fallen");
    this.wake();
  }

  private rebuild() {
    this.measure();
    Object.assign(this.robot, { x: -140, dir: 1, step: "sweep", carried: 0, launched: 0, nextLaunch: 0 });
    this.setPhase("rebuilding");
    this.wake();
  }

  toggle(px?: number, py?: number) {
    if (this.reduced) return;
    if (this.phase === "assembled") this.drop(px, py);
    else if (this.phase === "fallen") this.rebuild();
  }

  // ── Pointer: click anywhere to toggle, drag letters when fallen ─
  private local(e: PointerEvent | React.PointerEvent) {
    const r = this.stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  pointerDown(e: React.PointerEvent) {
    if (e.button !== 0) return;
    const p = this.local(e);
    let body: Body | null = null;
    if (this.phase === "fallen") {
      const letter = (e.target as HTMLElement).closest<HTMLSpanElement>("[data-letter]");
      body = this.bodies.find((b) => b.el === letter && b.mode === "free") ?? null;
    }
    this.drag = {
      body, ox: body ? body.x - p.x : 0, oy: body ? body.y - p.y : 0,
      sx: p.x, sy: p.y, moved: false, lx: p.x, ly: p.y, lt: performance.now(), vx: 0, vy: 0,
    };
    this.stage.setPointerCapture(e.pointerId);
  }

  pointerMove(e: React.PointerEvent) {
    const d = this.drag;
    if (!d) return;
    const p = this.local(e);
    if (!d.moved && Math.hypot(p.x - d.sx, p.y - d.sy) > 6) {
      d.moved = true;
      if (d.body) { d.body.mode = "drag"; this.wake(); }
    }
    if (d.moved && d.body) {
      const now = performance.now();
      const dt = Math.max((now - d.lt) / 1000, 0.001);
      d.vx = d.vx * 0.6 + ((p.x - d.lx) / dt) * 0.4;
      d.vy = d.vy * 0.6 + ((p.y - d.ly) / dt) * 0.4;
      d.lx = p.x; d.ly = p.y; d.lt = now;
      d.body.x = p.x + d.ox;
      d.body.y = p.y + d.oy;
      d.body.va *= 0.9;
    }
  }

  pointerUp(e: React.PointerEvent) {
    const d = this.drag;
    this.drag = null;
    if (!d) return;
    if (d.moved && d.body) {
      const cap = 4200;
      d.body.mode = "free";
      d.body.vx = Math.max(-cap, Math.min(cap, d.vx));
      d.body.vy = Math.max(-cap, Math.min(cap, d.vy));
      d.body.va = d.vx * 0.004;
      this.wake();
    } else if (!d.moved && e.type === "pointerup") {
      this.toggle(d.sx, d.sy);
    }
  }
}

export default function NameFinale() {
  const stageRef = useRef<HTMLDivElement>(null);
  const robotRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<FinaleEngine | null>(null);
  const [phase, setPhase] = useState<Phase>("assembled");

  useEffect(() => {
    if (!stageRef.current || !robotRef.current) return;
    const engine = new FinaleEngine(stageRef.current, robotRef.current, setPhase);
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      engineRef.current?.toggle();
    }
  };

  const fallen = phase === "fallen";

  return (
    <section id="finale" aria-label="Signature" className="relative max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 mt-16">
      <p className="hud-label text-center mb-3">— End of transmission —</p>
      <div
        ref={stageRef}
        role="button"
        tabIndex={0}
        aria-label={`Vaibhav Gupta. ${HINTS[phase]}`}
        onPointerDown={(e) => engineRef.current?.pointerDown(e)}
        onPointerMove={(e) => engineRef.current?.pointerMove(e)}
        onPointerUp={(e) => engineRef.current?.pointerUp(e)}
        onPointerCancel={(e) => engineRef.current?.pointerUp(e)}
        onKeyDown={onKeyDown}
        className={`finale-stage relative h-[440px] sm:h-[560px] overflow-hidden rounded-3xl select-none outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60 ${
          phase === "assembled" || fallen ? "cursor-pointer" : ""
        }`}
        style={{ touchAction: fallen ? "none" : "pan-y" }}
      >
        <div
          aria-hidden="true"
          className="flex flex-wrap justify-center gap-x-[0.3em] px-4 pt-[80px] sm:pt-[110px] leading-none font-bold tracking-tight text-[clamp(54px,10.5vw,150px)]"
          style={{ fontFamily: "var(--font-outfit)" }}
        >
          {WORDS.map((word) => (
            <span key={word} className="whitespace-nowrap">
              {word.split("").map((ch, i) => (
                <span key={i} data-letter className={`finale-letter ${fallen ? "cursor-grab active:cursor-grabbing" : ""}`}>
                  {ch}
                </span>
              ))}
            </span>
          ))}
        </div>

        <p aria-live="polite" className="hud-label absolute inset-x-0 bottom-[16px] text-center pointer-events-none z-10">
          {HINTS[phase]}
        </p>

        {/* Planet surface */}
        <div aria-hidden="true" className="finale-floor absolute inset-x-0 bottom-0 pointer-events-none" style={{ height: FLOOR_INSET }} />

        {/* AGV robot (positioned by the physics loop) */}
        <div
          ref={robotRef}
          aria-hidden="true"
          className="absolute left-0 pointer-events-none"
          style={{ bottom: FLOOR_INSET - 1, visibility: "hidden" }}
        >
          <AgvRobot />
        </div>
      </div>
    </section>
  );
}
