import { contactSchema } from "@/lib/validation";
import { formHandler, referenceId } from "@/lib/server/handler";
import { insertRow } from "@/lib/server/db";
import { encrypt } from "@/lib/server/crypto";
import { notifyInternal } from "@/lib/server/email";

export const runtime = "nodejs";

export const POST = formHandler(contactSchema, { name: "contact", limit: 5 }, async (d, ctx) => {
  const ref = referenceId("CT");
  await insertRow("contact_messages", {
    reference_id: ref,
    name: d.name,
    email: d.email,
    phone: d.phone || null,
    topic: d.topic,
    message: d.message,
    ip_enc: encrypt(ctx.ip),
    user_agent: ctx.userAgent,
  });
  await notifyInternal(`contact message (${d.topic})`, ref).catch(() => undefined);
  return { referenceId: ref };
});
