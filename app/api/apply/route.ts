import { applicationSchema } from "@/lib/validation";
import { formHandler, referenceId } from "@/lib/server/handler";
import { encrypt, blindIndex, last4 } from "@/lib/server/crypto";
import { insertRow } from "@/lib/server/db";
import { sendReceipt, notifyInternal } from "@/lib/server/email";
import { CONSENT_VERSIONS } from "@/lib/server/consent";

export const runtime = "nodejs";

export const POST = formHandler(applicationSchema, { name: "apply" }, async (d, ctx) => {
  const ref = referenceId("AP");
  await insertRow("loan_applications", {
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
    housing_status: d.housingStatus,
    monthly_housing_payment: d.monthlyHousingPayment,
    years_at_address: d.yearsAtAddress,
    dob_enc: encrypt(d.dob),
    ssn_enc: encrypt(d.ssn),
    ssn_last4: last4(d.ssn),
    ssn_hash: blindIndex(d.ssn),
    loan_purpose: d.loanPurpose,
    loan_amount: d.loanAmount,
    employment_status: d.employmentStatus,
    employer_name: d.employerName || null,
    job_title: d.jobTitle || null,
    annual_income: d.annualIncome,
    pay_frequency: d.payFrequency,
    military_status: d.militaryStatus,
    signature_name: d.signature,
    signed_at: new Date().toISOString(),
    consent_terms_version: CONSENT_VERSIONS.terms,
    consent_esign_version: CONSENT_VERSIONS.esign,
    consent_credit_version: CONSENT_VERSIONS.credit,
    consent_contact_version: d.consentContact ? CONSENT_VERSIONS.tcpa : null,
    ip_enc: encrypt(ctx.ip),
    user_agent: ctx.userAgent,
  });
  await Promise.allSettled([
    sendReceipt({ to: d.email, firstName: d.firstName, referenceId: ref, kind: "loan application" }),
    notifyInternal("loan application", ref),
  ]);
  return { referenceId: ref };
});
