"use client";

import { useEffect, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { CREDIT_BANDS, bandFor } from "@/lib/credit-bands";

const START = 300;
const END = 850;
const R = 120;
const CX = 150;
const CY = 150;
// 240° sweep from 150° to 390°
const A0 = 150;
const SWEEP = 240;

const polar = (deg: number, r = R) => {
  const rad = (deg * Math.PI) / 180;
  return [CX + r * Math.cos(rad), CY + r * Math.sin(rad)] as const;
};
const arc = (from: number, to: number, r = R) => {
  const [x1, y1] = polar(from, r);
  const [x2, y2] = polar(to, r);
  return `M ${x1} ${y1} A ${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2}`;
};
const angleFor = (score: number) => A0 + ((score - START) / (END - START)) * SWEEP;

/** Animated credit score dial. `score` undefined → idle sweep animation. */
export function CreditGauge({ score, size = 300, label = true }: { score?: number; size?: number; label?: boolean }) {
  const mv = useMotionValue(START);
  const [display, setDisplay] = useState(START);
  const needle = useTransform(mv, (v) => angleFor(v));
  const dash = useTransform(mv, (v) => `${Math.max(0.001, ((v - START) / (END - START)) * 100)} 200`);

  useEffect(() => {
    const unsub = mv.on("change", (v) => setDisplay(Math.round(v)));
    const controls =
      score === undefined
        ? animate(mv, [420, 790, 640, 760], { duration: 6, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" })
        : animate(mv, score, { duration: 2.2, ease: [0.16, 1, 0.3, 1], delay: 0.3 });
    return () => {
      controls.stop();
      unsub();
    };
  }, [score, mv]);

  const band = bandFor(display);
  const [nx, ny] = [useTransform(needle, (a) => polar(a, R - 2)[0]), useTransform(needle, (a) => polar(a, R - 2)[1])];

  return (
    <div className="relative" style={{ width: size, height: size * 0.86 }}>
      <svg viewBox="0 0 300 258" className="h-full w-full overflow-visible" role="img" aria-label={score ? `Credit score ${score}, ${bandFor(score).label}` : "Credit score gauge"}>
        <defs>
          <linearGradient id="gauge-grad" x1="0" y1="0" x2="1" y2="0">
            {CREDIT_BANDS.map((b, i) => (
              <stop key={b.band} offset={`${(i / (CREDIT_BANDS.length - 1)) * 100}%`} stopColor={b.color} />
            ))}
          </linearGradient>
          <filter id="gauge-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        {/* track */}
        <path d={arc(A0, A0 + SWEEP)} stroke="rgba(255,255,255,0.08)" strokeWidth="18" fill="none" strokeLinecap="round" />
        {/* ticks */}
        {Array.from({ length: 23 }).map((_, i) => {
          const a = A0 + (i / 22) * SWEEP;
          const [x1, y1] = polar(a, R - 22);
          const [x2, y2] = polar(a, R - (i % 2 ? 27 : 32));
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,255,255,0.25)" strokeWidth={i % 2 ? 1 : 1.6} />;
        })}
        {/* glow + value arc */}
        <motion.path d={arc(A0, A0 + SWEEP)} pathLength={100} stroke="url(#gauge-grad)" strokeWidth="18" fill="none" strokeLinecap="round" style={{ strokeDasharray: dash }} filter="url(#gauge-glow)" opacity={0.55} />
        <motion.path d={arc(A0, A0 + SWEEP)} pathLength={100} stroke="url(#gauge-grad)" strokeWidth="18" fill="none" strokeLinecap="round" style={{ strokeDasharray: dash }} />
        {/* indicator */}
        <motion.circle cx={nx} cy={ny} r="11" fill="#fff" stroke={band.color} strokeWidth="5" />
        <text x={polar(A0, R + 26)[0]} y={polar(A0, R + 26)[1] + 4} textAnchor="middle" className="fill-silver-500 text-[11px]">300</text>
        <text x={polar(A0 + SWEEP, R + 26)[0]} y={polar(A0 + SWEEP, R + 26)[1] + 4} textAnchor="middle" className="fill-silver-500 text-[11px]">850</text>
      </svg>
      {label && (
        <div className="absolute inset-x-0 top-[34%] flex flex-col items-center">
          <span className="font-display text-6xl font-semibold tabular-nums text-navy-900">{display}</span>
          <span className="mt-1 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-widest" style={{ color: band.color, background: `${band.color}1f` }}>
            {band.label}
          </span>
        </div>
      )}
    </div>
  );
}
