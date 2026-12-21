import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { ADMIN_COOKIE, sessionValid } from "@/lib/server/admin";
import { sendManual, type Attachment } from "@/lib/server/email";
import { APPLICATION_STATUSES, setApplicationStatus } from "@/lib/server/db";
import { rateLimit } from "@/lib/server/rate-limit";
import { hasUnfilled, templateByKey } from "@/lib/email-templates";
import { ATTACHMENT_RULES } from "@/lib/attachments";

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

/** File signatures, so a renamed file can't pretend to be a PDF or image. */
const SIGNATURES: Record<string, (b: Uint8Array) => boolean> = {
  pdf: (b) => b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46, // %PDF
  png: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  jpg: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  gif: (b) => b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46,
  webp: (b) => b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45,
  zip: (b) => b[0] === 0x50 && b[1] === 0x4b, // docx / xlsx
  ole: (b) => b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0, // doc / xls
  txt: () => true,
};
const KIND: Record<string, keyof typeof SIGNATURES> = {
  pdf: "pdf", png: "png", jpg: "jpg", jpeg: "jpg", gif: "gif", webp: "webp",
  docx: "zip", xlsx: "zip", doc: "ole", xls: "ole", txt: "txt",
};

const safeName = (n: string) =>
  n.replace(/[/\\]/g, "_").replace(/[^\w.\- ()]/g, "_").replace(/\s+/g, " ").trim().slice(-100) || "attachment";

async function readAttachments(files: File[]): Promise<{ ok: true; list: Attachment[] } | { ok: false; error: string }> {
  if (files.length > ATTACHMENT_RULES.maxFiles) return { ok: false, error: `Attach up to ${ATTACHMENT_RULES.maxFiles} files.` };
  let total = 0;
  const list: Attachment[] = [];
  for (const f of files) {
    const name = safeName(f.name);
    const ext = name.split(".").pop()?.toLowerCase() ?? "";
    if (ext === "csv") {
      return { ok: false, error: `"${name}": CSV files can't be emailed — exported CSVs contain full SSNs and bank numbers.` };
    }
    const kind = KIND[ext];
    if (!kind) return { ok: false, error: `"${name}": this file type isn't allowed. Allowed: ${ATTACHMENT_RULES.label}.` };
    if (f.size === 0) return { ok: false, error: `"${name}" is empty.` };
    if (f.size > ATTACHMENT_RULES.maxFileBytes) return { ok: false, error: `"${name}" is larger than ${ATTACHMENT_RULES.maxFileMb} MB.` };
    total += f.size;
    if (total > ATTACHMENT_RULES.maxTotalBytes) return { ok: false, error: `Attachments total more than ${ATTACHMENT_RULES.maxTotalMb} MB.` };
    const bytes = new Uint8Array(await f.arrayBuffer());
    if (!SIGNATURES[kind](bytes)) return { ok: false, error: `"${name}" doesn't look like a real .${ext} file.` };
    if (kind === "txt" && SENSITIVE.test(new TextDecoder().decode(bytes))) {
      return { ok: false, error: `"${name}" looks like it contains an SSN or bank/account number.` };
    }
    list.push({ filename: name, content: Buffer.from(bytes).toString("base64"), size: f.size });
  }
  return { ok: true, list };
}

/** Manual email (optionally with attachments) from the admin portal. Admin session required. */
export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  try {
    if (!origin || new URL(origin).host !== req.headers.get("host")) return json({ error: "Invalid request origin." }, 403);
  } catch {
    return json({ error: "Invalid request origin." }, 403);
  }
  if (!sessionValid(req.cookies.get(ADMIN_COOKIE)?.value)) return json({ error: "Your session has expired. Please sign in again." }, 401);
  if (!rateLimit("admin-email", 60, 10 * 60 * 1000).ok) return json({ error: "Too many emails in a short time. Please wait a few minutes." }, 429);
  if (Number(req.headers.get("content-length") ?? 0) > ATTACHMENT_RULES.maxTotalBytes + 200_000) {
    return json({ error: `Attachments total more than ${ATTACHMENT_RULES.maxTotalMb} MB.` }, 413);
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  const str = (k: string) => (typeof form.get(k) === "string" ? (form.get(k) as string) : undefined);
  const parsed = schema.safeParse({
    to: str("to"),
    subject: str("subject"),
    body: str("body"),
    template: str("template"),
    ref: str("ref"),
    status: str("status"),
  });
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

  const files = form.getAll("files").filter((f): f is File => typeof f !== "string");
  const att = await readAttachments(files);
  if (!att.ok) return json({ error: att.error }, 400);

  const template = d.template && templateByKey(d.template) ? d.template : "custom";
  try {
    const r = await sendManual({
      to: d.to,
      subject: d.subject,
      body: d.body,
      referenceId: d.ref || undefined,
      template,
      attachments: att.list,
    });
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
  console.info(
    `[admin] manual email sent (template: ${template}, attachments: ${att.list.length}${statusUpdated ? `, status → ${d.status}` : ""})`,
  );
  return json({ ok: true, statusUpdated, attachments: att.list.length });
}
