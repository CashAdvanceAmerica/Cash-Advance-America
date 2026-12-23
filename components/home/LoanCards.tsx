"use client";

import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { LOANS, type LoanProduct } from "@/lib/loans";
import { Reveal } from "@/components/ui/Reveal";

function TiltCard({ loan, index }: { loan: LoanProduct; index: number }) {
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [7, -7]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(mx, [0, 1], [-7, 7]), { stiffness: 200, damping: 20 });
  const glowX = useTransform(mx, (v) => `${v * 100}%`);
  const glowY = useTransform(my, (v) => `${v * 100}%`);
  const Icon = loan.icon;

  return (
    <Reveal delay={index * 0.08} className="[perspective:1200px]">
      <motion.div
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width);
          my.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          mx.set(0.5);
          my.set(0.5);
        }}
        className="glass group relative h-full overflow-hidden rounded-3xl p-7"
      >
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background: useTransform(
              [glowX, glowY] as never,
              ([x, y]: string[]) => `radial-gradient(420px circle at ${x} ${y}, rgba(233,166,58,0.16), transparent 45%)`,
            ),
          }}
        />
        <div className={`absolute -right-16 -top-16 h-44 w-44 rounded-full bg-gradient-to-br ${loan.accent} blur-2xl`} aria-hidden />

        <div style={{ transform: "translateZ(40px)" }} className="relative flex h-full flex-col">
          <div className="mb-8 grid h-14 w-14 place-items-center rounded-2xl border border-navy-900/15 bg-gradient-to-br from-white/15 to-white/0 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_12px_30px_-10px_rgba(0,0,0,0.8)]">
            <Icon className="h-6 w-6 text-gold-300" strokeWidth={1.6} />
          </div>
          <h3 className="text-xl font-semibold">{loan.title}</h3>
          <p className="mt-3 flex-1 text-sm leading-relaxed text-silver-300">{loan.short}</p>
          <Link
            href={`/loan-options#${loan.slug}`}
            className="mt-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-gold-400 transition-colors hover:text-gold-300"
          >
            Learn more
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            <span className="sr-only">about {loan.title}</span>
          </Link>
        </div>
      </motion.div>
    </Reveal>
  );
}

export function LoanCards() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {LOANS.map((loan, i) => (
        <TiltCard key={loan.slug} loan={loan} index={i} />
      ))}
    </div>
  );
}
