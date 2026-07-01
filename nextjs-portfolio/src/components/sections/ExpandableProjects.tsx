"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LiquidButton } from "../ui/liquid-glass-button";

interface Project {
  id: string;
  name: string;
  tagline: string;
  description: string;
  tech: string[];
  color: string;
  icon: string;
  github: string;
}

const projects: Project[] = [
  {
    id: "relayx",
    name: "RelayX",
    tagline: "Real-time cross-device file transfer over the public internet",
    description:
      "Production-grade real-time cross-device file transfer app that moves files between completely unlinked devices over the public internet. Built with a reactive architecture using Firebase Firestore for signaling and Supabase Storage for file persistence, with chunked upload/download progress tracking.",
    tech: ["Kotlin", "Jetpack Compose", "Firebase Firestore", "Supabase Storage"],
    color: "#a78bfa",
    icon: "📡",
    github: "https://github.com/VaibhavGupta-1",
  },
  {
    id: "maatritva",
    name: "Maatritva",
    tagline: "Maternal health app — Top 5 among 740+ teams",
    description:
      "Led a 4-member team to a Top 5 finish at the Make4Lucknow National Hackathon. Architected role-based access control for patients, doctors, and admins with Firebase Authentication and Realtime Database. Applied MVVM with Repository pattern and Hilt dependency injection for a clean, testable architecture.",
    tech: ["Kotlin", "Firebase Auth", "Realtime DB", "MVVM", "Hilt DI"],
    color: "#f472b6",
    icon: "🤰",
    github: "https://github.com/VaibhavGupta-1",
  },
  {
    id: "interviewbot",
    name: "InterviewBot",
    tagline: "AI-powered mock interview coach with instant feedback",
    description:
      "A native Android application acting as an AI-powered mock interview coach. Leverages the Groq API for ultra-fast inference to conduct realistic mock interviews across technical and behavioral rounds, provide instant feedback on responses, and generate comprehensive performance reports with scoring breakdowns.",
    tech: ["Kotlin", "Jetpack Compose", "Groq API", "MVVM"],
    color: "#22d3ee",
    icon: "🤖",
    github: "https://github.com/VaibhavGupta-1",
  },
  {
    id: "panocr",
    name: "PanOcr",
    tagline: "PAN card scanner with ML Kit OCR extraction",
    description:
      "An Android application that scans Indian PAN cards and extracts essential personal details using Google ML Kit OCR. Implements real-time camera preview with CameraX, automatic document edge detection, and structured data extraction with field validation and error correction.",
    tech: ["Kotlin", "Jetpack Compose", "Google ML Kit", "CameraX"],
    color: "#fbbf24",
    icon: "🪪",
    github: "https://github.com/VaibhavGupta-1",
  },
  {
    id: "saarthi",
    name: "Saarthi",
    tagline: "AI career & education advisor — Smart India Hackathon",
    description:
      "Smart India Hackathon submission addressing student enrollment declines. Integrates the Gemini API for an AI-powered career chatbot that provides personalized guidance and a multi-step assessment quiz system to match students with optimal career paths based on their aptitude and interests.",
    tech: ["Kotlin", "Jetpack Compose", "Gemini API", "MVVM"],
    color: "#34d399",
    icon: "🎓",
    github: "https://github.com/VaibhavGupta-1",
  },
  {
    id: "taskmate",
    name: "TaskMate",
    tagline: "Smart offline-first task manager with undo/redo",
    description:
      "A smart offline-first task manager built with Clean Architecture featuring task prioritization with drag-and-drop reordering, undo/redo functionality with full state persistence via Room Database, and a Compose-based UI with smooth animations and haptic feedback.",
    tech: ["Kotlin", "Jetpack Compose", "Room DB", "Clean Architecture"],
    color: "#60a5fa",
    icon: "✅",
    github: "https://github.com/VaibhavGupta-1",
  },
];

export default function ExpandableProjects({ activeTab = "all" }: { activeTab?: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggle = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const filteredProjects = projects.filter((project) => {
    if (activeTab === "all") return true;
    if (activeTab === "android") {
      return ["relayx", "maatritva", "panocr", "taskmate"].includes(project.id);
    }
    if (activeTab === "ai") {
      return ["interviewbot", "saarthi"].includes(project.id);
    }
    return true;
  });

  if (!mounted) {
    return <div className="h-full flex flex-col min-h-[300px]" />;
  }

  return (
    <div className="h-full flex flex-col">
      {/* Project Cards */}
      <div className="flex flex-col gap-2.5 flex-1">
        {filteredProjects.map((project, i) => {
          const isExpanded = expandedId === project.id;

          return (
            <motion.div
              key={project.id}
              layout
              className="rounded-xl border border-[var(--border)] bg-[var(--bg-primary)]/40 overflow-hidden cursor-pointer group"
              style={{
                borderColor: isExpanded
                  ? `${project.color}40`
                  : undefined,
              }}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{
                delay: i * 0.06,
                layout: { type: "spring" as const, stiffness: 300, damping: 30 },
              }}
              onClick={() => toggle(project.id)}
            >
              {/* Collapsed header — always visible */}
              <div className="p-3.5 flex items-center gap-3">
                <span className="text-xl shrink-0">{project.icon}</span>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors truncate">
                    {project.name}
                  </h4>
                  <p className="text-[11px] text-[var(--text-muted)] truncate">
                    {project.tagline}
                  </p>
                </div>
                {/* Expand indicator */}
                <motion.div
                  animate={{ rotate: isExpanded ? 180 : 0 }}
                  transition={{ duration: 0.25 }}
                  className="shrink-0"
                >
                  <svg
                    className="w-4 h-4 text-[var(--text-muted)]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </motion.div>
              </div>

              {/* Expandable detail */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    key="detail"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="px-3.5 pb-4 pt-0 border-t border-[var(--border)]">
                      {/* Description */}
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed mt-3 mb-3">
                        {project.description}
                      </p>

                      {/* Tech badges */}
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {project.tech.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 text-[10px] font-medium rounded-full border"
                            suppressHydrationWarning
                            style={{
                              borderColor: `${project.color}30`,
                              color: project.color,
                              background: `${project.color}08`,
                            }}
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      {/* GitHub link */}
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        id={`project-github-${project.id}`}
                        className="inline-block"
                      >
                        <LiquidButton
                          size="sm"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium rounded-lg border transition-all duration-300 hover:-translate-y-0.5"
                          suppressHydrationWarning
                          style={{
                            borderColor: `${project.color}30`,
                            color: project.color,
                            boxShadow: `0 0 12px ${project.color}10`,
                          }}
                        >
                          <svg
                            className="w-3 h-3"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                          </svg>
                          View Source
                        </LiquidButton>
                      </a>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
