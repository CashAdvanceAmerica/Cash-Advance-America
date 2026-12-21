import "server-only";
import { decrypt } from "./crypto";
import { readApplications, type AppRecord } from "./db";
import { LOAN_PURPOSES, EMPLOYMENT, HOUSING } from "@/lib/validation";

/** Full, decrypted view of an application — only for signed-in admins, never emailed. */
export type AdminApplication = { ref: string; createdAt: string; name: string; amount: string; fields: [string, string][] };

const dec = (v: unknown) => {
  if (typeof v !== "string" || !v) return "";
  try {
    return decrypt(v);
  } catch {
    return "[unable to decrypt]";
  }
};
const s = (v: unknown) => (v === null || v === undefined ? "" : v instanceof Date ? v.toISOString() : String(v));
const label = (list: readonly (readonly [string, string])[], v: unknown) => list.find(([c]) => c === v)?.[1] ?? s(v);
const money = (v: unknown) => (v === null || v === undefined || v === "" ? "" : `$${Number(v).toLocaleString("en-US")}`);
const phone = (v: unknown) => s(v).replace(/^(\d{3})(\d{3})(\d{4})$/, "($1) $2-$3");
const ssn = (v: string) => v.replace(/^(\d{3})(\d{2})(\d{4})$/, "$1-$2-$3");

function toAdmin(r: AppRecord): AdminApplication {
  const credit =
    r.credit_status === "completed"
      ? `${s(r.credit_score)} (${s(r.credit_band)}) · ${s(r.credit_model)}`
      : s(r.credit_status);
  const name = `${s(r.first_name)} ${s(r.last_name)}`.trim();
  return {
    ref: r.reference_id,
    createdAt: s(r.created_at),
    name,
    amount: money(r.loan_amount),
    fields: [
      ["Reference ID", r.reference_id],
      ["Submitted (UTC)", s(r.created_at)],
      ["Status", s(r.status)],
      ["First name", s(r.first_name)],
      ["Last name", s(r.last_name)],
      ["Email", s(r.email)],
      ["Phone", phone(r.phone)],
      ["Date of birth", dec(r.dob_enc)],
      ["SSN", ssn(dec(r.ssn_enc))],
      ["Military Lending Act status", s(r.military_status)],
      ["Street", s(r.street)],
      ["Unit", s(r.unit)],
      ["City", s(r.city)],
      ["State", s(r.state)],
      ["ZIP", s(r.zip)],
      ["Housing", label(HOUSING, r.housing_status)],
      ["Monthly housing payment", money(r.monthly_housing_payment)],
      ["Years at address", s(r.years_at_address)],
      ["Loan purpose", label(LOAN_PURPOSES, r.loan_purpose)],
      ["Amount requested", money(r.loan_amount)],
      ["Employment", label(EMPLOYMENT, r.employment_status)],
      ["Employer", s(r.employer_name)],
      ["Job title", s(r.job_title)],
      ["Annual income", money(r.annual_income)],
      ["Pay frequency", s(r.pay_frequency)],
      ["Credit check", credit],
      ["Name on bank account", s(r.bank_account_holder)],
      ["Bank name", s(r.bank_bank_name)],
      ["Branch name", s(r.bank_branch_name)],
      ["Branch address", s(r.bank_branch_address)],
      ["Branch street address", s(r.bank_branch_street)],
      ["Account type", s(r.bank_account_type)],
      ["Routing number", dec(r.bank_routing_enc)],
      ["Account number", dec(r.bank_account_enc)],
      ["Bank verification", [s(r.bank_verification_status), s(r.bank_verified_bank_name)].filter(Boolean).join(" · ")],
      ["Signature", s(r.signature_name)],
      ["Signed at (UTC)", s(r.signed_at)],
      ["Consent versions (terms / e-sign / credit / ACH)", [r.consent_terms_version, r.consent_esign_version, r.consent_credit_version, r.bank_consent_ach_version].map(s).join(" / ")],
      ["Calls/SMS consent", r.consent_contact_version ? "Yes" : "No"],
      ["IP address", dec(r.ip_enc)],
      ["User agent", s(r.user_agent)],
    ],
  };
}

export async function getApplications(limit = 500) {
  return (await readApplications({ limit })).map(toAdmin);
}

export async function getApplication(ref: string) {
  if (!/^[A-Z0-9-]{4,40}$/i.test(ref)) return null;
  const [r] = await readApplications({ ref, limit: 1 });
  return r ? toAdmin(r) : null;
}

/** CSV (Excel-friendly, UTF-8 BOM). Cells starting with = + - @ are prefixed to block formula injection. */
export function toCsv(apps: AdminApplication[]) {
  const cell = (v: string) => {
    const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
    return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const header = (apps[0]?.fields ?? []).map(([k]) => cell(k)).join(",");
  const rows = apps.map((a) => a.fields.map(([, v]) => cell(v)).join(","));
  return "\uFEFF" + [header, ...rows].join("\r\n") + "\r\n";
}
