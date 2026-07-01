"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const milestones = [
  {
    repo: "MetaBrainz / ListenBrainz",
    description:
      "Merged PR contributor — fixed UI inconsistencies in feed component and improved state handling logic",
    stars: 340,
    prs: 1,
    commits: 3,
    language: "Kotlin",
    languageColor: "#A97BFF",
    url: "https://github.com/metabrainz/listenbrainz-android",
  },
  {
    repo: "Hacktoberfest 2025",
    description:
      "Supercontributor — Top 10,000 globally with 6+ merged PRs to Android & Kotlin projects",
    stars: 0,
    prs: 6,
    commits: 12,
    language: "Various",
    languageColor: "#ff6f00",
    url: "https://github.com/VaibhavGupta-1",
  },
  {
    repo: "RelayX",
    description:
      "Production-grade real-time cross-device file transfer over the public internet",
    stars: 5,
    prs: 8,
    commits: 74,
    language: "Kotlin",
    languageColor: "#A97BFF",
    url: "https://github.com/VaibhavGupta-1",
  },
  {
    repo: "Maatritva",
    description:
      "Maternal health app — Top 5 among 740+ teams at Make4Lucknow National Hackathon",
    stars: 3,
    prs: 12,
    commits: 89,
    language: "Kotlin",
    languageColor: "#A97BFF",
    url: "https://github.com/VaibhavGupta-1",
  },
];

/* ── Mini contribution heatmap ────────────────────────────── */
function ContributionGrid() {
  // Generate 52 weeks × 7 days of activity deterministically to prevent hydration mismatches
  const cells = Array.from({ length: 52 * 7 }, (_, idx) => {
    const hash = (idx * 167 + 37) % 100;
    let level = 0;
    if (hash > 70) level = 1;
    if (hash > 85) level = 2;
    if (hash > 93) level = 3;
    if (hash > 97) level = 4;
    return level;
  });

  const colors = [
    "rgba(255,255,255,0.03)",
    "rgba(167,139,250,0.15)",
    "rgba(167,139,250,0.3)",
    "rgba(167,139,250,0.5)",
    "rgba(167,139,250,0.75)",
  ];

  return (
    <div className="flex gap-[2px] overflow-hidden">
      {Array.from({ length: 52 }, (_, week) => (
        <div key={week} className="flex flex-col gap-[2px]">
          {Array.from({ length: 7 }, (_, day) => {
            const idx = week * 7 + day;
            return (
              <div
                key={day}
                className="w-[8px] h-[8px] rounded-[2px]"
                suppressHydrationWarning
                style={{ background: colors[cells[idx]] }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default function OpenSourceMilestones() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="p-6 lg:p-8 h-full flex flex-col min-h-[300px]" />;
  }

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
                  suppressHydrationWarning
                  style={{ background: m.languageColor }}
                />
                <span className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors truncate">
                  {m.repo}
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                {m.description}
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)] ml-3 shrink-0">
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
              <span>{m.commits}c</span>
            </div>
          </motion.a>
        ))}
      </div>
    </div>
  );
}
