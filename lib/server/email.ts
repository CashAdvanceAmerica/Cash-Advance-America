import "server-only";
import { site } from "@/lib/site";

/**
 * Transactional email via Resend's REST API.
 * Emails NEVER contain SSNs, dates of birth, account or routing numbers —
 * only a first name and a reference ID.
 */
async function send(to: string, subject: string, html: string, text: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { skipped: true };
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM ?? `Patriot Finance <${site.email.noreply}>`,
      to: [to],
      reply_to: site.email.contact,
      subject,
      html,
      text,
    }),
  });
  if (!res.ok) throw new Error(`Email send failed: ${res.status}`);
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
This message was sent by ${site.name} (${site.url}). We will never ask for your online banking password or a full Social Security number by email, text or phone.
Questions? ${site.email.contact}</td></tr></table></td></tr></table></body></html>`;
}

export async function sendReceipt(opts: { to: string; firstName: string; referenceId: string; kind: string }) {
  const first = esc(opts.firstName);
  const subject = `We received your ${opts.kind} — Ref ${opts.referenceId}`;
  const text = `Hi ${opts.firstName},\n\nThank you for submitting your ${opts.kind}. After verification of your details, a member of our team will get back to you within the next ${site.responseWindowHours} hours.\n\nReference: ${opts.referenceId}\n\nSubmitting a request does not guarantee approval.\n\n${site.name}`;
  const html = layout(
    `<p>Hi ${first},</p><p>Thank you for submitting your ${esc(opts.kind)}. After verification of your details, a member of our team will get back to you within the next <strong>${site.responseWindowHours} hours</strong>.</p>
<p style="background:#E9EDF5;padding:12px 16px;border-radius:8px">Reference ID: <strong>${esc(opts.referenceId)}</strong></p>
<p style="font-size:13px;color:#4a5875">Submitting a request does not guarantee approval. Available options depend on verification and eligibility.</p>`,
  );
  return send(opts.to, subject, html, text);
}

export async function notifyInternal(kind: string, referenceId: string) {
  const to = process.env.EMAIL_INTERNAL_TO;
  if (!to) return { skipped: true };
  const text = `New ${kind} received. Reference ${referenceId}. Review it in the secure dashboard — no personal data is included in this email.`;
  return send(to, `New ${kind}: ${referenceId}`, layout(`<p>${esc(text)}</p>`), text);
}
