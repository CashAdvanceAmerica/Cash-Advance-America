import { bankAuthSchema } from "@/lib/validation";
import { formHandler, referenceId } from "@/lib/server/handler";
import { encrypt, blindIndex, last4 } from "@/lib/server/crypto";
import { insertRow } from "@/lib/server/db";
import { sendReceipt, notifyInternal } from "@/lib/server/email";
import { CONSENT_VERSIONS } from "@/lib/server/consent";

export const runtime = "nodejs";

export const POST = formHandler(bankAuthSchema, { name: "bank-authorization", limit: 3 }, async (d, ctx) => {
  const ref = referenceId("BA");
  await insertRow("bank_authorizations", {
    reference_id: ref,
    related_reference: d.referenceId || null,
    first_name: d.firstName,
    last_name: d.lastName,
    email: d.email,
    phone: d.phone,
    account_holder: d.accountHolder,
    bank_name: d.bankName,
    account_type: d.accountType,
    routing_enc: encrypt(d.routingNumber),
    account_enc: encrypt(d.accountNumber),
    account_last4: last4(d.accountNumber),
    account_hash: blindIndex(`${d.routingNumber}:${d.accountNumber}`),
    signature_name: d.signature,
    signed_at: new Date().toISOString(),
    consent_ach_version: CONSENT_VERSIONS.ach,
    consent_esign_version: CONSENT_VERSIONS.esign,
    consent_terms_version: CONSENT_VERSIONS.terms,
    ip_enc: encrypt(ctx.ip),
    user_agent: ctx.userAgent,
  });
  await Promise.allSettled([
    sendReceipt({ to: d.email, firstName: d.firstName, referenceId: ref, kind: "bank authorization" }),
    notifyInternal("bank authorization", ref),
  ]);
  return { referenceId: ref };
});
