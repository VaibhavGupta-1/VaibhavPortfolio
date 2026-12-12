"use client";

import { motion } from "framer-motion";
import { useGitHubStats } from "@/lib/github";

export default function AboutSection() {
  const ghStats = useGitHubStats();

  const stats = [
    { label: "Engineering Projects", value: ghStats ? `${ghStats.totalRepos}` : "8+", icon: "📂", color: "#3ddc84" },
    { label: "GitHub Stars", value: ghStats ? `${ghStats.totalStars}` : "—", icon: "⭐", color: "#a3e635" },
    { label: "Completed Internships", value: "3", icon: "💼", color: "#34d399" },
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
        <div className="border-t border-white/[0.06] pt-5 mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="text-xl mt-0.5">🎓</span>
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
      <div className="lg:col-span-5 flex flex-col gap-4 justify-center">
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
          {stats.map((s, idx) => (
            <motion.div
              key={s.label}
              initial={{ y: 15 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.4 }}
              className="rounded-2xl border border-white/[0.04] bg-zinc-900/20 p-5 flex lg:flex-row items-center gap-4 hover:border-white/[0.08] hover:bg-zinc-900/40 transition-all duration-300 shadow-md relative overflow-hidden"
            >
              {/* Radial gradient background light */}
              <div 
                className="absolute -right-8 -top-8 w-16 h-16 rounded-full blur-xl opacity-5 pointer-events-none"
                style={{ backgroundColor: s.color }}
              />

              <span className="text-2xl w-11 h-11 rounded-xl flex items-center justify-center bg-zinc-950/40 border border-white/[0.04] shadow-sm">
                {s.icon}
              </span>
              <div>
                <span
                  className="text-xl md:text-2xl font-bold text-white block leading-none mb-1"
                  style={{ fontFamily: "var(--font-outfit)" }}
                >
                  {s.value}
                </span>
                <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider font-mono block">
                  {s.label}
                </span>
              </div>
            </motion.div>
          ))}
        </div>

        {ghStats && (
          <div className="flex items-center justify-center gap-1.5 mt-2 lg:mt-0 opacity-60">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3ddc84] animate-pulse" />
            <span className="text-[8px] font-mono text-zinc-500 uppercase tracking-wider">
              System Sync: Live GitHub API Connected
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
