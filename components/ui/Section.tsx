import type { ReactNode } from "react";
import { BackHome } from "./BackHome";
import { Reveal } from "./Reveal";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "center",
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "center" | "left";
}) {
  const a = align === "center" ? "mx-auto text-center items-center" : "items-start";
  return (
    <Reveal className={`flex max-w-2xl flex-col gap-4 ${a}`}>
      <span className="eyebrow">
        <span className="h-px w-6 bg-gold-400" />
        {eyebrow}
        {align === "center" && <span className="h-px w-6 bg-gold-400" />}
      </span>
      <h2 className="text-3xl font-semibold leading-[1.1] sm:text-4xl lg:text-5xl">{title}</h2>
      {intro && <p className="text-base leading-relaxed text-silver-300 sm:text-lg">{intro}</p>}
    </Reveal>
  );
}

export function PageHero({
  eyebrow,
  title,
  intro,
  children,
  back = true,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  /** Show the "Back to home" button above the heading. */
  back?: boolean;
}) {
  return (
    <section className="relative overflow-hidden pt-36 pb-16 sm:pt-44 sm:pb-20">
      <div aria-hidden className="absolute inset-0 grid-bg opacity-60" />
      <div aria-hidden className="absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-royal-700/40 blur-[120px]" />
      <div aria-hidden className="absolute top-10 right-[-10%] h-72 w-72 rounded-full bg-patriot-600/20 blur-[100px]" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="flex max-w-3xl flex-col gap-5">
          {back && <BackHome className="mb-2" />}
          <span className="eyebrow"><span className="h-px w-6 bg-gold-400" />{eyebrow}</span>
          <h1 className="text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">{title}</h1>
          {intro && <p className="max-w-2xl text-lg leading-relaxed text-silver-300">{intro}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}
