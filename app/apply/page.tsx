import type { Metadata } from "next";
import Link from "next/link";
import { FileSignature, ShieldCheck, Scale, Clock3, SearchCheck } from "lucide-react";
import { ApplicationForm } from "@/components/forms/ApplicationForm";
import { FormPageLayout, AsideCard } from "@/components/ui/FormPageLayout";
import { LOAN_PURPOSES } from "@/lib/validation";
import { site } from "@/lib/site";
import { WhatsAppIcon } from "@/components/ui/WhatsApp";
import { ComplianceBadgeRow } from "@/components/ui/ComplianceBadges";

export const metadata: Metadata = {
  title: "Apply & Check Your Credit Score",
  description: "One secure application: your details, a soft credit score check and bank verification — all in one place.",
};

export default async function ApplyPage({ searchParams }: { searchParams: Promise<{ purpose?: string }> }) {
  const { purpose } = await searchParams;
  const defaultPurpose = LOAN_PURPOSES.some(([c]) => c === purpose) ? purpose! : "";
  return (
    <FormPageLayout
      eyebrow="Apply · Credit check · Bank verification"
      title={<>One form. <span className="text-gradient-brand">Everything in one place.</span></>}
      intro="Five short steps — about you, your home, your loan, your bank account, then review and sign. We run a soft credit check (no impact on your score) and verify your bank details, and nothing is submitted until you sign."
      aside={
        <>
          <AsideCard icon={<ShieldCheck className="h-5 w-5" />} title="Security & compliance">
            Your details are encrypted and handled under US federal law.
            <ComplianceBadgeRow className="mt-3" />
          </AsideCard>
          <AsideCard icon={<SearchCheck className="h-5 w-5" />} title="Credit score included">
            With your authorization we run a soft inquiry and show your credit score as soon as you submit. A soft inquiry
            does not affect your credit score.
          </AsideCard>
          <AsideCard icon={<FileSignature className="h-5 w-5" />} title="Review before you sign">
            You&apos;ll see a summary of your details before signing electronically. Submitting an application does not
            obligate you to accept any offer.
          </AsideCard>
          <AsideCard icon={<Clock3 className="h-5 w-5" />} title={`Follow-up within ${site.responseWindowHours} hours`}>
            After verification of your details, a member of our team will contact you from an @cashadvanceamerica.site address.
          </AsideCard>
          <AsideCard icon={<Scale className="h-5 w-5" />} title="Equal Credit Opportunity">
            The federal Equal Credit Opportunity Act prohibits creditors from discriminating against credit applicants on
            the basis of race, color, religion, national origin, sex, marital status, age (provided the applicant has the
            capacity to contract), because all or part of the applicant&apos;s income derives from any public assistance
            program, or because the applicant has in good faith exercised any right under the Consumer Credit Protection
            Act. See our <Link href="/legal/disclosures" className="text-gold-400 underline">disclosures</Link>.
          </AsideCard>
          <AsideCard icon={<WhatsAppIcon className="h-5 w-5" />} title="Questions? WhatsApp us">
            Message our team on WhatsApp at{" "}
            <a href={site.whatsapp.url} target="_blank" rel="noopener noreferrer" className="text-gold-400 underline">{site.whatsapp.display}</a>.
            Please don&apos;t send your SSN or bank numbers by chat — enter them only in this secure form.
          </AsideCard>
          <AsideCard icon={<ShieldCheck className="h-5 w-5" />} title="Encrypted & private">
            Sensitive fields are encrypted with AES-256. We never sell your Social Security number or bank details.
          </AsideCard>
        </>
      }
    >
      <ApplicationForm defaultPurpose={defaultPurpose} />
    </FormPageLayout>
  );
}
