"use client";

import { Suspense, useEffect, useRef, useMemo, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { useInView, useReducedMotion } from "framer-motion";
import { PhoneScreen, CYCLE, SCAN_START, SCAN_LEN } from "./phoneScreen";

/* ── Animation time ───────────────────────────────────────── */
// The canvas pauses while off-screen (frameloop "never"), and every
// frameloop switch makes R3F reset state.clock.elapsedTime to 0. Anything
// driven by elapsedTime then snapped back when the phone scrolled into view
// again (the particle field visibly spun). So these animations keep their own
// time, advanced by a capped per-frame delta, which pausing can't reset.
const MAX_FRAME_DELTA = 1 / 20; // seconds

function useAnimationTime() {
  const time = useRef(0);
  useFrame((_, delta) => {
    time.current += Math.min(delta, MAX_FRAME_DELTA);
  });
  return time;
}

/* ── Gentle float (same motion as drei <Float>) ───────────── */
// drei's Float reads state.clock.elapsedTime, so it jumped on resume too.
function SmoothFloat({
  children,
  speed = 1,
  rotationIntensity = 1,
  floatIntensity = 1,
}: {
  children: ReactNode;
  speed?: number;
  rotationIntensity?: number;
  floatIntensity?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const time = useAnimationTime();

  useFrame(() => {
    if (!ref.current) return;
    const t = (time.current / 4) * speed;
    ref.current.rotation.x = (Math.cos(t) / 8) * rotationIntensity;
    ref.current.rotation.y = (Math.sin(t) / 8) * rotationIntensity;
    ref.current.rotation.z = (Math.sin(t) / 20) * rotationIntensity;
    ref.current.position.y = (Math.sin(t) / 10) * floatIntensity;
  });

  return <group ref={ref}>{children}</group>;
}

/* ── Shared clock ─────────────────────────────────────────── */
type Clock = React.RefObject<number>;

/** 0..1 strength of the alien tractor beam at cycle time t. */
function beamAt(t: number) {
  const up = (t - (SCAN_START - 0.6)) / 0.6;
  const down = (SCAN_START + SCAN_LEN + 0.6 - t) / 0.6;
  return Math.min(Math.max(Math.min(up, down), 0), 1);
}

const MINT = "#3ddc84";

/* ── Phone ────────────────────────────────────────────────── */
const PHONE_W = 2.2;
const PHONE_H = 4.5;
const PHONE_D = 0.24;

/** Rounded-rectangle screen with 0..1 UVs (ShapeGeometry's UVs are raw positions). */
function roundedScreen(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ShapeGeometry(s, 12);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h);
  return g;
}

const SCAN_VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const SCAN_FRAG = /* glsl */ `
uniform float uOn; varying vec2 vUv;
void main() {
  float d = abs(vUv.y - 0.5) * 2.0;
  float a = (exp(-d * 30.0) * 1.4 + exp(-d * 4.0) * 0.25) * uOn;
  a *= smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);
  gl_FragColor = vec4(vec3(0.6, 1.0, 0.8) * a, a);
}`;

function Phone({ clock }: { clock: Clock }) {
  const tiltRef = useRef<THREE.Group>(null);
  const scanRef = useRef<THREE.Mesh>(null);
  const scanMat = useRef<THREE.ShaderMaterial>(null);
  const { pointer, invalidate } = useThree();
  const [screen] = useState(() => new PhoneScreen());
  const screenGeom = useMemo(() => roundedScreen(PHONE_W - 0.16, PHONE_H - 0.16, 0.2), []);
  const scanUniforms = useMemo(() => ({ uOn: { value: 0 } }), []);

  useEffect(() => {
    // The screen font may arrive after the first frame: redraw once it does
    document.fonts?.ready.then(() => {
      screen.update(clock.current % CYCLE, true);
      invalidate();
    });
    return () => screen.dispose();
  }, [screen, clock, invalidate]);

  useFrame((_, delta) => {
    const g = tiltRef.current;
    if (g) {
      const ease = Math.min(delta * 3, 1);
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, -0.32 + pointer.x * 0.3, ease);
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, 0.06 - pointer.y * 0.2, ease);
    }
    const t = clock.current % CYCLE;
    screen.update(t);
    const scanning = t >= SCAN_START && t < SCAN_START + SCAN_LEN;
    if (scanRef.current) scanRef.current.position.y = PHONE_H / 2 - 0.1 - (PHONE_H - 0.2) * ((t - SCAN_START) / SCAN_LEN);
    if (scanMat.current) scanMat.current.uniforms.uOn.value = scanning ? 1 : 0;
  });

  return (
    <group ref={tiltRef}>
      {/* Matte titanium body */}
      <RoundedBox args={[PHONE_W, PHONE_H, PHONE_D]} radius={0.27} smoothness={6}>
        <meshPhysicalMaterial color="#1a201d" metalness={0.85} roughness={0.36} clearcoat={0.5} clearcoatRoughness={0.3} />
      </RoundedBox>
      {/* Screen */}
      <mesh geometry={screenGeom} position={[0, 0, PHONE_D / 2 + 0.001]}>
        <meshBasicMaterial map={screen.texture} toneMapped={false} />
      </mesh>
      {/* Camera island */}
      <RoundedBox args={[0.56, 0.15, 0.01]} radius={0.07} smoothness={4} position={[0, PHONE_H / 2 - 0.27, PHONE_D / 2 + 0.006]}>
        <meshBasicMaterial color="#000000" />
      </RoundedBox>
      {/* Side buttons */}
      {[
        [PHONE_W / 2 + 0.012, 0.95, 0.42],
        [PHONE_W / 2 + 0.012, 0.35, 0.26],
        [-PHONE_W / 2 - 0.012, 1.15, 0.18],
      ].map(([x, y, h], i) => (
        <mesh key={i} position={[x, y, 0]}>
          <boxGeometry args={[0.03, h, 0.09]} />
          <meshStandardMaterial color="#2a322e" metalness={0.9} roughness={0.3} />
        </mesh>
      ))}
      {/* Beam scanline sweeping the screen */}
      <mesh ref={scanRef} position={[0, 0, PHONE_D / 2 + 0.03]}>
        <planeGeometry args={[PHONE_W + 0.5, 0.7]} />
        <shaderMaterial ref={scanMat} vertexShader={SCAN_VERT} fragmentShader={SCAN_FRAG} uniforms={scanUniforms}
          transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}

/* ── Alien tractor beam (the craft itself is above, out of frame) ── */
const BEAM_VERT = /* glsl */ `
varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main() {
  vUv = uv;
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const BEAM_FRAG = /* glsl */ `
uniform float uOn; uniform float uTime;
varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main() {
  vec3 V = normalize(cameraPosition - vW);
  float core = pow(abs(dot(normalize(vN), V)), 1.6);
  float fall = smoothstep(0.0, 0.3, vUv.y) * (0.35 + 0.65 * vUv.y);
  float bands = 0.72 + 0.28 * sin(vUv.y * 70.0 + uTime * 9.0);
  float a = uOn * core * fall * bands * 0.85;
  gl_FragColor = vec4(vec3(0.45, 1.0, 0.7) * a, a);
}`;

function TractorBeam({ clock }: { clock: Clock }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const light = useRef<THREE.PointLight>(null);
  const uniforms = useMemo(() => ({ uOn: { value: 0 }, uTime: { value: 0 } }), []);
  useFrame(() => {
    const on = beamAt(clock.current % CYCLE);
    if (mat.current) {
      mat.current.uniforms.uOn.value = on;
      mat.current.uniforms.uTime.value = clock.current;
    }
    if (light.current) light.current.intensity = on * 10;
  });
  return (
    <group position={[0, 1.4, 0]}>
      <mesh>
        <cylinderGeometry args={[0.1, 2.15, 7.4, 48, 1, true]} />
        <shaderMaterial ref={mat} vertexShader={BEAM_VERT} fragmentShader={BEAM_FRAG} uniforms={uniforms}
          transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
      <pointLight ref={light} position={[0, 1.6, 1.6]} color={MINT} intensity={0} distance={9} />
    </group>
  );
}

/* ── Orbit rings with satellites ──────────────────────────── */
function Satellite() {
  const blink = useRef<THREE.Mesh>(null);
  const clock = useAnimationTime();
  useFrame(() => {
    if (blink.current) blink.current.visible = clock.current % 1.6 < 0.12;
  });
  return (
    <group rotation={[0.3, 0.6, 0]}>
      <mesh>
        <boxGeometry args={[0.12, 0.12, 0.2]} />
        <meshStandardMaterial color="#1d2522" metalness={0.9} roughness={0.35} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.27, 0, 0]}>
          <boxGeometry args={[0.38, 0.006, 0.12]} />
          <meshStandardMaterial color="#0b2219" emissive={MINT} emissiveIntensity={0.18} metalness={0.6} roughness={0.25} />
        </mesh>
      ))}
      <mesh ref={blink} position={[0, 0.09, 0]}>
        <sphereGeometry args={[0.022, 8, 8]} />
        <meshBasicMaterial color="#d9ffe9" toneMapped={false} />
      </mesh>
    </group>
  );
}

function Probe() {
  return (
    <group rotation={[0, 0, 0.4]}>
      <mesh>
        <octahedronGeometry args={[0.075, 0]} />
        <meshStandardMaterial color="#232b27" metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.13, 0]}>
        <cylinderGeometry args={[0.004, 0.004, 0.16, 4]} />
        <meshBasicMaterial color={MINT} />
      </mesh>
    </group>
  );
}

function OrbitRing({
  radius, rotation, opacity, speed, clock, children,
}: {
  radius: number; rotation: [number, number, number]; opacity: number; speed: number;
  clock: Clock; children?: ReactNode[];
}) {
  const spin = useRef<THREE.Group>(null);
  useFrame(() => {
    if (spin.current) spin.current.rotation.z = clock.current * speed;
  });
  const n = children?.length ?? 0;
  return (
    <group rotation={rotation}>
      <mesh>
        <torusGeometry args={[radius, 0.006, 6, 220]} />
        <meshBasicMaterial color={MINT} transparent opacity={opacity} depthWrite={false} />
      </mesh>
      <group ref={spin}>
        {children?.map((child, i) => {
          const a = (i / n) * Math.PI * 2 + 0.8;
          return (
            <group key={i} position={[Math.cos(a) * radius, Math.sin(a) * radius, 0]}>
              {child}
            </group>
          );
        })}
      </group>
    </group>
  );
}

/* ── Crystal shards ───────────────────────────────────────── */
const SHARDS: { p: [number, number, number]; s: number; r: number }[] = [
  { p: [-3.1, 1.7, -1.2], s: 0.9, r: 0.3 },
  { p: [2.9, 2.0, -0.6], s: 0.7, r: 1.4 },
  { p: [3.4, -1.3, -1.6], s: 1.1, r: 2.1 },
  { p: [-2.7, -1.9, 0.4], s: 0.6, r: 0.9 },
  { p: [-3.9, 0.1, -2.4], s: 0.8, r: 2.7 },
  { p: [1.9, -2.6, 0.9], s: 0.5, r: 1.7 },
  { p: [-1.6, 2.7, -2.0], s: 0.55, r: 0.5 },
  { p: [4.2, 0.7, -2.8], s: 0.75, r: 2.4 },
];

function Shards({ clock }: { clock: Clock }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const geom = useMemo(() => new THREE.OctahedronGeometry(0.5, 0), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(geom), [geom]);
  useFrame(() => {
    const t = clock.current;
    refs.current.forEach((g, i) => {
      if (!g) return;
      const d = SHARDS[i];
      g.rotation.set(d.r + t * 0.12, d.r * 2 + t * 0.2, d.r);
      g.position.y = d.p[1] + Math.sin(t * 0.5 + d.r * 3) * 0.12;
    });
  });
  return (
    <>
      {SHARDS.map((d, i) => (
        <group key={i} ref={(el) => { refs.current[i] = el; }} position={d.p} scale={[d.s * 0.22, d.s, d.s * 0.22]}>
          <mesh geometry={geom}>
            <meshStandardMaterial color="#050907" metalness={0.7} roughness={0.25} />
          </mesh>
          <lineSegments geometry={edges}>
            <lineBasicMaterial color={MINT} transparent opacity={0.55} />
          </lineSegments>
        </group>
      ))}
    </>
  );
}

/* ── Dust ─────────────────────────────────────────────────── */
function Dust({ count = 90, clock }: { count?: number; clock: Clock }) {
  const points = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) {
      const hash = Math.sin((i + 1) * 12.9898) * 43758.5453;
      positions[i] = (hash - Math.floor(hash) - 0.5) * 16;
    }
    return positions;
  }, [count]);
  const ref = useRef<THREE.Points>(null);
  useFrame(() => {
    if (ref.current) ref.current.rotation.y = clock.current * 0.015;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[points, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.025} color="#bfeed6" transparent opacity={0.5} sizeAttenuation />
    </points>
  );
}

/* ── Scene ────────────────────────────────────────────────── */
function Scene({ reduced }: { reduced: boolean }) {
  // Reduced motion shows a single still frame of the finished app
  const clock = useRef(reduced ? 12.8 : 0);
  useFrame((_, delta) => {
    if (!reduced) clock.current += Math.min(delta, MAX_FRAME_DELTA);
  });
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 5, 5]} intensity={1.1} color="#e8fff2" />
      <directionalLight position={[-5, -2, -3]} intensity={0.6} color={MINT} />

      <SmoothFloat speed={1.6} rotationIntensity={0.12} floatIntensity={0.6}>
        <group scale={0.9}>
          <Phone clock={clock} />
        </group>
      </SmoothFloat>
      <TractorBeam clock={clock} />
      <OrbitRing radius={3.05} rotation={[1.2, 0.25, 0.3]} opacity={0.4} speed={0.18} clock={clock}>
        {[<Satellite key="s" />, <Probe key="p" />]}
      </OrbitRing>
      <OrbitRing radius={3.6} rotation={[1.38, -0.45, -0.25]} opacity={0.12} speed={-0.09} clock={clock}>
        {[<Probe key="p" />]}
      </OrbitRing>
      <Shards clock={clock} />
      <Dust clock={clock} />

      <Environment background={false} resolution={128}>
        <mesh position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[12, 12, 1]}>
          <planeGeometry />
          <meshBasicMaterial color="#cfe9dc" toneMapped={false} />
        </mesh>
        <mesh position={[5, 0, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[3, 10, 1]}>
          <planeGeometry />
          <meshBasicMaterial color="#3ddc84" toneMapped={false} />
        </mesh>
        <mesh position={[-5, 0, -2]} rotation={[0, Math.PI / 2, 0]} scale={[10, 10, 1]}>
          <planeGeometry />
          <meshBasicMaterial color="#06120c" toneMapped={false} />
        </mesh>
      </Environment>
    </>
  );
}

/* ── Loading Fallback ─────────────────────────────────────── */
function CanvasLoader() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="w-10 h-10 rounded-full border-2 border-transparent border-t-[var(--accent)] animate-spin" />
    </div>
  );
}

/* ── Exported Canvas ──────────────────────────────────────── */
export default function HeroCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  // Small margin so it's already running when it scrolls back into view.
  const inView = useInView(containerRef, { margin: "100px" });
  const reducedMotion = useReducedMotion();

  // Off-screen: stop rendering entirely. Reduced motion: render on demand
  // only (a still scene). Otherwise animate every frame.
  const frameloop = !inView ? "never" : reducedMotion ? "demand" : "always";

  return (
    <div ref={containerRef} className="relative w-full h-full min-h-[500px]" aria-hidden="true">
      <Suspense fallback={<CanvasLoader />}>
        <Canvas
          frameloop={frameloop}
          camera={{ position: [0, 0, 8.4], fov: 40 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          style={{ background: "transparent" }}
        >
          <Scene reduced={!!reducedMotion} />
        </Canvas>
      </Suspense>
    </div>
  );
}
