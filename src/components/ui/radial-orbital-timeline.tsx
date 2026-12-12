"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence, useInView, useReducedMotion } from "framer-motion";
import { Badge } from "./badge";
import { LiquidButton } from "./liquid-glass-button";
import { Card } from "./card";
import { useMounted } from "@/lib/use-mounted";

export interface TimelineNode {
  id: number;
  title: string;
  date: string;
  content: string;
  category: "Experience" | "Milestone";
  status: "in-progress" | "completed";
  energy: number;
  connectedNodes: number[];
}

interface RadialOrbitalTimelineProps {
  nodes: TimelineNode[];
  ownerName?: string;
}

// Inline SVGs for self-contained, lightweight Lucide icons
const BriefcaseIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M15 2H9a2 2 0 0 0-2 2v2H3a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-4V4a2 2 0 0 0-2-2z" />
    <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </svg>
);

const AwardIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <circle cx="12" cy="8" r="7" />
    <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
  </svg>
);

export function RadialOrbitalTimeline({
  nodes,
  ownerName = "Vaibhav Gupta",
}: RadialOrbitalTimelineProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [orbitRotation, setOrbitRotation] = useState(270); // Starts with the first node (the latest experience) at the top
  const [isAutoRotating, setIsAutoRotating] = useState(true);
  const autoRotateTimer = useRef<NodeJS.Timeout | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const pointerDown = useRef(false);
  const dragStartPoint = useRef({ x: 0, y: 0 });
  const lastPointerAngle = useRef(0);
  const dragRotation = useRef(0);

  const mounted = useMounted();

  // Auto-rotation re-renders this component 20x a second, so only run it
  // while the timeline is on screen, and never for reduced-motion users.
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapperRef);
  const reducedMotion = useReducedMotion();
  const shouldAutoRotate = isAutoRotating && inView && !reducedMotion;

  const totalNodes = nodes.length;
  const radius = 120; // Radius of orbit in px
  const centerCoord = 160; // Center of SVG coordinate system (320x320 container)

  // Trigonometric coordinates for static SVG lines
  // The angles are fixed inside the rotated container
  const nodePositions = nodes.map((_, i) => {
    const angleRad = (i * 2 * Math.PI) / totalNodes;
    return {
      x: centerCoord + radius * Math.cos(angleRad),
      y: centerCoord + radius * Math.sin(angleRad),
    };
  });

  const activeNode = nodes[selectedIndex];

  // Rotate to specific node index
  const selectNode = useCallback(
    (index: number) => {
      setSelectedIndex(index);
      setIsAutoRotating(false);
      // Rotation that brings the node to the top (270°), shifted by whole
      // turns so it is the one closest to the current rotation. The rotation
      // value is never wrapped, so this keeps the spring on the short path.
      const baseAngle = 270 - index * (360 / totalNodes);
      setOrbitRotation(
        (current) => baseAngle + Math.round((current - baseAngle) / 360) * 360
      );
    },
    [totalNodes]
  );

  const handlePrev = () => {
    const nextIdx = (selectedIndex - 1 + totalNodes) % totalNodes;
    selectNode(nextIdx);
  };

  const handleNext = () => {
    const nextIdx = (selectedIndex + 1) % totalNodes;
    selectNode(nextIdx);
  };

  const pointerAngle = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current!.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    return Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);
  };

  // Drag only starts once the pointer has moved a few pixels. Capturing the
  // pointer straight away on pointerdown redirected the click away from the
  // node buttons, so clicking a node selected the wrong one.
  const DRAG_THRESHOLD_PX = 4;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    setIsAutoRotating(false);
    pointerDown.current = true;
    dragStartPoint.current = { x: e.clientX, y: e.clientY };
    lastPointerAngle.current = pointerAngle(e);
    dragRotation.current = orbitRotation;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerDown.current || !containerRef.current) return;

    if (!isDragging) {
      const dx = e.clientX - dragStartPoint.current.x;
      const dy = e.clientY - dragStartPoint.current.y;
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
      setIsDragging(true);
      containerRef.current.setPointerCapture(e.pointerId);
    }

    // Accumulate small per-move deltas so a drag can go round any number of
    // times; wrap each one because atan2 jumps between -180° and 180°.
    const angle = pointerAngle(e);
    const step = ((angle - lastPointerAngle.current + 540) % 360) - 180;
    lastPointerAngle.current = angle;
    dragRotation.current += step;
    setOrbitRotation(dragRotation.current);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerDown.current = false;
    if (!isDragging) return; // a plain click: let the node's onClick handle it
    setIsDragging(false);
    if (containerRef.current?.hasPointerCapture(e.pointerId)) {
      containerRef.current.releasePointerCapture(e.pointerId);
    }

    // Snap to the closest node
    let closestIndex = 0;
    let minDiff = Infinity;

    for (let i = 0; i < totalNodes; i++) {
      const nodeGlobalAngle = (orbitRotation + i * (360 / totalNodes)) % 360;
      const normalizedAngle = (nodeGlobalAngle + 360) % 360;
      const diff = Math.min(
        Math.abs(normalizedAngle - 270),
        Math.abs(normalizedAngle - 270 - 360),
        Math.abs(normalizedAngle - 270 + 360)
      );
      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = i;
      }
    }

    selectNode(closestIndex);
  };

  // Continuous slow rotation logic
  useEffect(() => {
    if (!shouldAutoRotate) return;

    const interval = setInterval(() => {
      // Not wrapped with % 360: going 359.9° → 0° made the spring animate a
      // full backwards turn. Snap/select logic normalises the angle itself.
      setOrbitRotation((prev) => prev + 0.15);
    }, 50);

    return () => clearInterval(interval);
  }, [shouldAutoRotate]);

  // Pause auto-rotation when hover, resume with delay on mouse leave
  const handleMouseEnter = () => {
    setIsAutoRotating(false);
    if (autoRotateTimer.current) clearTimeout(autoRotateTimer.current);
  };

  const handleMouseLeave = () => {
    // If not clicked recently, resume auto rotation after 6 seconds
    autoRotateTimer.current = setTimeout(() => {
      setIsAutoRotating(true);
    }, 6000);
  };

  useEffect(() => {
    return () => {
      if (autoRotateTimer.current) clearTimeout(autoRotateTimer.current);
    };
  }, []);

  if (!mounted) {
    return (
      <div ref={wrapperRef} className="flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12 w-full min-h-[460px] p-4 lg:p-8">
        <div className="relative flex items-center justify-center scale-[0.85] sm:scale-95 md:scale-100 transition-all duration-300 w-[320px] h-[320px]" />
        <Card className="flex-1 w-full max-w-[480px] min-h-[380px] border-white/[0.06] bg-zinc-950/20 backdrop-blur-xl" />
      </div>
    );
  }

  return (
    <div ref={wrapperRef} className="flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12 w-full min-h-[460px] p-4 lg:p-8">
      {/* LEFT: Orbital Control Center */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative flex items-center justify-center select-none scale-[0.85] sm:scale-95 md:scale-100 transition-all duration-300 touch-none cursor-grab active:cursor-grabbing"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Holographic Radar Rings (Static BG) */}
        <div className="absolute w-[360px] h-[360px] rounded-full border border-white/[0.02] flex items-center justify-center pointer-events-none">
          <div className="w-[300px] h-[300px] rounded-full border border-white/[0.04] flex items-center justify-center">
            <div className="w-[240px] h-[240px] rounded-full border border-dashed border-white/[0.06] flex items-center justify-center animate-[spin_100s_linear_infinite]" />
          </div>
        </div>

        {/* Pulse sweeping effect */}
        <div className="absolute w-[240px] h-[240px] rounded-full bg-radial from-[var(--accent)]/5 to-transparent pointer-events-none animate-pulse-glow" />

        {/* ROTATING CANVAS CONTAINER */}
        <motion.div
          animate={{ rotate: orbitRotation }}
          transition={{ type: "spring", stiffness: 60, damping: 18 }}
          className="relative w-[320px] h-[320px] rounded-full flex items-center justify-center"
        >
          {/* SVG Connection Lines */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-visible"
            suppressHydrationWarning
          >
            {/* Circle track */}
            <circle
              cx={centerCoord}
              cy={centerCoord}
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.03)"
              strokeWidth="2"
            />
            <circle
              cx={centerCoord}
              cy={centerCoord}
              r={radius}
              fill="none"
              stroke="rgba(167, 139, 250, 0.15)"
              strokeWidth="1.5"
              strokeDasharray="6 6"
              className="animate-orbital-dash"
            />

            {/* Linear graph lines (sequential path 0 <-> 1 <-> 2 <-> 3 <-> 4) */}
            {nodes.map((_, i) => {
              if (i === totalNodes - 1) return null; // End of chain
              const from = nodePositions[i];
              const to = nodePositions[i + 1];

              // Is this path active? (between active node and immediate neighbor)
              const isActivePath = selectedIndex === i || selectedIndex === i + 1;

              return (
                <line
                  key={`path-${i}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={isActivePath ? "url(#active-path-glow)" : "rgba(255,255,255,0.08)"}
                  strokeWidth={isActivePath ? "2.5" : "1.5"}
                  className={isActivePath ? "opacity-90" : "opacity-40"}
                />
              );
            })}

            {/* SVG Gradients */}
            <defs>
              <linearGradient id="active-path-glow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.8" />
                <stop offset="50%" stopColor="var(--accent-alt)" stopOpacity="1" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.8" />
              </linearGradient>
            </defs>
          </svg>

          {/* INTERACTIVE NODES */}
          {nodes.map((node, i) => {
            const pos = nodePositions[i];
            const isSelected = selectedIndex === i;
            return (
              <button
                key={node.id}
                onClick={() => selectNode(i)}
                className="absolute flex items-center justify-center w-10 h-10 rounded-full border bg-zinc-950/95 transition-all duration-300 cursor-pointer z-20 group focus:outline-none"
                suppressHydrationWarning
                style={{
                  left: `${pos.x - 20}px`,
                  top: `${pos.y - 20}px`,
                  borderColor: isSelected
                    ? "var(--accent)"
                    : "rgba(255,255,255,0.08)",
                  boxShadow: isSelected
                    ? `0 0 16px var(--accent)`
                    : "0 4px 12px rgba(0,0,0,0.5)",
                }}
              >
                {/* Counter-rotating container to keep text/icon upright */}
                <motion.div
                  animate={{ rotate: -orbitRotation }}
                  transition={{ type: "spring", stiffness: 60, damping: 18 }}
                  className="flex items-center justify-center relative w-full h-full"
                >
                  {/* Category Icons */}
                  <span
                    className={`transition-colors duration-300 ${
                      isSelected
                        ? "text-[var(--accent)]"
                        : "text-zinc-400 group-hover:text-zinc-200"
                    }`}
                  >
                    {node.category === "Experience" ? (
                      <BriefcaseIcon className="w-4 h-4" />
                    ) : (
                      <AwardIcon className="w-4 h-4" />
                    )}
                  </span>

                  {/* Pulsing Beacon around selected node */}
                  {isSelected && (
                    <span className="absolute inset-[-4px] rounded-full border border-[var(--accent)]/40 animate-ping-glow pointer-events-none" />
                  )}

                  {/* Small tooltip label offset from node position */}
                  <span
                    className={`absolute text-[9px] font-semibold tracking-wider uppercase transition-all duration-300 pointer-events-none bg-zinc-950/90 border border-white/[0.04] px-1.5 py-0.5 rounded-md whitespace-nowrap ${
                      isSelected
                        ? "opacity-100 translate-y-7 border-[var(--accent)]/30 text-[var(--accent)]"
                        : "opacity-0 group-hover:opacity-100 group-hover:translate-y-7 text-zinc-400"
                    }`}
                  >
                    {node.title}
                  </span>
                </motion.div>
              </button>
            );
          })}
        </motion.div>

        {/* STATIC CENTRAL CORE (Holographic Center) */}
        <div className="absolute w-[90px] h-[90px] rounded-full border border-white/[0.08] bg-zinc-950/90 backdrop-blur-md flex flex-col items-center justify-center z-30 shadow-2xl">
          {/* Spinning Radar sweep */}
          <div className="absolute inset-[1px] rounded-full border border-white/[0.02] bg-radial from-transparent via-purple-500/5 to-transparent pointer-events-none animate-[spin_8s_linear_infinite]" />

          {/* Central text */}
          <span
            className="text-[9px] font-bold tracking-widest text-zinc-500 uppercase text-center leading-3"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            FLIGHT
            <br />
            <span className="text-[var(--accent)] font-extrabold">CORE</span>
          </span>
          <span className="text-[8px] font-semibold text-zinc-600 mt-1 uppercase">
            v1.4.0
          </span>
        </div>
      </div>

      {/* RIGHT: Cinematic Dynamic Command Specs Panel */}
      <Card className="flex-1 w-full max-w-[480px] min-h-[380px] flex flex-col border-white/[0.06] bg-zinc-950/20 backdrop-blur-xl relative overflow-hidden">
        {/* Terminal Scanline/Overlay */}
        <div className="absolute inset-0 bg-linear-to-b from-transparent via-zinc-950/[0.02] to-transparent pointer-events-none" />

        {/* Spec panel header */}
        <div className="border-b border-white/[0.06] px-5 py-3.5 flex items-center justify-between bg-zinc-950/40">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
            <span
              className="text-[9px] font-bold tracking-wider text-zinc-400 uppercase"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              ORBIT SPECIFICATION DATA // {ownerName.toUpperCase()}
            </span>
          </div>
          <span
            className="text-[8px] font-bold text-[var(--accent)] bg-[var(--accent)]/10 border border-[var(--accent)]/20 px-2 py-0.5 rounded-sm uppercase tracking-wider"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            SYS ACTIVE
          </span>
        </div>

        {/* Content Box */}
        <div className="flex-1 p-5 flex flex-col justify-between gap-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeNode.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col gap-4 flex-1"
            >
              {/* Category, Date & Status line */}
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={activeNode.category === "Experience" ? "accent" : "secondary"}>
                  {activeNode.category.toUpperCase()}
                </Badge>

                {activeNode.status === "in-progress" ? (
                  <span className="flex items-center gap-1.5 text-[9px] text-emerald-400 font-bold uppercase border border-emerald-500/20 bg-emerald-500/5 px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse-glow" />
                    IN PROGRESS
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-[9px] text-blue-400 font-bold uppercase border border-blue-500/20 bg-blue-500/5 px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                    COMPLETED
                  </span>
                )}

                <span
                  className="text-[10px] text-zinc-400 ml-auto font-medium"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  VECTOR: {activeNode.date}
                </span>
              </div>

              {/* Title Header */}
              <div>
                <h3
                  className="text-2xl font-bold tracking-tight text-white mb-1.5"
                  style={{ fontFamily: "var(--font-outfit)" }}
                >
                  {activeNode.title}
                </h3>
                <div className="w-12 h-[2px] bg-gradient-to-r from-[var(--accent)] to-[var(--accent-alt)] rounded-full" />
              </div>

              {/* Body Content */}
              <div className="text-xs text-zinc-300 leading-relaxed font-sans flex-1">
                {activeNode.content}
              </div>

              {/* Energy telemetry */}
              <div className="mt-2 pt-4 border-t border-white/[0.04] flex flex-col gap-2 bg-zinc-950/20 p-3 rounded-xl">
                <div className="flex justify-between items-center text-[9px] font-bold text-zinc-400">
                  <span style={{ fontFamily: "var(--font-mono)" }}>
                    ORBITAL VELOCITY / ENERGY: {activeNode.energy}%
                  </span>
                  <span
                    className={activeNode.energy >= 90 ? "text-emerald-400" : "text-amber-400"}
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    {activeNode.energy >= 95 ? "EXCELLENT" : "STABLE"}
                  </span>
                </div>
                {/* Horizontal segmented bars */}
                <div className="flex gap-[2px] h-[5px] w-full">
                  {Array.from({ length: 20 }).map((_, idx) => {
                    const threshold = (idx + 1) * 5;
                    const filled = activeNode.energy >= threshold;
                    return (
                      <div
                        key={idx}
                        className={`flex-1 rounded-xs transition-all duration-500 ${
                          filled
                            ? activeNode.energy >= 95
                              ? "bg-emerald-400"
                              : "bg-[var(--accent)]"
                            : "bg-zinc-800"
                        }`}
                        style={{
                          opacity: filled ? 0.35 + (idx / 20) * 0.65 : 1,
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/[0.06]">
            <LiquidButton
              variant="default"
              size="sm"
              onClick={handlePrev}
              className="flex-1 py-1.5 h-8 font-mono border-white/5 bg-zinc-900/10 hover:bg-zinc-900/40 text-[10px] uppercase font-bold"
            >
              ◀ PREV NODE
            </LiquidButton>
            <LiquidButton
              variant="default"
              size="sm"
              onClick={handleNext}
              className="flex-1 py-1.5 h-8 font-mono border-white/5 bg-zinc-900/10 hover:bg-zinc-900/40 text-[10px] uppercase font-bold text-[var(--accent)] hover:text-white"
            >
              NEXT NODE ▶
            </LiquidButton>
          </div>
        </div>
      </Card>
    </div>
  );
}
