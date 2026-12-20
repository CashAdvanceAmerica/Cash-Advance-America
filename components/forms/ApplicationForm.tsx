"use client";

import { useState } from "react";
import { applicationSchema, US_STATES, LOAN_PURPOSES, EMPLOYMENT, HOUSING } from "@/lib/validation";
import { useFormFlow } from "./useFormFlow";
import { TextField, SelectField, FieldGroup, SecureNote, Honeypot } from "./Fields";
import { maskPhone, maskSsn, maskZip, maskMoney, maskDigits } from "./masks";
import {
  ConsentCredit, ConsentContact, ConsentEsign, ConsentTerms,
  FormCard, FormError, StepIndicator, StepTransition, SuccessPanel, WizardNav,
} from "./Shared";
import { ButtonLink } from "@/components/ui/Button";
import { CreditResultPanel } from "./ResultPanels";
import type { CreditResult } from "@/lib/credit-bands";

const STEPS = [
  { label: "Personal", fields: ["firstName", "lastName", "email", "phone", "dob", "ssn", "militaryStatus"] },
  { label: "Residence", fields: ["street", "unit", "city", "state", "zip", "housingStatus", "monthlyHousingPayment", "yearsAtAddress"] },
  { label: "Income & loan", fields: ["loanPurpose", "loanAmount", "employmentStatus", "employerName", "jobTitle", "annualIncome", "payFrequency"] },
  { label: "Review & sign", fields: ["consentTerms", "consentEsign", "consentCredit", "consentContact", "signature"] },
];

const initial = {
  firstName: "", lastName: "", email: "", phone: "", dob: "", ssn: "", militaryStatus: "",
  street: "", unit: "", city: "", state: "", zip: "", housingStatus: "", monthlyHousingPayment: "", yearsAtAddress: "",
  loanPurpose: "", loanAmount: "", employmentStatus: "", employerName: "", jobTitle: "", annualIncome: "", payFrequency: "",
  consentTerms: false, consentEsign: false, consentCredit: false, consentContact: false, signature: "",
  website: "",
};

const PAY = [["weekly", "Weekly"], ["biweekly", "Every two weeks"], ["semimonthly", "Twice a month"], ["monthly", "Monthly"], ["other", "Other"]] as const;
const MILITARY = [["no", "No"], ["yes", "Yes — active duty or active Guard/Reserve"], ["dependent", "Yes — dependent of a covered member"]] as const;

export function ApplicationForm({ defaultPurpose = "" }: { defaultPurpose?: string }) {
  const [step, setStep] = useState(0);
  const f = useFormFlow({
    schema: applicationSchema,
    endpoint: "/api/apply",
    initial: { ...initial, loanPurpose: defaultPurpose },
    moneyFields: ["loanAmount", "annualIncome", "monthlyHousingPayment"],
  });
  const last = STEPS.length - 1;
  const v = f.values as Record<string, string>;

  if (f.status === "success")
    return (
      <FormCard>
        <SuccessPanel
          title="Thank you — your application is in."
          referenceId={f.referenceId}
          next={<ButtonLink href="/bank-authorization">Bank authorization</ButtonLink>}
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

  const employed = ["employed_full", "employed_part", "self_employed", "military"].includes(v.employmentStatus);

  return (
    <FormCard>
      <StepIndicator steps={STEPS.map((s) => s.label)} current={step} />
      <form noValidate onSubmit={onSubmit} className="relative space-y-6">
        <Honeypot value={v.website} onChange={(x) => f.set("website", x)} />
        <StepTransition step={step}>
          {step === 0 && (
            <FieldGroup title="Personal information" description="Use your full legal name as it appears on your ID.">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="First name" autoComplete="given-name" maxLength={60} {...f.fieldProps("firstName")} />
                <TextField label="Last name" autoComplete="family-name" maxLength={60} {...f.fieldProps("lastName")} />
                <TextField label="Email address" type="email" inputMode="email" autoComplete="email" {...f.fieldProps("email")} />
                <TextField label="Mobile phone" type="tel" inputMode="tel" autoComplete="tel-national" mask={maskPhone} {...f.fieldProps("phone")} />
                <TextField label="Date of birth" type="date" autoComplete="bday" {...f.fieldProps("dob")} />
                <TextField label="Social Security number" inputMode="numeric" mask={maskSsn} sensitive {...f.fieldProps("ssn")} />
              </div>
              <SelectField
                label="Are you a covered member of the Armed Forces or a dependent? (Military Lending Act)"
                options={MILITARY}
                hint="Federal law provides additional protections to covered service members and their dependents."
                {...f.fieldProps("militaryStatus")}
              />
              <SecureNote>Sensitive fields are encrypted with AES-256 before they are stored.</SecureNote>
            </FieldGroup>
          )}

          {step === 1 && (
            <FieldGroup title="Where you live" description="Your current residential address — no P.O. boxes.">
              <TextField label="Street address" autoComplete="address-line1" maxLength={120} {...f.fieldProps("street")} />
              <TextField label="Apt, suite, unit" autoComplete="address-line2" required={false} maxLength={30} {...f.fieldProps("unit")} />
              <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr_1fr]">
                <TextField label="City" autoComplete="address-level2" {...f.fieldProps("city")} />
                <SelectField label="State" options={US_STATES} {...f.fieldProps("state")} />
                <TextField label="ZIP code" inputMode="numeric" autoComplete="postal-code" mask={maskZip} {...f.fieldProps("zip")} />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <SelectField label="Housing" options={HOUSING} {...f.fieldProps("housingStatus")} />
                <TextField label="Monthly housing payment" inputMode="numeric" prefix="$" mask={maskMoney} {...f.fieldProps("monthlyHousingPayment")} />
                <TextField label="Years at address" inputMode="numeric" mask={maskDigits(2)} {...f.fieldProps("yearsAtAddress")} />
              </div>
            </FieldGroup>
          )}

          {step === 2 && (
            <>
              <FieldGroup title="Your request">
                <div className="grid gap-4 sm:grid-cols-2">
                  <SelectField label="Loan purpose" options={LOAN_PURPOSES} {...f.fieldProps("loanPurpose")} />
                  <TextField label="Requested amount" inputMode="numeric" prefix="$" mask={maskMoney} hint="$500 – $100,000" {...f.fieldProps("loanAmount")} />
                </div>
              </FieldGroup>
              <FieldGroup title="Income & employment" description="Alimony, child support or separate maintenance income need not be disclosed if you do not wish it considered.">
                <div className="grid gap-4 sm:grid-cols-2">
                  <SelectField label="Employment status" options={EMPLOYMENT} {...f.fieldProps("employmentStatus")} />
                  <SelectField label="Pay frequency" options={PAY} {...f.fieldProps("payFrequency")} />
                  {employed && <TextField label="Employer name" required={false} autoComplete="organization" {...f.fieldProps("employerName")} />}
                  {employed && <TextField label="Job title" required={false} autoComplete="organization-title" {...f.fieldProps("jobTitle")} />}
                  <TextField label="Annual income (before taxes)" inputMode="numeric" prefix="$" mask={maskMoney} className="sm:col-span-2" {...f.fieldProps("annualIncome")} />
                </div>
              </FieldGroup>
            </>
          )}

          {step === 3 && (
            <>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-sm">
                <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-silver-500">Review</p>
                <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                  {[
                    ["Name", `${v.firstName} ${v.lastName}`],
                    ["Email", v.email],
                    ["Phone", v.phone],
                    ["Address", `${v.street}${v.unit ? `, ${v.unit}` : ""}, ${v.city}, ${v.state} ${v.zip}`],
                    ["Requested", v.loanAmount ? `$${v.loanAmount}` : "—"],
                    ["SSN", v.ssn ? `•••-••-${v.ssn.replace(/\D/g, "").slice(-4)}` : "—"],
                  ].map(([k, val]) => (
                    <div key={k} className="flex justify-between gap-3 border-b border-white/5 py-1.5">
                      <dt className="text-silver-500">{k}</dt>
                      <dd className="truncate text-right text-white">{val}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <FieldGroup title="Authorizations & signature">
                <ConsentCredit {...f.checkProps("consentCredit")} />
                <ConsentEsign {...f.checkProps("consentEsign")} />
                <ConsentTerms {...f.checkProps("consentTerms")} />
                <ConsentContact {...f.checkProps("consentContact")} />
                <p className="text-xs leading-relaxed text-silver-500">
                  By typing your name below, you certify that the information in this application is true and complete,
                  and you sign this application electronically. Knowingly providing false information on a credit
                  application may be a crime.
                </p>
                <TextField label="Type your full legal name to sign" autoComplete="name" hint={`Must match: ${v.firstName} ${v.lastName}`.trim()} {...f.fieldProps("signature")} />
              </FieldGroup>
            </>
          )}
        </StepTransition>

        <FormError message={f.formError} />
        <WizardNav step={step} last={last} submitting={f.status === "submitting"} onBack={() => setStep(step - 1)} submitLabel="Sign & submit" />
      </form>
    </FormCard>
  );
}
