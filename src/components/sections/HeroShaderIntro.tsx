"use client";

import React from "react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { LiquidButton } from "../ui/liquid-glass-button";

const ShaderAnimation = dynamic(
  () => import("../ui/shader-animation").then((mod) => mod.ShaderAnimation),
  { ssr: false }
);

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
    aria-hidden="true"
    {...props}
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

// Quick, short entrance. Slide only, no fade: content is visible from the
// first frame (and without JS), and fading would switch off the
// backdrop-blur on the badge and buttons mid-animation.
const slideUp = (delay: number) => ({
  initial: { y: 16 },
  animate: { y: 0 },
  transition: { delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
});

export default function HeroShaderIntro() {
  const handleExplore = () => {
    document
      .getElementById("portfolio-workspace")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="intro"
      aria-label="Introduction"
      className="relative w-full h-screen overflow-hidden bg-zinc-950 flex flex-col items-center justify-center"
    >
      {/* Background: WebGL shader (pauses itself when off-screen) */}
      <div className="absolute inset-0 w-full h-full z-0 overflow-hidden" aria-hidden="true">
        <ShaderAnimation />
      </div>

      {/* Darken behind the text so it stays readable over the bright shader
          bands, while the edges keep the full effect */}
      <div
        className="absolute inset-0 z-10 pointer-events-none bg-[radial-gradient(ellipse_75%_55%_at_center,rgba(9,9,11,0.88)_0%,rgba(9,9,11,0.7)_45%,rgba(9,9,11,0.25)_80%,transparent_100%)]"
        aria-hidden="true"
      />

      <div className="relative z-20 w-full max-w-5xl px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
        {/* Availability */}
        <motion.div
          {...slideUp(0.05)}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[var(--accent)]/30 bg-zinc-950/50 backdrop-blur-md mb-6"
        >
          <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
          <span className="text-xs sm:text-sm font-medium text-[var(--accent)]">
            Open to Android &amp; AI roles
          </span>
        </motion.div>

        {/* Name */}
        <motion.h1
          {...slideUp(0.15)}
          className="text-5xl sm:text-7xl md:text-8xl font-extrabold tracking-tighter text-metallic-gradient leading-none mb-5"
          style={{ fontFamily: "var(--font-outfit)" }}
        >
          Vaibhav Gupta
        </motion.h1>

        {/* Role */}
        <motion.p
          {...slideUp(0.25)}
          className="text-lg sm:text-2xl font-semibold text-zinc-100 mb-3"
        >
          Android Developer &amp; AI Developer
        </motion.p>

        {/* Pitch: current role first, then track record */}
        <motion.p
          {...slideUp(0.35)}
          className="text-sm sm:text-base text-zinc-400 max-w-2xl leading-relaxed mb-8"
        >
          Currently building Android apps for warehouse robots (AGVs) at{" "}
          <span className="text-zinc-200 font-medium">JKW Innovatics</span>. I ship
          production apps with Kotlin and Jetpack Compose, and add generative AI
          features with Gemini and Groq. Previously 3 Android internships,
          Hacktoberfest Supercontributor, Top 5 of 740+ teams at Make4Lucknow.
        </motion.p>

        {/* Calls to action */}
        <motion.div {...slideUp(0.45)} className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="#projects"
            className="px-6 py-3 text-sm font-semibold rounded-xl bg-gradient-to-r from-[var(--accent)] to-[var(--accent-glow)] text-zinc-950 hover:shadow-lg hover:shadow-[var(--accent)]/25 transition-all duration-300 hover:-translate-y-0.5"
          >
            View Projects
          </a>
          <a
            href="#contact"
            className="px-6 py-3 text-sm font-semibold rounded-xl border border-white/15 bg-zinc-950/50 backdrop-blur-md text-zinc-200 hover:text-white hover:border-[var(--accent)]/40 transition-all duration-300 hover:-translate-y-0.5"
          >
            Get in Touch
          </a>
        </motion.div>
      </div>

      {/* Scroll hint */}
      <motion.div
        initial={{ y: 24 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.8, duration: 0.6 }}
        className="absolute bottom-8 z-30 flex flex-col items-center"
      >
        <LiquidButton
          size="icon"
          onClick={handleExplore}
          aria-label="Scroll to portfolio"
          className="w-9 h-9 rounded-full border border-white/[0.08] bg-zinc-950/40 backdrop-blur-md flex items-center justify-center hover:border-[var(--accent)]/30 transition-all duration-500 animate-slow-bob"
        >
          <ChevronDown className="w-4 h-4 text-zinc-400" />
        </LiquidButton>
      </motion.div>
    </section>
  );
}
