"use client";

import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Glyph, useDecode } from "@/components/space/glyphs";
import { useGitHubRepos } from "@/lib/github";

/*
 * Technical capabilities as installed ship modules: sharp dark panels with
 * etched corner brackets, a line-art emblem, serial numbers and engraved
 * skill tags. No percentage bars. A black monolith stands among them and
 * decodes its alien inscription on hover or focus; a flight log holds the
 * numbers.
 */

interface Module {
  code: string;
  title: string;
  color: string;
  line: string;
  skills: string[];
  emblem: ReactNode;
  span: string;
}

const E = { fill: "none", stroke: "currentColor", strokeWidth: 1.2, strokeLinejoin: "miter" as const };

const MODULES: Module[] = [
  {
    code: "MOD-A1",
    title: "Android Native",
    color: "#3ddc84",
    line: "Reactive, cleanly layered apps. Compose all the way down.",
    skills: ["Kotlin", "Jetpack Compose", "Android SDK", "MVVM · Clean Arch", "Coroutines · Flow", "Hilt", "Room"],
    span: "md:col-span-2",
    emblem: (
      <svg viewBox="0 0 48 48" className="w-full h-full">
        <path {...E} d="M24 4 L41 14 V34 L24 44 L7 34 V14 Z" />
        <path {...E} d="M24 13 L33 18.5 V29.5 L24 35 L15 29.5 V18.5 Z" strokeOpacity={0.5} />
        <path {...E} d="M24 4 V13 M41 34 L33 29.5 M7 34 L15 29.5" strokeOpacity={0.5} />
        <rect x="22.5" y="22.5" width="3" height="3" fill="currentColor" />
      </svg>
    ),
  },
  {
    code: "MOD-B2",
    title: "AI Systems",
    color: "#a3e635",
    line: "LLMs wired into real products, with outputs you can trust.",
    skills: ["Gemini API", "Groq", "Prompt design", "Structured outputs", "ML Kit"],
    span: "",
    emblem: (
      <svg viewBox="0 0 48 48" className="w-full h-full">
        <path {...E} d="M8 12 L24 6 L40 12 L40 36 L24 42 L8 36 Z" strokeOpacity={0.35} />
        <path {...E} d="M8 12 L24 24 L40 12 M24 24 V42 M8 36 L24 24 L40 36 M24 6 V24" />
        {[[8, 12], [24, 6], [40, 12], [40, 36], [24, 42], [8, 36], [24, 24]].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x - 1.8} y={y - 1.8} width="3.6" height="3.6" fill="currentColor" />
        ))}
      </svg>
    ),
  },
  {
    code: "MOD-C3",
    title: "Web Interfaces",
    color: "#5eead4",
    line: "Fast, typed, deliberate frontends. This site included.",
    skills: ["Next.js", "React", "TypeScript", "Tailwind", "Three.js · WebGL"],
    span: "",
    emblem: (
      <svg viewBox="0 0 48 48" className="w-full h-full">
        <rect {...E} x="9" y="9" width="30" height="30" />
        <path {...E} d="M24 3 L45 24 L24 45 L3 24 Z" strokeOpacity={0.45} />
        <rect {...E} x="18" y="18" width="12" height="12" />
      </svg>
    ),
  },
  {
    code: "MOD-D4",
    title: "Cloud & Delivery",
    color: "#d4d4d8",
    line: "Backends that stay up and releases that ship themselves.",
    skills: ["Firebase", "Supabase", "GitHub Actions", "Git", "AWS basics"],
    span: "",
    emblem: (
      <svg viewBox="0 0 48 48" className="w-full h-full">
        <path {...E} d="M6 16 L24 8 L42 16 L24 24 Z" />
        <path {...E} d="M6 24 L24 32 L42 24" strokeOpacity={0.7} />
        <path {...E} d="M6 32 L24 40 L42 32" strokeOpacity={0.4} />
      </svg>
    ),
  },
];

const INSCRIPTION = ["BUILT IN KOTLIN.", "THOUGHT WITH AI.", "SHIPPED TO ORBIT."];

/* ── Pieces ───────────────────────────────────────────────── */
function Corners() {
  return (
    <>
      <span className="mod-corner left-2 top-2 border-l border-t" />
      <span className="mod-corner right-2 top-2 border-r border-t" />
      <span className="mod-corner left-2 bottom-2 border-l border-b" />
      <span className="mod-corner right-2 bottom-2 border-r border-b" />
    </>
  );
}

const reveal = (i: number) => ({
  initial: { y: 24 },
  whileInView: { y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.6, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] as const },
});

function ModuleCard({ m, i }: { m: Module; i: number }) {
  return (
    <motion.article {...reveal(i)} className={`ship-module group ${m.span}`} style={{ "--c": m.color } as React.CSSProperties}>
      <Corners />
      <span className="mod-scan" aria-hidden="true" />
      <header className="flex items-center justify-between font-mono text-[10px] tracking-[0.25em] uppercase text-zinc-500">
        <span>{m.code}</span>
        <span className="flex items-center gap-1.5 text-zinc-400">
          <span className="w-1.5 h-1.5" style={{ background: m.color, boxShadow: `0 0 8px ${m.color}` }} />
          Online
        </span>
      </header>

      <div className="flex items-start gap-4 mt-6">
        <div className="mod-emblem w-12 h-12 shrink-0" style={{ color: m.color }} aria-hidden="true">
          {m.emblem}
        </div>
        <div className="min-w-0">
          <h3 className="text-xl md:text-2xl font-semibold tracking-tight text-zinc-50" style={{ fontFamily: "var(--font-outfit)" }}>
            {m.title}
          </h3>
          <p className="text-[13px] text-zinc-400 mt-1 leading-relaxed">{m.line}</p>
        </div>
      </div>

      <ul className="flex flex-wrap gap-1.5 mt-6" aria-label={`${m.title} skills`}>
        {m.skills.map((s) => (
          <li key={s} className="engraved-tag">{s}</li>
        ))}
      </ul>

      <footer className="mt-auto pt-6 flex items-center gap-3 font-mono text-[9px] tracking-[0.25em] uppercase text-zinc-600">
        <span>S/N {m.color.slice(1).toUpperCase()}-{String(m.skills.length).padStart(2, "0")}</span>
        <span className="flex-1 h-px bg-white/[0.06]" />
        <span>{m.skills.length} subsystems</span>
      </footer>
    </motion.article>
  );
}

function Monolith({ i }: { i: number }) {
  const [active, setActive] = useState(false);
  const text = INSCRIPTION.join("\n");
  const chars = useDecode(text, active, 28);
  const lines: (typeof chars)[] = [[]];
  chars.forEach((c, k) => (text[k] === "\n" ? lines.push([]) : lines[lines.length - 1].push(c)));

  return (
    <motion.div
      {...reveal(i)}
      className="monolith group lg:row-span-2"
      tabIndex={0}
      role="img"
      aria-label={`Monolith inscription: ${INSCRIPTION.join(" ")}`}
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      onClick={() => setActive((a) => !a)}
      data-active={active || undefined}
    >
      <span className="monolith-sheen" aria-hidden="true" />
      <div className="relative flex flex-col h-full" aria-hidden="true">
        <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-zinc-600">Artifact · origin unknown</span>
        <div className="flex-1 flex flex-col justify-center gap-4 py-10">
          {lines.map((line, li) => (
            <p key={li} className="font-mono text-sm md:text-[15px] tracking-[0.18em] text-zinc-100 whitespace-nowrap">
              {line.map((c, k) =>
                c.state === "glyph" ? (
                  <Glyph key={k} ch={c.ch} className="text-[var(--accent)]/70 mr-[0.2em]" />
                ) : (
                  <span key={k} className={c.state === "noise" ? "text-[var(--accent)]" : undefined}>{c.ch}</span>
                ),
              )}
            </p>
          ))}
        </div>
        <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-zinc-600 transition-colors group-data-[active]:text-[var(--accent)]">
          {active ? "Inscription decoded" : "Hover to decode"}
        </span>
      </div>
    </motion.div>
  );
}

function FlightLog({ i }: { i: number }) {
  const { repos } = useGitHubRepos();
  const rows = [
    { k: "Public repos", v: repos.length ? String(repos.length) : "25+" },
    { k: "Hackathon", v: "Top 5", sub: "of 740+ teams" },
    { k: "CGPA", v: "8.11" },
    { k: "Current mission", v: "JKW", sub: "industrial AGV apps" },
  ];
  return (
    <motion.div {...reveal(i)} className="ship-module md:col-span-2 lg:col-span-1" style={{ "--c": "#3ddc84" } as React.CSSProperties}>
      <Corners />
      <header className="font-mono text-[10px] tracking-[0.25em] uppercase text-zinc-500">Flight log</header>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-5 mt-6">
        {rows.map((r) => (
          <div key={r.k}>
            <dt className="font-mono text-[9px] tracking-[0.25em] uppercase text-zinc-600">{r.k}</dt>
            <dd className="text-2xl font-semibold text-zinc-50 mt-1 tracking-tight" style={{ fontFamily: "var(--font-outfit)" }}>
              {r.v}
              {r.sub && <span className="block text-[11px] font-normal text-zinc-500 tracking-normal mt-0.5">{r.sub}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </motion.div>
  );
}

export default function SkillsDashboard() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
      <ModuleCard m={MODULES[0]} i={0} />
      <ModuleCard m={MODULES[1]} i={1} />
      <Monolith i={2} />
      <ModuleCard m={MODULES[2]} i={3} />
      <ModuleCard m={MODULES[3]} i={4} />
      <FlightLog i={5} />
    </div>
  );
}
