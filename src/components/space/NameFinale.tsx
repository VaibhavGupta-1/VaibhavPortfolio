"use client";

import { track } from "@/lib/analytics";
import { useEffect, useRef, useState } from "react";
import type MatterNS from "matter-js";
import { CraftSvg } from "./AlienCraft";

/*
 * The page's closing piece, drawn on a canvas.
 *  1. Decode: VAIBHAV GUPTA is built from hundreds of small random letters
 *     (A–Z) on a 7x9 grid per big letter (5x7 on phones). When it scrolls
 *     into view the small letters cycle and lock in, big letter by big letter.
 *  2. Gravity: a click releases every small letter, rippling out from the
 *     click. Each one is its own rigid body (matter-js): they tumble, bounce,
 *     pile up and settle. Grab and throw them.
 *  3. Rebuild: a second click calls an AGV (the warehouse robots Vaibhav
 *     builds software for). It sweeps the floor scooping every letter into
 *     its cargo bed, rolls to the centre and fires them back in a stream,
 *     each to its exact spot.
 *
 * Canvas, not DOM: ~330 moving pieces would mean ~330 style writes and
 * repaints per frame. Each glyph is pre-rendered once as a glowing sprite.
 * matter-js is loaded only when this section comes near the screen.
 */

type Matter = typeof MatterNS;
let matterPromise: Promise<Matter> | null = null;
const loadMatter = () =>
  (matterPromise ??= import("matter-js").then((m) => ((m as unknown as { default?: Matter }).default ?? m) as Matter));

type Glyphs = Record<string, string[]>;

// Dense set: 7x9 (the I is 5 wide)
const DENSE: Glyphs = {
  V: ["1.....1", "1.....1", "1.....1", ".1...1.", ".1...1.", ".1...1.", "..1.1..", "..1.1..", "...1..."],
  A: ["..111..", ".1...1.", "1.....1", "1.....1", "1111111", "1.....1", "1.....1", "1.....1", "1.....1"],
  I: ["11111", "..1..", "..1..", "..1..", "..1..", "..1..", "..1..", "..1..", "11111"],
  B: ["111111.", "1.....1", "1.....1", "1.....1", "111111.", "1.....1", "1.....1", "1.....1", "111111."],
  H: ["1.....1", "1.....1", "1.....1", "1.....1", "1111111", "1.....1", "1.....1", "1.....1", "1.....1"],
  G: [".11111.", "1.....1", "1......", "1......", "1..1111", "1.....1", "1.....1", "1.....1", ".11111."],
  U: ["1.....1", "1.....1", "1.....1", "1.....1", "1.....1", "1.....1", "1.....1", "1.....1", ".11111."],
  P: ["111111.", "1.....1", "1.....1", "1.....1", "111111.", "1......", "1......", "1......", "1......"],
  T: ["1111111", "...1...", "...1...", "...1...", "...1...", "...1...", "...1...", "...1...", "...1..."],
};

// Light set for phones: 5x7 (the I is 3 wide)
const LIGHT: Glyphs = {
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
const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const TINTS = [
  ["#ffffff", "#b9ffd9"], // bright
  ["#e6fff1", "#5ee9a0"], // mint
  ["#c9f7e4", "#2fbf7a"], // deep
];

const FLOOR_INSET = 46; // px from the stage bottom to the floor line
const STEP_MS = 1000 / 90; // fixed physics step
const DENSE_MIN_WIDTH = 640;

type Mode = "home" | "pending" | "free" | "carried" | "flying" | "lifting" | "held";
type Phase = "decoding" | "assembled" | "fallen" | "rebuilding" | "takeover";

interface Piece {
  ch: string;
  tint: number;
  letter: number;          // index of the big letter it belongs to
  hx: number; hy: number;  // home position (stage px)
  x: number; y: number; a: number; s: number;
  mode: Mode;
  body: MatterNS.Body | null;
  releaseAt: number;       // drop ripple
  lockAt: number;          // decode
  slotX: number; slotY: number; slotA: number;
  fromX: number; fromY: number; fromA: number; fromS: number; t: number; spin: number;
  flash: number;
}

interface Ufo {
  step: "off" | "descend" | "beam" | "lift" | "hold" | "release" | "leave";
  t: number; x: number; y: number; beam: number;
}

/** Chance that the craft comes for the name on its own, once per visit. */
const TAKEOVER_CHANCE = 0.3;

interface Robot {
  x: number; dir: 1 | -1;
  step: "off" | "sweep" | "center" | "launch" | "exit";
  carried: number; launched: number; launchAcc: number; wheel: number;
  order: Piece[];
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const randChar = () => AZ[Math.floor(Math.random() * AZ.length)];
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const HINTS: Record<Phase, string> = {
  decoding: "Receiving transmission…",
  assembled: "Click the name to switch gravity on",
  fallen: "Drag & throw · click to call the AGV",
  rebuilding: "AGV-01 redeploying letters…",
  takeover: "Unidentified craft overhead…",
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
  private ctx: CanvasRenderingContext2D;
  private dpr = 1;
  private W = 0;
  private H = 0;
  private dense = true;
  private cell = 10;
  private pieces: Piece[] = [];
  private sprites: HTMLCanvasElement[][] = []; // [tint][charIndex]
  private spriteCss = 0; // sprite size in CSS px
  private robot: Robot = { x: -200, dir: 1, step: "off", carried: 0, launched: 0, launchAcc: 0, wheel: 0, order: [] };
  private ufo: Ufo = { step: "off", t: 0, x: 0, y: -400, beam: 0 };
  private visible = false;
  private takeoverRolled = false;
  private takeoverQueued = false; // asked for before the name had decoded
  private decoded = false;
  private takeoverTimer = 0;
  private visIO: IntersectionObserver;
  private phase: Phase = "assembled";
  private raf = 0;
  private lastFrame = 0;
  private acc = 0;
  private clock = 0;
  private lastDecodeTick = 0;
  private M: Matter | null = null;
  private engine: MatterNS.Engine | null = null;
  private walls: MatterNS.Body[] = [];
  private grab: MatterNS.Constraint | null = null;
  private press: { x: number; y: number; moved: boolean; piece: Piece | null } | null = null;
  private calmTime = 0;
  private sinceInteract = 0;
  private ro: ResizeObserver;
  private io: IntersectionObserver;
  private preload: IntersectionObserver;
  private fontFamily = "monospace";
  private alive = true;
  readonly reduced: boolean;

  constructor(
    private stage: HTMLDivElement,
    private canvas: HTMLCanvasElement,
    private robotEl: HTMLDivElement,
    private ufoEl: HTMLDivElement,
    private beamEl: HTMLDivElement,
    private onPhase: (p: Phase) => void,
  ) {
    this.ctx = canvas.getContext("2d")!;
    this.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fam = getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains").trim();
    if (fam) this.fontFamily = `${fam}, monospace`;

    this.resize(true);
    // Sprites need the web font; rebuild once it's ready
    document.fonts?.load(`700 16px ${this.fontFamily}`).then(() => {
      if (!this.alive) return;
      this.buildSprites();
      this.draw();
    });

    this.ro = new ResizeObserver(() => this.resize(false));
    this.ro.observe(stage);
    this.preload = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || this.reduced) return;
      this.preload.disconnect();
      loadMatter().then((M) => (this.M = M));
    }, { rootMargin: "600px 0px" });
    this.preload.observe(stage);
    this.io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || this.reduced) return;
      this.io.disconnect();
      this.startDecode();
    }, { threshold: 0.45 });
    this.io.observe(stage);
    this.visIO = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      if (this.visible && this.phase === "assembled") this.rollTakeover();
    }, { threshold: 0.5 });
    this.visIO.observe(stage);
  }

  destroy() {
    this.alive = false;
    this.ro.disconnect();
    this.io.disconnect();
    this.preload.disconnect();
    this.visIO.disconnect();
    window.clearTimeout(this.takeoverTimer);
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    if (this.engine && this.M) this.M.Engine.clear(this.engine);
  }

  private setPhase(p: Phase) {
    this.phase = p;
    this.onPhase(p);
    if (p === "assembled") {
      if (this.takeoverQueued) {
        this.takeoverQueued = false;
        void this.takeover();
      } else {
        this.rollTakeover();
      }
    }
  }

  private get robotScale() {
    return Math.min(1.6, Math.max(0.8, this.W / 820));
  }

  private get floorY() {
    return this.H - FLOOR_INSET;
  }

  // ── Layout ───────────────────────────────────────────────
  /** Lays the name out on the grid; returns the home of every small letter. */
  private layout() {
    const glyphs = this.dense ? DENSE : LIGHT;
    const rows = this.dense ? 9 : 7;
    const maxCell = this.dense ? 15 : 12;
    const pad = this.W < 640 ? 20 : 48;
    const wordCols = WORDS.map((w) => w.split("").reduce((n, ch) => n + glyphs[ch][0].length, 0) + (w.length - 1));
    const oneLine = wordCols[0] + 3 + wordCols[1];
    let cell = Math.min(maxCell, (this.W - pad * 2) / oneLine);
    const twoLines = cell < 9;
    if (twoLines) cell = Math.min(maxCell, (this.W - pad * 2) / Math.max(...wordCols));
    this.cell = cell;

    const homes: { letter: number; x: number; y: number }[] = [];
    const lineH = rows * cell;
    const blockH = twoLines ? lineH * 2 + cell * 2.5 : lineH;
    const top = Math.max(70, (this.floorY - blockH) * 0.38);
    let letter = 0;
    const placeWord = (word: string, x0: number, y0: number) => {
      let x = x0;
      for (const ch of word) {
        const g = glyphs[ch];
        g.forEach((row, r) =>
          row.split("").forEach((on, c) => {
            if (on === "1") homes.push({ letter, x: x + (c + 0.5) * cell, y: y0 + (r + 0.5) * cell });
          }),
        );
        x += (g[0].length + 1) * cell;
        letter++;
      }
    };
    if (twoLines) {
      placeWord(WORDS[0], (this.W - wordCols[0] * cell) / 2, top);
      placeWord(WORDS[1], (this.W - wordCols[1] * cell) / 2, top + lineH + cell * 2.5);
    } else {
      const x0 = (this.W - oneLine * cell) / 2;
      placeWord(WORDS[0], x0, top);
      placeWord(WORDS[1], x0 + (wordCols[0] + 3) * cell, top);
    }
    return homes;
  }

  private resize(first: boolean) {
    const W = this.stage.clientWidth, H = this.stage.clientHeight;
    if (!first && W === this.W && H === this.H) return;
    this.W = W;
    this.H = H;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(W * this.dpr);
    this.canvas.height = Math.round(H * this.dpr);

    // The grid density can only change while the name is standing
    const wantDense = W >= DENSE_MIN_WIDTH;
    const canSwap = first || this.phase === "assembled" || this.phase === "decoding";
    if (first || (canSwap && wantDense !== this.dense)) {
      this.dense = wantDense;
      this.pieces = this.layout().map((h, i) => ({
        ch: AZ[(i * 7 + h.letter * 3) % 26], // replaced by random letters on decode
        tint: i % 3, letter: h.letter, hx: h.x, hy: h.y, x: h.x, y: h.y, a: 0, s: 1,
        mode: "home" as Mode, body: null, releaseAt: 0, lockAt: -1,
        slotX: 0, slotY: 0, slotA: 0, fromX: 0, fromY: 0, fromA: 0, fromS: 1, t: 0, spin: 1, flash: 0,
      }));
    } else {
      const homes = this.layout();
      this.pieces.forEach((p, i) => {
        p.hx = homes[i].x;
        p.hy = homes[i].y;
        if (p.mode === "home" || p.mode === "pending") { p.x = p.hx; p.y = p.hy; }
      });
    }
    this.buildSprites();
    this.placeWalls();
    this.draw();
    if (this.phase === "fallen") this.wake();
  }

  /** Pre-render every glyph once per tint as a glowing sprite. */
  private buildSprites() {
    const css = this.cell * 1.9;
    const size = Math.ceil(css * this.dpr);
    this.spriteCss = size / this.dpr;
    this.sprites = TINTS.map(([inner, outer]) =>
      AZ.split("").map((ch) => {
        const c = document.createElement("canvas");
        c.width = c.height = size;
        const g = c.getContext("2d")!;
        g.font = `700 ${this.cell * 1.02 * this.dpr}px ${this.fontFamily}`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        const grad = g.createLinearGradient(0, size * 0.25, 0, size * 0.75);
        grad.addColorStop(0, inner);
        grad.addColorStop(1, outer);
        g.fillStyle = grad;
        const y = size / 2 + this.cell * 0.04 * this.dpr;
        g.shadowColor = "rgba(61, 220, 132, 0.85)";
        g.shadowBlur = this.cell * 0.55 * this.dpr;
        g.fillText(ch, size / 2, y);
        g.shadowBlur = 0;
        g.fillText(ch, size / 2, y);
        return c;
      }),
    );
  }

  private placeWalls() {
    if (!this.M || !this.engine) return;
    const { Bodies, Composite, Sleeping } = this.M;
    const W = this.W, H = this.H, T = 400;
    const opts = { isStatic: true, friction: 0.8, frictionStatic: 1, restitution: 0.05 };
    if (this.walls.length) Composite.remove(this.engine.world, this.walls);
    this.walls = [
      Bodies.rectangle(W / 2, this.floorY + T / 2, W + 2 * T, T, opts), // floor
      Bodies.rectangle(-T / 2, H / 2 - H, T, H * 4, opts), // left
      Bodies.rectangle(W + T / 2, H / 2 - H, T, H * 4, opts), // right
    ];
    Composite.add(this.engine.world, this.walls);
    for (const b of Composite.allBodies(this.engine.world)) Sleeping.set(b, false);
  }

  // ── Drawing ──────────────────────────────────────────────
  private draw() {
    const { ctx, dpr } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (this.sprites.length) {
      const h = this.spriteCss / 2;
      for (const p of this.pieces) {
        const sprite = this.sprites[p.tint][p.ch.charCodeAt(0) - 65];
        const c = Math.cos(p.a) * p.s * dpr, s = Math.sin(p.a) * p.s * dpr;
        ctx.setTransform(c, s, -s, c, p.x * dpr, p.y * dpr);
        ctx.drawImage(sprite, -h, -h, h * 2, h * 2);
        if (p.flash > 0) {
          // Lock-in flash: add the sprite again, additively
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = p.flash;
          ctx.drawImage(sprite, -h, -h, h * 2, h * 2);
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = "source-over";
        }
      }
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

    const u = this.ufo, ue = this.ufoEl, be = this.beamEl;
    const on = u.step !== "off";
    ue.style.visibility = on ? "visible" : "hidden";
    be.style.visibility = on && u.beam > 0 ? "visible" : "hidden";
    if (on) {
      const { w, h } = this.ufoSize;
      const bob = Math.sin(this.clock * 2.1) * 4;
      ue.style.width = `${w}px`;
      ue.style.transform = `translate(${u.x - w / 2}px, ${u.y + bob}px) rotate(-2deg)`;
      const top = u.y + bob + h * 0.5, bw = w * 0.62;
      be.style.left = `${u.x - bw / 2}px`;
      be.style.top = `${top}px`;
      be.style.width = `${bw}px`;
      be.style.height = `${Math.max(0, this.floorY - top)}px`;
      be.style.opacity = String(u.beam);
    }
  }

  // ── Decode: small letters cycle, then lock big letter by big letter ─
  private startDecode() {
    this.setPhase("decoding");
    this.clock = 0;
    this.lastDecodeTick = -1;
    for (const p of this.pieces) p.lockAt = 0.35 + p.letter * 0.08 + rand(0, 0.25);
    this.wake();
  }

  private updateDecode() {
    if (this.clock - this.lastDecodeTick < 0.05) return;
    this.lastDecodeTick = this.clock;
    let done = true;
    for (const p of this.pieces) {
      if (p.lockAt < 0) continue;
      p.ch = randChar(); // the last one drawn becomes its final letter
      if (this.clock >= p.lockAt) {
        p.lockAt = -1;
        p.flash = 0.8;
      } else {
        done = false;
      }
    }
    if (done) {
      this.decoded = true;
      this.setPhase("assembled");
    }
  }

  // ── Physics ──────────────────────────────────────────────
  private ensureEngine() {
    if (this.engine || !this.M) return;
    this.engine = this.M.Engine.create({ enableSleeping: true, positionIterations: 6, velocityIterations: 4 });
    this.engine.gravity.y = 1;
    this.engine.gravity.scale = 0.002;
    this.placeWalls();
  }

  private makeBody(p: Piece) {
    const size = this.cell * 0.86;
    return this.M!.Bodies.rectangle(p.x, p.y, size, size, {
      chamfer: { radius: size * 0.18 },
      friction: 0.5,
      frictionStatic: 0.8,
      frictionAir: 0.014,
      restitution: 0.15,
      density: 0.002,
      sleepThreshold: 30,
      slop: 0.03,
    });
  }

  private stepPhysics(dt: number) {
    if (!this.engine || !this.M) return;
    const { Body, Engine, Sleeping, Composite } = this.M;
    const maxSpeed = this.cell * 1.15; // per 16.7 ms; stops small pieces tunnelling

    // Drop ripple: release pending pieces when their time comes
    for (const p of this.pieces) {
      if (p.mode === "pending" && this.clock >= p.releaseAt) {
        p.mode = "free";
        p.s = 1; // pieces dropped by the craft are hidden until released
        Composite.add(this.engine.world, p.body!);
      }
    }

    this.acc += dt * 1000;
    while (this.acc >= STEP_MS) {
      for (const p of this.pieces) if (p.mode === "free" && p.body!.speed > maxSpeed) Body.setSpeed(p.body!, maxSpeed);
      Engine.update(this.engine, STEP_MS);
      this.acc -= STEP_MS;
    }

    // Settle: once everything is nearly still for a moment (or nobody has
    // touched it for a while), put the letters to sleep so nothing jitters.
    let calm = true, anyFree = false;
    for (const p of this.pieces) {
      if (p.mode !== "free" || !p.body) continue;
      anyFree = true;
      p.x = p.body.position.x;
      p.y = p.body.position.y;
      p.a = p.body.angle;
      if (!p.body.isSleeping && (p.body.speed > 0.15 || p.body.angularSpeed > 0.01)) calm = false;
    }
    if (!anyFree) return;
    this.sinceInteract += dt;
    this.calmTime = calm && !this.grab ? this.calmTime + dt : 0;
    if (this.calmTime > 0.6 || (this.sinceInteract > 12 && !this.grab)) {
      for (const p of this.pieces) if (p.mode === "free" && p.body) Sleeping.set(p.body, true);
    }
  }

  // ── Robot + carried/flying pieces ────────────────────────
  private stepRobot(dt: number) {
    const r = this.robot, k = this.robotScale;
    const M = this.M;
    const bedTop = this.floorY - 45 * k;

    const driveTo = (target: number, speed: number) => {
      const d = target - r.x;
      const dx = Math.sign(d) * Math.min(Math.abs(d), speed * dt);
      r.x += dx;
      r.wheel += dx / (9 * k);
      if (Math.abs(dx) > 0.01) r.dir = dx > 0 ? 1 : -1;
      return Math.abs(d) < 1;
    };
    let collected = false;
    const collect = (p: Piece) => {
      if (p.body && M && this.engine) M.Composite.remove(this.engine.world, p.body);
      p.body = null;
      p.mode = "carried";
      const slot = r.carried++;
      // A heap in the cargo bed: wide at the bottom, narrowing as it grows
      const perRow = 16, row = Math.floor(slot / perRow), col = slot % perRow;
      const narrow = Math.max(0.25, 1 - row / 26);
      p.slotX = (col / (perRow - 1) - 0.5) * 70 * k * narrow + rand(-2, 2) - 7 * k;
      p.slotY = -row * this.cell * 0.28 - rand(0, 2);
      p.slotA = rand(-0.6, 0.6);
      collected = true;
    };

    if (r.step === "sweep") {
      const done = driveTo(this.W * 0.92, 700);
      for (const p of this.pieces) if (p.mode === "free" && p.x < r.x + 50 * k) collect(p);
      if (done) r.step = "center";
    } else if (r.step === "center") {
      for (const p of this.pieces) if (p.mode === "free") collect(p);
      if (driveTo(this.W / 2, 620)) {
        r.step = "launch";
        r.order = [...this.pieces].sort((a, b) => a.hx - b.hx); // build left to right
        r.launchAcc = -0.25 * (this.pieces.length / 2.4);
      }
    } else if (r.step === "launch") {
      // Fire the whole name back in about 2.4 s
      r.launchAcc += dt * (this.pieces.length / 2.4);
      while (r.launchAcc >= 1 && r.launched < r.order.length) {
        r.launchAcc -= 1;
        const p = r.order[r.launched++];
        p.mode = "flying";
        p.fromX = p.x; p.fromY = p.y; p.fromA = p.a; p.fromS = p.s; p.t = 0;
        p.spin = Math.random() < 0.5 ? -1 : 1;
      }
      if (this.pieces.every((p) => p.mode === "home")) r.step = "exit";
    } else if (r.step === "exit") {
      if (driveTo(this.W + 220, 820)) {
        r.step = "off";
        this.setPhase("assembled");
      }
    }
    if (collected) {
      this.sinceInteract = 0;
      // Wake anything that was resting on collected pieces, so it falls
      if (M && this.engine) for (const b of M.Composite.allBodies(this.engine.world)) M.Sleeping.set(b, false);
    }

    for (const p of this.pieces) {
      if (p.mode === "carried") {
        const tx = r.x + p.slotX * r.dir;
        const ty = bedTop - this.cell * 0.3 + p.slotY;
        const f = Math.min(1, dt * 12);
        p.x += (tx - p.x) * f;
        p.y += (ty - p.y) * f;
        p.a += (p.slotA - p.a) * f;
        p.s += (0.62 - p.s) * f;
      } else if (p.mode === "flying") {
        p.t = Math.min(1, p.t + dt / 0.6);
        const e = easeInOut(p.t);
        const cx = (p.fromX + p.hx) / 2, cy = Math.min(p.fromY, p.hy) - 120;
        p.x = (1 - e) * (1 - e) * p.fromX + 2 * (1 - e) * e * cx + e * e * p.hx;
        p.y = (1 - e) * (1 - e) * p.fromY + 2 * (1 - e) * e * cy + e * e * p.hy;
        p.a = (p.fromA + p.spin * 2 * Math.PI) * (1 - e);
        p.s = p.fromS + (1 - p.fromS) * e;
        if (p.t >= 1) {
          p.mode = "home"; p.a = 0; p.s = 1; p.x = p.hx; p.y = p.hy;
          p.flash = 1;
        }
      }
    }
  }

  private tick = (now: number) => {
    const dt = this.lastFrame ? Math.min((now - this.lastFrame) / 1000, 1 / 20) : 1 / 60;
    this.lastFrame = now;
    this.clock += dt;

    if (this.phase === "decoding") this.updateDecode();
    this.stepPhysics(dt);
    if (this.robot.step !== "off") this.stepRobot(dt);
    if (this.ufo.step !== "off") this.stepUfo(dt);
    let flashing = false;
    for (const p of this.pieces) {
      if (p.flash > 0) { p.flash = Math.max(0, p.flash - dt * 2.2); flashing = true; }
    }
    this.draw();

    const busy = this.phase === "decoding" || this.phase === "rebuilding" || this.ufo.step !== "off" || !!this.grab || flashing ||
      this.pieces.some((p) => p.mode === "pending" || (p.mode === "free" && p.body && !p.body.isSleeping));
    if (!busy) {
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

  // ── Alien takeover: the craft descends, beams the letters up, ─
  //    then drops them on the floor and leaves (AGV-01 cleans up)
  private get ufoSize() {
    const w = Math.min(520, Math.max(220, this.W * 0.42));
    return { w, h: (w * 180) / 640 };
  }

  private get belly() {
    const { h } = this.ufoSize;
    return { x: this.ufo.x, y: this.ufo.y + h * 0.5 };
  }

  /** Once per visit, maybe: the craft comes for the name while you look at it. */
  private rollTakeover() {
    if (this.takeoverRolled || this.reduced || !this.visible || !this.decoded) return;
    this.takeoverRolled = true;
    if (Math.random() >= TAKEOVER_CHANCE) return;
    this.takeoverTimer = window.setTimeout(() => {
      if (this.visible && this.phase === "assembled") void this.takeover();
    }, 8000);
  }

  async takeover() {
    if (this.reduced || this.ufo.step !== "off" || this.robot.step !== "off") return;
    if (!this.decoded) {
      // Not on screen yet or still decoding: go once the name is assembled
      this.takeoverQueued = true;
      return;
    }
    if (this.phase !== "assembled" && this.phase !== "fallen") return;
    this.M ??= await loadMatter();
    if (!this.alive || this.ufo.step !== "off" || (this.phase !== "assembled" && this.phase !== "fallen")) return;
    this.ensureEngine();
    window.clearTimeout(this.takeoverTimer);
    this.takeoverRolled = true;
    const { h } = this.ufoSize;
    Object.assign(this.ufo, { step: "descend", t: 0, x: this.W / 2, y: -h - 40, beam: 0 });
    this.setPhase("takeover");
    track("alien-takeover");
    this.wake();
  }

  private stepUfo(dt: number) {
    const u = this.ufo, M = this.M!;
    u.t += dt;
    const b = this.belly;

    if (u.step === "descend") {
      u.y += (this.H * 0.03 - u.y) * Math.min(1, dt * 2.4);
      if (u.t > 1.5) Object.assign(u, { step: "beam", t: 0 });
    } else if (u.step === "beam") {
      u.beam = Math.min(1, u.t / 0.35);
      if (u.t > 0.55) {
        // Everything on the stage gets pulled up
        if (this.grab && this.engine) { M.Composite.remove(this.engine.world, this.grab); this.grab = null; }
        for (const p of this.pieces) {
          if (p.body && this.engine) M.Composite.remove(this.engine.world, p.body);
          p.body = null;
          p.mode = "lifting";
          p.fromX = p.x; p.fromY = p.y; p.fromA = p.a; p.fromS = p.s;
          // The ones nearest the beam's centre and top go first
          p.t = -(Math.abs(p.x - b.x) / this.W) * 1.1 - rand(0, 0.5);
          p.spin = Math.random() < 0.5 ? -1 : 1;
        }
        Object.assign(u, { step: "lift", t: 0 });
      }
    } else if (u.step === "lift") {
      let all = true;
      for (const p of this.pieces) {
        if (p.mode !== "lifting") continue;
        p.t += dt / 1.5;
        if (p.t < 0) {
          // Trembling before it lets go of the ground
          p.a = p.fromA + Math.sin(this.clock * 38 + p.hx) * 0.12 * (1 + p.t);
          all = false;
          continue;
        }
        const t = Math.min(1, p.t), ex = easeInOut(t);
        const sway = Math.sin(t * 9 + p.spin * 3 + p.hx * 0.05) * this.cell * 1.6 * (1 - t) * t * 4;
        p.x = p.fromX + (b.x - p.fromX) * ex + sway;
        p.y = p.fromY + (b.y - p.fromY) * t * t;
        p.a = p.fromA + p.spin * t * 6;
        p.s = p.fromS * (1 - 0.88 * ex);
        if (t >= 1) { p.mode = "held"; p.s = 0; p.x = b.x; p.y = b.y; }
        else all = false;
      }
      if (all) Object.assign(u, { step: "hold", t: 0 });
    } else if (u.step === "hold") {
      u.beam = 0.55 + 0.45 * Math.abs(Math.sin(u.t * 9));
      if (u.t > 1) {
        // Drop the whole name onto the floor
        const { w } = this.ufoSize;
        const { Body } = M;
        for (const p of this.pieces) {
          p.x = b.x + rand(-w * 0.2, w * 0.2);
          p.y = b.y + rand(0, 14);
          p.a = rand(-Math.PI, Math.PI);
          p.s = 0;
          p.body = this.makeBody(p);
          p.mode = "pending";
          p.releaseAt = this.clock + rand(0, 0.9);
          Body.setVelocity(p.body, { x: rand(-2.6, 2.6), y: rand(0.5, 2.5) });
          Body.setAngularVelocity(p.body, rand(-0.3, 0.3));
        }
        this.sinceInteract = 0;
        this.calmTime = 0;
        this.setPhase("fallen");
        Object.assign(u, { step: "release", t: 0 });
      }
    } else if (u.step === "release") {
      u.beam = u.t < 1 ? 0.7 + 0.3 * Math.sin(u.t * 30) : Math.max(0, 1 - (u.t - 1) / 0.3);
      if (u.t > 1.4) Object.assign(u, { step: "leave", t: 0, beam: 0 });
    } else if (u.step === "leave") {
      u.x += (160 + 1500 * u.t * u.t) * dt;
      u.y -= (40 + 260 * u.t) * dt;
      if (u.x - this.ufoSize.w / 2 > this.W + 40) Object.assign(u, { step: "off", t: 0 });
    }
  }

  // ── Actions ──────────────────────────────────────────────
  private async drop(px?: number, py?: number) {
    this.M ??= await loadMatter();
    if (this.phase !== "assembled" || !this.alive) return;
    this.ensureEngine();
    const { Body } = this.M;
    const cx = px ?? this.W / 2;
    const cy = py ?? this.H * 0.3;
    this.clock = 0;
    for (const p of this.pieces) {
      p.x = p.hx; p.y = p.hy; p.a = 0; p.s = 1;
      const body = this.makeBody(p);
      p.body = body;
      p.mode = "pending";
      const dx = p.hx - cx, dy = p.hy - cy;
      const d = Math.hypot(dx, dy) || 1;
      // The fall ripples outward from the click
      p.releaseAt = d / 2600 + rand(0, 0.04);
      const push = 4.5 * Math.max(0.15, 1 - d / 500);
      Body.setVelocity(body, { x: (dx / d) * push + rand(-0.8, 0.8), y: (dy / d) * push * 0.5 - rand(0, 2.5) });
      Body.setAngularVelocity(body, rand(-0.25, 0.25));
    }
    this.sinceInteract = 0;
    this.calmTime = 0;
    this.setPhase("fallen");
    this.wake();
  }

  private rebuild() {
    Object.assign(this.robot, { x: -140, dir: 1, step: "sweep", carried: 0, launched: 0, launchAcc: 0, order: [] });
    this.setPhase("rebuilding");
    this.wake();
  }

  toggle(px?: number, py?: number) {
    if (this.reduced) return;
    if (this.phase === "assembled") void this.drop(px, py);
    // Not while letters are still dropping out of the craft
    else if (this.phase === "fallen" && !this.pieces.some((p) => p.mode === "pending")) this.rebuild();
  }

  // ── Pointer: click anywhere to toggle, drag a letter when fallen ─
  private local(e: React.PointerEvent) {
    const r = this.stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  private pieceAt(q: { x: number; y: number }) {
    let best: Piece | null = null, bestD = this.cell * 1.6;
    for (const p of this.pieces) {
      if (p.mode !== "free") continue;
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < bestD) { bestD = d; best = p; }
    }
    return best;
  }

  pointerDown(e: React.PointerEvent) {
    if (e.button !== 0) return;
    const q = this.local(e);
    this.press = { ...q, moved: false, piece: this.phase === "fallen" ? this.pieceAt(q) : null };
    this.stage.setPointerCapture(e.pointerId);
  }

  pointerMove(e: React.PointerEvent) {
    const pr = this.press;
    if (!pr) return;
    const q = this.local(e);
    if (!pr.moved && Math.hypot(q.x - pr.x, q.y - pr.y) > 6) {
      pr.moved = true;
      const b = pr.piece?.body;
      if (b && this.M && this.engine) {
        // A springy pin between the pointer and the grabbed letter
        const { Constraint, Composite, Sleeping } = this.M;
        Sleeping.set(b, false);
        this.grab = Constraint.create({
          pointA: { x: pr.x, y: pr.y },
          bodyB: b,
          pointB: { x: pr.x - b.position.x, y: pr.y - b.position.y },
          stiffness: 0.15,
          damping: 0.1,
          length: 0,
        });
        Composite.add(this.engine.world, this.grab);
        this.sinceInteract = 0;
        this.wake();
      }
    }
    if (this.grab) this.grab.pointA = q;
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const robotRef = useRef<HTMLDivElement>(null);
  const ufoRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<FinaleEngine | null>(null);
  const [phase, setPhase] = useState<Phase>("assembled");

  useEffect(() => {
    if (!stageRef.current || !canvasRef.current || !robotRef.current || !ufoRef.current || !beamRef.current) return;
    const engine = new FinaleEngine(stageRef.current, canvasRef.current, robotRef.current, ufoRef.current, beamRef.current, setPhase);
    engineRef.current = engine;
    const onTakeover = () => void engine.takeover();
    window.addEventListener("space:takeover", onTakeover);
    return () => {
      window.removeEventListener("space:takeover", onTakeover);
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
          phase === "assembled" ? "cursor-pointer" : fallen ? "cursor-grab active:cursor-grabbing" : ""
        }`}
        style={{ touchAction: fallen ? "none" : "pan-y" }}
      >
        {/* Tractor beam (behind the letters) */}
        <div ref={beamRef} aria-hidden="true" className="finale-beam absolute pointer-events-none" style={{ visibility: "hidden" }} />

        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 w-full h-full" />

        {/* The craft (positioned by the engine) */}
        <div ref={ufoRef} aria-hidden="true" className="absolute left-0 top-0 pointer-events-none" style={{ visibility: "hidden" }}>
          <CraftSvg idPrefix="fc" />
        </div>

        <noscript>
          <p className="absolute inset-x-0 top-[38%] text-center text-5xl font-bold text-[var(--accent)]">VAIBHAV GUPTA</p>
        </noscript>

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
