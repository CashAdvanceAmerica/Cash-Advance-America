import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { ADMIN_COOKIE, sessionValid } from "@/lib/server/admin";
import { sendManual } from "@/lib/server/email";
import { APPLICATION_STATUSES, setApplicationStatus } from "@/lib/server/db";
import { rateLimit } from "@/lib/server/rate-limit";
import { hasUnfilled, templateByKey } from "@/lib/email-templates";

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

const schema = z.object({
  to: z.string().trim().toLowerCase().email("Enter a valid recipient email").max(254),
  subject: z.string().trim().min(3, "Add a subject").max(200),
  body: z.string().trim().min(10, "Write a message").max(10000),
  template: z.string().max(40).optional(),
  ref: z.string().regex(/^[A-Z0-9-]{4,40}$/i).optional().or(z.literal("")),
  status: z.enum(APPLICATION_STATUSES).optional().or(z.literal("")),
});

/** Looks like an SSN, or a long digit run such as a bank account / routing number. */
const SENSITIVE = /\b\d{3}-\d{2}-\d{4}\b|\d{8,}/;

/** Manual email from the admin portal (admin session required). */
export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  try {
    if (!origin || new URL(origin).host !== req.headers.get("host")) return json({ error: "Invalid request origin." }, 403);
  } catch {
    return json({ error: "Invalid request origin." }, 403);
  }
  if (!sessionValid(req.cookies.get(ADMIN_COOKIE)?.value)) return json({ error: "Your session has expired. Please sign in again." }, 401);
  if (!rateLimit("admin-email", 60, 10 * 60 * 1000).ok) return json({ error: "Too many emails in a short time. Please wait a few minutes." }, 429);

  let parsed;
  try {
    parsed = schema.safeParse(await req.json());
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  if (!parsed.success) return json({ error: parsed.error.issues[0]?.message ?? "Please check the form." }, 400);
  const d = parsed.data;

  if (hasUnfilled(d.subject) || hasUnfilled(d.body)) {
    return json({ error: "Please replace the parts in [[double brackets]] before sending." }, 400);
  }
  if (/\{\{\w+\}\}/.test(d.subject + d.body)) {
    return json({ error: "The message still contains a {{placeholder}}. Please replace it." }, 400);
  }
  if (SENSITIVE.test(d.subject) || SENSITIVE.test(d.body)) {
    return json(
      { error: "This message looks like it contains an SSN or a bank/account number. Sensitive numbers must never be sent by email." },
      400,
    );
  }

  const template = d.template && templateByKey(d.template) ? d.template : "custom";
  try {
    const r = await sendManual({ to: d.to, subject: d.subject, body: d.body, referenceId: d.ref || undefined, template });
    if (r.skipped) return json({ error: "Email sending is not configured (RESEND_API_KEY is missing)." }, 503);
  } catch {
    return json({ error: "The email could not be sent. Please try again; details are in the server logs." }, 502);
  }

  let statusUpdated = false;
  if (d.ref && d.status) {
    try {
      await setApplicationStatus(d.ref, d.status);
      statusUpdated = true;
    } catch (e) {
      console.error("[admin] status update failed:", (e as Error).message);
    }
  }
  console.info(`[admin] manual email sent (template: ${template}${statusUpdated ? `, status → ${d.status}` : ""})`);
  return json({ ok: true, statusUpdated });
}
