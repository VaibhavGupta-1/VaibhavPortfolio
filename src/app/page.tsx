"use client";

import dynamic from "next/dynamic";
import { motion, MotionConfig } from "framer-motion";
import BentoGrid from "@/components/sections/BentoGrid";
import ExperienceTimeline from "@/components/sections/ExperienceTimeline";
import ProjectsShowcase from "@/components/sections/ProjectsShowcase";
import SectorPanel from "@/components/ui/SectorPanel";
import OpenSourceMilestones from "@/components/sections/OpenSourceMilestones";
import HackathonWins from "@/components/sections/HackathonWins";
import CertificatesVault from "@/components/sections/CertificatesVault";
import ContactSection from "@/components/sections/ContactSection";
import SkillsDashboard from "@/components/sections/SkillsDashboard";
import AboutSection from "@/components/sections/AboutSection";
import AndroidCursor from "@/components/ui/AndroidCursor";
import BottomIsland from "@/components/ui/BottomIsland";
import FpsTracker from "@/components/utils/FpsTracker";
import HeroShaderIntro from "@/components/sections/HeroShaderIntro";
import SpaceBackground from "@/components/space/SpaceBackground";
import Rockets from "@/components/space/Rockets";
import PlanetHorizon from "@/components/space/PlanetHorizon";
import AlienCraft from "@/components/space/AlienCraft";
import AlienSignal from "@/components/space/AlienSignal";
import WarpJump from "@/components/space/WarpJump";
import MissionTerminal from "@/components/space/MissionTerminal";
import { openTerminal } from "@/lib/spaceEvents";
import NameFinale from "@/components/space/NameFinale";
import { GlassFilter } from "@/components/ui/liquid-glass-button";
import OffscreenPause from "@/components/utils/OffscreenPause";
import { useDeferredMount } from "@/lib/use-deferred-mount";
import { useState, useCallback, useRef } from "react";

/* ── Lazy-load heavy 3D canvas ────────────────────────────── */
const Spinner = () => (
  <div className="absolute inset-0 flex items-center justify-center">
    <div className="w-10 h-10 rounded-full border-2 border-transparent border-t-[var(--accent)] animate-spin" />
  </div>
);

const HeroCanvas = dynamic(() => import("@/components/canvas/HeroCanvas"), {
  ssr: false,
  loading: Spinner,
});

// The phone sits right below the full-screen intro, so it is fetched on the
// first scroll, or once the browser is idle shortly after load, instead of
// competing with the intro's first paint and the first taps.
function HeroCanvasSlot() {
  const ref = useRef<HTMLDivElement>(null);
  const ready = useDeferredMount(ref, { onScroll: true, idleAfterLoad: 2500 });
  return (
    <div ref={ref} className="relative w-full h-full min-h-[500px]">
      {ready ? <HeroCanvas /> : <Spinner />}
    </div>
  );
}

/* ── Hero Text ────────────────────────────────────────────── */
function HeroText() {
  return (
    <div className="flex flex-col justify-center h-full p-6 lg:p-10">
      <motion.div
        initial={{ y: 30 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="flex items-center gap-2 mb-4">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-sm text-[var(--text-muted)]">
            Available for opportunities
          </span>
        </div>

        {/* h2: the intro section holds the page's single h1 (your name) */}
        <h2
          className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-5"
          style={{ fontFamily: "var(--font-outfit)" }}
          id="hero-heading"
        >
          <span className="block">Building</span>
          <span className="block bg-gradient-to-r from-[var(--accent)] via-[var(--accent-alt)] to-[var(--accent)] bg-clip-text text-transparent animate-text-shimmer">
            Intelligent Apps
          </span>
          <span className="block text-[var(--text-secondary)]">
            with Code & AI
          </span>
        </h2>

        <p className="text-base text-[var(--text-secondary)] max-w-md leading-relaxed mb-8">
          Android Developer & AI Developer specializing in Kotlin, Jetpack
          Compose, and Generative AI integration (Gemini/Groq APIs). Building
          production apps with MVVM, Clean Architecture, and obsessive
          attention to detail.
        </p>

        <div className="flex flex-wrap gap-3">
          <a
            href="#projects"
            data-warp
            className="px-6 py-3 text-sm font-medium rounded-xl bg-gradient-to-r from-[var(--accent)] to-[var(--accent-glow)] text-white hover:shadow-lg hover:shadow-[var(--accent)]/25 transition-all duration-300 hover:-translate-y-0.5"
            id="hero-cta-primary"
          >
            View Projects
          </a>
          <a
            href="https://github.com/VaibhavGupta-1"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 text-sm font-medium rounded-xl glass border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-glow)] transition-all duration-300 hover:-translate-y-0.5"
            id="hero-cta-github"
          >
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
              GitHub
            </span>
          </a>
        </div>
      </motion.div>
    </div>
  );
}



/* ── Main Page ────────────────────────────────────────────── */
export default function Home() {
  const [showFps, setShowFps] = useState(false);

  const handleFpsToggle = useCallback(() => {
    setShowFps((prev) => !prev);
  }, []);

  const bentoItems = [
    /* Row 1: Hero text (2 cols) + 3D canvas (2 cols) */
    {
      id: "hero-text",
      content: <HeroText />,
      className: "col-span-1 md:col-span-2 min-h-[400px]",
      glareColor: "61,220,132",
    },
    {
      id: "hero-canvas",
      content: <HeroCanvasSlot />,
      className: "col-span-1 md:col-span-2 min-h-[400px]",
      glareColor: "163,230,53",
      disableHoverScale: true,
    },
  ];

  return (
    // reducedMotion="user": framer-motion skips transform/layout animations
    // for visitors who ask their OS for reduced motion.
    <MotionConfig reducedMotion="user">
      {/* Deep-space sky (WebGL) and the rockets flying across it */}
      <SpaceBackground />
      <AlienCraft />
      <PlanetHorizon />
      <Rockets />
      <AlienSignal />
      <WarpJump />
      <MissionTerminal />
      <OffscreenPause />

      <HeroShaderIntro />


      {/* Global SVG Liquid Glass Filter */}
      <GlassFilter />

      <main id="portfolio-workspace" className="relative z-[1] pt-12 pb-12">
        {/* Section 1: Hero Intro Bento Grid */}
        <section id="hero" className="mb-8">
          <BentoGrid items={bentoItems} />
        </section>

        {/* Sector 01: About */}
        <section id="about" aria-labelledby="about-title" className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-8">
          <SectorPanel sector="01" kicker="Crew dossier" title="About" headingId="about-title"
            aside="Education, focus and a few numbers, synced live from GitHub.">
            <AboutSection />
          </SectorPanel>
        </section>

        {/* Sector 02: Experience */}
        <section id="experience" aria-labelledby="experience-title" className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-8">
          <SectorPanel sector="02" kicker="Mission history" title="Experience" headingId="experience-title"
            aside="Click a node in orbit to inspect it, or read the log below.">
            <ExperienceTimeline />
          </SectorPanel>
        </section>

        {/* Section 4: Projects as a solar system (flagship builds) */}
        <section id="projects" aria-labelledby="projects-title" className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-8">
          <ProjectsShowcase />
        </section>

        {/* Sector 04: Achievements */}
        <section id="achievements" aria-labelledby="achievements-title" className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-8">
          <SectorPanel sector="04" kicker="Commendations" title="Open source & hackathons" headingId="achievements-title"
            aside="Building in public, and shipping under pressure.">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div>
                <p className="sector-subhead">Open source</p>
                <OpenSourceMilestones />
              </div>
              <div>
                <p className="sector-subhead">Hackathons</p>
                <HackathonWins />
              </div>
            </div>
          </SectorPanel>
        </section>

        {/* Sector 05: Skills */}
        <section id="skills" aria-labelledby="skills-title" className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-8">
          <SectorPanel sector="05" kicker="Systems loadout" title="Technical Capabilities" headingId="skills-title"
            aside="Installed modules. No percentages, just shipped work.">
            <SkillsDashboard />
          </SectorPanel>
        </section>

        {/* Sector 06: Certificates */}
        <section id="certificates" aria-labelledby="certificates-title" className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-8">
          <SectorPanel sector="06" kicker="Clearances" title="Certifications" headingId="certificates-title"
            aside="Verified training from AWS, IBM, Meta and the IITs.">
            <CertificatesVault />
          </SectorPanel>
        </section>

        {/* Section 8: Standalone Contact Section at the Very End */}
        <ContactSection />

        {/* Section 9: Signature finale (decode / gravity / AGV rebuild) */}
        <NameFinale />
      </main>

      {/* Footer */}
      {/* Extra bottom padding keeps the footer clear of the floating island */}
      <footer className="relative z-[1] border-t border-[var(--border)] pt-8 pb-32">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[var(--text-muted)]">
            © {new Date().getFullYear()} Vaibhav Gupta. Built with Next.js &
            Three.js
          </p>
          <button
            type="button"
            onClick={openTerminal}
            className="font-mono text-xs text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            <span className="text-[var(--accent)]">›_</span> mission terminal
          </button>
          <button
            onClick={handleFpsToggle}
            className="text-xs text-[var(--text-muted)]/50 hover:text-[var(--text-muted)] transition-colors cursor-pointer"
            id="fps-toggle"
          >
            {showFps ? "Hide FPS" : "⚡"}
          </button>
        </div>
      </footer>

      <FpsTracker visible={showFps} />
      <AndroidCursor />

      {/* Floating bottom navigation (replaces the old top header) */}
      <BottomIsland />
    </MotionConfig>
  );
}
