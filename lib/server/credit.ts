import "server-only";
import { createHmac } from "node:crypto";
import { bandFor, type CreditResult } from "@/lib/credit-bands";

/**
 * Soft-pull credit score check.
 *
 * CREDIT_PROVIDER:
 *   "http"    – production: POSTs to CREDIT_API_URL (your bureau / soft-pull reseller,
 *               e.g. Experian Connect, TransUnion TruVision, iSoftpull, Array) with
 *               CREDIT_API_KEY. Adapt `callHttpProvider` to your vendor's schema.
 *   "sandbox" – development only: deterministic simulated score, clearly labelled.
 *   (unset)   – sandbox in development, "pending" (manual review) in production.
 *
 * A pull is only ever made after the consumer gives FCRA written-instructions
 * consent (enforced by the form schema), and always as a SOFT inquiry.
 */
export type CreditSubject = {
  firstName: string;
  lastName: string;
  ssn: string;
  dob: string;
  street: string;
  unit?: string;
  city: string;
  state: string;
  zip: string;
};

function provider() {
  const p = process.env.CREDIT_PROVIDER;
  if (p === "http" || p === "sandbox") return p;
  return process.env.NODE_ENV === "production" ? "none" : "sandbox";
}

function sandboxScore(subject: CreditSubject): CreditResult {
  const h = createHmac("sha256", "sandbox").update(subject.ssn + subject.dob).digest();
  const score = 560 + (h.readUInt16BE(0) % 261); // 560–820
  const band = bandFor(score);
  const factors = [
    score < 670 ? "High balances relative to credit limits" : "Low utilization of revolving credit",
    score < 740 ? "Limited length of credit history" : "Long, well-established credit history",
    "No recent hard inquiries",
  ];
  return { status: "completed", score, band: band.band, model: "Sandbox simulation", factors, inquiry: "soft", sandbox: true };
}

async function callHttpProvider(subject: CreditSubject): Promise<CreditResult> {
  const url = process.env.CREDIT_API_URL;
  const key = process.env.CREDIT_API_KEY;
  if (!url || !key) return { status: "pending", inquiry: "soft" };
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      inquiryType: "soft",
      permissiblePurpose: "written_instructions",
      consumer: {
        firstName: subject.firstName,
        lastName: subject.lastName,
        ssn: subject.ssn,
        dateOfBirth: subject.dob,
        address: { line1: subject.street, line2: subject.unit || undefined, city: subject.city, state: subject.state, zip: subject.zip },
      },
    }),
    signal: AbortSignal.timeout(12_000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Credit provider HTTP ${res.status}`);
  const data = (await res.json()) as { score?: number; model?: string; factors?: string[] };
  if (typeof data.score !== "number" || data.score < 300 || data.score > 850) return { status: "pending", inquiry: "soft" };
  return {
    status: "completed",
    score: Math.round(data.score),
    band: bandFor(data.score).band,
    model: data.model,
    factors: data.factors?.slice(0, 4),
    inquiry: "soft",
  };
}

export async function checkCredit(subject: CreditSubject): Promise<CreditResult> {
  const p = provider();
  try {
    if (p === "sandbox") {
      if (process.env.NODE_ENV === "production") return { status: "pending", inquiry: "soft" };
      return sandboxScore(subject);
    }
    if (p === "http") return await callHttpProvider(subject);
  } catch (err) {
    console.error("[credit] check failed:", (err as Error).message);
  }
  return { status: "pending", inquiry: "soft" };
}
