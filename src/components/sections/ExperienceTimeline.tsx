"use client";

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
    date: "Mar 2026 - Jul 2026",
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

/** One-line summary per node for the log (keyed by node id). */
const SUMMARY: Record<number, string> = {
  6: "GET · Android for industrial AGV robots, MQTT (QoS 2), offline-first task queues",
  1: "Mobile Developer Intern · Kotlin, Compose, Firebase, résumé and LinkedIn auto-fill",
  2: "Android Developer Intern · sole Android developer on a fintech lending app",
  3: "Android Developer Intern · offline-first inspection app, Room and background sync",
  4: "Supercontributor · 6+ merged PRs to Android and Kotlin projects",
  5: "Merged PR in the MetaBrainz organization (feed UI and state handling)",
};

export default function ExperienceTimeline() {
  return (
    <div className="flex flex-col gap-8">
      {/* Orbital view: click a node to inspect it */}
      <div className="w-full flex items-center justify-center">
        <RadialOrbitalTimeline nodes={verifiedTimelineNodes} ownerName="Vaibhav Gupta" />
      </div>

      {/* The same history as a scannable log */}
      <div>
        <p className="sector-subhead">Mission log</p>
        <ol className="flex flex-col gap-2">
          {verifiedTimelineNodes.map((n) => {
            const live = n.status === "in-progress";
            return (
              <li key={n.id} className="sector-tile grid grid-cols-1 md:grid-cols-[11rem_12rem_1fr] gap-x-5 gap-y-1 px-4 py-3.5">
                <span className="font-mono text-[11px] tracking-wider text-zinc-500 flex items-center gap-2">
                  {live && <span className="w-1.5 h-1.5 bg-[var(--accent)] shadow-[0_0_8px_var(--accent)]" aria-hidden="true" />}
                  {n.date}
                </span>
                <span className="text-sm font-semibold text-zinc-100">
                  {n.title}
                  {live && <span className="sr-only"> (current)</span>}
                </span>
                <span className="text-[13px] text-zinc-400 leading-relaxed">{SUMMARY[n.id] ?? n.content}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
