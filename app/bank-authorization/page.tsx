import type { Metadata } from "next";
import { BadgeCheck, Landmark, RotateCcw, ShieldCheck } from "lucide-react";
import { BankAuthForm } from "@/components/forms/BankAuthForm";
import { FormPageLayout, AsideCard } from "@/components/ui/FormPageLayout";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Bank Authorization",
  description: "Securely provide your bank account details and ACH authorization for loan funding.",
  robots: { index: false, follow: true },
};

export default function BankAuthorizationPage() {
  return (
    <FormPageLayout
      eyebrow="Bank authorization"
      title={<>Connect your account for <span className="text-gradient-gold">funding.</span></>}
      intro="If you're moving forward with an approved loan, provide the account where you'd like funds deposited and review the ACH authorization."
      aside={
        <>
          <div className="rounded-3xl border border-emerald-400/30 bg-emerald-400/5 p-6">
            <div className="flex items-center gap-3">
              <BadgeCheck className="h-5 w-5 text-emerald-300" />
              <h2 className="text-base font-semibold">{site.compliance.headline}</h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-emerald-50/90">{site.compliance.statement}</p>
            <ul className="mt-4 space-y-1.5 text-sm text-emerald-50/90">
              <li>• Bank name</li>
              <li>• Account number &amp; account type</li>
              <li>• ABA routing number</li>
            </ul>
          </div>
          <AsideCard icon={<Landmark className="h-5 w-5" />} title="Why we ask">
            Verifying your bank name, account and routing number lets us pre-approve eligibility and deposit loan proceeds
            by ACH. Automatic repayments are optional and only set up if you agree to them in your loan agreement.
          </AsideCard>
          <AsideCard icon={<RotateCcw className="h-5 w-5" />} title="Revoke any time">
            You can revoke this authorization by emailing {site.email.contact} at least three business days before a
            scheduled transfer, or by contacting your bank.
          </AsideCard>
          <AsideCard icon={<ShieldCheck className="h-5 w-5" />} title="Bank-grade protection">
            Account and routing numbers are encrypted with AES-256-GCM before storage. Only the last four digits are ever
            shown, and they are never sent by email.
          </AsideCard>
        </>
      }
    >
      <BankAuthForm />
    </FormPageLayout>
  );
}
