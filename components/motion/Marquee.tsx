"use client";

import { useRef } from "react";
import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity, wrap } from "motion/react";

/** Infinite marquee whose speed and direction follow scroll velocity. */
export function Marquee({ items, baseVelocity = -2.5 }: { items: string[]; baseVelocity?: number }) {
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(vel, [-1000, 0, 1000], [-4, 0, 4], { clamp: false });
  const x = useTransform(base, (v) => `${wrap(-25, -50, v)}%`);
  const dir = useRef(1);

  useAnimationFrame((_, delta) => {
    let move = dir.current * baseVelocity * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    move += dir.current * move * f;
    base.set(base.get() + move);
  });

  const row = (
    <>
      {items.map((t, i) => (
        <span key={i} className="flex items-center gap-10 pr-10">
          <span className={i % 2 ? "text-transparent [-webkit-text-stroke:1px_rgba(233,237,245,0.45)]" : "text-gradient-silver"}>{t}</span>
          <span className="text-gold-400">✦</span>
        </span>
      ))}
    </>
  );
  return (
    <div className="relative flex overflow-hidden whitespace-nowrap py-10" aria-hidden>
      <motion.div className="flex font-display text-5xl font-semibold tracking-tight sm:text-7xl" style={{ x }}>
        {row}
        {row}
        {row}
        {row}
      </motion.div>
    </div>
  );
}
