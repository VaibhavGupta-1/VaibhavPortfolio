"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
const ShaderAnimation = dynamic(
  () => import("../ui/shader-animation").then((mod) => mod.ShaderAnimation),
  { ssr: false }
);
import { LiquidButton } from "../ui/liquid-glass-button";

// Custom SVG Chevron Down Icon
const ChevronDown = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export default function HeroShaderIntro() {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [canSkip, setCanSkip] = useState(false);
  const completeIntro = useCallback(() => {
    setLoading(false);
    setProgress(100);
  }, []);

  // 0. Check WebGL support — if unavailable, skip the loader entirely
  useEffect(() => {
    let rafId = 0;
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (!gl) {
        rafId = requestAnimationFrame(completeIntro);
      }
    } catch {
      rafId = requestAnimationFrame(completeIntro);
    }
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [completeIntro]);

  // 1. Loading timer (2.5-second preloader)
  useEffect(() => {
    if (!loading) return;

    const duration = 2500; // 2.5 seconds
    const intervalTime = 25;
    const steps = duration / intervalTime;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      const nextProgress = Math.min((currentStep / steps) * 100, 100);
      setProgress(nextProgress);

      if (currentStep >= steps) {
        clearInterval(timer);
        setLoading(false);
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [loading]);

  // 2. Show skip button after 500ms
  useEffect(() => {
    const skipTimer = setTimeout(() => setCanSkip(true), 500);
    return () => clearTimeout(skipTimer);
  }, []);

  // 3. Skip handler
  const handleSkip = useCallback(() => {
    completeIntro();
  }, [completeIntro]);

  // 4. Click scroll logic
  const handleExplore = () => {
    const target = document.getElementById("portfolio-workspace");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-zinc-950 flex flex-col items-center justify-center">
      {/* BACKGROUND: Immersive WebGL Refraction Shader overlayed absolutely */}
      <div className="absolute inset-0 w-full h-full z-0 overflow-hidden">
        <ShaderAnimation />
      </div>

      {/* Static grid overlay for digital scanning aesthetic */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.005)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.005)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none z-10" />

      {/* PHASE 1: Gatekeeper Preloader Overlay */}
      <AnimatePresence>
        {loading && (
          <motion.div
            className="absolute inset-0 z-50 bg-zinc-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
          >
            {/* Terminal specs loader */}
            <div className="w-full max-w-[280px] flex flex-col gap-3.5 select-none text-center">
              <span
                className="text-[9px] font-bold tracking-widest text-[var(--accent)] uppercase animate-pulse"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {"// SECURE WORKSPACE LINK INITIATING"}
              </span>

              {/* Progress Count */}
              <div
                className="text-4xl font-extrabold text-white tracking-tight"
                style={{ fontFamily: "var(--font-outfit)" }}
              >
                {Math.round(progress)}%
              </div>

              {/* Glowing horizontal progress bar */}
              <div className="w-full h-[3px] bg-zinc-900 rounded-full overflow-hidden relative">
                <motion.div
                  className="h-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-alt)]"
                  style={{ width: `${progress}%` }}
                />
              </div>

              {/* System readout */}
              <div
                className="text-[8px] font-bold text-zinc-500 uppercase flex flex-col gap-1 tracking-wider leading-3"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                <span>DPR_DENSITY: MATCHING 2.0</span>
                <span>GLSL_FRAG: caustics_refraction_waves</span>
                <span>CORE_CALIBRATION: ACTIVE</span>
              </div>

              {/* Skip button */}
              {canSkip && (
                <button
                  onClick={handleSkip}
                  className="mt-4 text-[10px] font-bold tracking-widest text-zinc-500 hover:text-white uppercase transition-colors duration-300 cursor-pointer"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  SKIP INTRO →
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PHASE 2: Premium Metallic Headline Overlay */}
      <div className="relative z-20 w-full max-w-5xl px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center select-none pointer-events-none">
        {/* Dynamic badge */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={!loading ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.3, type: "spring", stiffness: 100 }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/[0.08] bg-zinc-950/40 backdrop-blur-md mb-6"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-alt)] animate-pulse" />
          <span
            className="text-[9px] font-bold tracking-widest text-zinc-400 uppercase font-mono"
          >
            FLIGHT CORE STATUS: SECURE
          </span>
        </motion.div>

        {/* Cinematic Title */}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={!loading ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.5, type: "spring", stiffness: 80 }}
          className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tighter text-metallic-gradient mb-5 uppercase leading-none"
          style={{ fontFamily: "var(--font-outfit)" }}
        >
          INTELLIGENCE
          <br className="sm:hidden" /> BY DESIGN
        </motion.h1>

        {/* Custom Font-Mono Subheading */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={!loading ? { opacity: 1 } : {}}
          transition={{ delay: 0.9, duration: 0.6 }}
          className="text-xs sm:text-sm font-semibold tracking-widest text-[var(--accent)] uppercase max-w-2xl font-mono mt-1 mb-8"
        >
          Vaibhav Gupta // Android & AI Systems Engineer
        </motion.p>
      </div>

      {/* PHASE 3: Floating bobbing Action Explore workspace trigger */}
      {!loading && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="absolute bottom-10 z-30 select-none flex flex-col items-center gap-2"
        >
          <div
            onClick={handleExplore}
            className="group flex flex-col items-center gap-2 text-[10px] font-bold font-mono tracking-widest text-zinc-400 hover:text-white uppercase transition-colors duration-300 cursor-pointer pointer-events-auto focus:outline-none"
          >
            <span>Explore Workspace</span>
            <LiquidButton
              size="icon"
              className="w-9 h-9 rounded-full border border-white/[0.08] bg-zinc-950/40 backdrop-blur-md flex items-center justify-center group-hover:border-[var(--accent)]/30 group-hover:shadow-[0_0_12px_var(--accent-glow)] transition-all duration-500 animate-slow-bob"
            >
              <ChevronDown className="w-4 h-4 text-zinc-400 group-hover:text-white transition-colors duration-300" />
            </LiquidButton>
          </div>
        </motion.div>
      )}
    </div>
  );
}
