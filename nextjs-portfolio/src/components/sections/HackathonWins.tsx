"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const hackathons = [
  {
    event: "Make4Lucknow National Hackathon",
    project: "Maatritva — Maternal Health App",
    award: "🏆 Top 5 / 740+ Teams",
    date: "2025",
    description:
      "Led a 4-member team building a maternal health platform. Architected role-based access control with Firebase Authentication and Realtime Database using MVVM, Repository pattern, and Hilt DI.",
    tech: ["Kotlin", "Firebase Auth", "Realtime DB", "MVVM", "Hilt"],
    color: "#fbbf24",
  },
  {
    event: "Smart India Hackathon",
    project: "Saarthi — AI Career & Education Advisor",
    award: "🚀 National Submission",
    date: "2025",
    description:
      "Addressed student enrollment declines by integrating the Gemini API for an AI-powered career chatbot and a multi-step assessment quiz system.",
    tech: ["Kotlin", "Compose", "Gemini API", "MVVM"],
    color: "#34d399",
  },
];

export default function HackathonWins() {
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
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
            <svg
              className="w-4 h-4 text-amber-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
              />
            </svg>
          </div>
          <h3
            className="text-lg font-semibold"
            style={{ fontFamily: "var(--font-outfit)" }}
          >
            Hackathon Wins
          </h3>
        </div>
        <p className="text-sm text-[var(--text-muted)]">
          Shipping under pressure, winning with innovation
        </p>
      </div>

      {/* Timeline */}
      <div className="relative flex flex-col gap-5 flex-1">
        {/* Vertical timeline line */}
        <div className="absolute left-[11px] top-2 bottom-2 w-px bg-gradient-to-b from-[var(--accent)] via-[var(--accent)]/20 to-transparent" />

        {hackathons.map((h, i) => (
          <motion.div
            key={h.event}
            className="relative pl-8 group"
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.15, type: "spring" as const, stiffness: 200 }}
          >
            {/* Timeline dot */}
            <div
              className="absolute left-[6px] top-[6px] w-[12px] h-[12px] rounded-full border-2 border-[var(--bg-primary)] z-10 transition-all duration-300 group-hover:scale-125"
              suppressHydrationWarning
              style={{
                background: h.color,
                boxShadow: `0 0 12px ${h.color}40`,
              }}
            />

            {/* Card */}
            <div className="rounded-xl p-4 border border-[var(--border)] bg-[var(--bg-primary)]/40 hover:border-[var(--border-glow)] transition-all duration-400">
              <div className="flex items-center justify-between mb-2">
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded-full"
                  suppressHydrationWarning
                  style={{
                    color: h.color,
                    background: `${h.color}15`,
                    border: `1px solid ${h.color}25`,
                  }}
                >
                  {h.award}
                </span>
                <span className="text-[10px] text-[var(--text-muted)]">
                  {h.date}
                </span>
              </div>
              <h4 className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                {h.event}
              </h4>
              <p className="text-xs text-[var(--text-secondary)] mt-1 font-medium">
                {h.project}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] mt-1.5 leading-relaxed">
                {h.description}
              </p>

              {/* Tech badges */}
              <div className="flex flex-wrap gap-1.5 mt-3">
                {h.tech.map((t) => (
                  <span
                    key={t}
                    className="px-2 py-0.5 text-[10px] font-medium rounded-full border"
                    suppressHydrationWarning
                    style={{
                      borderColor: `${h.color}30`,
                      color: h.color,
                      background: `${h.color}08`,
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
