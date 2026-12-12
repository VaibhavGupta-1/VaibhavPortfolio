"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { useInView, useReducedMotion } from "framer-motion";
import type { FeaturedProject, PlanetLook } from "./featured";

/*
 * The project solar system: a glowing star, one planet per flagship
 * project, orbit trails, moons, a ring, an asteroid belt and name tags.
 * The selected planet grows, brightens and its orbit lights up while the
 * camera eases toward it; the others dim.
 *
 * Own animation time (R3F resets its clock whenever the frameloop switches
 * between paused and running, which would make the orbits jump).
 */

const MAX_DT = 1 / 20;

/* ── Shaders ─────────────────────────────────────────────── */
const NOISE = /* glsl */ `
float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * n3(p); p = p * 2.02 + 7.3; a *= 0.5; } return v; }
`;

const PLANET_VERT = /* glsl */ `
varying vec3 vObj; varying vec3 vN; varying vec3 vW;
void main() {
  vObj = normalize(position);
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const PLANET_FRAG = /* glsl */ `
uniform vec3 uA; uniform vec3 uB; uniform vec3 uC;
uniform float uKind; uniform float uTime; uniform float uLit; uniform float uSeed;
varying vec3 vObj; varying vec3 vN; varying vec3 vW;
${NOISE}
void main() {
  vec3 p = vObj * 2.0 + uSeed;
  vec3 col;
  if (uKind < 0.5) {            // banded gas giant
    float warp = fbm(p * 1.5 + vec3(0.0, 0.0, uTime * 0.03));
    float b = sin(vObj.y * 14.0 + warp * 3.5);
    col = mix(uB, uA, smoothstep(-0.6, 0.8, b));
    col = mix(col, uC, smoothstep(0.75, 1.0, b) * 0.6);
  } else if (uKind < 1.5) {     // rocky
    float n = fbm(p * 2.2);
    float craters = smoothstep(0.62, 0.7, fbm(p * 5.0 + 3.1));
    col = mix(uB, uA, smoothstep(0.3, 0.75, n));
    col = mix(col, uC, smoothstep(0.7, 0.9, n) * 0.5);
    col *= 1.0 - craters * 0.35;
  } else if (uKind < 2.5) {     // ocean world with land and clouds
    float land = smoothstep(0.52, 0.56, fbm(p * 1.6));
    col = mix(mix(uB, uA, 0.35 + 0.4 * fbm(p * 4.0)), uC * 0.75, land);
    float clouds = smoothstep(0.55, 0.8, fbm(p * 2.6 + vec3(uTime * 0.05, 0.0, 0.0)));
    col = mix(col, vec3(1.0), clouds * 0.75);
  } else {                      // marbled
    vec3 q = p + fbm(p * 1.3) * 2.0;
    float m = fbm(q * 1.4 + vec3(uTime * 0.02));
    col = mix(uB, uA, smoothstep(0.25, 0.7, m));
    col = mix(col, uC, smoothstep(0.62, 0.85, m) * 0.7);
  }
  vec3 N = normalize(vN);
  vec3 L = normalize(-vW);                      // the star sits at the origin
  vec3 V = normalize(cameraPosition - vW);
  float diff = max(dot(N, L), 0.0);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  vec3 lit = col * (0.16 + 1.05 * diff) + uA * rim * 0.55 * (0.4 + diff);
  gl_FragColor = vec4(lit * uLit, 1.0);
}`;

const ATMO_FRAG = /* glsl */ `
uniform vec3 uA; uniform float uLit;
varying vec3 vObj; varying vec3 vN; varying vec3 vW;
void main() {
  vec3 V = normalize(cameraPosition - vW);
  float f = pow(1.0 - abs(dot(normalize(vN), V)), 2.4);
  gl_FragColor = vec4(uA * f * 1.3 * uLit, f * uLit);
}`;

const RING_FRAG = /* glsl */ `
uniform vec3 uA; uniform vec3 uC; uniform float uLit;
varying vec2 vUv2;
${NOISE}
void main() {
  float r = vUv2.x;
  float bands = 0.5 + 0.5 * sin(r * 70.0) * n3(vec3(r * 30.0, 0.0, 0.0));
  float edge = smoothstep(0.0, 0.08, r) * smoothstep(1.0, 0.85, r);
  vec3 c = mix(uA, uC, bands);
  gl_FragColor = vec4(c * uLit, edge * (0.25 + 0.45 * bands) * uLit);
}`;

const STAR_FRAG = /* glsl */ `
uniform float uTime;
varying vec3 vObj; varying vec3 vN; varying vec3 vW;
${NOISE}
void main() {
  float n = fbm(vObj * 3.0 + vec3(uTime * 0.15));
  vec3 V = normalize(cameraPosition - vW);
  float rim = pow(1.0 - max(dot(normalize(vN), V), 0.0), 2.0);
  vec3 col = mix(vec3(0.75, 1.0, 0.85), vec3(1.0), n);
  gl_FragColor = vec4(col + vec3(0.2, 0.9, 0.5) * rim, 1.0);
}`;

const GLOW_VERT = /* glsl */ `
varying vec2 vUv2;
void main() { vUv2 = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const GLOW_FRAG = /* glsl */ `
varying vec2 vUv2;
void main() {
  float d = length(vUv2 - 0.5) * 2.0;
  float a = pow(max(1.0 - d, 0.0), 2.6);
  gl_FragColor = vec4(vec3(0.35, 1.0, 0.62) * a, a);
}`;

const col = (hex: string) => new THREE.Color(hex);

/* ── Pieces ──────────────────────────────────────────────── */
function Star({ time }: { time: React.RefObject<number> }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  useFrame(() => { if (mat.current) mat.current.uniforms.uTime.value = time.current; });
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.75, 48, 48]} />
        <shaderMaterial ref={mat} vertexShader={PLANET_VERT} fragmentShader={STAR_FRAG} uniforms={uniforms} />
      </mesh>
      <Billboard>
        <mesh>
          <planeGeometry args={[5.2, 5.2]} />
          <shaderMaterial vertexShader={GLOW_VERT} fragmentShader={GLOW_FRAG} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      </Billboard>
      <pointLight intensity={40} distance={0} decay={1.4} color="#d9ffe9" />
    </group>
  );
}

/** Keeps its children facing the camera. */
function Billboard({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ camera }) => ref.current?.quaternion.copy(camera.quaternion));
  return <group ref={ref}>{children}</group>;
}

function OrbitTrail({ radius, color, lit }: { radius: number; color: string; lit: number }) {
  const line = useMemo(() => {
    const pts = Array.from({ length: 160 }, (_, i) => {
      const a = (i / 160) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    });
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, depthWrite: false });
    return new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), mat);
  }, [radius, color]);
  const ref = useRef<THREE.LineLoop>(null);
  // Ease the trail's brightness toward its target
  useFrame((_, delta) => {
    const m = ref.current?.material as THREE.LineBasicMaterial | undefined;
    if (m) m.opacity += (0.1 + 0.45 * lit - m.opacity) * Math.min(1, Math.min(delta, MAX_DT) * 6);
  });
  return <primitive ref={ref} object={line} />;
}

function AsteroidBelt({ inner, outer, count, time }: { inner: number; outer: number; count: number; time: React.RefObject<number> }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const geom = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const set = useRef(false); // rocks are scattered on the first frame
  useFrame(() => {
    const m = ref.current;
    if (m && !set.current) {
      const o = new THREE.Object3D();
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = inner + Math.random() * (outer - inner);
        o.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 0.18, Math.sin(a) * r);
        o.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
        o.scale.setScalar(0.015 + Math.random() ** 3 * 0.06);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
      }
      m.instanceMatrix.needsUpdate = true;
      set.current = true;
    }
    if (group.current) group.current.rotation.y = time.current * 0.03;
  });
  return (
    <group ref={group}>
      <instancedMesh ref={ref} args={[geom, undefined, count]}>
        <meshStandardMaterial color="#6f8a7d" roughness={1} flatShading />
      </instancedMesh>
    </group>
  );
}

function Planet({
  project, index, selected, anySelected, time, onSelect, showLabel,
}: {
  project: FeaturedProject; index: number; selected: boolean; anySelected: boolean;
  time: React.RefObject<number>; onSelect: (i: number) => void; showLabel: boolean;
}) {
  const look: PlanetLook = project.look;
  const orbitRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Mesh>(null);
  const scaleRef = useRef<THREE.Group>(null);
  const moonsRef = useRef<THREE.Group>(null);
  const lit = selected || !anySelected ? 1 : 0.45;
  const litNow = useRef(1);
  const surfaceMat = useRef<THREE.ShaderMaterial>(null);
  const atmoMat = useRef<THREE.ShaderMaterial>(null);
  const ringMat = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(() => ({
    uA: { value: col(look.colors[0]) }, uB: { value: col(look.colors[1]) }, uC: { value: col(look.colors[2]) },
    uKind: { value: look.kind }, uTime: { value: 0 }, uLit: { value: 1 }, uSeed: { value: index * 13.7 },
  }), [look, index]);
  const atmoUniforms = useMemo(() => ({ uA: { value: col(look.colors[0]) }, uLit: { value: 1 } }), [look]);
  const ringUniforms = useMemo(() => ({ uA: { value: col(look.colors[0]) }, uC: { value: col(look.colors[2]) }, uLit: { value: 1 } }), [look]);
  // Ring UVs: x = normalised radius
  const ringGeom = useMemo(() => {
    const g = new THREE.RingGeometry(look.radius * 1.45, look.radius * 2.3, 96, 1);
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const r = Math.hypot(pos.getX(i), pos.getY(i));
      uv.setXY(i, (r - look.radius * 1.45) / (look.radius * 0.85), 0);
    }
    return g;
  }, [look.radius]);

  // Orbital speed falls off with distance (Kepler-ish)
  const speed = 0.16 * Math.pow(2.5 / look.orbit, 1.5);

  useFrame((_, delta) => {
    const t = time.current;
    const a = look.phase + t * speed;
    orbitRef.current?.position.set(Math.cos(a) * look.orbit, 0, Math.sin(a) * look.orbit);
    if (spinRef.current) spinRef.current.rotation.y = t * 0.25;
    if (moonsRef.current) moonsRef.current.rotation.y = t * 0.9;
    const dt = Math.min(delta, MAX_DT);
    litNow.current += (lit - litNow.current) * Math.min(1, dt * 6);
    if (surfaceMat.current) {
      surfaceMat.current.uniforms.uTime.value = t;
      surfaceMat.current.uniforms.uLit.value = litNow.current;
    }
    if (atmoMat.current) atmoMat.current.uniforms.uLit.value = litNow.current * (selected ? 1.25 : 0.85);
    if (ringMat.current) ringMat.current.uniforms.uLit.value = litNow.current;
    const s = scaleRef.current;
    if (s) {
      const target = selected ? 1.35 : 1;
      s.scale.setScalar(s.scale.x + (target - s.scale.x) * Math.min(1, dt * 6));
    }
  });

  return (
    <>
      <OrbitTrail radius={look.orbit} color={project.color} lit={selected ? 1 : anySelected ? 0.05 : 0.25} />
      <group ref={orbitRef}>
        <group ref={scaleRef}>
          <group rotation={[0, 0, look.tilt]}>
            <mesh
              ref={spinRef}
              onClick={(e) => { e.stopPropagation(); onSelect(index); }}
              onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; }}
              onPointerOut={() => { document.body.style.cursor = ""; }}
            >
              <sphereGeometry args={[look.radius, 64, 64]} />
              <shaderMaterial ref={surfaceMat} vertexShader={PLANET_VERT} fragmentShader={PLANET_FRAG} uniforms={uniforms} />
            </mesh>
            <mesh scale={1.14}>
              <sphereGeometry args={[look.radius, 48, 48]} />
              <shaderMaterial ref={atmoMat} vertexShader={PLANET_VERT} fragmentShader={ATMO_FRAG} uniforms={atmoUniforms}
                transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.BackSide} />
            </mesh>
            {look.ring && (
              <mesh geometry={ringGeom} rotation={[Math.PI / 2 - 0.15, 0, 0]}>
                <shaderMaterial ref={ringMat} vertexShader={GLOW_VERT} fragmentShader={RING_FRAG} uniforms={ringUniforms}
                  transparent depthWrite={false} side={THREE.DoubleSide} />
              </mesh>
            )}
          </group>
          {/* Moons and the award satellite */}
          <group ref={moonsRef}>
            {Array.from({ length: look.moons ?? 0 }, (_, m) => {
              const r = look.radius * (1.9 + m * 0.65);
              const a = m * 2.4;
              return (
                <mesh key={m} position={[Math.cos(a) * r, (m % 2 ? 0.08 : -0.05), Math.sin(a) * r]}>
                  <sphereGeometry args={[look.radius * (0.16 - m * 0.03), 20, 20]} />
                  <meshStandardMaterial color="#cfe9dc" roughness={0.9} />
                </mesh>
              );
            })}
            {look.award && (
              <group position={[-look.radius * 2.3, look.radius * 0.5, 0]} rotation={[0.4, 0.6, 0.2]}>
                <mesh>
                  <octahedronGeometry args={[look.radius * 0.16, 0]} />
                  <meshStandardMaterial color="#fcd34d" emissive="#b45309" emissiveIntensity={0.6} metalness={0.6} roughness={0.3} />
                </mesh>
                <mesh position={[look.radius * 0.28, 0, 0]}>
                  <boxGeometry args={[look.radius * 0.32, look.radius * 0.02, look.radius * 0.14]} />
                  <meshStandardMaterial color="#fde68a" emissive="#92400e" emissiveIntensity={0.4} metalness={0.5} />
                </mesh>
                <mesh position={[-look.radius * 0.28, 0, 0]}>
                  <boxGeometry args={[look.radius * 0.32, look.radius * 0.02, look.radius * 0.14]} />
                  <meshStandardMaterial color="#fde68a" emissive="#92400e" emissiveIntensity={0.4} metalness={0.5} />
                </mesh>
              </group>
            )}
          </group>
          {showLabel && (
            <Html position={[0, look.radius * 1.6 + 0.12, 0]} center zIndexRange={[20, 0]}>
              <button
                type="button"
                tabIndex={-1}
                onClick={() => onSelect(index)}
                className="planet-tag"
                data-active={selected ? "" : undefined}
                style={{ "--c": project.color } as React.CSSProperties}
              >
                <span className="planet-tag-code">{project.code}</span>
                {project.repo}
              </button>
            </Html>
          )}
        </group>
      </group>
    </>
  );
}

/** Eases the camera toward the selected planet (and back out). */
function CameraRig({ projects, selected, time }: { projects: FeaturedProject[]; selected: number; time: React.RefObject<number> }) {
  const { camera, size } = useThree();
  const look = useRef(new THREE.Vector3());
  const tmp = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, delta) => {
    const dt = Math.min(delta, MAX_DT);
    const aspect = size.width / size.height;
    // Fit the whole system (outer orbit + ring) in view for this canvas shape.
    // Narrow canvases look down more steeply, which uses their height better.
    const fit = aspect < 1.1 ? 8.6 : 7.6; // narrow: extra room for the name tags
    const elev = aspect < 1.1 ? 0.98 : 0.74;
    const vHalf = ((camera as THREE.PerspectiveCamera).fov * Math.PI) / 360;
    const hHalf = Math.atan(Math.tan(vHalf) * aspect);
    const dist = Math.max((fit * 1.06) / Math.sin(hHalf), (fit * Math.sin(elev) + 1.2) / Math.tan(vHalf));
    const base = tmp.set(0, dist * Math.sin(elev), dist * Math.cos(elev));
    const target = new THREE.Vector3();
    if (selected >= 0) {
      const p = projects[selected].look;
      const a = p.phase + time.current * 0.16 * Math.pow(2.5 / p.orbit, 1.5);
      // Where the selected planet is right now (same formula as <Planet>)
      target.set(Math.cos(a) * p.orbit, 0, Math.sin(a) * p.orbit);
      // Lean gently toward it without losing the rest of the system
      base.add(target.clone().multiplyScalar(0.12));
      target.multiplyScalar(0.18);
    }
    const k = Math.min(1, dt * 2.2);
    camera.position.lerp(base, k);
    look.current.lerp(target, k);
    camera.lookAt(look.current);
  });
  return null;
}

/* ── Scene ───────────────────────────────────────────────── */
function Scene({ projects, selected, onSelect, small }: { projects: FeaturedProject[]; selected: number; onSelect: (i: number) => void; small: boolean }) {
  const time = useRef(0);
  const reduced = useReducedMotion();
  useFrame((_, delta) => {
    if (!reduced) time.current += Math.min(delta, MAX_DT);
  });
  return (
    <>
      <ambientLight intensity={0.18} />
      <CameraRig projects={projects} selected={selected} time={time} />
      <group>
        <Star time={time} />
        <AsteroidBelt inner={4.35} outer={4.75} count={small ? 160 : 380} time={time} />
        {projects.map((p, i) => (
          <Planet key={p.repo} project={p} index={i} selected={selected === i} anySelected={selected >= 0}
            time={time} onSelect={onSelect} showLabel />
        ))}
      </group>
    </>
  );
}

export default function ProjectSystem({
  projects, selected, onSelect,
}: { projects: FeaturedProject[]; selected: number; onSelect: (i: number) => void }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { margin: "150px" });
  const reduced = useReducedMotion();
  const small = typeof window !== "undefined" && window.innerWidth < 640;
  const frameloop = !inView ? "never" : reduced ? "demand" : "always";

  return (
    <div ref={wrapRef} className="absolute inset-0" aria-hidden="true">
      <Canvas
        frameloop={frameloop}
        dpr={[1, 1.5]}
        camera={{ position: [0, 6.75, 13.5], fov: 42, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onPointerMissed={() => { document.body.style.cursor = ""; }}
      >
        <Scene projects={projects} selected={selected} onSelect={onSelect} small={small} />
      </Canvas>
    </div>
  );
}
