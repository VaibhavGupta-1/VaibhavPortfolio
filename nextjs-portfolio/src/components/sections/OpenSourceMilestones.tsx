"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { GITHUB_USERNAME, LANGUAGE_COLORS, useGitHubRepos } from "@/lib/github";

/* ── Static milestone (external contribution — not auto-fetchable) ── */
const PINNED_MILESTONES = [
  {
    repo: "MetaBrainz / ListenBrainz",
    description:
      "Merged PR contributor \u2014 fixed UI inconsistencies in feed component and improved state handling logic",
    prs: 1,
    commits: 3,
    language: "Kotlin",
    languageColor: "#A97BFF",
    url: "https://github.com/metabrainz/listenbrainz-android",
    isPinned: true,
  },
  {
    repo: "Hacktoberfest 2025",
    description:
      "Supercontributor \u2014 Top 10,000 globally with 6+ merged PRs to Android & Kotlin projects",
    prs: 6,
    commits: 12,
    language: "Various",
    languageColor: "#ff6f00",
    url: "https://github.com/VaibhavGupta-1",
    isPinned: true,
  },
];

interface MilestoneItem {
  repo: string;
  description: string;
  prs: number;
  commits: number;
  stars?: number;
  language: string;
  languageColor: string;
  url: string;
  isPinned: boolean;
}

/* ── Deterministic fallback for SSR ──────────────────────── */
function buildFallbackCells(): number[] {
  return Array.from({ length: 52 * 7 }, (_, idx) => {
    const hash = (idx * 167 + 37) % 100;
    let level = 0;
    if (hash > 70) level = 1;
    if (hash > 85) level = 2;
    if (hash > 93) level = 3;
    if (hash > 97) level = 4;
    return level;
  });
}

/* ── Mini contribution heatmap (real GitHub data) ─────────── */
function ContributionGrid() {
  const [cells, setCells] = useState<number[]>(buildFallbackCells);
  const [totalContributions, setTotalContributions] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchContributions() {
      try {
        const res = await fetch(
          `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`
        );
        if (!res.ok) return;
        const data = await res.json();

        if (cancelled) return;

        const contributions: { date: string; count: number; level: number }[] =
          data.contributions || [];

        if (contributions.length === 0) return;

        const recent = contributions.slice(-364);
        const newCells = Array.from({ length: 364 }, (_, i) => {
          if (i < 364 - recent.length) return 0;
          return recent[i - (364 - recent.length)].level;
        });

        setCells(newCells);
        setTotalContributions(data.total?.lastYear ?? contributions.reduce((sum: number, c: { count: number }) => sum + c.count, 0));
      } catch {
        // Keep fallback data on error
      }
    }

    fetchContributions();
    return () => { cancelled = true; };
  }, []);

  const colors = [
    "rgba(255,255,255,0.03)",
    "rgba(167,139,250,0.15)",
    "rgba(167,139,250,0.3)",
    "rgba(167,139,250,0.5)",
    "rgba(167,139,250,0.75)",
  ];

  return (
    <div>
      <div className="flex gap-[2px] overflow-hidden">
        {Array.from({ length: 52 }, (_, week) => (
          <div key={week} className="flex flex-col gap-[2px]">
            {Array.from({ length: 7 }, (_, day) => {
              const idx = week * 7 + day;
              return (
                <div
                  key={day}
                  className="w-[8px] h-[8px] rounded-[2px]"
                  style={{ background: colors[cells[idx] ?? 0] }}
                />
              );
            })}
          </div>
        ))}
      </div>
      {totalContributions !== null && (
        <div className="flex items-center gap-1.5 mt-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <p className="text-[10px] text-[var(--text-muted)] font-mono">
            {totalContributions.toLocaleString()} contributions in the last year \u00B7 Live from GitHub
          </p>
        </div>
      )}
    </div>
  );
}

export default function OpenSourceMilestones() {
  const { repos } = useGitHubRepos();
  const [milestones, setMilestones] = useState<MilestoneItem[]>([...PINNED_MILESTONES]);

  // Merge pinned milestones with live GitHub repos
  useEffect(() => {
    if (repos.length === 0) return;

    // Take top repos by stars (exclude ones already pinned manually)
    const pinnedNames = new Set(PINNED_MILESTONES.map((m) => m.repo));
    const liveRepos: MilestoneItem[] = repos
      .filter((r) => !pinnedNames.has(r.name))
      .slice(0, 4) // Show up to 4 live repos
      .map((r) => ({
        repo: r.name,
        description: r.tagline,
        prs: 0,
        commits: 0,
        stars: r.stars,
        language: r.language || "Code",
        languageColor: LANGUAGE_COLORS[r.language || ""] || "#8b8b8b",
        url: r.github,
        isPinned: false,
      }));

    setMilestones([...PINNED_MILESTONES, ...liveRepos]);
  }, [repos]);

  return (
    <div className="p-6 lg:p-8 h-full flex flex-col">
      {/* Header */}
      <div className="mb-5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-[var(--accent-alt)]/10 flex items-center justify-center">
            <svg
              className="w-4 h-4 text-[var(--accent-alt)]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
              />
            </svg>
          </div>
          <h3
            className="text-lg font-semibold"
            style={{ fontFamily: "var(--font-outfit)" }}
          >
            Open Source
          </h3>
        </div>
        <p className="text-sm text-[var(--text-muted)]">
          Building in public, contributing to the ecosystem
        </p>
      </div>

      {/* Contribution heatmap */}
      <div className="mb-5 overflow-hidden rounded-lg p-3 bg-[var(--bg-primary)]/40 border border-[var(--border)]">
        <ContributionGrid />
      </div>

      {/* Repos */}
      <div className="flex flex-col gap-2.5 flex-1">
        {milestones.map((m, i) => (
          <motion.a
            key={m.repo}
            href={m.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3 rounded-lg border border-[var(--border)] bg-[var(--bg-primary)]/30 hover:border-[var(--border-glow)] transition-all duration-400 group"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ background: m.languageColor }}
                />
                <span className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors truncate">
                  {m.repo}
                </span>
                {!m.isPinned && (
                  <span className="text-[8px] font-mono text-emerald-400/60 uppercase tracking-wider shrink-0">
                    Live
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                {m.description}
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)] ml-3 shrink-0">
              {m.stars !== undefined && m.stars > 0 && (
                <span className="flex items-center gap-0.5">
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                  {m.stars}
                </span>
              )}
              {m.prs > 0 && (
                <span className="flex items-center gap-1">
                  <svg
                    className="w-3 h-3"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
                    />
                  </svg>
                  {m.prs} PRs
                </span>
              )}
              {m.commits > 0 && <span>{m.commits}c</span>}
            </div>
          </motion.a>
        ))}
      </div>
    </div>
  );
}
