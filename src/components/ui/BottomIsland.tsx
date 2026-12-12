"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { motion } from "framer-motion";

/* ── Icons (inline, lucide-style) ─────────────────────────── */
const iconProps = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.9,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

const UserIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </svg>
);
const BriefcaseIcon = () => (
  <svg {...iconProps}>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
    <path d="M3 13h18" />
  </svg>
);
const ProjectsIcon = () => (
  <svg {...iconProps}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
);
const SkillsIcon = () => (
  <svg {...iconProps}>
    <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
    <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" />
  </svg>
);
const MailIcon = () => (
  <svg {...iconProps}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
);

interface IslandItem {
  id: string; // section element id
  label: string;
  icon: ReactNode;
}

// Android guidance is 3–5 destinations. Certificates and Achievements are
// reached by scrolling; Contact holds the email + form ("Let's Talk").
const ITEMS: IslandItem[] = [
  { id: "about", label: "About", icon: <UserIcon /> },
  { id: "experience", label: "Experience", icon: <BriefcaseIcon /> },
  { id: "projects", label: "Projects", icon: <ProjectsIcon /> },
  { id: "skills", label: "Skills", icon: <SkillsIcon /> },
  { id: "contact", label: "Contact", icon: <MailIcon /> },
];

const SCROLL_HIDE_THRESHOLD = 8; // px of movement before hide/show reacts
const NAV_SCROLL_MAX_MS = 3000; // give up waiting for a tap-scroll to land

/**
 * Floating bottom navigation "island" (Android bottom-bar style).
 * - Hidden on the full-screen intro; appears once you scroll past it.
 * - Hides while scrolling down, comes back when scrolling up.
 * - Highlights the section currently in the middle of the screen.
 */
export default function BottomIsland() {
  const [pastIntro, setPastIntro] = useState(false);
  const [scrollHidden, setScrollHidden] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  const lastY = useRef(0);
  // Set while a tap on the island is scrolling the page: keeps the island
  // visible and the tapped item highlighted until the scroll arrives
  // (otherwise the highlight slid through every section on the way).
  const navTarget = useRef<{ id: string; until: number } | null>(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const vh = window.innerHeight;

      // 1. Past the intro? (intro is the first full-screen section)
      const intro = document.getElementById("intro");
      const introBottom = intro ? intro.offsetTop + intro.offsetHeight : 0;
      setPastIntro(y > introBottom - vh * 0.4);

      // 2. Hide on scroll down / show on scroll up. Stay visible while a
      //    tap on the island is scrolling the page, and at the very bottom.
      const dy = y - lastY.current;
      const atBottom = y + vh >= document.documentElement.scrollHeight - 4;
      const nav = navTarget.current;
      if (nav) {
        const el = document.getElementById(nav.id);
        const top = el ? el.getBoundingClientRect().top : 0;
        // Arrived (section at its 24px scroll-margin-top from globals.css, or
        // the page cannot scroll further) or timed out.
        if (!el || Math.abs(top - 24) < 8 || atBottom || Date.now() > nav.until) {
          navTarget.current = null;
        }
      }
      if (nav || atBottom) {
        setScrollHidden(false);
      } else if (dy > SCROLL_HIDE_THRESHOLD) {
        setScrollHidden(true);
      } else if (dy < -SCROLL_HIDE_THRESHOLD) {
        setScrollHidden(false);
      }
      // Re-baseline every frame of a tap-scroll, so its final small steps
      // aren't counted as the user scrolling down (which hid the island
      // right after it arrived).
      if (nav || atBottom || Math.abs(dy) > SCROLL_HIDE_THRESHOLD) {
        lastY.current = y;
      }

      // 3. Active section: the one that contains the middle of the screen.
      //    Sections that aren't in the island (certificates, achievements)
      //    leave nothing highlighted.
      const middle = vh / 2;
      let current: string | null = null;
      for (const item of ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= middle && r.bottom >= middle) {
          current = item.id;
          break;
        }
      }
      if (atBottom) current = "contact";
      setActive(navTarget.current ? navTarget.current.id : current);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    lastY.current = window.scrollY;
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const handleNavigate = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
      const target = document.getElementById(id);
      if (!target) return; // let the browser handle the link
      e.preventDefault();
      navTarget.current = { id, until: Date.now() + NAV_SCROLL_MAX_MS };
      setScrollHidden(false);
      setActive(id);
      history.pushState(null, "", `#${id}`);
      target.scrollIntoView(); // follows CSS smooth / reduced-motion
    },
    []
  );

  // Keyboard users tabbing into the island always get to see it.
  const visible = focusWithin || (pastIntro && !scrollHidden);

  return (
    // Full-width, click-through wrapper does the centring, so framer-motion's
    // transform on the island can't conflict with a CSS translate.
    <div
      className="fixed inset-x-0 z-50 flex justify-center pointer-events-none px-3"
      style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 16px)" }}
    >
    <motion.nav
      aria-label="Sections"
      initial={false}
      // Slide only, never fade. An ancestor with opacity < 1 disables the
      // pill's backdrop-filter, so the glass went see-through mid-animation
      // and turned frosted again once settled. 170px clears the 64px pill,
      // the 16px gap, the iPhone home-bar inset and the drop shadow.
      animate={{ y: visible ? 0 : 170 }}
      transition={{ type: "spring", stiffness: 380, damping: 34 }}
      onFocusCapture={() => setFocusWithin(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocusWithin(false);
        }
      }}
    >
      {/* Glass pill. Not clickable while slid away, so it can't block taps. */}
      <div
        className={`relative flex items-center gap-1 p-1.5 rounded-full
          bg-zinc-900/55 backdrop-blur-2xl backdrop-saturate-150
          border border-white/[0.09]
          shadow-[0_10px_40px_-10px_rgba(0,0,0,0.8),0_0_0_1px_rgba(0,0,0,0.25),inset_0_1px_0_0_rgba(255,255,255,0.08)]
          ${visible ? "pointer-events-auto" : "pointer-events-none"}`}
      >
        {/* Soft top sheen for the glass look */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-b from-white/[0.06] to-transparent"
          aria-hidden="true"
        />

        {ITEMS.map((item) => {
          const isActive = active === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => handleNavigate(e, item.id)}
              aria-current={isActive ? "true" : undefined}
              tabIndex={visible || focusWithin ? 0 : -1}
              className={`relative flex flex-col items-center justify-center gap-0.5
                w-[60px] sm:w-[76px] h-[52px] rounded-full
                text-[10px] sm:text-[11px] font-medium tracking-wide
                outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/60
                transition-colors duration-200
                ${isActive ? "text-[var(--accent)]" : "text-zinc-400 hover:text-zinc-100"}`}
            >
              {isActive && (
                <motion.span
                  layoutId="island-active-pill"
                  className="absolute inset-0 rounded-full bg-[var(--accent)]/[0.14] border border-[var(--accent)]/25 shadow-[0_0_18px_-4px_rgba(61,220,132,0.45)]"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{item.icon}</span>
              <span className="relative z-10 leading-none">{item.label}</span>
            </a>
          );
        })}
      </div>
    </motion.nav>
    </div>
  );
}
