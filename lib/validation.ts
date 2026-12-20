import { z } from "zod";

/** Shared validation schemas — used by the browser forms AND re-run on the server. */

export const US_STATES = [
  ["AL","Alabama"],["AK","Alaska"],["AZ","Arizona"],["AR","Arkansas"],["CA","California"],
  ["CO","Colorado"],["CT","Connecticut"],["DE","Delaware"],["DC","District of Columbia"],
  ["FL","Florida"],["GA","Georgia"],["HI","Hawaii"],["ID","Idaho"],["IL","Illinois"],
  ["IN","Indiana"],["IA","Iowa"],["KS","Kansas"],["KY","Kentucky"],["LA","Louisiana"],
  ["ME","Maine"],["MD","Maryland"],["MA","Massachusetts"],["MI","Michigan"],["MN","Minnesota"],
  ["MS","Mississippi"],["MO","Missouri"],["MT","Montana"],["NE","Nebraska"],["NV","Nevada"],
  ["NH","New Hampshire"],["NJ","New Jersey"],["NM","New Mexico"],["NY","New York"],
  ["NC","North Carolina"],["ND","North Dakota"],["OH","Ohio"],["OK","Oklahoma"],["OR","Oregon"],
  ["PA","Pennsylvania"],["RI","Rhode Island"],["SC","South Carolina"],["SD","South Dakota"],
  ["TN","Tennessee"],["TX","Texas"],["UT","Utah"],["VT","Vermont"],["VA","Virginia"],
  ["WA","Washington"],["WV","West Virginia"],["WI","Wisconsin"],["WY","Wyoming"],
] as const;
const stateCodes = US_STATES.map(([c]) => c) as unknown as [string, ...string[]];

export const LOAN_PURPOSES = [
  ["personal", "Personal expense"],
  ["debt_consolidation", "Debt consolidation"],
  ["auto", "Auto financing"],
  ["business", "Business funding"],
  ["home_improvement", "Home improvement"],
  ["medical", "Medical expense"],
  ["other", "Other"],
] as const;
const purposeCodes = LOAN_PURPOSES.map(([c]) => c) as unknown as [string, ...string[]];

export const EMPLOYMENT = [
  ["employed_full", "Employed full-time"],
  ["employed_part", "Employed part-time"],
  ["self_employed", "Self-employed"],
  ["retired", "Retired"],
  ["military", "Active military"],
  ["unemployed", "Not currently employed"],
  ["other", "Other"],
] as const;
const employmentCodes = EMPLOYMENT.map(([c]) => c) as unknown as [string, ...string[]];

export const HOUSING = [
  ["rent", "Rent"],
  ["own", "Own"],
  ["mortgage", "Own with mortgage"],
  ["family", "Live with family"],
  ["other", "Other"],
] as const;
const housingCodes = HOUSING.map(([c]) => c) as unknown as [string, ...string[]];

const digits = (s: string) => s.replace(/\D/g, "");
const trimmed = (max: number) => z.string().trim().max(max);

const name = trimmed(60)
  .min(1, "Required")
  .regex(/^[\p{L}][\p{L}' .-]*$/u, "Use letters only");

const email = z.string().trim().toLowerCase().max(254).email("Enter a valid email address");

/** US phone: 10 digits, valid NANP area/exchange (no leading 0/1). */
const phone = z
  .string()
  .transform(digits)
  .transform((d) => (d.length === 11 && d.startsWith("1") ? d.slice(1) : d))
  .refine((d) => /^[2-9]\d{2}[2-9]\d{6}$/.test(d), "Enter a valid 10-digit US phone number");

const zip = z
  .string()
  .trim()
  .regex(/^\d{5}(-\d{4})?$/, "Enter a valid ZIP code");

/** Must be 18+ and a real date not in the distant past. */
const dob = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter your date of birth")
  .refine((v) => {
    const d = new Date(v + "T00:00:00Z");
    if (Number.isNaN(d.getTime())) return false;
    const now = new Date();
    const age =
      now.getUTCFullYear() - d.getUTCFullYear() -
      (now.getUTCMonth() < d.getUTCMonth() ||
      (now.getUTCMonth() === d.getUTCMonth() && now.getUTCDate() < d.getUTCDate()) ? 1 : 0);
    return age >= 18 && age <= 120;
  }, "You must be at least 18 years old");

/** SSN with SSA structural rules (no 000/666/9xx area, no 00 group, no 0000 serial). */
const ssn = z
  .string()
  .transform(digits)
  .refine(
    (d) =>
      /^\d{9}$/.test(d) &&
      !/^(000|666|9\d\d)/.test(d) &&
      d.slice(3, 5) !== "00" &&
      d.slice(5) !== "0000",
    "Enter a valid 9-digit Social Security number",
  );

const money = (min: number, max: number, label: string) =>
  z.coerce
    .number({ message: `Enter ${label}` })
    .int("Whole dollars only")
    .min(min, `Minimum is $${min.toLocaleString()}`)
    .max(max, `Maximum is $${max.toLocaleString()}`);

const mustAccept = (msg: string) =>
  z.literal(true, { message: msg });

/** Honeypot: real users never see or fill this field. */
const honeypot = z.string().max(0).optional().or(z.literal(""));

const address = {
  street: trimmed(120).min(3, "Enter your street address"),
  unit: trimmed(30).optional().or(z.literal("")),
  city: trimmed(60).min(2, "Enter your city"),
  state: z.enum(stateCodes, { message: "Select your state" }),
  zip,
};

const identity = {
  firstName: name,
  lastName: name,
  email,
  phone,
  dob,
  ssn,
};

const consentCore = {
  consentTerms: mustAccept("You must agree to the Terms of Use and Privacy Policy"),
  consentEsign: mustAccept("You must consent to electronic records and signatures"),
  consentCredit: mustAccept("Authorization is required to review your credit information"),
  consentContact: z.boolean().optional(), // TCPA — optional, never a condition of service
};

/* ───────────────────────── Get Pre-Qualified ───────────────────────── */
export const prequalSchema = z.object({
  ...identity,
  ...address,
  loanPurpose: z.enum(purposeCodes, { message: "Select a purpose" }),
  loanAmount: money(500, 100000, "an amount"),
  annualIncome: money(0, 10_000_000, "your annual income"),
  employmentStatus: z.enum(employmentCodes, { message: "Select employment status" }),
  ...consentCore,
  website: honeypot,
});
export type PrequalInput = z.input<typeof prequalSchema>;

/* ───────────────────────── Full Application ───────────────────────── */
export const applicationSchema = z.object({
  ...identity,
  ...address,
  housingStatus: z.enum(housingCodes, { message: "Select housing status" }),
  monthlyHousingPayment: money(0, 100000, "your monthly payment"),
  yearsAtAddress: z.coerce.number().int().min(0).max(80),
  loanPurpose: z.enum(purposeCodes, { message: "Select a purpose" }),
  loanAmount: money(500, 100000, "an amount"),
  employmentStatus: z.enum(employmentCodes, { message: "Select employment status" }),
  employerName: trimmed(100).optional().or(z.literal("")),
  jobTitle: trimmed(80).optional().or(z.literal("")),
  annualIncome: money(0, 10_000_000, "your annual income"),
  payFrequency: z.enum(["weekly", "biweekly", "semimonthly", "monthly", "other"], {
    message: "Select pay frequency",
  }),
  militaryStatus: z.enum(["no", "yes", "dependent"], {
    message: "Please answer the Military Lending Act question",
  }),
  ...consentCore,
  signature: trimmed(120).min(3, "Type your full legal name to sign"),
  website: honeypot,
}).refine(
  (v) => v.signature.toLowerCase().replace(/\s+/g, " ") ===
    `${v.firstName} ${v.lastName}`.toLowerCase().replace(/\s+/g, " "),
  { path: ["signature"], message: "Signature must match your first and last name" },
);
export type ApplicationInput = z.input<typeof applicationSchema>;

/* ───────────────────────── Bank Authorization ───────────────────────── */

/** ABA routing-number checksum (3-7-1 weighting). */
export function isValidRouting(r: string) {
  if (!/^\d{9}$/.test(r)) return false;
  const n = r.split("").map(Number);
  const sum = 3 * (n[0] + n[3] + n[6]) + 7 * (n[1] + n[4] + n[7]) + (n[2] + n[5] + n[8]);
  return sum % 10 === 0 && !/^0{9}$/.test(r);
}

export const bankAuthSchema = z
  .object({
    referenceId: trimmed(40).optional().or(z.literal("")),
    firstName: name,
    lastName: name,
    email,
    phone,
    accountHolder: trimmed(120).min(3, "Enter the name on the account"),
    bankName: trimmed(100).min(2, "Enter your bank's name"),
    accountType: z.enum(["checking", "savings"], { message: "Select account type" }),
    routingNumber: z
      .string()
      .transform(digits)
      .refine(isValidRouting, "Enter a valid 9-digit ABA routing number"),
    accountNumber: z
      .string()
      .transform(digits)
      .refine((d) => /^\d{4,17}$/.test(d), "Enter a valid account number (4–17 digits)"),
    accountNumberConfirm: z.string().transform(digits),
    consentAch: mustAccept("ACH authorization is required to continue"),
    consentEsign: mustAccept("You must consent to electronic records and signatures"),
    consentTerms: mustAccept("You must agree to the Terms of Use and Privacy Policy"),
    signature: trimmed(120).min(3, "Type your full legal name to sign"),
    website: honeypot,
  })
  .refine((v) => v.accountNumber === v.accountNumberConfirm, {
    path: ["accountNumberConfirm"],
    message: "Account numbers do not match",
  })
  .refine(
    (v) => v.signature.toLowerCase().replace(/\s+/g, " ") ===
      `${v.firstName} ${v.lastName}`.toLowerCase().replace(/\s+/g, " "),
    { path: ["signature"], message: "Signature must match your first and last name" },
  );
export type BankAuthInput = z.input<typeof bankAuthSchema>;

/* ───────────────────────── Contact ───────────────────────── */
export const contactSchema = z.object({
  name: trimmed(120).min(2, "Enter your name"),
  email,
  phone: z.string().optional().or(z.literal("")),
  topic: z.enum(["general", "application", "privacy", "complaint", "other"]),
  message: trimmed(2000).min(10, "Please add a few more details"),
  consentTerms: mustAccept("Please acknowledge the Privacy Policy"),
  website: honeypot,
});
export type ContactInput = z.input<typeof contactSchema>;

/** Flatten zod issues into a { field: message } map for the UI. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "_form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
