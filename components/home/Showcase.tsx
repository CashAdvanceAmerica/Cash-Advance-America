"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, Check, SearchCheck } from "lucide-react";
import { CreditGauge } from "@/components/forms/CreditGauge";
import { CREDIT_BANDS } from "@/lib/credit-bands";
import { LOANS } from "@/lib/loans";
import { ButtonLink } from "@/components/ui/Button";
import { Magnetic } from "@/components/motion/Magnetic";
import { TextReveal } from "@/components/motion/TextReveal";
import { Counter } from "@/components/motion/Counter";
import { site } from "@/lib/site";

const OrbitScene = dynamic(() => import("./OrbitScene"), { ssr: false });

function useDesktop3D() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    setOk(
      window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  }, []);
  return ok;
}

/* ───────── Credit score check showcase (3D gyroscope + live gauge) ───────── */
export function CreditShowcase() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [80, -80]);
  const use3D = useDesktop3D();

  return (
    <section ref={ref} id="credit-check" className="relative overflow-hidden py-28">
      <div aria-hidden className="absolute right-0 top-1/4 h-[520px] w-[520px] rounded-full bg-royal-700/40 blur-[140px]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
        <div>
          <span className="eyebrow"><span className="h-px w-6 bg-gold-400" />Credit score check</span>
          <TextReveal as="h2" text="Know your score. See your options." className="mt-4 block text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-6xl" />
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-silver-300">
            Check your credit score as part of pre-qualification. We use a <strong className="text-white">soft inquiry</strong> with your
            authorization — it won&apos;t affect your score — and show you where you stand before our team follows up.
          </p>
          <ul className="mt-8 space-y-3 text-silver-100">
            {["Soft pull with your FCRA authorization", "Score range and key factors explained", `Team follow-up within ${site.responseWindowHours} hours of verification`].map((t, i) => (
              <motion.li key={t} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.1, duration: 0.6 }} className="flex items-center gap-3">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-gold-400/15"><Check className="h-3.5 w-3.5 text-gold-400" /></span>
                {t}
              </motion.li>
            ))}
          </ul>
          <div className="mt-10">
            <Magnetic>
              <ButtonLink href="/apply">
                <SearchCheck className="h-4 w-4" /> Check my credit score <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </Magnetic>
          </div>
        </div>

        <motion.div style={{ y }} className="relative mx-auto aspect-square w-full max-w-[520px]">
          {use3D ? <OrbitScene progress={scrollYProgress} /> : (
            <div aria-hidden className="absolute inset-[8%] rounded-full border border-gold-400/20 [box-shadow:0_0_120px_rgba(42,91,176,0.35)_inset]" />
          )}
          <div className="absolute inset-0 grid place-items-center">
            <div className="glass-strong rounded-[32px] px-6 pb-6 pt-4">
              <CreditGauge size={300} />
              <div className="mt-1 flex justify-between gap-1">
                {CREDIT_BANDS.map((b) => (
                  <span key={b.band} className="flex-1 text-center text-[9px] uppercase tracking-wider text-silver-500">
                    <span className="mx-auto mb-1 block h-1 w-full rounded-full" style={{ background: b.color }} />
                    {b.label}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-center text-[10px] uppercase tracking-widest text-silver-500">Illustration</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ───────── Sticky stacking loan cards ───────── */
function StackCard({ i, total, progress, stacked }: { i: number; total: number; progress: ReturnType<typeof useScroll>["scrollYProgress"]; stacked: boolean }) {
  const loan = LOANS[i];
  const Icon = loan.icon;
  const start = i / total;
  const scale = useTransform(progress, [start, 1], [1, 1 - (total - i) * 0.04]);
  const dim = useTransform(progress, [(i + 1) / total - 0.05, Math.min(1, (i + 2) / total)], [0, i === total - 1 ? 0 : 0.55]);
  return (
    <div
      className="flex justify-center py-3 [@media(min-width:768px)_and_(min-height:640px)]:sticky [@media(min-width:768px)_and_(min-height:640px)]:top-0 [@media(min-width:768px)_and_(min-height:640px)]:h-[100svh] [@media(min-width:768px)_and_(min-height:640px)]:items-center [@media(min-width:768px)_and_(min-height:640px)]:pb-0 [@media(min-width:768px)_and_(min-height:640px)]:pt-[var(--stack-pt)]"
      style={{ "--stack-pt": `${80 + i * 22}px` } as React.CSSProperties}
    >
      <motion.article
        style={stacked ? { scale } : undefined}
        className="relative flex w-full will-change-transform [contain:paint] md:min-h-[58vh] max-w-6xl origin-top flex-col justify-center overflow-hidden rounded-[36px] border border-white/12 bg-gradient-to-br from-navy-800 via-navy-900 to-navy-950 p-8 shadow-[0_-24px_48px_-16px_rgba(0,0,0,0.85)] sm:p-14"
      >
        {stacked && <motion.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 z-10 bg-navy-950" />}
        <div aria-hidden className="absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full opacity-70" style={{ background: "radial-gradient(closest-side, rgba(201,38,58,0.28), rgba(42,91,176,0.14) 55%, transparent)" }} />
        <span aria-hidden className="pointer-events-none absolute -bottom-16 right-6 font-display text-[10rem] font-bold leading-none text-white/[0.035] sm:text-[16rem]">0{i + 1}</span>
        <div className="relative grid gap-10 md:grid-cols-[1.1fr_1fr]">
          <div>
            <span className="font-mono text-sm text-gold-400">0{i + 1} / 0{total}</span>
            <h3 className="mt-4 text-4xl font-semibold sm:text-6xl">{loan.title}</h3>
            <p className="mt-4 max-w-md text-lg text-silver-300">{loan.short}</p>
            <Link href={`/loan-options#${loan.slug}`} className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-gold-400 hover:text-gold-300">
              Explore {loan.title.toLowerCase()} <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="flex flex-col justify-between gap-6">
            <div className="grid h-20 w-20 place-items-center rounded-3xl border border-white/15 bg-white/5 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
              <Icon className="h-9 w-9 text-gold-300" strokeWidth={1.4} />
            </div>
            <ul className="space-y-2.5">
              {loan.uses.slice(0, 3).map((u) => (
                <li key={u} className="flex gap-2.5 text-silver-100"><Check className="mt-1 h-4 w-4 shrink-0 text-gold-400" /> {u}</li>
              ))}
            </ul>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

/** Sticky stacking needs room: on phones/short screens the cards render as a plain list so no text is covered. */
function useStacked() {
  const [stacked, setStacked] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px) and (min-height: 640px)");
    const update = () => setStacked(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return stacked;
}

export function StackedLoans() {
  const ref = useRef<HTMLDivElement>(null);
  const stacked = useStacked();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <div ref={ref} className="relative mx-auto max-w-7xl px-5 py-10 sm:px-8 [@media(min-width:768px)_and_(min-height:640px)]:h-[400svh] [@media(min-width:768px)_and_(min-height:640px)]:py-0">
      {LOANS.map((l, i) => (
        <StackCard key={l.slug} i={i} total={LOANS.length} progress={scrollYProgress} stacked={stacked} />
      ))}
    </div>
  );
}

/* ───────── Pinned horizontal "How it works" ───────── */
const STEPS = [
  { n: "01", title: "Tell us about you", body: "Name, contact details, home address and what you're looking for. About three minutes." },
  { n: "02", title: "Check your credit score", body: "With your authorization we run a soft inquiry — no impact on your score — and show you the result." },
  { n: "03", title: "Verify bank details", body: "Bank name, account and routing number are verified lawfully to pre-approve eligibility." },
  { n: "04", title: "Review your options", body: `Within ${site.responseWindowHours} hours of verification our team walks you through available options. No obligation.` },
];

export function HorizontalSteps() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  useEffect(() => {
    const el = track.current;
    const measure = () => {
      if (!el || window.innerWidth < 1024) return setDist(0);
      setDist(Math.max(0, el.scrollWidth - window.innerWidth + 40));
    };
    measure();
    // Re-measure when fonts/cards finish laying out, so the pinned track never jumps at the end.
    const ro = new ResizeObserver(measure);
    if (el) ro.observe(el);
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -dist]);
  const bar = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section ref={ref} className="relative lg:h-[320vh]">
      <div className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:overflow-hidden">
        <div className="mx-auto w-full max-w-7xl px-5 pb-10 pt-24 sm:px-8 lg:pt-10">
          <span className="eyebrow"><span className="h-px w-6 bg-gold-400" />How it works</span>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
            <TextReveal as="h2" text="Four clear steps. No surprises." className="block text-4xl font-semibold sm:text-5xl lg:text-6xl" />
            <div className="hidden h-px w-64 bg-white/10 lg:block">
              <motion.div style={{ width: bar }} className="h-full bg-gradient-to-r from-patriot-500 to-gold-400" />
            </div>
          </div>
        </div>
        <motion.div ref={track} style={reduce ? undefined : { x }} className="flex flex-col gap-6 px-5 sm:px-8 lg:flex-row lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          {STEPS.map((s) => (
            <article key={s.n} className="glass group relative flex min-h-[240px] shrink-0 flex-col justify-between gap-8 overflow-hidden rounded-[28px] p-7 sm:p-10 lg:min-h-[340px] lg:rounded-[32px] lg:w-[38vw] lg:max-w-[560px]">
              <span aria-hidden className="pointer-events-none absolute -right-4 -top-10 font-display text-[11rem] font-bold leading-none text-white/[0.04] transition-colors duration-700 group-hover:text-gold-400/10">{s.n}</span>
              <span className="font-mono text-sm text-gold-400">STEP {s.n}</span>
              <div>
                <h3 className="text-2xl font-semibold sm:text-3xl">{s.title}</h3>
                <p className="mt-4 max-w-sm text-silver-300">{s.body}</p>
              </div>
            </article>
          ))}
          <div className="hidden shrink-0 items-center lg:flex lg:w-[30vw]">
            <ButtonLink href="/apply">Start now <ArrowRight className="h-4 w-4" /></ButtonLink>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ───────── Animated stats (product facts only) ───────── */
export function Stats() {
  const items = [
    { node: <Counter to={3} suffix=" min" />, label: "Typical time to pre-qualify" },
    { node: <Counter to={256} suffix="-bit" />, label: "AES encryption for sensitive data" },
    { node: <Counter to={site.responseWindowHours} suffix=" hrs" />, label: "Follow-up after verification" },
    { node: <Counter to={100} prefix="$" suffix="K" />, label: "Maximum request amount" },
  ];
  return (
    <section className="relative py-20">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-y-12 px-5 sm:px-8 lg:grid-cols-4">
        {items.map((it, i) => (
          <motion.div key={it.label} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="border-l border-white/10 pl-6">
            <p className="whitespace-nowrap font-display text-3xl font-semibold text-gradient-gold min-[400px]:text-4xl sm:text-6xl">{it.node}</p>
            <p className="mt-2 text-sm text-silver-500">{it.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
