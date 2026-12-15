"use client";

import React from "react";
import { RESUME_URL } from "@/lib/links";
import { motion } from "framer-motion";
import { LiquidButton } from "../ui/liquid-glass-button";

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
      className="relative w-full h-svh min-h-[560px] overflow-hidden flex flex-col items-center justify-center"
    >
      {/* The sky itself is the page-wide SpaceBackground behind this section. */}

      {/* The planet horizon is <PlanetHorizon /> in the fixed sky layer, so
          the section edge doesn't clip it while scrolling. */}

      {/* Soft darkening behind the text for readability over bright stars */}
      <div
        className="absolute inset-0 z-10 pointer-events-none bg-[radial-gradient(ellipse_60%_45%_at_center,rgba(3,8,6,0.6)_0%,rgba(3,8,6,0.25)_60%,transparent_100%)]"
        aria-hidden="true"
      />

      {/* Mission-console labels */}
      <div aria-hidden="true" className="absolute top-5 inset-x-5 sm:top-7 sm:inset-x-8 z-20 flex justify-between gap-4 pointer-events-none">
        <span className="hud-label hidden sm:inline">VG-01 · Deep space portfolio</span>
        <span className="hud-label flex items-center gap-2 ml-auto">
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
          Mission 06 · JKW Innovatics · Active
        </span>
      </div>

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

        {/* Name. Deliberately not animated: gradient-filled text that starts
            off shifted only counts as painted (LCP) once its slide ends, which
            made Chrome report the page's main content about 2 s late. */}
        <h1
          className="text-5xl sm:text-7xl md:text-8xl font-extrabold tracking-tighter text-metallic-gradient leading-none mb-5"
          style={{ fontFamily: "var(--font-outfit)" }}
        >
          Vaibhav Gupta
        </h1>

        {/* Role */}
        <motion.p
          {...slideUp(0.25)}
          className="text-lg sm:text-2xl font-semibold text-zinc-100 mb-9"
        >
          Android Developer &amp; AI Developer
        </motion.p>

        {/* Calls to action */}
        <motion.div {...slideUp(0.35)} className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="#projects"
            data-warp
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
          <a
            href={RESUME_URL}
            data-umami-event="resume-open"
            data-umami-event-from="intro"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-xl border border-white/15 bg-zinc-950/50 backdrop-blur-md text-zinc-200 hover:text-white hover:border-[var(--accent)]/40 transition-all duration-300 hover:-translate-y-0.5"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14" />
            </svg>
            Résumé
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
