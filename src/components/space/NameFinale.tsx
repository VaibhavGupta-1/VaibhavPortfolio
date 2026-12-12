"use client";

import { useEffect, useRef, useState } from "react";
import type MatterNS from "matter-js";

/*
 * The page's closing piece.
 *  1. Decode: each letter is a 5x7 constellation of glowing blocks (some
 *     of them twinkling stars). When it scrolls into view the blocks flicker
 *     as signal noise and resolve into the name, left to right.
 *  2. Gravity: a click scatters the letters away from the click. They are
 *     real rigid bodies shaped like their blocks (matter-js), so they land,
 *     tip, slide, hook into each other and come to rest naturally.
 *     Grab and throw them.
 *  3. Rebuild: a second click calls an AGV (the warehouse robots Vaibhav
 *     builds software for). It sweeps the floor, scoops every letter into
 *     its cargo bed, rolls to the centre and launches them back into place.
 *
 * matter-js is loaded only when this section comes near the screen.
 */

type Matter = typeof MatterNS;
let matterPromise: Promise<Matter> | null = null;
const loadMatter = () =>
  (matterPromise ??= import("matter-js").then((m) => ((m as unknown as { default?: Matter }).default ?? m) as Matter));

// 5x7 block glyphs (the I is 3 wide)
const GLYPHS: Record<string, string[]> = {
  V: ["1...1", "1...1", "1...1", "1...1", "1...1", ".1.1.", "..1.."],
  A: [".111.", "1...1", "1...1", "11111", "1...1", "1...1", "1...1"],
  I: ["111", ".1.", ".1.", ".1.", ".1.", ".1.", "111"],
  B: ["1111.", "1...1", "1...1", "1111.", "1...1", "1...1", "1111."],
  H: ["1...1", "1...1", "1...1", "11111", "1...1", "1...1", "1...1"],
  G: [".111.", "1...1", "1....", "1.111", "1...1", "1...1", ".111."],
  U: ["1...1", "1...1", "1...1", "1...1", "1...1", "1...1", ".111."],
  P: ["1111.", "1...1", "1...1", "1111.", "1....", "1....", "1...."],
  T: ["11111", "..1..", "..1..", "..1..", "..1..", "..1..", "..1.."],
};
const WORDS = ["VAIBHAV", "GUPTA"];

const FLOOR_INSET = 46; // px from the stage bottom to the floor line
const STEP_MS = 1000 / 120; // fixed physics step
const MAX_SPEED = 26; // px per 16.7 ms (≈1560 px/s)

type Mode = "home" | "free" | "carried" | "flying";
type Phase = "decoding" | "assembled" | "fallen" | "rebuilding";

interface Letter {
  el: HTMLSpanElement;
  cells: HTMLSpanElement[];
  glyph: string[];
  cols: number;
  w: number; h: number;
  homeX: number; homeY: number;     // box centre at rest (stage px)
  x: number; y: number; a: number; s: number; // box centre / angle / scale now
  mode: Mode;
  body: MatterNS.Body | null;
  comX: number; comY: number;       // centre of mass relative to box centre (unrotated)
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
// Deterministic "random" so server and client render the same stars
const isStar = (li: number, ci: number) => ((li * 31 + ci * 17) * 2654435761) % 1000 < 140;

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
      <rect x="22" y="21" width="4" height="5" fill="#3ddc84" opacity="0.7" />
      <rect x="78" y="21" width="4" height="5" fill="#3ddc84" opacity="0.7" />
      <rect x="12" y="15" width="82" height="7" rx="2" fill="#24443a" stroke="#3ddc84" strokeWidth="1" />
      <rect x="6" y="24" width="108" height="22" rx="8" fill="url(#agv-body)" stroke="rgba(157,255,203,0.45)" strokeWidth="1" />
      <rect x="12" y="38" width="96" height="3" rx="1.5" fill="#3ddc84" opacity="0.85" />
      <text className="agv-label" x="15" y="33.5" fontSize="6.5" fontFamily="monospace" fill="#9dffcb" opacity="0.75">AGV-01</text>
      <rect x="95" y="11" width="19" height="15" rx="4" fill="#06120d" stroke="#3ddc84" strokeWidth="1.2" />
      <g className="agv-eyes">
        <circle cx="101" cy="18.5" r="1.8" fill="#9dffcb" />
        <circle cx="108" cy="18.5" r="1.8" fill="#9dffcb" />
      </g>
      <rect x="99" y="5" width="11" height="6" rx="3" fill="#1c3a2d" />
      <circle className="agv-beacon" cx="104.5" cy="5" r="1.6" fill="#3ddc84" />
      <ellipse cx="114" cy="31" rx="2" ry="3" fill="#fffbe0" />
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
  private letters: Letter[];
  private robot: Robot = { x: -200, dir: 1, step: "off", carried: 0, launched: 0, nextLaunch: 0, wheel: 0 };
  private phase: Phase = "assembled";
  private raf = 0;
  private lastFrame = 0;
  private acc = 0;
  private M: Matter | null = null;
  private engine: MatterNS.Engine | null = null;
  private walls: MatterNS.Body[] = [];
  private grab: MatterNS.Constraint | null = null;
  private press: { x: number; y: number; moved: boolean; letter: Letter | null } | null = null;
  private decodeTimer = 0;
  private calmTime = 0;      // how long every letter has been nearly still
  private sinceInteract = 0; // seconds since the last drop/throw/collect
  private ro: ResizeObserver;
  private io: IntersectionObserver;
  private preload: IntersectionObserver;
  readonly reduced: boolean;

  constructor(
    private stage: HTMLDivElement,
    private robotEl: HTMLDivElement,
    private onPhase: (p: Phase) => void,
  ) {
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.letters = Array.from(stage.querySelectorAll<HTMLSpanElement>("[data-letter]")).map((el) => {
      const glyph = GLYPHS[el.dataset.letter!];
      return {
        el, glyph, cols: glyph[0].length,
        cells: Array.from(el.querySelectorAll<HTMLSpanElement>(".px")),
        w: 0, h: 0, homeX: 0, homeY: 0, x: 0, y: 0, a: 0, s: 1,
        mode: "home" as Mode, body: null, comX: 0, comY: 0, slot: 0, slotA: 0,
        fromX: 0, fromY: 0, fromA: 0, fromS: 1, t: 0, spin: 1,
      };
    });
    this.measure();
    this.render();

    this.ro = new ResizeObserver(() => this.onResize());
    this.ro.observe(stage);
    // Fetch the physics engine a little before it's needed
    this.preload = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || this.reduced) return;
      this.preload.disconnect();
      loadMatter().then((M) => (this.M = M));
    }, { rootMargin: "600px 0px" });
    this.preload.observe(stage);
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
    this.preload.disconnect();
    clearInterval(this.decodeTimer);
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    if (this.engine && this.M) this.M.Engine.clear(this.engine);
    for (const l of this.letters) l.el.style.transform = "";
  }

  private setPhase(p: Phase) {
    this.phase = p;
    this.onPhase(p);
  }

  // Robot grows with the stage so it stays in proportion to the letters
  private get robotScale() {
    return Math.min(1.6, Math.max(0.8, this.stage.clientWidth / 820));
  }

  private get floorY() {
    return this.stage.clientHeight - FLOOR_INSET;
  }

  // ── Layout ───────────────────────────────────────────────
  private measure() {
    for (const l of this.letters) {
      l.w = l.el.offsetWidth;
      l.h = l.el.offsetHeight;
      l.homeX = l.el.offsetLeft + l.w / 2;
      l.homeY = l.el.offsetTop + l.h / 2;
      if (l.mode === "home") { l.x = l.homeX; l.y = l.homeY; }
    }
  }

  private placeWalls() {
    if (!this.M || !this.engine) return;
    const { Bodies, Composite } = this.M;
    const W = this.stage.clientWidth, H = this.stage.clientHeight, T = 400;
    const opts = { isStatic: true, friction: 0.9, frictionStatic: 1, restitution: 0.05 };
    // Rebuilt on resize: static bodies are cheap and this avoids scaling maths
    if (this.walls.length) Composite.remove(this.engine.world, this.walls);
    this.walls = [
      Bodies.rectangle(W / 2, this.floorY + T / 2, W + 2 * T, T, opts), // floor
      Bodies.rectangle(-T / 2, H / 2 - H, T, H * 4, opts), // left
      Bodies.rectangle(W + T / 2, H / 2 - H, T, H * 4, opts), // right
    ];
    Composite.add(this.engine.world, this.walls);
    // Let resting letters react to the moved walls
    for (const b of Composite.allBodies(this.engine.world)) this.M.Sleeping.set(b, false);
  }

  private onResize() {
    this.measure();
    this.placeWalls();
    this.render();
    if (this.phase === "fallen") this.wake();
  }

  /** Box centre of a physics letter from its body's centre of mass. */
  private syncFromBody(l: Letter) {
    const b = l.body!;
    const c = Math.cos(b.angle), s = Math.sin(b.angle);
    l.a = b.angle;
    l.x = b.position.x - (c * l.comX - s * l.comY);
    l.y = b.position.y - (s * l.comX + c * l.comY);
  }

  private render() {
    for (const l of this.letters) {
      l.el.style.transform = l.mode === "home"
        ? ""
        : `translate(${l.x - l.homeX}px, ${l.y - l.homeY}px) rotate(${l.a}rad) scale(${l.s})`;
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

  // ── Decode: block noise resolving into the name ──────────
  private decode() {
    this.setPhase("decoding");
    const start = performance.now();
    this.decodeTimer = window.setInterval(() => {
      const t = performance.now() - start;
      let done = true;
      this.letters.forEach((l, i) => {
        const locked = t > 450 + i * 90;
        if (!locked) done = false;
        l.cells.forEach((c, ci) => {
          const on = locked
            ? l.glyph[Math.floor(ci / l.cols)][ci % l.cols] === "1"
            : Math.random() < 0.38;
          c.dataset.on = on ? "1" : "0";
        });
      });
      if (done) {
        clearInterval(this.decodeTimer);
        this.setPhase("assembled");
      }
    }, 55);
  }

  // ── Physics bodies ───────────────────────────────────────
  /**
   * One compound body per letter, shaped like its blocks. Blocks are merged
   * into as few solid bars as possible (vertical stems first, then
   * horizontal runs), which keeps contacts stable and stops thin strips
   * from rocking or slipping through each other.
   */
  private makeBody(l: Letter): MatterNS.Body {
    const { Bodies, Body } = this.M!;
    const cell = l.w / l.cols;
    const rows = l.glyph.length;
    const left = l.homeX - l.w / 2, top = l.homeY - l.h / 2;
    const on = (r: number, c: number) => l.glyph[r][c] === "1";
    const used = l.glyph.map((row) => row.split("").map(() => false));
    const parts: MatterNS.Body[] = [];
    const bar = (c: number, r: number, w: number, h: number) => {
      for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) used[y][x] = true;
      parts.push(Bodies.rectangle(left + (c + w / 2) * cell, top + (r + h / 2) * cell, w * cell, h * cell));
    };
    for (let c = 0; c < l.cols; c++) {
      for (let r = 0; r < rows; r++) {
        if (!on(r, c) || used[r][c]) continue;
        let e = r;
        while (e < rows && on(e, c) && !used[e][c]) e++;
        if (e - r >= 2) bar(c, r, 1, e - r);
      }
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < l.cols; c++) {
        if (!on(r, c) || used[r][c]) continue;
        let e = c;
        while (e < l.cols && on(r, e) && !used[r][e]) e++;
        bar(c, r, e - c, 1);
      }
    }
    const body = Body.create({
      parts,
      friction: 0.6,
      frictionStatic: 1,
      frictionAir: 0.012,
      restitution: 0.12,
      density: 0.0016,
      sleepThreshold: 40,
      slop: 0.02,
    });
    l.comX = body.position.x - l.homeX;
    l.comY = body.position.y - l.homeY;
    return body;
  }

  private ensureEngine() {
    if (this.engine || !this.M) return;
    this.engine = this.M.Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 });
    this.engine.gravity.y = 1;
    this.engine.gravity.scale = 0.0021;
    this.placeWalls();
  }

  // ── Simulation step (robot + carried/flying letters) ─────
  private step(dt: number) {
    const W = this.stage.clientWidth;
    const k = this.robotScale;
    const bedTop = this.floorY - 45 * k;
    const r = this.robot;
    const M = this.M;

    for (const l of this.letters) if (l.mode === "free" && l.body) this.syncFromBody(l);

    const driveTo = (target: number, speed: number) => {
      const d = target - r.x;
      const dx = Math.sign(d) * Math.min(Math.abs(d), speed * dt);
      r.x += dx;
      r.wheel += dx / (9 * k);
      if (Math.abs(dx) > 0.01) r.dir = dx > 0 ? 1 : -1;
      return Math.abs(d) < 1;
    };
    const collect = (l: Letter) => {
      if (l.body && M && this.engine) M.Composite.remove(this.engine.world, l.body);
      l.body = null;
      l.mode = "carried";
      l.slot = r.carried++;
      l.slotA = rand(-0.4, 0.4);
      this.sinceInteract = 0;
      // Wake anything that was resting on it, so it falls naturally
      if (M && this.engine) for (const b of M.Composite.allBodies(this.engine.world)) M.Sleeping.set(b, false);
    };

    if (r.step === "sweep") {
      const done = driveTo(W * 0.9, 720);
      for (const l of this.letters) if (l.mode === "free" && l.x < r.x + 50 * k) collect(l);
      if (done) r.step = "center";
    } else if (r.step === "center") {
      for (const l of this.letters) if (l.mode === "free") collect(l);
      if (driveTo(W / 2, 620)) { r.step = "launch"; r.nextLaunch = 0.25; }
    } else if (r.step === "launch") {
      r.nextLaunch -= dt;
      if (r.nextLaunch <= 0 && r.launched < this.letters.length) {
        const l = this.letters[r.launched++]; // name order: V, A, I, B, …
        l.mode = "flying";
        l.fromX = l.x; l.fromY = l.y; l.fromA = l.a; l.fromS = l.s; l.t = 0;
        l.spin = Math.random() < 0.5 ? -1 : 1;
        r.nextLaunch = 0.11;
      }
      if (this.letters.every((l) => l.mode === "home")) r.step = "exit";
    } else if (r.step === "exit") {
      if (driveTo(W + 220, 820)) {
        r.step = "off";
        this.setPhase("assembled");
      }
    }

    for (const l of this.letters) {
      if (l.mode === "carried") {
        // Ride in the cargo bed, shrunk down and stacked
        const col = l.slot % 4, row = Math.floor(l.slot / 4);
        const tx = r.x + (-24 + col * 15 + row * 5) * k * r.dir;
        const ty = bedTop - (l.h * 0.3) / 2 - row * l.h * 0.3 * 0.55;
        const f = Math.min(1, dt * 14);
        l.x += (tx - l.x) * f;
        l.y += (ty - l.y) * f;
        l.a += (l.slotA - l.a) * f;
        l.s += (0.3 - l.s) * f;
      } else if (l.mode === "flying") {
        l.t = Math.min(1, l.t + dt / 0.75);
        const e = easeInOut(l.t);
        const cx = (l.fromX + l.homeX) / 2, cy = Math.min(l.fromY, l.homeY) - 140;
        l.x = (1 - e) * (1 - e) * l.fromX + 2 * (1 - e) * e * cx + e * e * l.homeX;
        l.y = (1 - e) * (1 - e) * l.fromY + 2 * (1 - e) * e * cy + e * e * l.homeY;
        l.a = (l.fromA + l.spin * 2 * Math.PI) * (1 - e);
        l.s = l.fromS + (1 - l.fromS) * e;
        if (l.t >= 1) {
          l.mode = "home"; l.a = 0; l.s = 1; l.x = l.homeX; l.y = l.homeY;
          l.el.classList.remove("locked");
          void l.el.offsetWidth; // restart the lock-in flash
          l.el.classList.add("locked");
        }
      }
    }
  }

  private tick = (now: number) => {
    const dt = this.lastFrame ? Math.min((now - this.lastFrame) / 1000, 1 / 20) : 1 / 60;
    this.lastFrame = now;
    const live = this.letters.filter((l) => l.mode === "free" && l.body).map((l) => l.body!);
    if (this.engine && this.M) {
      const { Body, Engine, Sleeping } = this.M;
      this.acc += dt * 1000;
      while (this.acc >= STEP_MS) {
        // Cap speed so a hard throw can't tunnel through another letter
        for (const b of live) if (b.speed > MAX_SPEED) Body.setSpeed(b, MAX_SPEED);
        Engine.update(this.engine, STEP_MS);
        this.acc -= STEP_MS;
      }
      // Settle: once everything is nearly still for a moment (or nobody has
      // touched it for a while), put the letters to sleep so nothing wobbles.
      this.sinceInteract += dt;
      const calm = live.every((b) => b.isSleeping || (b.speed < 0.2 && b.angularSpeed < 0.004));
      this.calmTime = calm && !this.grab ? this.calmTime + dt : 0;
      if (this.calmTime > 0.6 || (this.sinceInteract > 12 && !this.grab)) {
        for (const b of live) Sleeping.set(b, true);
      }
    }
    this.step(dt);
    this.render();

    // Sleep once every letter has come to rest and nothing is happening
    const busy = this.phase === "rebuilding" || !!this.grab ||
      this.letters.some((l) => l.mode === "free" && l.body && !l.body.isSleeping);
    if (!busy || this.phase === "assembled") {
      this.raf = 0;
      this.lastFrame = 0;
      this.acc = 0;
      return;
    }
    this.raf = requestAnimationFrame(this.tick);
  };

  private wake() {
    if (!this.raf) this.raf = requestAnimationFrame(this.tick);
  }

  // ── Actions ──────────────────────────────────────────────
  private async drop(px?: number, py?: number) {
    this.M ??= await loadMatter();
    if (this.phase !== "assembled") return;
    this.ensureEngine();
    const { Body, Composite } = this.M;
    this.measure();
    this.placeWalls();
    const cx = px ?? this.stage.clientWidth / 2;
    const cy = py ?? this.stage.clientHeight * 0.3;
    for (const l of this.letters) {
      const body = this.makeBody(l);
      l.body = body;
      l.mode = "free";
      l.x = l.homeX; l.y = l.homeY; l.a = 0; l.s = 1;
      // A gentle push away from the click; gravity does the rest
      const dx = l.homeX - cx, dy = l.homeY - cy;
      const d = Math.hypot(dx, dy) || 1;
      const push = 9 * Math.max(0.2, 1 - d / 650); // px per 16.7 ms step
      Body.setVelocity(body, { x: (dx / d) * push + rand(-1.5, 1.5), y: (dy / d) * push * 0.5 - rand(2, 6) });
      Body.setAngularVelocity(body, rand(-0.08, 0.08));
      Composite.add(this.engine!.world, body);
    }
    this.sinceInteract = 0;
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
    if (this.phase === "assembled") void this.drop(px, py);
    else if (this.phase === "fallen") this.rebuild();
  }

  // ── Pointer: click anywhere to toggle, drag letters when fallen ─
  private local(e: React.PointerEvent) {
    const r = this.stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  private letterAt(p: { x: number; y: number }) {
    if (!this.M) return null;
    const { Query, Bounds } = this.M;
    const free = this.letters.filter((l) => l.mode === "free" && l.body);
    const exact = Query.point(free.map((l) => l.body!), p)[0];
    if (exact) return free.find((l) => l.body === exact) ?? null;
    // Forgiving: anywhere inside a letter's bounding box
    return free.find((l) => Bounds.contains(l.body!.bounds, p)) ?? null;
  }

  pointerDown(e: React.PointerEvent) {
    if (e.button !== 0) return;
    const p = this.local(e);
    const letter = this.phase === "fallen" ? this.letterAt(p) : null;
    this.press = { ...p, moved: false, letter };
    this.stage.setPointerCapture(e.pointerId);
  }

  pointerMove(e: React.PointerEvent) {
    const pr = this.press;
    if (!pr) return;
    const p = this.local(e);
    if (!pr.moved && Math.hypot(p.x - pr.x, p.y - pr.y) > 6) {
      pr.moved = true;
      const l = pr.letter;
      if (l?.body && this.M && this.engine) {
        // A springy pin between the pointer and the grabbed point of the letter
        const { Constraint, Composite, Sleeping } = this.M;
        Sleeping.set(l.body, false);
        this.grab = Constraint.create({
          pointA: { x: pr.x, y: pr.y },
          bodyB: l.body,
          pointB: { x: pr.x - l.body.position.x, y: pr.y - l.body.position.y },
          stiffness: 0.12,
          damping: 0.08,
          length: 0,
        });
        Composite.add(this.engine.world, this.grab);
        this.sinceInteract = 0;
        this.wake();
      }
    }
    if (this.grab) this.grab.pointA = p;
  }

  pointerUp(e: React.PointerEvent) {
    const pr = this.press;
    this.press = null;
    if (this.grab && this.M && this.engine) {
      this.M.Composite.remove(this.engine.world, this.grab);
      this.grab = null;
      this.sinceInteract = 0;
      this.calmTime = 0;
      this.wake();
    } else if (pr && !pr.moved && e.type === "pointerup") {
      this.toggle(pr.x, pr.y);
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
  let letterIndex = 0;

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
          phase === "assembled" ? "cursor-pointer" : fallen ? "cursor-grab active:cursor-grabbing" : ""
        }`}
        style={{ touchAction: fallen ? "none" : "pan-y" }}
      >
        <div aria-hidden="true" className="finale-name flex flex-wrap justify-center px-4 pt-[96px] sm:pt-[120px]">
          {WORDS.map((word) => (
            <span key={word} className="finale-word">
              {word.split("").map((ch, i) => {
                const glyph = GLYPHS[ch];
                const li = letterIndex++;
                return (
                  <span
                    key={i}
                    data-letter={ch}
                    className="finale-letter"
                    style={{ gridTemplateColumns: `repeat(${glyph[0].length}, var(--cell))` }}
                  >
                    {glyph.join("").split("").map((on, ci) => (
                      <span
                        key={ci}
                        className="px"
                        data-on={on === "1" ? "1" : "0"}
                        data-star={isStar(li, ci) ? "" : undefined}
                        style={{ "--d": `${((li * 7 + ci * 13) % 23) / 10}s` } as React.CSSProperties}
                      />
                    ))}
                  </span>
                );
              })}
            </span>
          ))}
        </div>

        <p aria-live="polite" className="hud-label absolute inset-x-0 bottom-[16px] text-center pointer-events-none z-10">
          {HINTS[phase]}
        </p>

        {/* Planet surface */}
        <div aria-hidden="true" className="finale-floor absolute inset-x-0 bottom-0 pointer-events-none" style={{ height: FLOOR_INSET }} />

        {/* AGV robot (positioned by the engine) */}
        <div ref={robotRef} aria-hidden="true" className="absolute left-0 pointer-events-none" style={{ bottom: FLOOR_INSET - 1, visibility: "hidden" }}>
          <AgvRobot />
        </div>
      </div>
    </section>
  );
}
