import { Hero } from "@/components/home/Hero";
import { Faq } from "@/components/home/Faq";
import { TrustStrip, SecurityBento, ContactSection, CtaBand } from "@/components/home/Sections";
import { CreditShowcase, StackedLoans, HorizontalSteps, Stats } from "@/components/home/Showcase";
import { Marquee } from "@/components/motion/Marquee";
import { SectionHeading } from "@/components/ui/Section";
import { ComplianceBadgeGrid } from "@/components/ui/ComplianceBadges";
import { ButtonLink } from "@/components/ui/Button";
import { MorphLayer } from "@/components/motion/MorphLayer";
import { ChapterRail } from "@/components/motion/ChapterRail";
import { VideoShowcase } from "@/components/home/VideoShowcase";

export default function HomePage() {
  return (
    <>
      <MorphLayer />
      <ChapterRail />
      <div data-chapter="Intro" data-morph="galaxy" data-morph-strength="0.35">
        <Hero />
      </div>
      <TrustStrip />
      <Marquee items={["Personal Loans", "Business Funding", "Auto Financing", "Debt Consolidation", "Credit Score Check"]} />

      <section className="relative pt-16" data-chapter="Loan options" data-morph="briefcase" data-morph-side="right" data-morph-strength="0.5">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="Loan options"
            title={<>Financing for your <span className="text-gradient-brand">next chapter.</span></>}
            intro="Whether it's a planned purchase, a growing business, a new vehicle or simplifying existing debt — explore options that fit your goals."
          />
        </div>
        <StackedLoans />
        <div className="flex justify-center pb-10">
          <ButtonLink href="/loan-options" variant="secondary">Compare all loan options</ButtonLink>
        </div>
      </section>

      <div data-chapter="Watch" data-morph="sphere" data-morph-side="center" data-morph-strength="0.25">
        <VideoShowcase />
      </div>

      <div data-chapter="Credit check" data-morph="gauge" data-morph-side="left" data-morph-strength="0.22">
        <CreditShowcase />
      </div>
      <div data-morph="emblem" data-morph-side="center" data-morph-strength="0.4">
        <Stats />
      </div>
      <div data-chapter="How it works" data-morph="emblem" data-morph-side="right" data-morph-strength="0.5">
        <HorizontalSteps />
      </div>
      <div data-chapter="Security" data-morph="shield" data-morph-side="center" data-morph-strength="0.45">
        <SecurityBento />
        <section aria-labelledby="badges-title" className="relative pb-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <h2 id="badges-title" className="mb-8 text-center text-xs font-semibold uppercase tracking-[0.28em] text-gold-400">
              Security &amp; compliance
            </h2>
            <ComplianceBadgeGrid />
          </div>
        </section>
      </div>

      <section id="faq" className="relative scroll-mt-28 py-28" data-chapter="FAQ" data-morph="sphere" data-morph-side="left" data-morph-strength="0.5">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading align="left" eyebrow="FAQ" title="Questions, answered." intro="Straight answers about pre-qualification, credit checks, security and what happens next." />
          <Faq />
        </div>
      </section>

      <div data-morph="dollar" data-morph-side="right" data-morph-strength="0.35">
        <CtaBand />
      </div>
      <div data-chapter="Contact" data-morph="lock" data-morph-side="left" data-morph-strength="0.4">
        <ContactSection />
      </div>
    </>
  );
}
