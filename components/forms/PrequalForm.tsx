"use client";

import { useState } from "react";
import { prequalSchema, US_STATES, LOAN_PURPOSES, EMPLOYMENT } from "@/lib/validation";
import { useFormFlow } from "./useFormFlow";
import { TextField, SelectField, FieldGroup, SecureNote, Honeypot } from "./Fields";
import { maskPhone, maskSsn, maskZip, maskMoney } from "./masks";
import {
  ConsentCredit, ConsentContact, ConsentEsign, ConsentTerms,
  FormCard, FormError, StepIndicator, StepTransition, SuccessPanel, WizardNav,
} from "./Shared";
import { ButtonLink } from "@/components/ui/Button";
import { CreditResultPanel } from "./ResultPanels";
import type { CreditResult } from "@/lib/credit-bands";

const STEPS = [
  { label: "About you", fields: ["firstName", "lastName", "email", "phone"] },
  { label: "Address & identity", fields: ["street", "unit", "city", "state", "zip", "dob", "ssn"] },
  { label: "Your request", fields: ["loanPurpose", "loanAmount", "annualIncome", "employmentStatus", "consentTerms", "consentEsign", "consentCredit", "consentContact"] },
];

const initial = {
  firstName: "", lastName: "", email: "", phone: "",
  street: "", unit: "", city: "", state: "", zip: "", dob: "", ssn: "",
  loanPurpose: "", loanAmount: "", annualIncome: "", employmentStatus: "",
  consentTerms: false, consentEsign: false, consentCredit: false, consentContact: false,
  website: "",
};

export function PrequalForm({ defaultPurpose = "" }: { defaultPurpose?: string }) {
  const [step, setStep] = useState(0);
  const f = useFormFlow({
    schema: prequalSchema,
    endpoint: "/api/prequalify",
    initial: { ...initial, loanPurpose: defaultPurpose },
    moneyFields: ["loanAmount", "annualIncome"],
  });
  const last = STEPS.length - 1;

  if (f.status === "success")
    return (
      <FormCard>
        <SuccessPanel
          referenceId={f.referenceId}
          next={<ButtonLink href="/apply">Continue to full application</ButtonLink>}
        >
          <CreditResultPanel credit={f.result?.credit as CreditResult | undefined} />
        </SuccessPanel>
      </FormCard>
    );

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.validateFields(STEPS[step].fields)) return;
    if (step < last) return setStep(step + 1);
    const res = await f.submit();
    if (!res.ok) {
      const bad = STEPS.findIndex((s) => s.fields.some((x) => res.fields[x]));
      if (bad >= 0 && bad !== step) setStep(bad);
    }
  };

  return (
    <FormCard>
      <StepIndicator steps={STEPS.map((s) => s.label)} current={step} />
      <form noValidate onSubmit={onSubmit} className="relative space-y-6" aria-describedby="prequal-secure">
        <Honeypot value={f.values.website as string} onChange={(v) => f.set("website", v)} />
        <StepTransition step={step}>
          {step === 0 && (
            <FieldGroup title="Tell us about yourself" description="Use your full legal name as it appears on your ID.">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="First name" autoComplete="given-name" maxLength={60} {...f.fieldProps("firstName")} />
                <TextField label="Last name" autoComplete="family-name" maxLength={60} {...f.fieldProps("lastName")} />
              </div>
              <TextField label="Email address" type="email" inputMode="email" autoComplete="email" maxLength={254} {...f.fieldProps("email")} />
              <TextField label="Mobile phone" type="tel" inputMode="tel" autoComplete="tel-national" mask={maskPhone} {...f.fieldProps("phone")} />
            </FieldGroup>
          )}

          {step === 1 && (
            <>
              <FieldGroup title="Home address" description="Your current residential address — no P.O. boxes.">
                <TextField label="Street address" autoComplete="address-line1" maxLength={120} {...f.fieldProps("street")} />
                <TextField label="Apt, suite, unit" autoComplete="address-line2" required={false} maxLength={30} {...f.fieldProps("unit")} />
                <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr_1fr]">
                  <TextField label="City" autoComplete="address-level2" maxLength={60} {...f.fieldProps("city")} />
                  <SelectField label="State" options={US_STATES} {...f.fieldProps("state")} />
                  <TextField label="ZIP code" inputMode="numeric" autoComplete="postal-code" mask={maskZip} {...f.fieldProps("zip")} />
                </div>
              </FieldGroup>
              <FieldGroup title="Identity & credit check" description="Used to verify your identity and check your credit score with a soft inquiry — no impact on your score.">
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField label="Date of birth" type="date" autoComplete="bday" {...f.fieldProps("dob")} />
                  <TextField label="Social Security number" inputMode="numeric" mask={maskSsn} sensitive {...f.fieldProps("ssn")} />
                </div>
                <SecureNote>
                  Your SSN and date of birth are encrypted with AES-256 before storage and are never included in emails.
                  Only authorized staff can access them.
                </SecureNote>
              </FieldGroup>
            </>
          )}

          {step === 2 && (
            <>
              <FieldGroup title="What are you looking for?">
                <div className="grid gap-4 sm:grid-cols-2">
                  <SelectField label="Loan purpose" options={LOAN_PURPOSES} {...f.fieldProps("loanPurpose")} />
                  <TextField label="Amount you'd like to explore" inputMode="numeric" prefix="$" mask={maskMoney} hint="$500 – $100,000" {...f.fieldProps("loanAmount")} />
                  <TextField label="Annual income (before taxes)" inputMode="numeric" prefix="$" mask={maskMoney} hint="Include all verifiable income" {...f.fieldProps("annualIncome")} />
                  <SelectField label="Employment status" options={EMPLOYMENT} {...f.fieldProps("employmentStatus")} />
                </div>
              </FieldGroup>
              <FieldGroup title="Authorizations">
                <ConsentCredit {...f.checkProps("consentCredit")} />
                <ConsentEsign {...f.checkProps("consentEsign")} />
                <ConsentTerms {...f.checkProps("consentTerms")} />
                <ConsentContact {...f.checkProps("consentContact")} />
              </FieldGroup>
            </>
          )}
        </StepTransition>

        <FormError message={f.formError} />
        <WizardNav step={step} last={last} submitting={f.status === "submitting"} onBack={() => setStep(step - 1)} submitLabel="Check my credit score" />
        <p id="prequal-secure" className="text-center text-xs text-silver-500 sm:text-left">
          Submitting this request does not guarantee approval. Our process abides by applicable US federal and state laws.
        </p>
      </form>
    </FormCard>
  );
}
