"use client";

import React from "react";
import { RadialOrbitalTimeline, TimelineNode } from "../ui/radial-orbital-timeline";

const verifiedTimelineNodes: TimelineNode[] = [
  {
    id: 6,
    title: "JKW Innovatics",
    date: "Aug 2026 - Present",
    content:
      "GET (on-site, Greater Noida). Developing Android applications for industrial AGV systems using Kotlin and Jetpack Compose, with real-time MQTT communication using QoS 2 messaging for task creation, tracking, and progress updates. Designed FIFO task management, station capacity logic, and Room-backed offline persistence for warehouse automation workflows.",
    category: "Experience",
    status: "in-progress",
    energy: 100,
    connectedNodes: [1],
  },
  {
    id: 1,
    title: "Novustrana",
    date: "Mar 2026 - Jun 2026",
    content:
      "Mobile Developer Intern. Developed and enhanced Android applications using Kotlin and Jetpack Compose. Executed modern UI components, score visualization screens, and seamless Firebase integration. Built intelligent data handling features including resume and LinkedIn data parsing with auto-fill functionality and fallback manual input to reduce onboarding friction.",
    category: "Experience",
    status: "completed",
    energy: 100,
    connectedNodes: [6, 2],
  },
  {
    id: 2,
    title: "MokshaPay",
    date: "Dec 2025 - Jan 2026",
    content:
      "Android Developer Intern. Sole Android developer building a production fintech lending app using Kotlin and Jetpack Compose, owning architecture, UI, and end-to-end feature delivery. Architected a complex navigation graph with 15+ screens using Navigation Component and applied state management with StateFlow for onboarding, KYC verification, loan offers, and repayment flows.",
    category: "Experience",
    status: "completed",
    energy: 90,
    connectedNodes: [1, 3],
  },
  {
    id: 3,
    title: "OCENEXVR Pvt Ltd",
    date: "Aug 2025 - Sep 2025",
    content:
      "Android Developer Intern. Built an offline-first mobile inspection app with Room Database and Coroutines, reducing manual workflows by 80% and report delays by 60% through local data persistence and background synchronization. Designed a WordPress REST API backend with role-based authentication and enforced real-time UI updates using MVVM, LiveData, and Retrofit.",
    category: "Experience",
    status: "completed",
    energy: 80,
    connectedNodes: [2, 4],
  },
  {
    id: 4,
    title: "Hacktoberfest '25",
    date: "Oct 2025",
    content:
      "Hacktoberfest 2025 Supercontributor. Ranked among the first 10,000 global contributors with 6+ merged pull requests to open-source Android and Kotlin projects.",
    category: "Milestone",
    status: "completed",
    energy: 95,
    connectedNodes: [3, 5],
  },
  {
    id: 5,
    title: "ListenBrainz App",
    date: "Open Source",
    content:
      "Open Source Contributor. Merged PR in the MetaBrainz organization; fixed UI inconsistencies in the feed component and improved reactive state handling logic.",
    category: "Milestone",
    status: "completed",
    energy: 85,
    connectedNodes: [4],
  },
];

export default function ExperienceTimeline() {
  return (
    <div className="w-full max-w-5xl mx-auto rounded-2xl border border-white/[0.06] bg-zinc-950/20 backdrop-blur-xl overflow-hidden p-6 md:p-8 flex flex-col gap-6">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.06] pb-5">
        <div>
          <h2
            className="text-xl md:text-2xl font-bold tracking-tight text-white flex items-center gap-3"
            style={{ fontFamily: "var(--font-outfit)" }}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)] animate-pulse" />
            Career Flight Control Center
          </h2>
          <p className="text-xs md:text-sm text-zinc-400 mt-1">
            Immersive orbital command center tracking industry experiences and major milestones
          </p>
        </div>

        {/* Dynamic Telemetry legend */}
        <div className="flex items-center gap-4 text-[10px] font-mono text-zinc-500">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full border border-[var(--accent)]/40 bg-[var(--accent)]/10" />
            <span>[ EXP ]</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full border border-zinc-700 bg-zinc-800" />
            <span>[ MILESTONE ]</span>
          </div>
        </div>
      </div>

      {/* Main Radial Orbital timeline engine inside glassmorphic layout */}
      <div className="flex-1 w-full flex items-center justify-center">
        <RadialOrbitalTimeline
          nodes={verifiedTimelineNodes}
          ownerName="Vaibhav Gupta"
        />
      </div>

      {/* Control center interface help text */}
      <div className="border-t border-white/[0.06] pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] text-zinc-500 font-mono">
        <span>ORBIT SCANNER CALIBRATION: OK</span>
        <span className="animate-pulse">
          ⚡ CLICK NODES OR DRAG CONTROL TO ADJUST RADIAL ALIGNMENT ⚡
        </span>
        <span>SECTOR: 0x28 compose_flight_path</span>
      </div>
    </div>
  );
}
