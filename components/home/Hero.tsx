"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Magnetic } from "@/components/motion/Magnetic";
import { ArrowRight, Lock } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { HeroVisual } from "./HeroVisual";

const ease = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollY } = useScroll();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollY, [0, 800], [0, 160]);
  const glowY = useTransform(scrollY, [0, 800], [0, -80]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className="noise relative isolate overflow-hidden pt-28 pb-10 sm:pt-32 lg:min-h-[100svh] lg:pt-24">
      {/* Layered atmosphere with parallax */}
      <motion.div aria-hidden style={{ y: bgY }} className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,#12346B_0%,#07152F_45%,#040d1f_80%)]" />
        <div className="grid-bg absolute inset-0 opacity-70" />
      </motion.div>
      <motion.div aria-hidden style={{ y: glowY }} className="absolute inset-0 -z-10">
        <div className="absolute right-[8%] top-[18%] h-[420px] w-[420px] rounded-full bg-patriot-600/20 blur-[130px]" />
        <div className="absolute left-[-10%] bottom-[-10%] h-[480px] w-[480px] rounded-full bg-royal-500/25 blur-[140px]" />
        <div className="absolute left-[40%] top-[-10%] h-[300px] w-[300px] rounded-full bg-gold-400/10 blur-[120px]" />
      </motion.div>

      <div className="mx-auto grid max-w-7xl items-center gap-6 px-5 sm:px-8 lg:min-h-[calc(100svh-6rem)] lg:grid-cols-[1.02fr_1fr]">
        <motion.div style={{ y: textY, opacity: textOpacity }} className="relative z-10 flex flex-col items-start gap-7">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs text-silver-300"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-patriot-500 shadow-[0_0_10px_#e03a4f]" />
            Your Goals. Your Future. Your Financial Options.
          </motion.span>

          <h1 className="text-[2.6rem] font-semibold leading-[1.04] sm:text-6xl lg:text-[clamp(3.5rem,5.2vw,5rem)]">
            {["Move Forward", "with Confidence."].map((line, i) => (
              <span key={line} className="block overflow-hidden pb-1 lg:whitespace-nowrap">
                <motion.span
                  className={`block ${i === 1 ? "text-gradient-gold" : "text-gradient-silver"}`}
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1, delay: 0.15 + i * 0.12, ease }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45, ease }}
            className="max-w-xl text-lg leading-relaxed text-silver-300"
          >
            Explore financial options designed around your goals. A straightforward digital experience helps you
            understand available options and take your next step.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease }}
            className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
          >
            <Magnetic className="w-full sm:w-auto">
              <ButtonLink href="/get-pre-qualified" className="w-full sm:w-auto">
                Get Pre-Qualified <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </ButtonLink>
            </Magnetic>
            <Magnetic className="w-full sm:w-auto">
              <ButtonLink href="/get-pre-qualified#credit" variant="secondary" className="w-full sm:w-auto">
                Check Credit Score
              </ButtonLink>
            </Magnetic>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="flex items-center gap-2 text-sm text-silver-500"
          >
            <Lock className="h-4 w-4 text-gold-400" aria-hidden />
            Clear information. Secure processes. Support when you need it.
          </motion.p>
        </motion.div>

        <HeroVisual progress={scrollYProgress} />
      </div>
    </section>
  );
}
