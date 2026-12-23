import type { Metadata } from "next";
import Link from "next/link";
import { Check, ArrowRight, Info } from "lucide-react";
import { LOANS } from "@/lib/loans";
import { PageHero } from "@/components/ui/Section";
import { BackHomeBar } from "@/components/ui/BackHome";
import { Reveal } from "@/components/ui/Reveal";
import { LoanCards } from "@/components/home/LoanCards";
import { CtaBand } from "@/components/home/Sections";
import { Faq } from "@/components/home/Faq";

export const metadata: Metadata = {
  title: "Loan Options",
  description: "Explore personal loans, business funding, auto financing and debt consolidation options.",
};

const purposeFor: Record<string, string> = {
  personal: "personal",
  business: "business",
  auto: "auto",
  "debt-consolidation": "debt_consolidation",
};

export default function LoanOptionsPage() {
  return (
    <>
      <PageHero
        eyebrow="Loan options"
        title={<>Find the path that <span className="text-gradient-brand">fits your goals.</span></>}
        intro="Four ways to move forward. Each option below explains what it's typically used for, what you'll need, and what to weigh before you decide."
      >
        <div className="mt-14">
          <LoanCards />
        </div>
      </PageHero>

      <section className="relative py-12">
        <div className="mx-auto max-w-7xl space-y-8 px-5 sm:px-8">
          {LOANS.map((loan, i) => {
            const Icon = loan.icon;
            return (
              <Reveal key={loan.slug}>
                <article id={loan.slug} className="glass relative scroll-mt-28 overflow-hidden rounded-[28px] p-8 sm:p-12">
                  <div aria-hidden className={`absolute -left-24 -top-24 h-72 w-72 rounded-full bg-gradient-to-br ${loan.accent} blur-3xl`} />
                  <div className="relative grid gap-10 lg:grid-cols-[1fr_2fr]">
                    <div>
                      <span className="text-xs font-semibold tracking-[0.3em] text-gold-400">0{i + 1}</span>
                      <div className="mt-4 grid h-16 w-16 place-items-center rounded-2xl border border-navy-900/15 bg-navy-900/5">
                        <Icon className="h-7 w-7 text-gold-300" strokeWidth={1.5} />
                      </div>
                      <h2 className="mt-6 text-3xl font-semibold">{loan.title}</h2>
                      <p className="mt-3 leading-relaxed text-silver-300">{loan.short}</p>
                      <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                        <Link href={`/apply?purpose=${purposeFor[loan.slug]}`} className="inline-flex items-center justify-center gap-2 rounded-full bg-patriot-600 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-patriot-500">
                          Check my options <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link href={`/apply?purpose=${purposeFor[loan.slug]}`} className="inline-flex items-center justify-center rounded-full border border-navy-900/15 px-5 py-3 text-sm font-semibold text-navy-900 transition hover:border-gold-400/50">
                          Apply now
                        </Link>
                      </div>
                    </div>
                    <div className="grid gap-6 sm:grid-cols-3">
                      {[
                        ["Commonly used for", loan.uses],
                        ["What you'll typically need", loan.needs],
                        ["Things to consider", loan.consider],
                      ].map(([heading, list]) => (
                        <div key={heading as string} className="rounded-2xl border border-navy-900/10 bg-white/40 p-5">
                          <h3 className="text-sm font-semibold uppercase tracking-wider text-silver-100">{heading as string}</h3>
                          <ul className="mt-4 space-y-2.5">
                            {(list as string[]).map((item) => (
                              <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-silver-300">
                                <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" /> {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}

          <Reveal>
            <div className="flex gap-4 rounded-2xl border border-navy-900/10 bg-navy-900/[0.03] p-6 text-sm leading-relaxed text-silver-300">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
              <p>
                Rates, fees, amounts and repayment terms depend on your credit profile, income, state of residence and the
                lending partner, and are disclosed to you before you accept any offer. The Annual Percentage Rate (APR) is
                the cost of credit as a yearly rate and includes interest and certain fees — use it to compare offers.
                Not all applicants qualify and not all products are available in every state.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <h2 className="mb-8 text-center text-3xl font-semibold">Common questions</h2>
          <Faq />
        </div>
        <div className="mt-12 px-5 sm:px-8">
          <BackHomeBar text="Want to see everything else we offer?" />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
