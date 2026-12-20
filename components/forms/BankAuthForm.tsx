"use client";

import { bankAuthSchema, isValidRouting } from "@/lib/validation";
import { useFormFlow } from "./useFormFlow";
import { TextField, SelectField, FieldGroup, SecureNote, CheckboxField, Honeypot } from "./Fields";
import { maskPhone, maskDigits } from "./masks";
import { ConsentEsign, ConsentTerms, FormCard, FormError, SuccessPanel } from "./Shared";
import { Button } from "@/components/ui/Button";
import { Loader2, ShieldCheck, Landmark, BadgeCheck } from "lucide-react";
import { site } from "@/lib/site";
import { BankResultPanel } from "./ResultPanels";
import type { BankVerification } from "@/lib/credit-bands";
import { useEffect, useState } from "react";

const initial = {
  referenceId: "", firstName: "", lastName: "", email: "", phone: "",
  accountHolder: "", bankName: "", accountType: "", routingNumber: "", accountNumber: "", accountNumberConfirm: "",
  consentAch: false, consentEsign: false, consentTerms: false, signature: "",
  website: "",
};

export function BankAuthForm() {
  const f = useFormFlow({ schema: bankAuthSchema, endpoint: "/api/bank-authorization", initial });
  const v = f.values as Record<string, string>;
  const routingOk = v.routingNumber.length === 9 && isValidRouting(v.routingNumber);
  const [lookup, setLookup] = useState<{ bankName?: string; sandbox?: boolean } | null>(null);
  const { set } = f;
  const bankNameValue = v.bankName;

  // Look up the bank for a valid routing number and auto-fill the bank name.
  useEffect(() => {
    setLookup(null);
    if (!routingOk) return;
    const ctrl = new AbortController();
    fetch(`/api/routing?number=${v.routingNumber}`, { signal: ctrl.signal, cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { valid?: boolean; bankName?: string; sandbox?: boolean } | null) => {
        if (!d?.valid) return;
        setLookup(d);
        if (d.bankName && !bankNameValue) set("bankName", d.bankName);
      })
      .catch(() => undefined);
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routingOk, v.routingNumber]);

  if (f.status === "success")
    return (
      <FormCard>
        <SuccessPanel title="Thank you — authorization received." referenceId={f.referenceId}>
          <BankResultPanel bank={f.result?.bank as BankVerification | undefined} />
        </SuccessPanel>
      </FormCard>
    );

  return (
    <FormCard>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          f.submit();
        }}
        className="relative space-y-8"
      >
        <Honeypot value={v.website} onChange={(x) => f.set("website", x)} />

        <FieldGroup title="Your details" description="Must match the information on your application.">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="First name" autoComplete="given-name" {...f.fieldProps("firstName")} />
            <TextField label="Last name" autoComplete="family-name" {...f.fieldProps("lastName")} />
            <TextField label="Email address" type="email" inputMode="email" autoComplete="email" {...f.fieldProps("email")} />
            <TextField label="Mobile phone" type="tel" inputMode="tel" autoComplete="tel-national" mask={maskPhone} {...f.fieldProps("phone")} />
          </div>
          <TextField label="Application reference ID" required={false} hint="Found in your confirmation email (e.g. AP-XXXXXXXX)" maxLength={40} {...f.fieldProps("referenceId")} />
        </FieldGroup>

        <FieldGroup title="Bank account" description="A U.S. checking or savings account in your name.">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Name on account" autoComplete="off" {...f.fieldProps("accountHolder")} />
            <TextField label="Bank name" autoComplete="off" {...f.fieldProps("bankName")} />
            <SelectField label="Account type" options={[["checking", "Checking"], ["savings", "Savings"]]} {...f.fieldProps("accountType")} />
            <TextField
              label="Routing number (9 digits)"
              inputMode="numeric"
              autoComplete="off"
              mask={maskDigits(9)}
              hint={routingOk ? <span className="inline-flex items-center gap-1 text-emerald-300"><BadgeCheck className="h-3.5 w-3.5" /> {lookup?.bankName ? `Matched: ${lookup.bankName}${lookup.sandbox ? " (sandbox)" : ""}` : "Valid ABA routing number"}</span> : "Bottom-left of a check"}
              {...f.fieldProps("routingNumber")}
            />
            <TextField label="Account number" inputMode="numeric" mask={maskDigits(17)} sensitive {...f.fieldProps("accountNumber")} />
            <TextField label="Confirm account number" inputMode="numeric" mask={maskDigits(17)} sensitive {...f.fieldProps("accountNumberConfirm")} />
          </div>
          <SecureNote>
            Routing and account numbers are encrypted with AES-256 before storage; only the last four digits are ever
            displayed. {site.compliance.statement}
          </SecureNote>
        </FieldGroup>

        <FieldGroup title="ACH authorization">
          <div className="max-h-64 overflow-y-auto rounded-2xl border border-white/10 bg-navy-950/60 p-5 text-[13px] leading-relaxed text-silver-300" tabIndex={0} aria-label="ACH authorization terms">
            <p className="mb-3 flex items-center gap-2 font-semibold text-white"><Landmark className="h-4 w-4 text-gold-400" /> Authorization Agreement for Automatic Payments (ACH)</p>
            <p className="mb-3">
              By signing below, I authorize {site.name}{site.businessModel === "broker" ? ", and the lender that funds my loan," : ""} and their
              servicers (&quot;Company&quot;) to initiate electronic credit entries to the account identified above to deposit any
              loan proceeds, and — only if I accept a loan and agree to an automatic repayment schedule in my loan agreement —
              to initiate electronic debit entries from that account for the scheduled payment amounts and dates stated in
              that agreement. If a credit entry is made in error, I authorize Company to debit the account to correct it.
            </p>
            <p className="mb-3">
              This authorization will remain in effect until I notify Company that I wish to revoke it. I may revoke it at
              any time by emailing <span className="text-white">{site.email.contact}</span> at least three (3) business days
              before a scheduled entry, or by contacting my financial institution. Revoking this authorization does not
              cancel any amount I owe under my loan agreement.
            </p>
            <p className="mb-3">
              If a debit is returned unpaid, my financial institution may charge a fee. Company will notify me of any change
              in the amount or date of a debit as required by the Electronic Fund Transfer Act and Regulation E. I am not
              required to authorize recurring electronic payments as a condition of obtaining credit, and I may choose
              another payment method described in my loan agreement.
            </p>
            <p>
              I certify that I am an authorized signer on the account and that the transactions will comply with U.S. law and
              the Nacha Operating Rules. I may request a copy of this authorization at any time.
            </p>
          </div>
          <CheckboxField {...f.checkProps("consentAch")}>
            I have read and agree to the ACH Authorization above, and I am an authorized signer on this account.
          </CheckboxField>
          <ConsentEsign {...f.checkProps("consentEsign")} />
          <ConsentTerms {...f.checkProps("consentTerms")} />
          <TextField label="Type your full legal name to sign" autoComplete="name" hint={`Signed electronically on ${new Date().toLocaleDateString("en-US", { dateStyle: "long" })}`} {...f.fieldProps("signature")} />
        </FieldGroup>

        <FormError message={f.formError} />
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
          <span className="flex items-center gap-1.5 text-xs text-silver-500"><ShieldCheck className="h-4 w-4 text-gold-400" /> Encrypted end-to-end over TLS</span>
          <Button type="submit" disabled={f.status === "submitting"} className="w-full sm:w-auto sm:min-w-56">
            {f.status === "submitting" ? (<><Loader2 className="h-4 w-4 animate-spin" /> Submitting securely…</>) : (<>Authorize & submit <ShieldCheck className="h-4 w-4" /></>)}
          </Button>
        </div>
      </form>
    </FormCard>
  );
}
