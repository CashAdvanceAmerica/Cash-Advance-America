import { applicationSchema } from "@/lib/validation";
import { formHandler, referenceId } from "@/lib/server/handler";
import { encrypt, blindIndex, last4 } from "@/lib/server/crypto";
import { insertRow, updateRow } from "@/lib/server/db";
import { checkCredit } from "@/lib/server/credit";
import { sendReceipt, notifyInternal } from "@/lib/server/email";
import { CONSENT_VERSIONS } from "@/lib/server/consent";

export const runtime = "nodejs";

const TABLE = "loan_applications";

export const POST = formHandler(
  applicationSchema,
  { name: "apply", preview: async (d) => ({ credit: await checkCredit(d) }) },
  async (d, ctx) => {
  const ref = referenceId("AP");
  const row = await insertRow(TABLE, {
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
  const credit = await checkCredit(d);
  await updateRow(TABLE, row.id, {
    credit_status: credit.status,
    credit_score: credit.score ?? null,
    credit_band: credit.band ?? null,
    credit_model: credit.model ?? null,
    credit_checked_at: credit.status === "completed" ? new Date().toISOString() : null,
  });
  await Promise.allSettled([
    sendReceipt({ to: d.email, firstName: d.firstName, referenceId: ref, kind: "loan application" }),
    notifyInternal("loan application", ref),
  ]);
  return { referenceId: ref, result: { credit } };
});
