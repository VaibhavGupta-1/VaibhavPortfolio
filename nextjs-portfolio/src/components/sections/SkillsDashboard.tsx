"use client";

import { motion } from "framer-motion";
import { useState } from "react";

interface SkillItem {
  name: string;
  level: number; // 0 to 100
  icon: string;
}

interface SkillCategory {
  title: string;
  icon: string;
  color: string; // Hex color for glow/accent
  skills: SkillItem[];
  description: string;
}

const skillCategories: SkillCategory[] = [
  {
    title: "Android Native",
    icon: "🤖",
    color: "#3ddc84", // Android green
    description: "Building performance-optimized, reactive, and architecturally clean native Android applications.",
    skills: [
      { name: "Kotlin", level: 95, icon: "🎯" },
      { name: "Jetpack Compose", level: 92, icon: "🚀" },
      { name: "Android SDK", level: 90, icon: "📦" },
      { name: "MVVM / Clean Arch", level: 92, icon: "📐" },
      { name: "Coroutines & Flow", level: 88, icon: "🌊" },
      { name: "Hilt DI / Room DB", level: 85, icon: "💾" },
    ],
  },
  {
    title: "AI & Intelligence",
    icon: "🧠",
    color: "#a3e635", // Lime green
    description: "Integrating large language models and cognitive computing pipelines into mobile and web experiences.",
    skills: [
      { name: "Gemini / Groq APIs", level: 90, icon: "⚡" },
      { name: "Prompt Engineering", level: 85, icon: "✍️" },
      { name: "ML Kit Integration", level: 80, icon: "👁️" },
      { name: "Structured Outputs", level: 85, icon: "📊" },
    ],
  },
  {
    title: "Web & Frontend",
    icon: "🌐",
    color: "#34d399", // Mint green
    description: "Crafting beautiful, responsive, and SEO-optimized web interfaces using modern frameworks.",
    skills: [
      { name: "Next.js / React", level: 85, icon: "⚛️" },
      { name: "TypeScript", level: 88, icon: "📘" },
      { name: "JavaScript", level: 90, icon: "💛" },
      { name: "Tailwind CSS v4", level: 92, icon: "🎨" },
      { name: "HTML5 / CSS3", level: 95, icon: "🧱" },
    ],
  },
  {
    title: "Cloud & Devops",
    icon: "☁️",
    color: "#fb923c", // Amber/Orange
    description: "Deploying secure serverless resources, managing databases, and automating release workflows.",
    skills: [
      { name: "Firebase / Supabase", level: 90, icon: "🔥" },
      { name: "GitHub Actions (CI/CD)", level: 82, icon: "⚙️" },
      { name: "Git & Version Control", level: 92, icon: "📁" },
      { name: "AWS Cloud Basics", level: 75, icon: "☁️" },
    ],
  },
];

export default function SkillsDashboard() {
  const [activeCategory, setActiveCategory] = useState<number>(0);

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      {/* Category Tabs list (left side on desktop) */}
      <div className="lg:col-span-4 flex flex-col gap-3">
        {skillCategories.map((category, idx) => {
          const isActive = activeCategory === idx;
          return (
            <motion.div
              key={category.title}
              onClick={() => setActiveCategory(idx)}
              className={`rounded-2xl p-4.5 border transition-all duration-300 cursor-pointer flex items-center gap-4 relative overflow-hidden select-none ${
                isActive
                  ? "border-[var(--accent)] bg-zinc-900/60 shadow-[0_0_20px_rgba(61,220,132,0.06)]"
                  : "border-white/[0.04] bg-zinc-900/10 hover:bg-zinc-900/30 hover:border-white/[0.08]"
              }`}
              whileHover={{ x: 4 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            >
              {/* Highlight background on hover/active */}
              <div
                className="absolute -right-8 -top-8 w-16 h-16 rounded-full blur-2xl opacity-10 transition-opacity duration-300"
                style={{ backgroundColor: category.color, opacity: isActive ? 0.2 : 0.05 }}
              />

              <span
                className="text-2xl w-11 h-11 rounded-xl flex items-center justify-center bg-zinc-950/40 border border-white/[0.04]"
                style={{
                  boxShadow: `0 4px 10px rgba(0,0,0,0.15)`,
                }}
              >
                {category.icon}
              </span>

              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-semibold text-white tracking-tight">
                  {category.title}
                </h4>
                <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                  {category.skills.length} core competencies
                </p>
              </div>

              {isActive && (
                <motion.div
                  layoutId="skills-active-indicator"
                  className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Skills Detail view panel (right side on desktop) */}
      <div className="lg:col-span-8">
        <motion.div
          key={activeCategory}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="h-full rounded-3xl border border-white/[0.06] bg-zinc-900/20 p-6 md:p-8 flex flex-col justify-between"
          style={{
            boxShadow: `inset 0 1px 0 0 rgba(255, 255, 255, 0.05)`,
          }}
        >
          {/* Header */}
          <div className="mb-6">
            <h3
              className="text-lg font-bold text-white flex items-center gap-2 mb-2"
              style={{ fontFamily: "var(--font-outfit)" }}
            >
              <span className="text-xl">{skillCategories[activeCategory].icon}</span>
              {skillCategories[activeCategory].title} Overview
            </h3>
            <p className="text-xs md:text-sm text-zinc-400 leading-relaxed max-w-2xl">
              {skillCategories[activeCategory].description}
            </p>
          </div>

          {/* Creative visual skills progress bars */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5 flex-1 items-center">
            {skillCategories[activeCategory].skills.map((skill, i) => (
              <motion.div
                key={skill.name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
                className="flex flex-col gap-1.5 group"
              >
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-zinc-300 flex items-center gap-1.5 group-hover:text-white transition-colors">
                    <span>{skill.icon}</span>
                    {skill.name}
                  </span>
                  <span
                    className="font-mono font-semibold"
                    style={{ color: skillCategories[activeCategory].color }}
                  >
                    {skill.level}%
                  </span>
                </div>

                {/* Glowing progress bar */}
                <div className="w-full h-2 bg-zinc-950/60 border border-white/[0.04] rounded-full overflow-hidden relative">
                  {/* Subtle bar background glow */}
                  <motion.div
                    className="h-full rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${skill.level}%` }}
                    transition={{ duration: 0.8, delay: i * 0.06 + 0.1, ease: "easeOut" }}
                    style={{
                      background: `linear-gradient(90deg, ${skillCategories[activeCategory].color}aa, ${skillCategories[activeCategory].color})`,
                      boxShadow: `0 0 10px ${skillCategories[activeCategory].color}40`,
                    }}
                  />
                </div>
              </motion.div>
            ))}
          </div>

          {/* Telemetry bottom line */}
          <div
            className="border-t border-white/[0.06] pt-4 mt-6 flex items-center justify-between text-[9px] font-mono text-zinc-500 uppercase tracking-wider"
          >
            <span>Telemetry: {skillCategories[activeCategory].title.replace(" ", "_").toUpperCase()}_READY</span>
            <span>Scale Calibration: 1.0</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
