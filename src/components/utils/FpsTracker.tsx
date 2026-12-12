"use client";

import { useEffect, useRef, useState } from "react";

/**
 * FpsTracker — a minimal performance overlay that monitors frame rate
 * and can dynamically reduce quality when performance drops below threshold.
 */
export default function FpsTracker({
  threshold = 50,
  onLowFps,
  visible = false,
}: {
  threshold?: number;
  onLowFps?: () => void;
  visible?: boolean;
}) {
  const [fps, setFps] = useState(60);
  const frameTimesRef = useRef<number[]>([]);
  const lastTimeRef = useRef(0);
  const rafRef = useRef<number>(0);
  const lowFpsCountRef = useRef(0);

  // Nothing to show and nobody listening: don't run a frame loop (it used to
  // run, and re-render twice a second, for the whole visit while hidden).
  const active = visible || Boolean(onLowFps);

  useEffect(() => {
    if (!active) return;
    frameTimesRef.current = [];
    lastTimeRef.current = 0;
    lowFpsCountRef.current = 0;

    const tick = (now: number) => {
      if (lastTimeRef.current === 0) {
        lastTimeRef.current = now;
      }

      const delta = now - lastTimeRef.current;
      lastTimeRef.current = now;

      frameTimesRef.current.push(delta);
      if (frameTimesRef.current.length > 60) {
        frameTimesRef.current.shift();
      }

      // Update display every 30 frames
      if (frameTimesRef.current.length % 30 === 0) {
        const avg =
          frameTimesRef.current.reduce((a, b) => a + b, 0) /
          frameTimesRef.current.length;
        const currentFps = Math.round(1000 / avg);
        setFps(currentFps);

        if (currentFps < threshold) {
          lowFpsCountRef.current++;
          if (lowFpsCountRef.current >= 3 && onLowFps) {
            onLowFps();
            lowFpsCountRef.current = 0;
          }
        } else {
          lowFpsCountRef.current = 0;
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [active, threshold, onLowFps]);

  if (!visible) return null;

  const color =
    fps >= 55 ? "#34d399" : fps >= threshold ? "#fbbf24" : "#f87171";

  return (
    <div
      className="fixed top-4 right-4 z-[100] glass px-3 py-1.5 text-xs font-mono flex items-center gap-2"
      style={{ borderColor: `${color}30` }}
    >
      <span
        className="w-2 h-2 rounded-full animate-pulse"
        style={{ background: color }}
      />
      <span style={{ color }}>{fps}</span>
      <span className="text-[var(--text-muted)]">FPS</span>
    </div>
  );
}
