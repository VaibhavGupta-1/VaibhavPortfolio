"use client";

import { Suspense, useRef, useMemo, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  MeshTransmissionMaterial,
  RoundedBox,
} from "@react-three/drei";
import * as THREE from "three";
import { useInView, useReducedMotion } from "framer-motion";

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

/* ── Floating Device ──────────────────────────────────────── */
function DeviceMockup() {
  const meshRef = useRef<THREE.Group>(null);
  const { pointer } = useThree();

  // Smooth tilt following cursor
  useFrame((_, delta) => {
    if (!meshRef.current) return;
    // Capped, so a long frame can't overshoot the target.
    const ease = Math.min(delta * 3, 1);
    const targetRotY = pointer.x * 0.3;
    const targetRotX = -pointer.y * 0.2;
    meshRef.current.rotation.y = THREE.MathUtils.lerp(
      meshRef.current.rotation.y,
      targetRotY,
      ease
    );
    meshRef.current.rotation.x = THREE.MathUtils.lerp(
      meshRef.current.rotation.x,
      targetRotX,
      ease
    );
  });

  // Screen gradient texture
  const screenTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d")!;

    // Dark gradient background
    const grad = ctx.createLinearGradient(0, 0, 0, 1024);
    grad.addColorStop(0, "#1a1a2e");
    grad.addColorStop(0.5, "#16213e");
    grad.addColorStop(1, "#0f3460");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 1024);

    // Glowing accent line
    ctx.strokeStyle = "#3ddc84";
    ctx.lineWidth = 3;
    ctx.shadowColor = "#3ddc84";
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.moveTo(60, 200);
    ctx.lineTo(452, 200);
    ctx.stroke();

    // Simulated UI elements
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.beginPath();
    ctx.roundRect(60, 260, 392, 80, 16);
    ctx.fill();

    ctx.beginPath();
    ctx.roundRect(60, 370, 186, 180, 16);
    ctx.fill();

    ctx.beginPath();
    ctx.roundRect(266, 370, 186, 180, 16);
    ctx.fill();

    ctx.beginPath();
    ctx.roundRect(60, 580, 392, 60, 12);
    ctx.fill();

    ctx.beginPath();
    ctx.roundRect(60, 670, 392, 60, 12);
    ctx.fill();

    // Status bar dots
    ctx.fillStyle = "#3ddc84";
    ctx.beginPath();
    ctx.arc(256, 120, 24, 0, Math.PI * 2);
    ctx.fill();

    // Text placeholders
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.fillRect(100, 290, 200, 12);
    ctx.fillRect(100, 314, 140, 8);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);

  return (
    <SmoothFloat speed={2} rotationIntensity={0.15} floatIntensity={0.8}>
      <group ref={meshRef}>
        {/* Phone body - glass frame */}
        <RoundedBox args={[2.4, 4.6, 0.2]} radius={0.25} smoothness={8}>
          <MeshTransmissionMaterial
            backside
            // Transmission re-renders the scene into an offscreen buffer every
            // frame. A fixed 512px buffer and fewer samples cut that cost a lot
            // with little visible difference at this size.
            samples={4}
            resolution={512}
            thickness={0.3}
            chromaticAberration={0.06}
            anisotropy={0.2}
            distortion={0.1}
            distortionScale={0.2}
            temporalDistortion={0.1}
            ior={1.25}
            color="#27272a"
            roughness={0.1}
            transmission={0.95}
          />
        </RoundedBox>

        {/* Screen surface */}
        <mesh position={[0, 0, 0.101]}>
          <planeGeometry args={[2.1, 4.2]} />
          <meshStandardMaterial
            map={screenTexture}
            emissive="#3ddc84"
            emissiveIntensity={0.05}
            toneMapped={false}
          />
        </mesh>

        {/* Top notch */}
        <mesh position={[0, 2.0, 0.111]}>
          <planeGeometry args={[0.8, 0.12]} />
          <meshStandardMaterial color="#09090b" />
        </mesh>

        {/* Edge glow rings */}
        {[0.12, -0.12].map((z, i) => (
          <mesh key={i} position={[0, 0, z]}>
            <torusGeometry args={[2.6, 0.01, 8, 64]} />
            <meshStandardMaterial
              color="#3ddc84"
              emissive="#3ddc84"
              emissiveIntensity={0.5}
              transparent
              opacity={0.15}
            />
          </mesh>
        ))}
      </group>
    </SmoothFloat>
  );
}

/* ── Ambient Particles ────────────────────────────────────── */
function Particles({ count = 60 }: { count?: number }) {
  const points = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) {
      const hash = Math.sin((i + 1) * 12.9898) * 43758.5453;
      positions[i] = (hash - Math.floor(hash) - 0.5) * 20;
    }
    return positions;
  }, [count]);

  const ref = useRef<THREE.Points>(null);
  const time = useAnimationTime();

  useFrame(() => {
    if (!ref.current) return;
    ref.current.rotation.y = time.current * 0.02;
    ref.current.rotation.x = Math.sin(time.current * 0.01) * 0.1;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[points, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.03}
        color="#3ddc84"
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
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
    <div ref={containerRef} className="relative w-full h-full min-h-[500px]">
      <Suspense fallback={<CanvasLoader />}>
        <Canvas
          frameloop={frameloop}
          camera={{ position: [0, 0, 7], fov: 42 }}
          dpr={[1, 1.5]}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          }}
          style={{ background: "transparent" }}
        >
          <ambientLight intensity={0.3} />
          <directionalLight position={[5, 5, 5]} intensity={0.8} />
          <pointLight position={[-3, -3, 2]} color="#a3e635" intensity={0.4} />
          <pointLight position={[3, 3, 2]} color="#3ddc84" intensity={0.4} />

          <DeviceMockup />
          <Particles />

          <Environment background={false}>
            {/* Top glowing studio panel */}
            <mesh position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[12, 12, 1]}>
              <planeGeometry />
              <meshBasicMaterial color="#3ddc84" toneMapped={false} />
            </mesh>
            {/* Right side fill light panel */}
            <mesh position={[5, 0, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[10, 10, 1]}>
              <planeGeometry />
              <meshBasicMaterial color="#a3e635" toneMapped={false} />
            </mesh>
            {/* Left side accent light panel */}
            <mesh position={[-5, 0, -2]} rotation={[0, Math.PI / 2, 0]} scale={[10, 10, 1]}>
              <planeGeometry />
              <meshBasicMaterial color="#16213e" toneMapped={false} />
            </mesh>
            {/* Bottom soft bounce panel */}
            <mesh position={[0, -5, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[12, 12, 1]}>
              <planeGeometry />
              <meshBasicMaterial color="#0f3460" toneMapped={false} />
            </mesh>
          </Environment>
        </Canvas>
      </Suspense>
    </div>
  );
}
