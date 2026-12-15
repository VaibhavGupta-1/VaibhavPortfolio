"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { FEATURED } from "@/components/projects/featured";
import Link from "next/link";
import { useGitHubRepos, GITHUB_USERNAME } from "@/lib/github";
import { missionByRepo } from "@/components/projects/missionLogs";
import { screensFor } from "@/components/projects/screens";
import { ScreensPeek } from "@/components/projects/ScreenGallery";
import { Corners } from "@/components/ui/SectorPanel";
import { useDeferredMount } from "@/lib/use-deferred-mount";

/*
 * Projects as a solar system: four flagship builds, each its own planet.
 * The 3D scene is decorative (aria-hidden); the mission index and the
 * dossier are the real, accessible controls and content.
 */

const Spinner = () => (
  <div className="absolute inset-0 flex items-center justify-center">
    <div className="w-10 h-10 rounded-full border-2 border-transparent border-t-[var(--accent)] animate-spin" />
  </div>
);

const ProjectSystem = dynamic(() => import("@/components/projects/ProjectSystem"), {
  ssr: false,
  loading: Spinner,
});


const GitHubIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);

export default function ProjectsShowcase() {
  const [selected, setSelected] = useState(0);
  // The 3D system (and its WebGL context) is created only when the section
  // is within a screen of the viewport, not while the page is loading.
  const systemRef = useRef<HTMLDivElement>(null);
  const showSystem = useDeferredMount(systemRef, { rootMargin: "100% 0px" });
  const { repos } = useGitHubRepos();
  const project = FEATURED[selected];
  const live = repos.find((r) => r.name === project.repo);
  const totalRepos = repos.length;
  const log = missionByRepo(project.repo);
  const screens = screensFor(project.repo);

  return (
    <div className="sector-panel !p-0 overflow-hidden">
      <Corners size="lg" />
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 p-6 md:p-8 pb-0 md:pb-0">
        <div>
          <p className="hud-label mb-2">Sector 03 · Project systems</p>
          <h2 id="projects-title" className="text-2xl md:text-3xl font-bold tracking-tight text-white" style={{ fontFamily: "var(--font-outfit)" }}>
            Flagship builds, one world each
          </h2>
          <p className="text-xs md:text-sm text-zinc-400 mt-1.5">
            Click a planet, or pick a mission below, to open its dossier.
          </p>
        </div>
        <a
          href={`https://github.com/${GITHUB_USERNAME}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hud-label hover:text-[var(--accent)] transition-colors shrink-0"
        >
          {totalRepos ? `All ${totalRepos} repos on GitHub →` : "All repos on GitHub →"}
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-0">
        {/* The system */}
        <div ref={systemRef} className="relative h-[380px] sm:h-[460px] lg:h-[560px]">
          {showSystem ? <ProjectSystem projects={FEATURED} selected={selected} onSelect={setSelected} /> : <Spinner />}
          {/* Corner telemetry */}
          <div aria-hidden="true" className="absolute left-6 bottom-5 hud-label pointer-events-none">
            {FEATURED.length} worlds · 1 star · orbit live
          </div>
        </div>

        {/* Dossier */}
        <div className="relative p-6 md:p-8 lg:pl-2 flex flex-col gap-5">
          {/* Mission index */}
          <div role="tablist" aria-label="Projects" className="grid grid-cols-2 gap-2">
            {FEATURED.map((p, i) => {
              const active = i === selected;
              return (
                <button
                  key={p.repo}
                  role="tab"
                  aria-selected={active}
                  aria-controls="project-dossier"
                  onClick={() => setSelected(i)}
                  className={`group flex items-center gap-2.5 rounded-[3px] border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    active ? "bg-white/[0.06]" : "border-white/[0.06] hover:bg-white/[0.03]"
                  }`}
                  style={{ borderColor: active ? `${p.color}66` : undefined }}
                >
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: p.color, boxShadow: active ? `0 0 10px ${p.color}` : "none" }} />
                  <span className="min-w-0">
                    <span className="block font-mono text-[9px] tracking-widest text-zinc-500">MISSION {p.code}</span>
                    <span className={`block text-sm truncate ${active ? "text-white" : "text-zinc-300"}`}>{p.repo}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Dossier card: content slides (no fade) so nothing glass-backed flickers */}
          <div
            id="project-dossier"
            role="tabpanel"
            aria-live="polite"
            className="relative flex-1 rounded-[3px] border bg-zinc-950/40 overflow-hidden"
            style={{ borderColor: `${project.color}33` }}
          >
            <div aria-hidden="true" className="absolute -top-24 -right-24 w-56 h-56 rounded-full blur-3xl transition-colors duration-500"
              style={{ background: `${project.color}22` }} />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={project.repo}
                initial={{ x: 24, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -24, opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="relative p-5 md:p-6 flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: project.color }}>
                      Mission {project.code} · {project.worldType}
                    </p>
                    <h3 className="text-2xl font-bold text-white mt-1" style={{ fontFamily: "var(--font-outfit)" }}>
                      {project.repo}
                    </h3>
                  </div>
                  {log && screens && (
                    <ScreensPeek screens={screens} href={`/missions/${log.slug}/#screens`} project={project.repo} color={project.color} />
                  )}
                </div>

                <p className="text-sm text-zinc-200 font-medium leading-snug">{project.tagline}</p>

                <div className="flex flex-wrap gap-2">
                  <span className="rounded-md bg-white/[0.05] px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    {log?.kicker ?? project.category}
                  </span>
                  {live?.language && (
                    <span className="rounded-md bg-white/[0.05] px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      {live.language}
                    </span>
                  )}
                  {project.badge && (
                    <span className="rounded-md px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-amber-200 bg-amber-400/10 border border-amber-300/25">
                      🏆 {project.badge}
                    </span>
                  )}
                  {live && live.stars > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-white/[0.05] px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-zinc-300">
                      <span className="text-amber-300" aria-hidden="true">★</span> {live.stars}
                      <span className="sr-only">GitHub stars</span>
                    </span>
                  )}
                </div>

                <p className="text-[13px] text-zinc-400 leading-relaxed">{project.description}</p>

                <div className="flex flex-wrap gap-1.5">
                  {project.tech.map((t) => (
                    <span key={t} className="px-2.5 py-1 text-[11px] rounded-full border"
                      style={{ borderColor: `${project.color}40`, color: project.color, background: `${project.color}0d` }}>
                      {t}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={project.github}
                    data-umami-event="project-source"
                    data-umami-event-project={project.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-transform hover:-translate-y-0.5"
                    style={{ background: project.color, boxShadow: `0 6px 24px -8px ${project.color}` }}
                  >
                    <GitHubIcon /> View source
                  </a>
                  {log && (
                    <Link
                      href={`/missions/${log.slug}/`}
                      data-umami-event="mission-log-open"
                      data-umami-event-project={project.repo}
                      className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-200 hover:text-white hover:border-white/25 transition-colors"
                    >
                      Read mission log <span aria-hidden="true">→</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelected((selected + 1) % FEATURED.length)}
                    className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-300 hover:text-white hover:border-white/25 transition-colors cursor-pointer"
                  >
                    Next world →
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
