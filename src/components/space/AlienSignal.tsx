"use client";

import { useEffect, useState } from "react";
import { Glyph, useDecode } from "./glyphs";

/*
 * Now and then an alien transmission is intercepted: a line of glyphs
 * appears in the top-left HUD, decodes into English, holds, and fades out.
 */

const MESSAGES = [
  "KOTLIN SIGNATURE DETECTED",
  "THIS ONE SHIPS",
  "HUMAN · CLASS A DEVELOPER",
  "COMPOSE FLUENCY CONFIRMED",
  "WE HAVE READ YOUR COMMITS",
  "DO NOT UNDERESTIMATE THIS ONE",
];

type Phase = "idle" | "in" | "decode" | "out";

export default function AlienSignal() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [index, setIndex] = useState(0);
  const message = MESSAGES[index];
  const chars = useDecode(message, phase === "decode", 45);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const schedule = (ms: number, next: () => void) => {
      timer = window.setTimeout(next, ms);
    };
    // Only on the intro screen (with the craft): elsewhere it would sit on content
    const onIntro = () => window.scrollY < window.innerHeight * 0.5;
    const cycle = (delay: number) =>
      schedule(delay, () => {
        if (!onIntro()) {
          cycle(8000); // try again shortly
          return;
        }
        setPhase("in");
        schedule(1600, () => {
          // Unless it was already faded out by scrolling away
          setPhase((p) => (p === "out" ? p : "decode"));
          schedule(5200, () => {
            setPhase("out");
            schedule(900, () => {
              setPhase("idle");
              setIndex((i) => (i + 1) % MESSAGES.length);
              cycle(26000 + Math.random() * 18000);
            });
          });
        });
      });
    cycle(9000);
    return () => window.clearTimeout(timer);
  }, []);

  // Scrolled away mid-message: fade it out early
  useEffect(() => {
    if (phase === "idle" || phase === "out") return;
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.5) setPhase("out");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [phase]);

  if (phase === "idle") return null;

  return (
    <div aria-hidden="true" className="alien-signal fixed left-4 sm:left-8 top-14 sm:top-16 z-[2] pointer-events-none rounded-lg border border-[var(--accent)]/20 bg-[#030806]/85 px-3.5 py-2.5" data-phase={phase}>
      <div className="flex items-center gap-2 mb-1.5">
        <span className="alien-signal-dot" />
        <span className="font-mono text-[9px] tracking-[0.3em] text-[var(--accent)]/80 uppercase">
          Intercept · Unknown origin
        </span>
      </div>
      <div className="font-mono text-[11px] sm:text-xs tracking-[0.22em] text-[#d9ffe9] whitespace-nowrap">
        {chars.map((c, i) =>
          c.state === "glyph" ? (
            <span key={i} className="alien-glyph" style={{ animationDelay: `${i * 45}ms` }}>
              <Glyph ch={c.ch} className="text-[var(--accent)] mr-[0.18em]" />
            </span>
          ) : (
            <span key={i} className={c.state === "noise" ? "text-[var(--accent)]" : undefined}>
              {c.ch}
            </span>
          ),
        )}
      </div>
    </div>
  );
}
