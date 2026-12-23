/**
 * Email templates the Cash Advance America team can send from the admin portal.
 * Placeholders in {{double braces}} are filled in automatically.
 * Parts in [[double brackets]] MUST be edited by staff — sending is blocked until they are.
 *
 * Templates never request SSNs, bank numbers or passwords by email.
 */
export type TemplateKey =
  | "received"
  | "documents_received"
  | "verifying"
  | "more_info"
  | "verified"
  | "approved"
  | "declined"
  | "completed"
  | "custom";

export type EmailTemplate = {
  key: TemplateKey;
  label: string;
  /** Suggested application status to set when this template is sent. */
  status?: "received" | "verifying" | "contacted" | "approved" | "declined" | "closed";
  subject: string;
  body: string;
};

const SIGN_OFF = `If you have any questions, simply reply to this email, call us at {{phone}} or message us on WhatsApp at {{whatsapp}}.

Thank you,
The Cash Advance America Team`;

const SECURITY = `For your security, please never send your Social Security number, bank account numbers or passwords by email, text or chat. Cash Advance America will never ask for your online-banking password.`;

export const EMAIL_TEMPLATES: EmailTemplate[] = [
  {
    key: "received",
    label: "Application received",
    status: "received",
    subject: "We've received your application — Ref {{reference}}",
    body: `Hi {{firstName}},

This is to confirm that the Cash Advance America team has received your application (reference {{reference}}).

We are now reviewing and verifying the details you provided. A member of our team will contact you within {{hours}} hours. You don't need to do anything right now.

${SECURITY}

${SIGN_OFF}`,
  },
  {
    key: "documents_received",
    label: "Information / documents received",
    status: "verifying",
    subject: "We've received your information — Ref {{reference}}",
    body: `Hi {{firstName}},

Thank you — we have received the information you sent us for your application (reference {{reference}}).

Our team is reviewing it now and will update you within {{hours}} hours. If anything else is needed, we will let you know.

${SIGN_OFF}`,
  },
  {
    key: "verifying",
    label: "Verification in progress",
    status: "verifying",
    subject: "Your application is being verified — Ref {{reference}}",
    body: `Hi {{firstName}},

A quick update: your application (reference {{reference}}) is now in verification. We are confirming your identity, address and bank details as authorized in your application.

We will be in touch within {{hours}} hours with the next steps.

${SIGN_OFF}`,
  },
  {
    key: "more_info",
    label: "Additional information needed",
    status: "contacted",
    subject: "Action needed: additional information — Ref {{reference}}",
    body: `Hi {{firstName}},

To continue reviewing your application (reference {{reference}}), we need the following:

[[List the information needed, e.g. "a recent pay stub" or "confirmation of your current address"]]

You can reply to this email with non-sensitive documents. ${SECURITY} If we need to confirm sensitive details, we will call you from {{phone}}.

${SIGN_OFF}`,
  },
  {
    key: "verified",
    label: "Details verified",
    status: "verifying",
    subject: "Your details have been verified — Ref {{reference}}",
    body: `Hi {{firstName}},

Good news — we have finished verifying the details in your application (reference {{reference}}).

A member of our team will contact you within {{hours}} hours to go over your options and the next steps.

${SIGN_OFF}`,
  },
  {
    key: "approved",
    label: "Eligible — next steps",
    status: "approved",
    subject: "Good news about your application — Ref {{reference}}",
    body: `Hi {{firstName}},

Good news — based on our review, your application (reference {{reference}}) is eligible to move forward.

[[Describe the next step, e.g. "A member of our team will call you on <date> to review the available options."]]

Any loan offer, including its rate, fees and terms, will be provided to you in writing with all required disclosures before you accept. You are under no obligation to accept any offer.

${SIGN_OFF}`,
  },
  {
    key: "declined",
    label: "Unable to proceed (adverse action)",
    status: "declined",
    subject: "An update on your application — Ref {{reference}}",
    body: `Hi {{firstName}},

Thank you for your application (reference {{reference}}). After careful review, we are unable to move forward with your request at this time.

You have the right to a statement of specific reasons why your application was not approved. To obtain the statement, please contact us at {{email}} within 60 days of the date of this notice. We will send you the statement of reasons within 30 days of receiving your request.

[[If a credit report was used in this decision, insert the name, address and toll-free phone number of the consumer reporting agency, and state that the agency did not make the decision and cannot explain why it was made, that you have the right to a free copy of your report from that agency within 60 days, and the right to dispute inaccurate information. If no credit report was used, delete this paragraph.]]

NOTICE: The federal Equal Credit Opportunity Act prohibits creditors from discriminating against credit applicants on the basis of race, color, religion, national origin, sex, marital status, age (provided the applicant has the capacity to contract); because all or part of the applicant's income derives from any public assistance program; or because the applicant has in good faith exercised any right under the Consumer Credit Protection Act. The federal agency that administers compliance with this law concerning this creditor is the Federal Trade Commission, Equal Credit Opportunity, Washington, DC 20580.

Thank you,
The Cash Advance America Team`,
  },
  {
    key: "completed",
    label: "Request completed",
    status: "closed",
    subject: "Your request is complete — Ref {{reference}}",
    body: `Hi {{firstName}},

This is to let you know that your request (reference {{reference}}) has been completed by the Cash Advance America team.

[[Optional: add a short summary of what was completed.]]

Thank you for choosing Cash Advance America. We're here if you need anything else.

${SIGN_OFF}`,
  },
  {
    key: "custom",
    label: "Blank (write your own)",
    subject: "",
    body: `Hi {{firstName}},



${SIGN_OFF}`,
  },
];

export const templateByKey = (key: string) => EMAIL_TEMPLATES.find((t) => t.key === key);

export type TemplateVars = {
  firstName?: string;
  fullName?: string;
  reference?: string;
  phone: string;
  whatsapp: string;
  email: string;
  hours: number | string;
};

/** Fill {{placeholders}}. Unknown placeholders are left as-is so staff can see them. */
export function fillTemplate(text: string, vars: TemplateVars) {
  const map: Record<string, string> = {
    firstName: vars.firstName || "there",
    fullName: vars.fullName || "",
    reference: vars.reference || "",
    phone: vars.phone,
    whatsapp: vars.whatsapp,
    email: vars.email,
    hours: String(vars.hours),
  };
  // Without a reference (e.g. a general enquiry), drop the reference phrases cleanly.
  const t = vars.reference
    ? text
    : text.replace(/\s*—\s*Ref \{\{reference\}\}/g, "").replace(/\s*\(reference \{\{reference\}\}\)/g, "");
  return t.replace(/\{\{(\w+)\}\}/g, (m, k: string) => (k in map ? map[k] : m));
}

/** True while required [[…]] parts are still in the text. */
export const hasUnfilled = (text: string) => /\[\[[\s\S]*?\]\]/.test(text);
