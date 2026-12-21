import { applicationSchema } from "@/lib/validation";
import { formHandler, referenceId } from "@/lib/server/handler";
import { encrypt, blindIndex, last4 } from "@/lib/server/crypto";
import { insertRow, updateRow } from "@/lib/server/db";
import { checkCredit } from "@/lib/server/credit";
import { verifyAccount } from "@/lib/server/bank-verify";
import { sendReceipt, notifyTeam } from "@/lib/server/email";
import { LOAN_PURPOSES, EMPLOYMENT } from "@/lib/validation";
import { CONSENT_VERSIONS } from "@/lib/server/consent";
import { site } from "@/lib/site";

export const runtime = "nodejs";

/**
 * Single application endpoint: stores the application and the bank
 * authorization (linked by reference), then runs the soft credit check and the
 * bank-account verification. Sensitive fields are AES-256-GCM encrypted.
 */
export const POST = formHandler(
  applicationSchema,
  {
    name: "apply",
    limit: 4,
    preview: async (d) => {
      const [credit, bank] = await Promise.all([checkCredit(d), verifyAccount(d)]);
      return { credit, bank };
    },
  },
  async (d, ctx) => {
    const ref = referenceId("AP");
    const signedAt = new Date().toISOString();
    const ipEnc = encrypt(ctx.ip);

    const app = await insertRow("loan_applications", {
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
      signed_at: signedAt,
      consent_terms_version: CONSENT_VERSIONS.terms,
      consent_esign_version: CONSENT_VERSIONS.esign,
      consent_credit_version: CONSENT_VERSIONS.credit,
      consent_contact_version: d.consentContact ? CONSENT_VERSIONS.tcpa : null,
      ip_enc: ipEnc,
      user_agent: ctx.userAgent,
    });

    const bankRow = await insertRow("bank_authorizations", {
      reference_id: referenceId("BA"),
      related_reference: ref,
      first_name: d.firstName,
      last_name: d.lastName,
      email: d.email,
      phone: d.phone,
      account_holder: d.accountHolder,
      bank_name: d.bankName,
      account_type: d.accountType,
      branch_name: d.branchName || null,
      branch_address: d.branchAddress || null,
      branch_street: d.branchStreet || null,
      routing_enc: encrypt(d.routingNumber),
      account_enc: encrypt(d.accountNumber),
      account_last4: last4(d.accountNumber),
      account_hash: blindIndex(`${d.routingNumber}:${d.accountNumber}`),
      signature_name: d.signature,
      signed_at: signedAt,
      consent_ach_version: CONSENT_VERSIONS.ach,
      consent_esign_version: CONSENT_VERSIONS.esign,
      consent_terms_version: CONSENT_VERSIONS.terms,
      ip_enc: ipEnc,
      user_agent: ctx.userAgent,
    });

    const [credit, bank] = await Promise.all([checkCredit(d), verifyAccount(d)]);
    await Promise.all([
      updateRow("loan_applications", app.id, {
        credit_status: credit.status,
        credit_score: credit.score ?? null,
        credit_band: credit.band ?? null,
        credit_model: credit.model ?? null,
        credit_checked_at: credit.status === "completed" ? new Date().toISOString() : null,
      }),
      updateRow("bank_authorizations", bankRow.id, {
        verification_status: bank.status,
        verification_method: bank.method ?? null,
        verified_bank_name: bank.bankName ?? null,
        verified_at: bank.status === "verified" ? new Date().toISOString() : null,
      }),
    ]);
    await Promise.allSettled([
      sendReceipt({ to: d.email, firstName: d.firstName, referenceId: ref, kind: "loan application" }),
      notifyTeam({
        kind: "loan application",
        referenceId: ref,
        replyTo: d.email,
        adminUrl: `${site.url}/admin/applications/${encodeURIComponent(ref)}`,
        rows: [
          ["Name", `${d.firstName} ${d.lastName}`],
          ["Email", d.email],
          ["Phone", d.phone.replace(/^(\d{3})(\d{3})(\d{4})$/, "($1) $2-$3")],
          ["Location", `${d.city}, ${d.state} ${d.zip}`],
          ["Loan purpose", LOAN_PURPOSES.find(([c]) => c === d.loanPurpose)?.[1] ?? d.loanPurpose],
          ["Amount requested", `$${d.loanAmount.toLocaleString("en-US")}`],
          ["Annual income", `$${d.annualIncome.toLocaleString("en-US")}`],
          ["Employment", EMPLOYMENT.find(([c]) => c === d.employmentStatus)?.[1] ?? d.employmentStatus],
          ["Credit check", credit.status === "completed" ? `${credit.score} (${credit.band})${credit.sandbox ? " — sandbox" : ""}` : "Pending"],
          ["Bank", d.bankName],
          ["Branch", [d.branchName, d.branchStreet, d.branchAddress].filter(Boolean).join(" · ")],
          ["Account", `${d.accountType} ••••${last4(d.accountNumber)}`],
          ["Bank verification", bank.status],
          ["SMS/call consent", d.consentContact ? "Yes" : "No"],
        ],
      }),
    ]);
    return { referenceId: ref, result: { credit, bank } };
  },
);
