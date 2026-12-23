import "server-only";
import { site } from "@/lib/site";
import { dbConfigured, insertRow } from "./db";

/**
 * Transactional email via Resend's REST API (HTTPS — works on hosts that block SMTP).
 *
 *  - Applicant receipt: from contact@cashadvanceamerica.site to the person who submitted.
 *  - Team notification: to contact@cashadvanceamerica.site (EMAIL_INTERNAL_TO), with
 *    Reply-To set to the applicant so the team can answer directly.
 *
 * Emails NEVER contain SSNs, dates of birth, or full account/routing numbers —
 * only contact details, the request summary and last-4 digits.
 */
type SendOpts = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  from?: string;
  /** Files attached to the email (base64 content). */
  attachments?: Attachment[];
  /** Recorded in the email_log table. */
  log?: { kind: "auto" | "manual"; template?: string; referenceId?: string };
};

export type Attachment = { filename: string; content: string; size: number };

const defaultFrom = () => process.env.EMAIL_FROM ?? `${site.name} <${site.email.noreply}>`;

async function record(o: SendOpts, from: string, status: "sent" | "failed" | "skipped", providerId?: string, error?: string) {
  if (!dbConfigured()) return;
  try {
    await insertRow("email_log", {
      reference_id: o.log?.referenceId ?? null,
      kind: o.log?.kind ?? "auto",
      template: o.log?.template ?? null,
      from_email: from.slice(0, 200),
      to_email: o.to.slice(0, 254),
      subject: o.subject.slice(0, 200),
      body_text: o.text.slice(0, 20000),
      status,
      provider_id: providerId ?? null,
      error: error?.slice(0, 300) ?? null,
      // Names and sizes only — never file contents.
      attachments: o.attachments?.length
        ? JSON.stringify(o.attachments.map((a) => ({ name: a.filename, size: a.size })))
        : null,
    });
  } catch (e) {
    console.error("[email] could not record email log:", (e as Error).message);
  }
}

async function send(o: SendOpts) {
  const { to, subject, html, text, replyTo } = o;
  const from = o.from ?? defaultFrom();
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn(`[email] RESEND_API_KEY not set — skipped "${subject.split(" — ")[0]}"`);
    await record(o, from, "skipped", undefined, "Email sending is not configured");
    return { skipped: true };
  }
  // RESEND_API_BASE is only overridden in local tests.
  const res = await fetch(`${process.env.RESEND_API_BASE ?? "https://api.resend.com"}/emails`, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: replyTo ?? site.email.contact,
      subject,
      html,
      text,
      ...(o.attachments?.length
        ? { attachments: o.attachments.map((a) => ({ filename: a.filename, content: a.content })) }
        : {}),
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
    await record(o, from, "failed", undefined, `HTTP ${res.status} ${reason}`);
    throw new Error(`Email send failed: ${res.status}`);
  }
  let id: string | undefined;
  try {
    id = ((await res.json()) as { id?: string }).id;
  } catch {}
  await record(o, from, "sent", id);
  return { skipped: false, id };
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout(body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f4f6fb;font-family:Arial,Helvetica,sans-serif;color:#0a1a40">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 12px">
<table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden">
<tr><td align="center" bgcolor="#0a1a40" style="background:#0a1a40;padding:18px 20px;border-bottom:4px solid #c8102e"><a href="${site.url}" style="text-decoration:none;color:#ffffff"><img src="${site.url}/brand/logo-email.png" width="336" height="90" alt="CASH ADVANCE AMERICA" style="display:block;border:0;max-width:100%;height:auto;font-family:Arial,Helvetica,sans-serif;font-size:22px;font-weight:bold;letter-spacing:1px;color:#ffffff"></a></td></tr>
<tr><td style="padding:28px;font-size:15px;line-height:1.6">${body}</td></tr>
<tr><td style="padding:18px 28px;background:#E9EDF5;font-size:12px;color:#4a5875">
<strong style="color:#c8102e">${esc(site.tagline)}</strong><br>
<a href="${site.url}/apply" style="color:#c8102e;font-weight:600;text-decoration:none">Apply &amp; check your credit →</a><br>
This message was sent by ${site.name} (${site.url}). Our process abides by applicable US federal and state laws.
Questions? ${site.email.contact} · WhatsApp ${site.whatsapp.display}${site.address ? `<br>${esc(site.address)}` : ""}
<br><span style="color:#6b7894">🔒 TLS &amp; AES-256 encrypted · GLBA · FCRA · ECOA · E-SIGN · Nacha</span></td></tr></table></td></tr></table></body></html>`;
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

/** Confirmation to the person who submitted, from contact@ (replies welcome). */
export async function sendReceipt(opts: { to: string; firstName: string; referenceId: string; kind: string }) {
  const first = esc(opts.firstName);
  const subject = `We received your ${opts.kind} — Ref ${opts.referenceId}`;
  const text = `Hi ${opts.firstName},\n\nThank you for submitting your ${opts.kind}. After verification of your details, a member of our team will get back to you within the next ${site.responseWindowHours} hours.\n\nReference: ${opts.referenceId}\n\nSubmitting a request does not guarantee approval.\n\nYou can reply directly to this email, or reach us at ${site.email.contact} or on WhatsApp ${site.whatsapp.display}.\n\n${site.name}`;
  const html = layout(
    `<p>Hi ${first},</p><p>Thank you for submitting your ${esc(opts.kind)}. After verification of your details, a member of our team will get back to you within the next <strong>${site.responseWindowHours} hours</strong>.</p>
<p style="background:#E9EDF5;padding:12px 16px;border-radius:8px">Reference ID: <strong>${esc(opts.referenceId)}</strong></p>
<p style="font-size:13px;color:#4a5875">Submitting a request does not guarantee approval. Available options depend on verification and eligibility.</p>
<p style="font-size:13px;color:#4a5875">You can reply directly to this email, or reach us at <a href="mailto:${site.email.contact}">${site.email.contact}</a> or on <a href="${site.whatsapp.url}">WhatsApp ${site.whatsapp.display}</a>.</p>`,
  );
  return send({ to: opts.to, subject, html, text, log: { kind: "auto", template: "receipt", referenceId: opts.referenceId } });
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
    ? `<p><a href="${esc(opts.adminUrl)}" style="display:inline-block;background:#c8102e;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600">View full application</a></p>`
    : "";
  const text = `New ${opts.kind} received.\n\n${t.text}\n\n${opts.note ? opts.note + "\n\n" : ""}${opts.adminUrl ? `Full application: ${opts.adminUrl}\n` : ""}${footer}\nReply to this email to respond to the applicant.`;
  const html = layout(
    `<p><strong>New ${esc(opts.kind)} received.</strong></p>${t.html}${opts.note ? `<p style="white-space:pre-wrap;background:#E9EDF5;padding:12px 16px;border-radius:8px">${esc(opts.note)}</p>` : ""}
${link}<p style="font-size:12px;color:#4a5875">${footer} Reply to this email to respond to the applicant.</p>`,
  );
  const wa = sendWhatsApp(
    `New ${opts.kind} received.\n\n${t.text}\n\n${opts.note ? opts.note.slice(0, 500) + "\n\n" : ""}${opts.adminUrl ? `Full application: ${opts.adminUrl}` : ""}`.trim(),
  );
  const mail = send({
    to,
    subject: `New ${opts.kind} — ${opts.referenceId}`,
    html,
    text,
    replyTo: opts.replyTo,
    log: { kind: "auto", template: "team_notification", referenceId: opts.referenceId },
  });
  const [m] = await Promise.all([mail, wa]);
  return m;
}

/**
 * WhatsApp notification to the institution's number via the Meta WhatsApp Cloud API.
 * Needs WHATSAPP_TOKEN + WHATSAPP_PHONE_NUMBER_ID. Never throws; same non-sensitive summary as the team email.
 * Note: free-form text only delivers inside a 24h customer-service window; otherwise set
 * WHATSAPP_TEMPLATE (an approved template with one body variable).
 */
async function sendWhatsApp(text: string) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneId) {
    console.warn("[whatsapp] WHATSAPP_TOKEN / WHATSAPP_PHONE_NUMBER_ID not set — skipped");
    return;
  }
  const to = (process.env.WHATSAPP_NOTIFY_TO ?? site.whatsapp.number).replace(/\D/g, "");
  const tpl = process.env.WHATSAPP_TEMPLATE;
  const body = tpl
    ? {
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: tpl,
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG ?? "en_US" },
          components: [{ type: "body", parameters: [{ type: "text", text: text.replace(/\s*\n+\s*/g, " | ").slice(0, 1000) }] }],
        },
      }
    : { messaging_product: "whatsapp", to, type: "text", text: { body: text.slice(0, 4000) } };
  try {
    const res = await fetch(`${process.env.WHATSAPP_API_BASE ?? "https://graph.facebook.com/v21.0"}/${phoneId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      let reason = "";
      try {
        const b = (await res.json()) as { error?: { message?: string; code?: number } };
        reason = `${b.error?.code ?? ""} ${b.error?.message ?? ""}`.replace(/\+?\d{8,}/g, "[number]").slice(0, 300);
      } catch {}
      console.error(`[whatsapp] send failed: HTTP ${res.status} ${reason}`);
    }
  } catch (e) {
    console.error("[whatsapp] send failed:", (e as Error).message);
  }
}

/** Plain text → simple, safe HTML paragraphs (escaped; URLs and emails linked). */
function textToHtml(text: string) {
  const linkify = (h: string) =>
    h
      .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:#14356e">$1</a>')
      .replace(/(^|[\s(])([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g, '$1<a href="mailto:$2" style="color:#14356e">$2</a>');
  return text
    .trim()
    .split(/\n{2,}/)
    .map((para) => `<p style="margin:0 0 14px">${linkify(esc(para)).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

/**
 * Manual email written by the Cash Advance America team in the admin portal.
 * Sent from contact@ so replies land in the team inbox.
 */
export async function sendManual(opts: {
  to: string;
  subject: string;
  body: string;
  referenceId?: string;
  template?: string;
  attachments?: Attachment[];
}) {
  const from = process.env.EMAIL_MANUAL_FROM ?? `${site.name} <${site.email.contact}>`;
  const ref = opts.referenceId
    ? `<p style="background:#E9EDF5;padding:10px 16px;border-radius:8px;font-size:13px;margin:18px 0 0">Reference ID: <strong>${esc(opts.referenceId)}</strong></p>`
    : "";
  const html = layout(`${textToHtml(opts.body)}${ref}`);
  const text = `${opts.body.trim()}${opts.referenceId ? `\n\nReference ID: ${opts.referenceId}` : ""}\n\n—\n${site.name} · ${site.url}${site.address ? `\n${site.address}` : ""}`;
  return send({
    to: opts.to,
    subject: opts.subject,
    html,
    text,
    from,
    replyTo: site.email.contact,
    attachments: opts.attachments,
    log: { kind: "manual", template: opts.template, referenceId: opts.referenceId },
  });
}
