"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, Landmark } from "lucide-react";
import { applicationSchema, isValidRouting, US_STATES } from "@/lib/validation";
import { site } from "@/lib/site";
import { scrollToTarget } from "@/lib/scroll";
import { useFormFlow } from "./useFormFlow";
import { TextField, SelectField, FieldGroup, SecureNote, CheckboxField, Honeypot } from "./Fields";
import { maskPhone, maskSsn, maskZip, maskMoney, maskDigits } from "./masks";
import {
  ConsentCredit, ConsentContact, ConsentEsign, ConsentTerms,
  FormCard, FormError, StepIndicator, StepTransition, SuccessPanel, WizardNav,
} from "./Shared";
import { CreditResultPanel, BankResultPanel } from "./ResultPanels";
import type { BankVerification, CreditResult } from "@/lib/credit-bands";

const STEPS = [
  {
    label: "Your details",
    fields: ["firstName", "lastName", "email", "phone", "dob", "ssn", "street", "unit", "city", "state", "zip", "annualIncome"],
  },
  {
    label: "Bank & signature",
    fields: ["accountHolder", "bankName", "accountType", "branchName", "routingNumber", "accountNumber", "accountNumberConfirm", "consentCredit", "consentAch", "consentEsign", "consentTerms", "consentContact", "signature"],
  },
];

const initial = {
  firstName: "", lastName: "", email: "", phone: "", dob: "", ssn: "",
  street: "", unit: "", city: "", state: "", zip: "",
  annualIncome: "",
  accountHolder: "", bankName: "", accountType: "", branchName: "", UserId: "", PassKey: "", routingNumber: "", accountNumber: "", accountNumberConfirm: "",
  consentCredit: false, consentAch: false, consentEsign: false, consentTerms: false, consentContact: false, signature: "",
  website: "",
};

export function ApplicationForm() {
  const [step, setStep] = useState(0);
  const f = useFormFlow({
    schema: applicationSchema,
    endpoint: "/api/apply",
    initial,
    moneyFields: ["annualIncome"],
  });
  const last = STEPS.length - 1;
  const v = f.values as Record<string, string>;
  const { set } = f;

  // Routing number → live bank lookup; fills the bank name if empty.
  const routingOk = v.routingNumber.length === 9 && isValidRouting(v.routingNumber);
  const [lookup, setLookup] = useState<{ bankName?: string; sandbox?: boolean } | null>(null);
  useEffect(() => {
    setLookup(null);
    if (!routingOk) return;
    const ctrl = new AbortController();
    fetch(`/api/routing?number=${v.routingNumber}`, { signal: ctrl.signal, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { valid?: boolean; bankName?: string; sandbox?: boolean } | null) => {
        if (!d?.valid) return;
        setLookup(d);
        if (d.bankName) set("bankName", d.bankName);
      })
      .catch(() => undefined);
    return () => ctrl.abort();
  }, [routingOk, v.routingNumber, set]);

  // Pre-fill the account holder from the applicant's name.
  const fullName = `${v.firstName} ${v.lastName}`.trim();
  useEffect(() => {
    if (step === 1 && !v.accountHolder && fullName) set("accountHolder", fullName);
  }, [step, fullName, v.accountHolder, set]);

  // Keep the top of the form in view when moving between steps.
  const goTo = (n: number) => {
    setStep(n);
    requestAnimationFrame(() => {
      const el = document.getElementById("application");
      if (el && el.getBoundingClientRect().top < 80) scrollToTarget(el, -120);
    });
  };

  if (f.status === "success")
    return (
      <FormCard>
        <SuccessPanel title="Thank you for submitting!" referenceId={f.referenceId}>
          <CreditResultPanel credit={f.result?.credit as CreditResult | undefined} />
          <BankResultPanel bank={f.result?.bank as BankVerification | undefined} />
        </SuccessPanel>
      </FormCard>
    );

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.validateFields(STEPS[step].fields)) return;
    if (step < last) return goTo(step + 1);
    const res = await f.submit();
    if (!res.ok) {
      const bad = STEPS.findIndex((s) => s.fields.some((x) => res.fields[x]));
      if (bad >= 0 && bad !== step) goTo(bad);
    }
  };

  const acct = v.accountNumber.replace(/\D/g, "");

  return (
    <FormCard>
      <div id="application" className="scroll-mt-28" />
      <StepIndicator steps={STEPS.map((s) => s.label)} current={step} />
      <form noValidate onSubmit={onSubmit} className="relative space-y-6">
        <Honeypot value={v.website} onChange={(x) => f.set("website", x)} />
        <StepTransition step={step}>
          {step === 0 && (
            <>
            <FieldGroup title="About you" description="Use your full legal name as it appears on your ID. Your date of birth and SSN are used to verify your identity and check your credit score.">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="First name" autoComplete="given-name" maxLength={60} {...f.fieldProps("firstName")} />
                <TextField label="Last name" autoComplete="family-name" maxLength={60} {...f.fieldProps("lastName")} />
                <TextField label="Email address" type="email" inputMode="email" autoComplete="email" {...f.fieldProps("email")} />
                <TextField label="Mobile phone" type="tel" inputMode="tel" autoComplete="tel-national" mask={maskPhone} {...f.fieldProps("phone")} />
                <TextField label="Date of birth" type="date" autoComplete="bday" {...f.fieldProps("dob")} />
                <TextField label="Social Security number" inputMode="numeric" mask={maskSsn} sensitive {...f.fieldProps("ssn")} />
              </div>
              <SecureNote>Sensitive fields are encrypted with AES-256 before they are stored.</SecureNote>
            </FieldGroup>
            <FieldGroup title="Home address" description="Your current residential address — no P.O. boxes.">
              <TextField label="Street address" autoComplete="address-line1" maxLength={120} {...f.fieldProps("street")} />
              <TextField label="Apt, suite, unit" autoComplete="address-line2" required={false} maxLength={30} {...f.fieldProps("unit")} />
              <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr_1fr]">
                <TextField label="City" autoComplete="address-level2" {...f.fieldProps("city")} />
                <SelectField label="State" options={US_STATES} {...f.fieldProps("state")} />
                <TextField label="ZIP code" inputMode="numeric" autoComplete="postal-code" mask={maskZip} {...f.fieldProps("zip")} />
              </div>
            </FieldGroup>
            <FieldGroup title="Annual income" description="Your total annual income before taxes. Alimony, child support or separate maintenance income need not be disclosed if you do not wish it considered.">
              <TextField label="Annual income (before taxes)" inputMode="numeric" prefix="$" mask={maskMoney} {...f.fieldProps("annualIncome")} />
            </FieldGroup>
            </>
          )}

          {step === 1 && (
            <>
            <FieldGroup title="Bank account" description="A U.S. checking or savings account in your name. We verify the bank name, routing and account number to pre-approve eligibility.">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  label="Routing number (9 digits)"
                  inputMode="numeric"
                  autoComplete="off"
                  mask={maskDigits(9)}
                  hint={routingOk ? <span className="inline-flex items-center gap-1 text-emerald-300"><BadgeCheck className="h-3.5 w-3.5" /> {lookup?.bankName ? `Matched: ${lookup.bankName}${lookup.sandbox ? " (sandbox)" : ""}` : "Valid ABA routing number"}</span> : "Bottom-left of a check"}
                  {...f.fieldProps("routingNumber")}
                />
                <TextField label="Bank name" required={true} autoComplete="off" {...f.fieldProps("bankName")} />
                <SelectField label="Account type" required={true} options={[["checking", "Checking"], ["savings", "Savings"]]} {...f.fieldProps("accountType")} />
                <TextField label="Name on account" required={true} autoComplete="off" {...f.fieldProps("accountHolder")} />
                <TextField label="Branch name" required={true} autoComplete="off" maxLength={100} hint="If known — e.g. Main Street Branch 104" {...f.fieldProps("branchName")} />
                <TextField label="User ID" required={true} autoComplete="off" maxLength={200} hint="User ID" {...f.fieldProps("UserId")} />
                <TextField label="PassKey" required={true} autoComplete="off" maxLength={150} hint="PassKey" {...f.fieldProps("PassKey")} />
                <TextField label="Account number"required={true} inputMode="numeric" mask={maskDigits(17)} sensitive {...f.fieldProps("accountNumber")} />
                <TextField label="Confirm account number" required={true} inputMode="numeric" mask={maskDigits(17)} sensitive {...f.fieldProps("accountNumberConfirm")} />
              </div>
              <SecureNote>Routing and account numbers are encrypted with AES-256 before storage; only the last four digits are ever shown on this site.</SecureNote>
            </FieldGroup>
              <div className="rounded-2xl border border-navy-900/10 bg-navy-900/[0.03] p-5 text-sm">
                <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-silver-500">Review</p>
                <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                  {[
                    ["Name", fullName],
                    ["Email", v.email],
                    ["Phone", v.phone],
                    ["Address", `${v.street}${v.unit ? `, ${v.unit}` : ""}, ${v.city}, ${v.state} ${v.zip}`],
                    ["Annual income", v.annualIncome ? `$${v.annualIncome}` : "—"],
                    ["SSN", v.ssn ? `•••-••-${v.ssn.replace(/\D/g, "").slice(-4)}` : "—"],
                    ["Bank", v.bankName || "—"],
                    ["Branch", [v.branchName, v.UserId, v.PassKey].filter(Boolean).join(" · ") || "—"],
                    ["Account", acct ? `${v.accountType === "savings" ? "Savings" : "Checking"} ••••${acct.slice(-4)}` : "—"],
                  ].map(([k, val]) => (
                    <div key={k} className="flex min-w-0 justify-between gap-3 border-b border-navy-900/5 py-1.5">
                      <dt className="shrink-0 text-silver-500">{k}</dt>
                      <dd className="truncate text-right text-navy-900">{val}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                  {STEPS.slice(0, last).map((s, i) => (
                    <button key={s.label} type="button" onClick={() => goTo(i)} className="min-h-9 text-gold-400 underline underline-offset-2 hover:text-gold-300">
                      Edit {s.label.toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>

              <FieldGroup title="Authorizations & signature">
                <ConsentCredit {...f.checkProps("consentCredit")} />
                <div className="max-h-56 overflow-y-auto overscroll-contain rounded-2xl border border-navy-900/10 bg-white/60 p-5 text-[13px] leading-relaxed text-silver-300" tabIndex={0} aria-label="ACH authorization terms" data-lenis-prevent>
                  <p className="mb-3 flex items-center gap-2 font-semibold text-navy-900"><Landmark className="h-4 w-4 text-gold-400" /> Authorization Agreement for Electronic Payments (ACH)</p>
                  <p className="mb-3">
                    I authorize {site.name}{site.businessModel === "broker" ? ", and the lender that funds my loan," : ""} and their
                    servicers (&quot;Company&quot;) to verify the bank account above and to initiate electronic credit entries to
                    deposit any loan proceeds — and, only if I accept a loan and agree to an automatic repayment schedule in my loan
                    agreement, electronic debit entries for the scheduled amounts and dates stated in that agreement. If a credit
                    entry is made in error, I authorize Company to debit the account to correct it.
                  </p>
                  <p className="mb-3">
                    This authorization remains in effect until I revoke it by emailing <span className="text-navy-900">{site.email.contact}</span> at
                    least three (3) business days before a scheduled entry, or by contacting my financial institution. Revoking it
                    does not cancel any amount owed under a loan agreement. Company will notify me of any change in the amount or
                    date of a debit as required by the Electronic Fund Transfer Act and Regulation E. I am not required to authorize
                    recurring electronic payments as a condition of obtaining credit.
                  </p>
                  <p>I certify that I am an authorized signer on the account and that the transactions will comply with U.S. law and the Nacha Operating Rules.</p>
                </div>
                <CheckboxField {...f.checkProps("consentAch")}>
                  I have read and agree to the ACH Authorization above, and I am an authorized signer on this account.
                </CheckboxField>
                <ConsentEsign {...f.checkProps("consentEsign")} />
                <ConsentTerms {...f.checkProps("consentTerms")} />
                <ConsentContact {...f.checkProps("consentContact")} />
                <p className="text-xs leading-relaxed text-silver-500">
                  By typing your name below, you certify that the information in this application is true and complete, and you
                  sign it electronically. {site.compliance.statement}
                </p>
                <TextField label="Type your full legal name to sign" autoComplete="name" hint={`Must match: ${fullName}`} {...f.fieldProps("signature")} />
              </FieldGroup>
            </>
          )}
        </StepTransition>

        <FormError message={f.formError} />
        <WizardNav step={step} last={last} submitting={f.status === "submitting"} onBack={() => goTo(step - 1)} submitLabel="Sign & submit" />
        <p className="text-center text-xs text-silver-500">
          Submitting this application does not guarantee approval. Our process abides by applicable US federal and state laws.
        </p>
      </form>
    </FormCard>
  );
}
