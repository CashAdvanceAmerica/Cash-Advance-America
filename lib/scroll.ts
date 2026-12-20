"use client";

import type Lenis from "lenis";

/** Single source of truth for programmatic scrolling, so Lenis and native scroll never fight. */
const lenis = () => (typeof window === "undefined" ? undefined : (window as unknown as { __lenis?: Lenis }).__lenis);

export function scrollToTarget(target: number | HTMLElement | string, offset = -100) {
  const l = lenis();
  if (l) return l.scrollTo(target, { offset: typeof target === "number" ? 0 : offset });
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  const y = typeof el === "number" ? el : el ? el.getBoundingClientRect().top + window.scrollY + offset : 0;
  window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
}

/** Lock/unlock page scrolling (menus, dialogs, intro) — works with or without Lenis. */
let locks = 0;
export const scrollLocked = () => locks > 0;
export function lockScroll(on: boolean) {
  locks = Math.max(0, locks + (on ? 1 : -1));
  const locked = locks > 0;
  const l = lenis();
  if (l) (locked ? l.stop() : l.start());
  document.documentElement.style.overflow = locked ? "hidden" : "";
}
