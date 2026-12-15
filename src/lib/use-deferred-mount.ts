"use client";

import { useEffect, useState, type RefObject } from "react";

/*
 * Decides when to mount something heavy that sits below the fold (the
 * three.js scenes). three.js is about 900 KB of JavaScript; starting it
 * while the page is still loading and hydrating competed with the first
 * paint and the first taps.
 *
 * Mounts at whichever comes first:
 *  - the element comes within `rootMargin` of the viewport
 *  - the visitor scrolls (`onScroll`, for things right below the fold)
 *  - the browser goes idle `idleAfterLoad` ms after the load event
 *    (null: never mount on idle, only when it's needed)
 */
export function useDeferredMount(
  ref: RefObject<HTMLElement | null>,
  {
    rootMargin = "0px",
    onScroll = false,
    idleAfterLoad = null as number | null,
  } = {},
) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (ready || !el) return;

    let timer = 0;
    let idle = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) go();
      },
      { rootMargin },
    );
    const startIdle = () => {
      if (idleAfterLoad === null) return;
      timer = window.setTimeout(() => {
        if ("requestIdleCallback" in window) idle = window.requestIdleCallback(go, { timeout: 2000 });
        else go();
      }, idleAfterLoad);
    };
    function cleanup() {
      io.disconnect();
      window.removeEventListener("scroll", go);
      window.removeEventListener("load", startIdle);
      window.clearTimeout(timer);
      if (idle) window.cancelIdleCallback(idle);
    }
    function go() {
      cleanup();
      setReady(true);
    }

    io.observe(el);
    if (onScroll) window.addEventListener("scroll", go, { passive: true });
    if (document.readyState === "complete") startIdle();
    else window.addEventListener("load", startIdle);
    return cleanup;
  }, [ready, ref, rootMargin, onScroll, idleAfterLoad]);

  return ready;
}
