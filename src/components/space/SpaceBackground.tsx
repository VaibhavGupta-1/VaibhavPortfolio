"use client";

import { useEffect, useRef } from "react";

/*
 * One full-page WebGL layer behind everything: drifting green nebula,
 * three parallax star layers that move at different speeds as you scroll,
 * the occasional shooting star, and a gravity lens that bends the stars
 * around the mouse pointer.
 *
 * Plain WebGL (no three.js) so it costs nothing extra on first load.
 * Budget rules:
 *  - rendered at CSS-pixel resolution (max 1x), fewer noise octaves on phones
 *  - full frame rate only while scrolling / moving the mouse, 30 fps otherwise
 *  - stops when the tab is hidden; a single still frame for reduced motion
 */

const VERT = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2  u_res;      // drawing-buffer size (px)
uniform float u_scale;    // buffer px per CSS px
uniform float u_time;     // seconds
uniform float u_scroll;   // page scroll (CSS px)
uniform vec2  u_mouse;    // CSS px, y down; far away when no pointer
uniform float u_lens;     // 0..1 lens strength (eased in JS)
uniform float u_octaves;  // nebula detail (3 on phones, 5 on desktop)

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2  hash2(vec2 p) { float h = hash(p); return vec2(h, hash(p + h)); }

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) {
    if (float(i) >= u_octaves) break;
    v += a * noise(p);
    p = p * 2.03 + vec2(17.1, 9.2);
    a *= 0.5;
  }
  return v;
}

// One star per grid cell. cell = spacing in CSS px, par = scroll parallax.
vec3 stars(vec2 p, float cell, float par, float size, float seed) {
  vec2 q = vec2(p.x, p.y + u_scroll * par) / cell;
  vec2 id = floor(q);
  vec2 f = fract(q);
  vec2 rnd = hash2(id + seed);
  float present = step(0.45, hash(id + seed * 3.1));     // ~55% of cells
  vec2 d = (f - (0.15 + 0.7 * rnd)) * cell;               // CSS px from star
  float bright = 0.35 + 0.65 * hash(id + seed * 7.7);
  float tw = 0.75 + 0.25 * sin(u_time * (1.0 + 3.0 * rnd.x) + rnd.y * 40.0);
  float core = exp(-dot(d, d) / (size * size));
  float glow = exp(-length(d) / (size * 2.2)) * 0.12;
  // Mostly white, some mint, a few warm
  float tint = hash(id + seed * 1.9);
  vec3 col = tint > 0.86 ? vec3(0.65, 1.0, 0.82) : (tint < 0.08 ? vec3(1.0, 0.9, 0.7) : vec3(0.9, 0.97, 1.0));
  return col * (core + glow) * bright * tw * present;
}

float shootingStar(vec2 p, float period, float seed) {
  float n = floor(u_time / period);
  float k = fract(u_time / period) * period;     // seconds into this slot
  float dur = 0.9;
  if (k > dur) return 0.0;
  vec2 r = hash2(vec2(n, seed));
  vec2 vw = u_res / u_scale;
  vec2 start = vec2(vw.x * (0.2 + 0.8 * r.x), vw.y * (0.05 + 0.4 * r.y));
  vec2 dir = normalize(vec2(-1.0, 0.45 + 0.3 * r.y));
  float prog = k / dur;
  vec2 head = start + dir * prog * vw.x * 0.45;
  float len = 140.0;
  vec2 pa = p - head;
  float along = dot(pa, -dir);
  float across = length(pa + dir * along);
  float tail = step(0.0, along) * (1.0 - smoothstep(0.0, len, along));
  float fade = sin(prog * 3.14159);
  return exp(-across * across / 1.2) * tail * fade;
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y) / u_scale; // CSS px, y down
  vec2 p = frag;

  // Gravity lens: sample the sky as if light bent around the pointer
  vec2 d = p - u_mouse;
  float r = length(d) + 1e-3;
  float falloff = 1.0 - smoothstep(60.0, 300.0, r);
  vec2 bend = d / r * (1400.0 / r) * falloff * u_lens;
  vec2 sp = p - bend;

  // Nebula: two slow-moving noise fields, scroll parallax 0.04
  vec2 np = vec2(sp.x, sp.y + u_scroll * 0.04) / 520.0;
  float t = u_time * 0.015;
  float n1 = fbm(np + vec2(t, -t * 0.6));
  float n2 = fbm(np * 1.7 - vec2(t * 0.8, t * 0.3) + n1 * 0.9);
  vec3 base = vec3(0.008, 0.026, 0.018);
  vec3 emerald = vec3(0.02, 0.22, 0.13);
  vec3 teal = vec3(0.02, 0.17, 0.19);
  vec3 mint = vec3(0.24, 0.86, 0.52);
  vec3 col = base;
  col += emerald * smoothstep(0.35, 0.85, n2) * 0.9;
  col += teal * smoothstep(0.45, 0.95, n1) * 0.8;
  col += mint * pow(smoothstep(0.62, 1.0, n2 * n1 * 1.6), 3.0) * 0.18;

  // Stars: far (slow), mid, near (fast)
  col += stars(sp, 46.0, 0.06, 0.55, 1.0) * 0.55;
  col += stars(sp, 95.0, 0.16, 0.8, 2.0) * 0.8;
  col += stars(sp, 190.0, 0.32, 1.1, 3.0);

  col += vec3(0.75, 1.0, 0.88) * shootingStar(p, 7.0, 1.0) * 0.9;
  col += vec3(0.75, 1.0, 0.88) * shootingStar(p, 11.0, 5.0) * 0.6;

  // Event-horizon hint around the pointer: dark core, faint mint ring
  float ring = exp(-pow((r - 38.0) / 6.0, 2.0)) * 0.05 * u_lens;
  col += mint * ring;
  col *= 1.0 - 0.55 * exp(-r * r / 260.0) * u_lens;

  // Vignette
  vec2 uv = frag / (u_res / u_scale);
  col *= 1.0 - 0.35 * pow(length(uv - 0.5) * 1.3, 2.0);

  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn("SpaceBackground shader:", gl.getShaderInfoLog(s));
    return null;
  }
  return s;
}

export default function SpaceBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
      depth: false,
      powerPreference: "low-power",
      preserveDrawingBuffer: false,
    });
    // No WebGL: the CSS gradient on <body> stays as the background.
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (name: string) => gl.getUniformLocation(prog, name);
    const uRes = u("u_res"), uScale = u("u_scale"), uTime = u("u_time"),
      uScroll = u("u_scroll"), uMouse = u("u_mouse"), uLens = u("u_lens"),
      uOct = u("u_octaves");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const small = Math.min(window.innerWidth, window.innerHeight) < 600;
    gl.uniform1f(uOct, small ? 3 : 5);

    // Render at CSS-pixel resolution; the nebula is soft anyway, and a
    // full-screen shader at 3x DPR would cost 9x as much.
    const scale = Math.min(window.devicePixelRatio || 1, 1);
    const resize = () => {
      const w = Math.round(window.innerWidth * scale);
      const h = Math.round(window.innerHeight * scale);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uScale, scale);
    };

    let time = Math.random() * 100; // different sky on every visit
    let mouseX = -1e4, mouseY = -1e4;
    let lens = 0, lensTarget = 0;
    let lastActivity = 0;
    let raf = 0, last = 0, skip = false;

    const draw = () => {
      gl.uniform1f(uTime, time);
      gl.uniform1f(uScroll, reduced.matches ? 0 : window.scrollY);
      gl.uniform2f(uMouse, mouseX, mouseY);
      gl.uniform1f(uLens, lens);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      time += dt;
      lens += (lensTarget - lens) * Math.min(dt * 4, 1);
      // Idle → every other frame (≈30 fps). Active → every frame.
      const active = now - lastActivity < 600 || Math.abs(lensTarget - lens) > 0.01;
      skip = !skip;
      if (!active && skip) return;
      draw();
    };

    const start = () => {
      if (raf || reduced.matches || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const onScroll = () => {
      lastActivity = performance.now();
      if (!raf) draw();
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouseX = e.clientX;
      mouseY = e.clientY;
      lensTarget = 1;
      lastActivity = performance.now();
    };
    const onPointerLeave = () => { lensTarget = 0; };
    const onResize = () => { resize(); draw(); };
    const onVisibility = () => (document.hidden ? stop() : start());
    const onMotionChange = () => {
      if (reduced.matches) { stop(); draw(); } else start();
    };

    resize();
    draw();
    canvas.dataset.ready = "1";
    start();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    if (finePointer) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onPointerLeave);
    }
    document.addEventListener("visibilitychange", onVisibility);
    reduced.addEventListener("change", onMotionChange);

    return () => {
      stop();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      reduced.removeEventListener("change", onMotionChange);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-screen h-screen z-0 pointer-events-none"
    />
  );
}
