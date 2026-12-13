"use client";

import { motion } from "framer-motion";
import { useGitHubStats } from "@/lib/github";

export default function AboutSection() {
  const ghStats = useGitHubStats();

  const stats = [
    { label: "Public repos", value: ghStats ? `${ghStats.totalRepos}` : "25+", code: "REP" },
    { label: "GitHub stars", value: ghStats ? `${ghStats.totalStars}` : "—", code: "STR" },
    { label: "Internships completed", value: "3", code: "INT" },
  ];

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      {/* Bio & Education (Left side) */}
      <div className="lg:col-span-7 flex flex-col justify-between gap-6">
        <div className="flex flex-col gap-4">
          <p className="text-sm md:text-base text-zinc-300 leading-relaxed font-sans">
            I am a Computer Science & Engineering undergraduate specializing in Data Science at ABES Engineering College (CGPA: 8.11). As an Android & AI Engineer, my passion lies at the intersection of native mobile architecture and software intelligence.
          </p>
          <p className="text-sm md:text-base text-zinc-300 leading-relaxed font-sans">
            I specialize in crafting reactive, performant, and clean-architecture Android applications using Kotlin, Jetpack Compose, Coroutines, Flow, Hilt, and Room DB. Concurrently, I integrate generative AI cognitive pipelines (leveraging Gemini, Groq, and custom inference SDKs) to ship truly adaptive mobile features.
          </p>
          <p className="text-sm md:text-base text-zinc-300 leading-relaxed font-sans">
            Today I work at <span className="text-white font-medium">JKW Innovatics</span>, building Android apps for industrial AGVs (warehouse robots) with real-time MQTT messaging, FIFO task management, and Room-backed offline persistence. Before that, through internships at Novustrana, MokshaPay, and OCENEXVR, I optimized complex UI workflows, implemented secure serverless state sync, and automated CI/CD release flows. I focus on writing maintainable, production-ready code that delivers high value to the end user.
          </p>
        </div>

        {/* Education sub-panel */}
        <div className="sector-tile px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="font-mono text-[9px] tracking-[0.25em] text-zinc-600 mt-1">EDU</span>
            <div>
              <h4 className="text-sm font-semibold text-white">ABES Engineering College</h4>
              <p className="text-[11px] text-zinc-400">B.Tech in Computer Science & Engineering (Data Science)</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-right sm:text-right">
            <div>
              <span className="text-xs font-mono font-bold text-[var(--accent)]">CGPA 8.11</span>
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-mono">2023 — 2027</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards (Right side) */}
      <div className="lg:col-span-5 flex flex-col gap-3 justify-center">
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
          {stats.map((s, idx) => (
            <motion.div
              key={s.label}
              initial={{ y: 15 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.4 }}
              className="sector-tile px-5 py-4 flex items-center justify-between gap-4"
            >
              <div>
                <span className="block font-mono text-[9px] tracking-[0.25em] uppercase text-zinc-500 mb-1.5">{s.label}</span>
                <span className="text-3xl font-semibold text-white tracking-tight leading-none" style={{ fontFamily: "var(--font-outfit)" }}>
                  {s.value}
                </span>
              </div>
              <span aria-hidden="true" className="font-mono text-[9px] tracking-[0.25em] text-zinc-700">{s.code}</span>
            </motion.div>
          ))}
        </div>

        {ghStats && (
          <div className="flex items-center gap-1.5 mt-1">
            <span className="w-1.5 h-1.5 bg-[#3ddc84]" />
            <span className="text-[9px] font-mono text-zinc-600 uppercase tracking-[0.2em]">
              Live from GitHub
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
