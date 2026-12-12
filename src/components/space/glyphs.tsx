"use client";

import { useEffect, useState } from "react";

/*
 * The alien alphabet: each letter maps to a fixed glyph made of 2–4 straight
 * strokes on a 3×4 grid of nodes. Same letter, same glyph, everywhere.
 */

const NODES: [number, number][] = [];
for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) NODES.push([1 + c * 4, 1 + r * 4]);

// Candidate strokes: neighbouring nodes, including diagonals
const EDGES: [number, number][] = [];
NODES.forEach(([x1, y1], i) =>
  NODES.forEach(([x2, y2], j) => {
    if (j > i && Math.abs(x1 - x2) <= 4 && Math.abs(y1 - y2) <= 4) EDGES.push([i, j]);
  }),
);

function rng(seed: number) {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const cache = new Map<string, string>();
function glyphPath(ch: string) {
  const hit = cache.get(ch);
  if (hit) return hit;
  const r = rng(ch.charCodeAt(0) * 7 + 3);
  const n = 2 + Math.floor(r() * 3);
  const d: string[] = [];
  // Always one long vertical-ish spine for a consistent "script" look
  const col = Math.floor(r() * 3);
  d.push(`M${1 + col * 4} 1V${1 + Math.floor(1 + r() * 3) * 4}`);
  for (let k = 0; k < n; k++) {
    const [a, b] = EDGES[Math.floor(r() * EDGES.length)];
    d.push(`M${NODES[a][0]} ${NODES[a][1]}L${NODES[b][0]} ${NODES[b][1]}`);
  }
  const path = d.join("");
  cache.set(ch, path);
  return path;
}

export function Glyph({ ch, className }: { ch: string; className?: string }) {
  if (ch === " ") return <span className={`inline-block w-[0.6em] ${className ?? ""}`} />;
  return (
    <svg viewBox="0 0 10 14" className={`inline-block h-[1em] w-[0.72em] ${className ?? ""}`} aria-hidden="true">
      <path d={glyphPath(ch)} fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="square" />
    </svg>
  );
}

const SCRAMBLE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&";

export type DecodedChar = { ch: string; state: "glyph" | "noise" | "done" };

/**
 * Decodes `text` from glyphs into letters (left to right) while `active`,
 * and back to glyphs when it turns false.
 */
export function useDecode(text: string, active: boolean, stepMs = 32): DecodedChar[] {
  const [pos, setPos] = useState(0);
  const [tick, setTick] = useState(0);
  const total = text.length + 4;

  useEffect(() => {
    const target = active ? total : 0;
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
      setPos((p) => {
        if (p === target) {
          window.clearInterval(id);
          return p;
        }
        // Decode one character per step; re-encode twice as fast
        return active ? Math.min(p + 1, target) : Math.max(p - 2, target);
      });
    }, stepMs);
    return () => window.clearInterval(id);
  }, [active, total, stepMs]);

  return Array.from(text, (ch, i) => {
    if (ch === " ") return { ch, state: "done" as const };
    if (i < pos - 4) return { ch, state: "done" as const };
    if (i < pos) return { ch: SCRAMBLE[(i * 7 + tick * 3) % SCRAMBLE.length], state: "noise" as const };
    return { ch, state: "glyph" as const };
  });
}
