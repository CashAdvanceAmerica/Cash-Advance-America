import { contactSchema } from "@/lib/validation";
import { formHandler, referenceId } from "@/lib/server/handler";
import { insertRow } from "@/lib/server/db";
import { encrypt } from "@/lib/server/crypto";
import { sendReceipt, notifyTeam } from "@/lib/server/email";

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
  await Promise.allSettled([
    sendReceipt({ to: d.email, firstName: d.name.split(" ")[0], referenceId: ref, kind: "message" }),
    notifyTeam({
      kind: `contact message (${d.topic})`,
      referenceId: ref,
      replyTo: d.email,
      rows: [["Name", d.name], ["Email", d.email], ["Phone", d.phone || null], ["Topic", d.topic]],
      note: d.message,
    }),
  ]);
  return { referenceId: ref };
});
