import type { Metadata } from "next";
import Link from "next/link";
import { Clock3, ShieldCheck, SearchCheck, ListChecks } from "lucide-react";
import { PrequalForm } from "@/components/forms/PrequalForm";
import { FormPageLayout, AsideCard } from "@/components/ui/FormPageLayout";
import { LOAN_PURPOSES } from "@/lib/validation";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Credit Score Check & Pre-Qualification",
  description: "Check your financing options with a quick, secure pre-qualification. Uses a soft credit inquiry.",
};

export default async function PrequalPage({ searchParams }: { searchParams: Promise<{ purpose?: string }> }) {
  const { purpose } = await searchParams;
  const defaultPurpose = LOAN_PURPOSES.some(([c]) => c === purpose) ? purpose! : "";
  return (
    <FormPageLayout
      eyebrow="Get pre-qualified"
      title={<>Check your credit score. <span className="text-gradient-gold">Get pre-qualified.</span></>}
      intro="Share your name, phone, home address and a few basic details. We verify your identity, run a soft credit check — no impact on your score — and show your credit score result. About three minutes."
      aside={
        <>
          <AsideCard icon={<SearchCheck className="h-5 w-5" />} title="Soft inquiry only">
            Checking your options uses a soft credit inquiry, which does not affect your credit score. A hard inquiry only
            happens if you choose to move forward with a specific lender — and you&apos;ll be told first.
          </AsideCard>
          <AsideCard icon={<ListChecks className="h-5 w-5" />} title="What you'll need">
            <ul className="space-y-1.5">
              <li>• Name, email and mobile number</li>
              <li>• Current home address</li>
              <li>• Date of birth &amp; Social Security number</li>
              <li>• Annual income and employment status</li>
            </ul>
          </AsideCard>
          <AsideCard icon={<Clock3 className="h-5 w-5" />} title="What happens next">
            After verification of your details, our team will get back to you within {site.responseWindowHours} hours.
          </AsideCard>
          <AsideCard icon={<ShieldCheck className="h-5 w-5" />} title="Protected by design">
            Sensitive data is encrypted with AES-256 before storage. Read our{" "}
            <Link href="/legal/security" className="text-gold-400 underline">security practices</Link>.
          </AsideCard>
        </>
      }
    >
      <div id="credit" className="scroll-mt-28">
        <PrequalForm defaultPurpose={defaultPurpose} />
      </div>
    </FormPageLayout>
  );
}
