import "server-only";
import { site } from "@/lib/site";

/**
 * Transactional email via Resend's REST API (HTTPS — works on hosts that block SMTP).
 *
 *  - Applicant receipt: from noreply@patriotfinance.site to the person who submitted.
 *  - Team notification: to contact@patriotfinance.site (EMAIL_INTERNAL_TO), with
 *    Reply-To set to the applicant so the team can answer directly.
 *
 * Emails NEVER contain SSNs, dates of birth, or full account/routing numbers —
 * only contact details, the request summary and last-4 digits.
 */
type SendOpts = { to: string; subject: string; html: string; text: string; replyTo?: string };

async function send({ to, subject, html, text, replyTo }: SendOpts) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn(`[email] RESEND_API_KEY not set — skipped "${subject.split(" — ")[0]}"`);
    return { skipped: true };
  }
  // RESEND_API_BASE is only overridden in local tests.
  const res = await fetch(`${process.env.RESEND_API_BASE ?? "https://api.resend.com"}/emails`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? `${site.name} <${site.email.noreply}>`,
      to: [to],
      reply_to: replyTo ?? site.email.contact,
      subject,
      html,
      text,
    }),
  });
  if (!res.ok) {
    // Log status and Resend's error reason only — never the payload. Email addresses are redacted.
    let reason = "";
    try {
      const body = (await res.json()) as { name?: string; message?: string };
      reason = `${body.name ?? ""}: ${body.message ?? ""}`.replace(/[^\s@]+@[^\s@]+/g, "[redacted]").slice(0, 300);
    } catch {}
    console.error(`[email] send failed: HTTP ${res.status} ${reason}`);
    throw new Error(`Email send failed: ${res.status}`);
  }
  return { skipped: false };
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout(body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f4f6fb;font-family:Arial,Helvetica,sans-serif;color:#07152F">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 12px">
<table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden">
<tr><td style="background:#07152F;padding:22px 28px;color:#fff;font-size:20px;font-weight:bold;letter-spacing:1px">PATRIOT <span style="color:#D9B56D">FINANCE</span></td></tr>
<tr><td style="padding:28px;font-size:15px;line-height:1.6">${body}</td></tr>
<tr><td style="padding:18px 28px;background:#E9EDF5;font-size:12px;color:#4a5875">
This message was sent by ${site.name} (${site.url}). Our process abides by applicable US federal and state laws.
Questions? ${site.email.contact} · WhatsApp ${site.whatsapp.display}</td></tr></table></td></tr></table></body></html>`;
}

function table(rows: [string, string | number | null | undefined][]) {
  const r = rows.filter(([, v]) => v !== null && v !== undefined && v !== "");
  return {
    html: `<table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:14px">${r
      .map(([k, v]) => `<tr><td style="padding:6px 10px;border-bottom:1px solid #E9EDF5;color:#4a5875;white-space:nowrap">${esc(k)}</td><td style="padding:6px 10px;border-bottom:1px solid #E9EDF5">${esc(String(v))}</td></tr>`)
      .join("")}</table>`,
    text: r.map(([k, v]) => `${k}: ${v}`).join("\n"),
  };
}

/** Confirmation to the person who submitted, from noreply@. */
export async function sendReceipt(opts: { to: string; firstName: string; referenceId: string; kind: string }) {
  const first = esc(opts.firstName);
  const subject = `We received your ${opts.kind} — Ref ${opts.referenceId}`;
  const text = `Hi ${opts.firstName},\n\nThank you for submitting your ${opts.kind}. After verification of your details, a member of our team will get back to you within the next ${site.responseWindowHours} hours.\n\nReference: ${opts.referenceId}\n\nSubmitting a request does not guarantee approval.\n\nThis is an automated message from ${site.email.noreply} — please don't reply. Questions? ${site.email.contact} or WhatsApp ${site.whatsapp.display}.\n\n${site.name}`;
  const html = layout(
    `<p>Hi ${first},</p><p>Thank you for submitting your ${esc(opts.kind)}. After verification of your details, a member of our team will get back to you within the next <strong>${site.responseWindowHours} hours</strong>.</p>
<p style="background:#E9EDF5;padding:12px 16px;border-radius:8px">Reference ID: <strong>${esc(opts.referenceId)}</strong></p>
<p style="font-size:13px;color:#4a5875">Submitting a request does not guarantee approval. Available options depend on verification and eligibility.</p>
<p style="font-size:13px;color:#4a5875">This is an automated message — please don't reply. Questions? Email <a href="mailto:${site.email.contact}">${site.email.contact}</a> or <a href="${site.whatsapp.url}">WhatsApp ${site.whatsapp.display}</a>.</p>`,
  );
  return send({ to: opts.to, subject, html, text });
}

/** Team notification to contact@ with a non-sensitive summary; Reply-To is the applicant. */
export async function notifyTeam(opts: {
  kind: string;
  referenceId: string;
  replyTo: string;
  rows: [string, string | number | null | undefined][];
  note?: string;
  /** Link to the full record in the password-protected admin area. */
  adminUrl?: string;
}) {
  const to = process.env.EMAIL_INTERNAL_TO || site.email.contact;
  const t = table([["Reference", opts.referenceId], ...opts.rows]);
  const footer = opts.adminUrl
    ? "SSN, date of birth and full bank numbers are never emailed. View them, or download the CSV, in the secure admin area (password required)."
    : "SSN, date of birth and full bank numbers are never emailed — they are stored encrypted.";
  const link = opts.adminUrl
    ? `<p><a href="${esc(opts.adminUrl)}" style="display:inline-block;background:#0B1B3F;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600">View full application</a></p>`
    : "";
  const text = `New ${opts.kind} received.\n\n${t.text}\n\n${opts.note ? opts.note + "\n\n" : ""}${opts.adminUrl ? `Full application: ${opts.adminUrl}\n` : ""}${footer}\nReply to this email to respond to the applicant.`;
  const html = layout(
    `<p><strong>New ${esc(opts.kind)} received.</strong></p>${t.html}${opts.note ? `<p style="white-space:pre-wrap;background:#E9EDF5;padding:12px 16px;border-radius:8px">${esc(opts.note)}</p>` : ""}
${link}<p style="font-size:12px;color:#4a5875">${footer} Reply to this email to respond to the applicant.</p>`,
  );
  return send({ to, subject: `New ${opts.kind} — ${opts.referenceId}`, html, text, replyTo: opts.replyTo });
}
