"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion, type MotionValue } from "motion/react";
import { ShieldCheck, Clock3, FileCheck2, Car, Briefcase, Wallet, Layers } from "lucide-react";
import { EagleMark } from "@/components/brand/Logo";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false, loading: () => null });

function canUse3D() {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (!window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches) return false;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  if (nav.deviceMemory && nav.deviceMemory < 4) return false;
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Lightweight CSS/SVG visual used on mobile, low-power devices and reduced-motion. */
function Fallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center" aria-hidden>
      <div className="absolute h-[78%] aspect-square rounded-full border border-white/10" />
      <div className="absolute h-[60%] aspect-square rounded-full border border-gold-400/20" />
      <div className="absolute h-[46%] aspect-square rounded-full bg-royal-700/40 blur-3xl" />
      <EagleMark className="relative w-[62%] max-w-[420px] drop-shadow-[0_30px_60px_rgba(201,38,58,0.35)]" />
    </div>
  );
}

function FloatCard({
  children,
  className,
  depth,
  mx,
  my,
  delay,
}: {
  children: React.ReactNode;
  className: string;
  depth: number;
  mx: ReturnType<typeof useSpring>;
  my: ReturnType<typeof useSpring>;
  delay: number;
}) {
  const x = useTransform(mx, (v) => v * depth);
  const y = useTransform(my, (v) => v * depth);
  return (
    <motion.div
      style={{ x, y }}
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
      className={`glass absolute z-10 rounded-2xl bg-navy-900/75 p-4 ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function HeroVisual({ progress }: { progress?: MotionValue<number> }) {
  const [use3D, setUse3D] = useState(false);
  const reduce = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 60, damping: 18 });
  const my = useSpring(rawY, { stiffness: 60, damping: 18 });

  useEffect(() => {
    setUse3D(canUse3D());
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      rawX.set((e.clientX / window.innerWidth - 0.5) * 2);
      rawY.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [rawX, rawY, reduce]);

  return (
    <div className="relative h-[380px] w-full sm:h-[460px] lg:h-[600px]">
      {use3D ? <HeroScene progress={progress} /> : <Fallback />}

      <FloatCard mx={mx} my={my} depth={-14} delay={0.5} className="left-0 top-[6%] hidden w-60 sm:block">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gold-400/15 text-gold-400"><FileCheck2 className="h-4.5 w-4.5" /></span>
          <div>
            <p className="text-[11px] uppercase tracking-widest text-silver-500">Pre-qualification</p>
            <p className="text-sm font-semibold text-white">3 short steps</p>
          </div>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-patriot-500 via-white to-royal-500"
            initial={{ width: "8%" }}
            animate={{ width: ["8%", "66%", "100%", "8%"] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
          />
        </div>
      </FloatCard>

      <FloatCard mx={mx} my={my} depth={18} delay={0.7} className="right-0 top-[14%] w-56">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-400/15 text-emerald-300"><ShieldCheck className="h-4.5 w-4.5" /></span>
          <div>
            <p className="text-sm font-semibold text-white">256-bit encryption</p>
            <p className="text-xs text-silver-500">In transit &amp; at rest</p>
          </div>
        </div>
      </FloatCard>

      <FloatCard mx={mx} my={my} depth={-10} delay={0.9} className="bottom-[10%] left-[4%] hidden w-64 md:block">
        <p className="mb-2.5 text-[11px] uppercase tracking-widest text-silver-500">Explore options for</p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          {[
            [Wallet, "Personal"],
            [Briefcase, "Business"],
            [Car, "Auto"],
            [Layers, "Consolidation"],
          ].map(([Icon, label], i) => {
            const I = Icon as typeof Wallet;
            return (
              <span key={i} className="flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-2 text-silver-100">
                <I className="h-3.5 w-3.5 text-gold-400" /> {label as string}
              </span>
            );
          })}
        </div>
      </FloatCard>

      <FloatCard mx={mx} my={my} depth={12} delay={1.1} className="bottom-[4%] right-[2%] w-52">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-royal-500/25 text-blue-200"><Clock3 className="h-4.5 w-4.5" /></span>
          <div>
            <p className="text-sm font-semibold text-white">We follow up</p>
            <p className="text-xs text-silver-500">within 24 hours of verification</p>
          </div>
        </div>
      </FloatCard>
    </div>
  );
}
