"use client";

import { lockScroll } from "@/lib/scroll";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { EagleMark } from "@/components/brand/Logo";

/** Branded intro shown once per browser session on first load. */
export function Preloader() {
  const [show, setShow] = useState(false);
  const [n, setN] = useState(0);

  const started = useRef(false);
  const locked = useRef(false);

  useEffect(() => {
    // `started` survives StrictMode's effect re-run so the intro always completes.
    if (
      !started.current &&
      (sessionStorage.getItem("pf-intro") ||
        window.location.pathname.startsWith("/admin") ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    )
      return;
    started.current = true;
    sessionStorage.setItem("pf-intro", "1");
    setShow(true);
    const failsafe = setTimeout(() => setShow(false), 4000);
    if (!locked.current) {
      locked.current = true;
      lockScroll(true);
    }
    const t0 = performance.now();
    let id = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 1500);
      setN(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      if (p < 1) id = requestAnimationFrame(tick);
      else setTimeout(() => setShow(false), 250);
    };
    id = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(failsafe);
    };
  }, []);

  useEffect(() => {
    if (!show && locked.current) {
      locked.current = false;
      lockScroll(false);
    }
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          aria-hidden
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-navy-950"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#12346B_0%,transparent_60%)] opacity-60" />
          <motion.div initial={{ opacity: 0, scale: 0.8, filter: "blur(12px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
            <EagleMark className="relative w-36 drop-shadow-[0_20px_50px_rgba(201,38,58,0.45)]" />
          </motion.div>
          <div className="relative mt-8 overflow-hidden">
            <motion.p
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-2xl font-extrabold italic tracking-wide text-white"
            >
              PATRIOT <span className="not-italic tracking-[0.4em] text-gold-400 text-base font-bold">FINANCE</span>
            </motion.p>
          </div>
          <div className="relative mt-10 h-px w-56 overflow-hidden bg-white/10">
            <div className="h-full bg-gradient-to-r from-patriot-500 via-white to-gold-400" style={{ width: `${n}%` }} />
          </div>
          <p className="relative mt-3 font-mono text-xs tabular-nums text-silver-500">{String(n).padStart(3, "0")}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
