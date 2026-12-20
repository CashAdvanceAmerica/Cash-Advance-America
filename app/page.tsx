import { Hero } from "@/components/home/Hero";
import { Faq } from "@/components/home/Faq";
import { TrustStrip, SecurityBento, ContactSection, CtaBand } from "@/components/home/Sections";
import { CreditShowcase, StackedLoans, HorizontalSteps, Stats } from "@/components/home/Showcase";
import { Marquee } from "@/components/motion/Marquee";
import { SectionHeading } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <Marquee items={["Personal Loans", "Business Funding", "Auto Financing", "Debt Consolidation", "Credit Score Check"]} />

      <section className="relative pt-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading
            eyebrow="Loan options"
            title={<>Financing for your <span className="text-gradient-gold">next chapter.</span></>}
            intro="Whether it's a planned purchase, a growing business, a new vehicle or simplifying existing debt — explore options that fit your goals."
          />
        </div>
        <StackedLoans />
        <div className="flex justify-center pb-10">
          <ButtonLink href="/loan-options" variant="secondary">Compare all loan options</ButtonLink>
        </div>
      </section>

      <CreditShowcase />
      <Stats />
      <HorizontalSteps />
      <SecurityBento />

      <section id="faq" className="relative scroll-mt-28 py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading align="left" eyebrow="FAQ" title="Questions, answered." intro="Straight answers about pre-qualification, credit checks, security and what happens next." />
          <Faq />
        </div>
      </section>

      <CtaBand />
      <ContactSection />
    </>
  );
}
