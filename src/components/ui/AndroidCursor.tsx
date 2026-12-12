"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export default function AndroidCursor() {
  const [hasMouse, setHasMouse] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isHoveringLink, setIsHoveringLink] = useState(false);
  const [isOverTextField, setIsOverTextField] = useState(false);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  const springConfig = { damping: 30, stiffness: 350, mass: 0.4 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  // A slower, laggy spring to create a smooth trailing glare trail
  const glareXSpring = useSpring(cursorX, { damping: 40, stiffness: 180, mass: 0.8 });
  const glareYSpring = useSpring(cursorY, { damping: 40, stiffness: 180, mass: 0.8 });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(pointer: fine)");
    
    const updateMouse = () => {
      setHasMouse(mediaQuery.matches);
    };

    // Defer execution to resolve the synchronous setState in effect linter error
    const deferTimer = setTimeout(updateMouse, 0);

    mediaQuery.addEventListener("change", updateMouse);

    if (!mediaQuery.matches) {
      return () => {
        clearTimeout(deferTimer);
        mediaQuery.removeEventListener("change", updateMouse);
      };
    }

    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      setIsVisible(true);
    };

    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // Over text fields, step aside so the native I-beam shows instead.
      setIsOverTextField(
        Boolean(target.closest("input, textarea, select, [contenteditable='true']"))
      );
      if (
        target.tagName === "A" ||
        target.tagName === "BUTTON" ||
        target.closest("a") ||
        target.closest("button") ||
        target.closest('[role="button"]') ||
        target.classList.contains("cursor-pointer") ||
        target.classList.contains("cursor-grab") ||
        target.classList.contains("cursor-grabbing")
      ) {
        setIsHoveringLink(true);
      } else {
        setIsHoveringLink(false);
      }
    };

    window.addEventListener("mousemove", moveCursor);
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);
    window.addEventListener("mouseover", handleMouseOver);

    return () => {
      clearTimeout(deferTimer);
      mediaQuery.removeEventListener("change", updateMouse);
      window.removeEventListener("mousemove", moveCursor);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
      window.removeEventListener("mouseover", handleMouseOver);
    };
  }, [cursorX, cursorY]);

  // Hide the native cursor only while this custom one is actually on screen.
  // Hiding it unconditionally in CSS left no cursor at all before the first
  // mouse move, after leaving the window, or if JS never ran.
  const isActive = hasMouse && isVisible;
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("custom-cursor", isActive);
    return () => root.classList.remove("custom-cursor");
  }, [isActive]);

  if (!isActive || isOverTextField) return null;

  return (
    <>
      {/* ── Trailing Green Glare ── */}
      <motion.div
        style={{
          x: glareXSpring,
          y: glareYSpring,
          translateX: "-50%",
          translateY: "-50%",
          background: "radial-gradient(circle, rgba(61, 220, 132, 0.45) 0%, rgba(61, 220, 132, 0) 70%)",
        }}
        className="fixed top-0 left-0 w-36 h-36 rounded-full pointer-events-none z-[9998] opacity-35 blur-3xl mix-blend-screen"
      />

      {/* ── Android Robot Head Pointer ── */}
      <motion.div
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          scale: isHoveringLink ? 1.35 : 1.0,
          rotate: isHoveringLink ? 12 : 0,
        }}
        transition={{ type: "spring", stiffness: 450, damping: 22 }}
        className="fixed top-0 left-0 pointer-events-none z-[9999]"
      >
        <svg
          viewBox="0 0 100 100"
          className="w-8 h-8 text-[#3ddc84] drop-shadow-[0_0_8px_rgba(61,220,132,0.65)]"
          fill="currentColor"
        >
          {/* Android Head */}
          <path d="M50 25c15.2 0 28.1 10.9 31 25.1H19c2.9-14.2 15.8-25.1 31-25.1z" />
          {/* Eyes */}
          <circle cx="34" cy="38" r="4.5" fill="#09090b" />
          <circle cx="66" cy="38" r="4.5" fill="#09090b" />
          {/* Antennae */}
          <line
            x1="28"
            y1="28"
            x2="19"
            y2="14"
            stroke="#3ddc84"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <line
            x1="72"
            y1="28"
            x2="81"
            y2="14"
            stroke="#3ddc84"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>
    </>
  );
}
