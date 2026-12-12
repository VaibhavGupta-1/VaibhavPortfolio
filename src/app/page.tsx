"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import BentoGrid from "@/components/sections/BentoGrid";
import ExperienceTimeline from "@/components/sections/ExperienceTimeline";
import ExpandableProjects from "@/components/sections/ExpandableProjects";
import OpenSourceMilestones from "@/components/sections/OpenSourceMilestones";
import HackathonWins from "@/components/sections/HackathonWins";
import CertificatesVault from "@/components/sections/CertificatesVault";
import ContactSection from "@/components/sections/ContactSection";
import SkillsDashboard from "@/components/sections/SkillsDashboard";
import AboutSection from "@/components/sections/AboutSection";
import AndroidCursor from "@/components/ui/AndroidCursor";
import FpsTracker from "@/components/utils/FpsTracker";
import HeroShaderIntro from "@/components/sections/HeroShaderIntro";
import { FloatingPaths } from "@/components/ui/background-paths";
import { LiquidButton, GlassFilter } from "@/components/ui/liquid-glass-button";
import { useState, useCallback } from "react";

/* ── Lazy-load heavy 3D canvas ────────────────────────────── */
const HeroCanvas = dynamic(() => import("@/components/canvas/HeroCanvas"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-10 h-10 rounded-full border-2 border-transparent border-t-[var(--accent)] animate-spin" />
    </div>
  ),
});

/* ── Nav ──────────────────────────────────────────────────── */
function Navbar() {
  return (
    <motion.nav
      className="fixed top-0 left-0 right-0 z-50 bg-zinc-950/20 backdrop-blur-xl border-b border-white/[0.04]"
      style={{ borderRadius: 0 }}
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 30, delay: 0.2 }}
    >
      {/* Liquid glass inner shadows */}
      <div className="absolute inset-0 z-0 shadow-[0_0_6px_rgba(0,0,0,0.03),0_2px_6px_rgba(0,0,0,0.08),inset_3px_3px_0.5px_-3px_rgba(0,0,0,0.9),inset_-3px_-3px_0.5px_-3px_rgba(0,0,0,0.85),inset_1px_1px_1px_-0.5px_rgba(0,0,0,0.6),inset_-1px_-1px_1px_-0.5px_rgba(0,0,0,0.6),inset_0_0_6px_6px_rgba(0,0,0,0.12),inset_0_0_2px_2px_rgba(0,0,0,0.06),0_0_12px_rgba(255,255,255,0.15)] dark:shadow-[0_0_8px_rgba(0,0,0,0.03),0_2px_6px_rgba(0,0,0,0.08),inset_3px_3px_0.5px_-3.5px_rgba(255,255,255,0.09),inset_-3px_-3px_0.5px_-3.5px_rgba(255,255,255,0.85),inset_1px_1px_1px_-0.5px_rgba(255,255,255,0.6),inset_-1px_-1px_1px_-0.5px_rgba(255,255,255,0.6),inset_0_0_6px_6px_rgba(255,255,255,0.12),inset_0_0_2px_2px_rgba(255,255,255,0.06),0_0_12px_rgba(0,0,0,0.15)] pointer-events-none" />
      <div
        className="absolute inset-0 isolate -z-10 h-full w-full overflow-hidden"
        style={{ backdropFilter: 'url("#container-glass")' }}
      />

      <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <a
          href="#"
          className="flex items-center gap-2.5 group"
          id="nav-logo"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--accent)] to-[var(--accent-alt)] flex items-center justify-center text-sm font-bold text-white shadow-lg shadow-[var(--accent)]/20">
            V
          </div>
          <div className="flex flex-col">
            <span
              className="text-base font-semibold tracking-tight leading-tight group-hover:text-[var(--accent)] transition-colors"
              style={{ fontFamily: "var(--font-outfit)" }}
            >
              Vaibhav Gupta
            </span>
            <span className="text-[10px] text-[var(--text-muted)] leading-tight">
              Android Developer & AI Developer
            </span>
          </div>
        </a>

        <div className="hidden md:flex items-center gap-6 text-sm text-[var(--text-secondary)]">
          {["Experience", "Projects", "Skills", "Certificates", "Contact"].map(
            (item) => {
              const anchorMap: Record<string, string> = {
                experience: "experience",
                projects: "projects",
                skills: "skills",
                certificates: "certificates",
                contact: "contact",
              };
              const href = anchorMap[item.toLowerCase()] || item.toLowerCase();
              return (
                <a
                  key={item}
                  href={`#${href}`}
                  className="hover:text-[var(--accent)] transition-colors duration-300"
                  id={`nav-${item.toLowerCase()}`}
                >
                  {item}
                </a>
              );
            }
          )}
        </div>

        <a
          href="mailto:vg1992005@gmail.com"
          id="nav-contact-btn"
          className="inline-block"
        >
          <LiquidButton size="sm" className="text-[var(--accent)] hover:text-white">
            Let&apos;s Talk
          </LiquidButton>
        </a>
      </div>
    </motion.nav>
  );
}

/* ── Hero Text ────────────────────────────────────────────── */
function HeroText() {
  return (
    <div className="flex flex-col justify-center h-full p-6 lg:p-10">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="flex items-center gap-2 mb-4">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-sm text-[var(--text-muted)]">
            Available for opportunities
          </span>
        </div>

        <h1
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
        </h1>

        <p className="text-base text-[var(--text-secondary)] max-w-md leading-relaxed mb-8">
          Android Developer & AI Developer specializing in Kotlin, Jetpack
          Compose, and Generative AI integration (Gemini/Groq APIs). Building
          production apps with MVVM, Clean Architecture, and obsessive
          attention to detail.
        </p>

        <div className="flex flex-wrap gap-3">
          <a
            href="#projects"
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
  const [activeProjectsTab, setActiveProjectsTab] = useState("all");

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
      content: <HeroCanvas />,
      className: "col-span-1 md:col-span-2 min-h-[400px]",
      glareColor: "163,230,53",
      disableHoverScale: true,
    },
  ];

  return (
    <>
      {/* Cinematic WebGL Shader Entrance Loader */}
      <HeroShaderIntro />

      <Navbar />

      {/* Global SVG Liquid Glass Filter */}
      <GlassFilter />

      <main id="portfolio-workspace" className="relative z-[1] pt-24 pb-12">
        {/* Section 1: Hero Intro Bento Grid */}
        <section id="hero" className="mb-8">
          <BentoGrid items={bentoItems} />
        </section>

        {/* Section 2: Standalone About Me Section */}
        <section id="about" className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-8">
          <div className="relative w-full rounded-3xl border border-white/[0.06] bg-zinc-950/20 backdrop-blur-xl overflow-hidden p-6 md:p-8 flex flex-col gap-6 shadow-2xl">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.06] pb-5">
              <div>
                <h2
                  className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-3"
                  style={{ fontFamily: "var(--font-outfit)" }}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] animate-pulse" />
                  About Me
                </h2>
                <p className="text-xs md:text-sm text-zinc-400 mt-1">
                  Education telemetry, core philosophy, and GitHub stats sync
                </p>
              </div>
            </div>

            {/* About content panel */}
            <div className="w-full">
              <AboutSection />
            </div>
          </div>
        </section>

        {/* Section 3: Standalone Full-Width Experience Timeline */}
        <section id="experience" className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-8">
          <ExperienceTimeline />
        </section>

        {/* Section 4: Standalone Horizontal Projects Section Card */}
        <section id="projects" className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-8">
          <div className="relative w-full rounded-3xl border border-white/[0.06] bg-zinc-950/20 backdrop-blur-xl overflow-hidden p-6 md:p-8 flex flex-col gap-6 shadow-2xl">
            {/* Background Paths lines animating inside */}
            <div className="absolute inset-0 z-0 opacity-20 pointer-events-none text-zinc-800 dark:text-zinc-500">
              <FloatingPaths position={1} />
              <FloatingPaths position={-1} />
            </div>

            {/* Content overlay */}
            <div className="relative z-10 w-full flex flex-col gap-6">
              {/* Header with glassmorphic filter tabs */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.06] pb-5">
                <div>
                  <h2
                    className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-3"
                    style={{ fontFamily: "var(--font-outfit)" }}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent-alt)] animate-pulse" />
                    Engineering Projects
                  </h2>
                  <p className="text-xs md:text-sm text-zinc-400 mt-1">
                    Verified Android applications & Generative AI systems built with Kotlin and Compose
                  </p>
                </div>

                {/* Glassmorphic tab filter bar */}
                <div className="relative flex p-1 bg-zinc-900/50 backdrop-blur-md border border-white/[0.04] rounded-xl shadow-lg w-fit">
                  {/* Sliding highlight indicator background */}
                  {["all", "android", "ai"].map((tab) => {
                    const isActive = activeProjectsTab === tab;
                    return (
                      <button
                        key={tab}
                        onClick={() => setActiveProjectsTab(tab)}
                        className={`relative px-4 py-1.5 text-xs font-semibold uppercase tracking-wider rounded-lg transition-all duration-300 cursor-pointer ${
                          isActive ? "text-white" : "text-zinc-500 hover:text-zinc-300"
                        }`}
                        style={{ fontFamily: "var(--font-mono)" }}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="active-projects-tab"
                            className="absolute inset-0 rounded-lg bg-[var(--accent-alt)]/20 border border-[var(--accent-alt)]/30 z-0"
                            transition={{ type: "spring", stiffness: 380, damping: 30 }}
                          />
                        )}
                        <span className="relative z-10">
                          {tab === "all" ? "All Systems" : tab === "android" ? "Android Native" : "AI & Inference"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Projects spec grid wrapper */}
              <div className="w-full">
                <ExpandableProjects activeTab={activeProjectsTab} />
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Standalone Open Source Milestones & Hackathons Section */}
        <section id="achievements" className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Left side: Open Source Graph & Milestones */}
            <div className="rounded-3xl border border-white/[0.06] bg-zinc-950/20 backdrop-blur-xl p-6 md:p-8 flex flex-col justify-between shadow-2xl relative overflow-hidden">
              <div>
                <div className="flex items-center gap-3 mb-4 border-b border-white/[0.06] pb-4">
                  <div className="w-8 h-8 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center">
                    <span className="text-lg">🌿</span>
                  </div>
                  <div>
                    <h2
                      className="text-lg font-bold text-white leading-none"
                      style={{ fontFamily: "var(--font-outfit)" }}
                    >
                      Open Source Core
                    </h2>
                    <p className="text-[10px] text-zinc-500 mt-1 uppercase font-mono tracking-wider">
                      GitHub telemetry & PR mergers
                    </p>
                  </div>
                </div>
                <div className="w-full">
                  <OpenSourceMilestones />
                </div>
              </div>
            </div>

            {/* Right side: Hackathon Wins */}
            <div className="rounded-3xl border border-white/[0.06] bg-zinc-950/20 backdrop-blur-xl p-6 md:p-8 flex flex-col justify-between shadow-2xl relative overflow-hidden">
              <div className="w-full">
                <HackathonWins />
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: Standalone Skills Dashboard Section */}
        <section id="skills" className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-8">
          <div className="relative w-full rounded-3xl border border-white/[0.06] bg-zinc-950/20 backdrop-blur-xl overflow-hidden p-6 md:p-8 flex flex-col gap-6 shadow-2xl">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.06] pb-5">
              <div>
                <h2
                  className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-3"
                  style={{ fontFamily: "var(--font-outfit)" }}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] animate-pulse" />
                  Technical Capabilities & Skills
                </h2>
                <p className="text-xs md:text-sm text-zinc-400 mt-1">
                  Proficiency telemetry and system competencies across core engineering domains
                </p>
              </div>
            </div>

            {/* Interactive Skills Dashboard */}
            <div className="w-full">
              <SkillsDashboard />
            </div>
          </div>
        </section>

        {/* Section 7: Standalone Horizontal Certificates Section Card */}
        <section id="certificates" className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-8">
          <div className="relative w-full rounded-3xl border border-white/[0.06] bg-zinc-950/20 backdrop-blur-xl overflow-hidden p-6 md:p-8 flex flex-col gap-6 shadow-2xl">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.06] pb-5">
              <div>
                <h2
                  className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-3"
                  style={{ fontFamily: "var(--font-outfit)" }}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
                  Technical Certifications
                </h2>
                <p className="text-xs md:text-sm text-zinc-400 mt-1">
                  Verified credentials and industry training from AWS, IBM, Coursera/Meta, and IITs
                </p>
              </div>
            </div>

            {/* Certificates grid */}
            <div className="w-full">
              <CertificatesVault />
            </div>
          </div>
        </section>

        {/* Section 8: Standalone Contact Section at the Very End */}
        <ContactSection />
      </main>

      {/* Footer */}
      <footer className="relative z-[1] border-t border-[var(--border)] py-8">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[var(--text-muted)]">
            © {new Date().getFullYear()} Vaibhav Gupta. Built with Next.js &
            Three.js
          </p>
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
    </>
  );
}
