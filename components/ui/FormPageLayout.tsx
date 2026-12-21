import type { ReactNode } from "react";
import { PageHero } from "./Section";
import { Reveal } from "./Reveal";
import { BackHomeBar } from "./BackHome";

export function FormPageLayout({
  eyebrow,
  title,
  intro,
  aside,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  intro: ReactNode;
  aside: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} intro={intro} />
      <section className="relative pb-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[1.55fr_1fr]">
          <Reveal>{children}</Reveal>
          <Reveal delay={0.15}>
            <aside className="space-y-5 lg:sticky lg:top-28">{aside}</aside>
          </Reveal>
        </div>
        <div className="px-5 sm:px-8">
          <BackHomeBar text="Not ready to apply yet?" />
        </div>
      </section>
    </>
  );
}

export function AsideCard({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="glass rounded-3xl p-6">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold-400/10 text-gold-400">{icon}</span>
        <h2 className="text-base font-semibold">{title}</h2>
      </div>
      <div className="mt-4 text-sm leading-relaxed text-silver-300">{children}</div>
    </div>
  );
}
