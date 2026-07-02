"use client";

import { Suspense, useRef, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Float,
  Environment,
  MeshTransmissionMaterial,
  RoundedBox,
} from "@react-three/drei";
import * as THREE from "three";

/* ── Floating Device ──────────────────────────────────────── */
function DeviceMockup() {
  const meshRef = useRef<THREE.Group>(null);
  const { pointer } = useThree();

  // Smooth tilt following cursor
  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const targetRotY = pointer.x * 0.3;
    const targetRotX = -pointer.y * 0.2;
    meshRef.current.rotation.y = THREE.MathUtils.lerp(
      meshRef.current.rotation.y,
      targetRotY,
      delta * 3
    );
    meshRef.current.rotation.x = THREE.MathUtils.lerp(
      meshRef.current.rotation.x,
      targetRotX,
      delta * 3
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
    ctx.strokeStyle = "#a78bfa";
    ctx.lineWidth = 3;
    ctx.shadowColor = "#a78bfa";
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
    ctx.fillStyle = "#a78bfa";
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
    <Float speed={2} rotationIntensity={0.15} floatIntensity={0.8}>
      <group ref={meshRef}>
        {/* Phone body - glass frame */}
        <RoundedBox args={[2.4, 4.6, 0.2]} radius={0.25} smoothness={8}>
          <MeshTransmissionMaterial
            backside
            samples={6}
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
            emissive="#a78bfa"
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
              color="#a78bfa"
              emissive="#a78bfa"
              emissiveIntensity={0.5}
              transparent
              opacity={0.15}
            />
          </mesh>
        ))}
      </group>
    </Float>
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

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.getElapsedTime() * 0.02;
    ref.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.01) * 0.1;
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
        color="#a78bfa"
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
  return (
    <div className="relative w-full h-full min-h-[500px]">
      <Suspense fallback={<CanvasLoader />}>
        <Canvas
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
          <pointLight position={[-3, -3, 2]} color="#22d3ee" intensity={0.4} />
          <pointLight position={[3, 3, 2]} color="#a78bfa" intensity={0.4} />

          <DeviceMockup />
          <Particles />

          <Environment background={false}>
            {/* Top glowing studio panel */}
            <mesh position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[12, 12, 1]}>
              <planeGeometry />
              <meshBasicMaterial color="#a78bfa" toneMapped={false} />
            </mesh>
            {/* Right side fill light panel */}
            <mesh position={[5, 0, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[10, 10, 1]}>
              <planeGeometry />
              <meshBasicMaterial color="#22d3ee" toneMapped={false} />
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
