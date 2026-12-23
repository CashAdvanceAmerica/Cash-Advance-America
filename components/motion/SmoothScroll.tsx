"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { usePathname } from "next/navigation";
import { scrollLocked } from "@/lib/scroll";

/**
 * Inertial wheel scrolling on desktop. Touch devices keep native momentum, and
 * reduced-motion users get plain scrolling. Programmatic scrolls go through lib/scroll.
 */
export function SmoothScroll() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const lenis = new Lenis({
      duration: 1.1,
      // easeOutExpo — a smooth, well-damped settle
      easing: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      syncTouch: false,
      anchors: { offset: -100 },
      autoRaf: true,
    });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    if (scrollLocked()) lenis.stop();
    return () => {
      lenis.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, []);
  useEffect(() => {
    const l = (window as unknown as { __lenis?: Lenis }).__lenis;
    if (l) l.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
