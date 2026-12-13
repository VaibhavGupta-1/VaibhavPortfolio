import type { Metadata } from "next";
import Link from "next/link";
import SpaceBackground from "@/components/space/SpaceBackground";
import { Corners } from "@/components/ui/SectorPanel";

/* Exported as 404.html, which GitHub Pages serves for any unknown path. */

export const metadata: Metadata = {
  title: "Lost in deep space · Vaibhav Gupta",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <>
      <SpaceBackground />
      <main className="relative z-[1] flex-1 min-h-[100svh] flex items-center justify-center px-4 py-16">
        <div className="sector-panel max-w-xl text-center overflow-hidden">
          <Corners size="lg" />

          {/* A dead satellite, drifting */}
          <svg aria-hidden="true" viewBox="0 0 120 60" className="lost-sat w-40 mx-auto mb-8 text-zinc-500">
            <rect x="4" y="22" width="34" height="16" fill="none" stroke="currentColor" strokeWidth="1" />
            <path d="M15 22v16M27 22v16" stroke="currentColor" strokeWidth="0.6" />
            <rect x="82" y="22" width="34" height="16" fill="none" stroke="currentColor" strokeWidth="1" />
            <path d="M93 22v16M105 22v16" stroke="currentColor" strokeWidth="0.6" />
            <path d="M38 30h10M72 30h10" stroke="currentColor" strokeWidth="1" />
            <rect x="48" y="20" width="24" height="20" fill="#030806" stroke="currentColor" strokeWidth="1.2" />
            <path d="M60 20V8" stroke="currentColor" strokeWidth="1" />
            <circle cx="60" cy="6" r="2" fill="#f87171" className="lost-blink" />
          </svg>

          <p className="hud-label mb-3">Error 404 · Signal lost</p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white" style={{ fontFamily: "var(--font-outfit)" }}>
            Lost in deep space
          </h1>
          <p className="text-zinc-400 mt-4 leading-relaxed">
            This sector isn&apos;t on any chart. The page may have moved, or the coordinates were mistyped.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 mt-8 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-zinc-950 transition-transform hover:-translate-y-0.5"
          >
            Warp home <span aria-hidden="true">→</span>
          </Link>
          <p className="font-mono text-[10px] tracking-[0.25em] uppercase text-zinc-600 mt-8">
            Last known position · unknown
          </p>
        </div>
      </main>
    </>
  );
}
