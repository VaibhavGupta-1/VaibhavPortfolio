"use client";

import { useEffect } from "react";

/*
 * Pauses CSS animations in parts of the page that are off screen.
 *
 * Infinite CSS animations keep running after their section scrolls away,
 * and the ones that animate paint properties (the gradient shimmer, SVG
 * fills and dashes, the alien craft's filtered glows) make the browser
 * restyle and repaint every frame for something nobody can see. Each
 * section, and the alien craft that drifts off the top, gets
 * data-offscreen while it is out of view, and globals.css pauses every
 * CSS animation inside it. Animations resume a little before they scroll
 * back in. Framer Motion and canvas animations are not affected.
 */

const SCOPES = "section[id], .alien-craft";

export default function OffscreenPause() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.toggleAttribute("data-offscreen", !e.isIntersecting);
      },
      { rootMargin: "200px 0px" },
    );
    const scopes = document.querySelectorAll(SCOPES);
    scopes.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      scopes.forEach((el) => el.removeAttribute("data-offscreen"));
    };
  }, []);

  return null;
}
