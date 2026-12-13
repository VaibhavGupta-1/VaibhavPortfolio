"use client";

import { motion } from "framer-motion";


const hackathons = [
  {
    event: "Make4Lucknow National Hackathon",
    organizer: "Organised by Kalam Pragati",
    project: "Maatritva — Maternal Health App",
    award: "Top 5 / 740+ teams",
    date: "2025",
    description:
      "Led a 4-member team building a maternal health platform. Architected role-based access control with Firebase Authentication and Realtime Database using MVVM, Repository pattern, and Hilt DI.",
    tech: ["Kotlin", "Firebase Auth", "Realtime DB", "MVVM", "Hilt"],
    color: "#fbbf24",
  },
  {
    event: "Smart India Hackathon",
    project: "Saarthi — AI Career & Education Advisor",
    award: "National submission",
    date: "2025",
    description:
      "Addressed student enrollment declines by integrating the Gemini API for an AI-powered career chatbot and a multi-step assessment quiz system.",
    tech: ["Kotlin", "Compose", "Gemini API", "MVVM"],
    color: "#34d399",
  },
];

export default function HackathonWins() {

  return (
    <div className="flex flex-col gap-2.5">
      {hackathons.map((h, i) => (
        <motion.article
          key={h.event}
          className="sector-tile p-4 group"
          style={{ "--c": h.color } as React.CSSProperties}
          initial={{ x: -16 }}
          whileInView={{ x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.12, type: "spring" as const, stiffness: 200 }}
        >
          <div className="flex items-center justify-between gap-3 mb-2.5">
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase px-2 py-1 border" style={{ color: h.color, borderColor: `${h.color}40` }}>
              {h.award}
            </span>
            <span className="font-mono text-[10px] tracking-wider text-zinc-600">{h.date}</span>
          </div>
          <h4 className="text-[15px] font-semibold text-zinc-100">{h.event}</h4>
          {"organizer" in h && h.organizer && (
            <p className="font-mono text-[10px] tracking-[0.15em] uppercase text-zinc-500 mt-1">{h.organizer}</p>
          )}
          <p className="text-[13px] text-zinc-300 mt-0.5">{h.project}</p>
          <p className="text-[12.5px] text-zinc-500 mt-2 leading-relaxed">{h.description}</p>
          <ul className="flex flex-wrap gap-1.5 mt-3">
            {h.tech.map((t) => (
              <li key={t} className="engraved-tag">{t}</li>
            ))}
          </ul>
        </motion.article>
      ))}
    </div>
  );
}
