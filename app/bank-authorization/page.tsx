import type { Metadata } from "next";
import { KeyRound, Landmark, RotateCcw, ShieldCheck } from "lucide-react";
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
          <div className="rounded-3xl border border-patriot-500/40 bg-patriot-600/10 p-6">
            <div className="flex items-center gap-3">
              <KeyRound className="h-5 w-5 text-patriot-500" />
              <h2 className="text-base font-semibold">We will never ask for</h2>
            </div>
            <ul className="mt-3 space-y-1.5 text-sm text-red-100/90">
              <li>• Your online banking username or password</li>
              <li>• One-time passcodes or security answers</li>
              <li>• Gift cards, wire transfers or upfront fees</li>
            </ul>
            <p className="mt-3 text-xs text-red-100/70">If anyone asks for these on our behalf, stop and email {site.email.contact}.</p>
          </div>
          <AsideCard icon={<Landmark className="h-5 w-5" />} title="Why we ask">
            Routing and account numbers let loan proceeds be deposited to your account by ACH. Automatic repayments are
            optional and only set up if you agree to them in your loan agreement.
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
