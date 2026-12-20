import { prequalSchema } from "@/lib/validation";
import { formHandler, referenceId } from "@/lib/server/handler";
import { encrypt, blindIndex, last4 } from "@/lib/server/crypto";
import { insertRow } from "@/lib/server/db";
import { sendReceipt, notifyInternal } from "@/lib/server/email";
import { CONSENT_VERSIONS } from "@/lib/server/consent";

export const runtime = "nodejs";

export const POST = formHandler(prequalSchema, { name: "prequalify" }, async (d, ctx) => {
  const ref = referenceId("PQ");
  await insertRow("prequalification_requests", {
    reference_id: ref,
    first_name: d.firstName,
    last_name: d.lastName,
    email: d.email,
    phone: d.phone,
    street: d.street,
    unit: d.unit || null,
    city: d.city,
    state: d.state,
    zip: d.zip,
    dob_enc: encrypt(d.dob),
    ssn_enc: encrypt(d.ssn),
    ssn_last4: last4(d.ssn),
    ssn_hash: blindIndex(d.ssn),
    loan_purpose: d.loanPurpose,
    loan_amount: d.loanAmount,
    annual_income: d.annualIncome,
    employment_status: d.employmentStatus,
    consent_terms_version: CONSENT_VERSIONS.terms,
    consent_esign_version: CONSENT_VERSIONS.esign,
    consent_credit_version: CONSENT_VERSIONS.credit,
    consent_contact_version: d.consentContact ? CONSENT_VERSIONS.tcpa : null,
    ip_enc: encrypt(ctx.ip),
    user_agent: ctx.userAgent,
  });
  await Promise.allSettled([
    sendReceipt({ to: d.email, firstName: d.firstName, referenceId: ref, kind: "pre-qualification request" }),
    notifyInternal("pre-qualification request", ref),
  ]);
  return { referenceId: ref };
});
