/*
 * Window events the space features listen for, so any part of the page
 * (the terminal, a button) can trigger them without wiring props through.
 */

/** Hyperspace jump to a section id (WarpJump). */
export const warpTo = (target: string) =>
  window.dispatchEvent(new CustomEvent("space:warp", { detail: { target } }));

/** Launch a rocket across the sky (Rockets). */
export const launchRocket = () => window.dispatchEvent(new Event("space:launch"));

/** Send the alien craft after the name in the finale (NameFinale). */
export const alienTakeover = () => window.dispatchEvent(new Event("space:takeover"));

/** Open the mission terminal (MissionTerminal). */
export const openTerminal = () => window.dispatchEvent(new Event("space:terminal"));

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
