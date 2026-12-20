import "server-only";
import { isValidRouting } from "@/lib/validation";
import type { BankVerification } from "@/lib/credit-bands";

/**
 * Bank account verification used to pre-approve eligibility.
 *
 * BANK_VERIFY_PROVIDER:
 *   "http"    – production: your account-validation vendor (e.g. GIACT, Plaid Identity
 *               Match, Finicity, Nacha-compliant AVS). Configure BANK_VERIFY_URL and
 *               BANK_VERIFY_API_KEY and adapt the request/response mapping below.
 *   "sandbox" – development only.
 *   (unset)   – sandbox in development, "pending" (manual verification) in production.
 */
function provider() {
  const p = process.env.BANK_VERIFY_PROVIDER;
  if (p === "http" || p === "sandbox") return p;
  return process.env.NODE_ENV === "production" ? "none" : "sandbox";
}

/** Well-known public routing numbers — used ONLY by the development sandbox. */
const SANDBOX_DIRECTORY: Record<string, string> = {
  "021000021": "JPMorgan Chase Bank, N.A.",
  "322271627": "JPMorgan Chase Bank, N.A.",
  "026009593": "Bank of America, N.A.",
  "121000248": "Wells Fargo Bank, N.A.",
  "021000089": "Citibank, N.A.",
};

export async function lookupRouting(routing: string): Promise<{ valid: boolean; bankName?: string; sandbox?: boolean }> {
  if (!isValidRouting(routing)) return { valid: false };
  const p = provider();
  if (p === "sandbox" && process.env.NODE_ENV !== "production") {
    return { valid: true, bankName: SANDBOX_DIRECTORY[routing], sandbox: true };
  }
  if (p === "http" && process.env.BANK_VERIFY_URL && process.env.BANK_VERIFY_API_KEY) {
    try {
      const res = await fetch(`${process.env.BANK_VERIFY_URL}/routing/${routing}`, {
        headers: { Authorization: `Bearer ${process.env.BANK_VERIFY_API_KEY}` },
        signal: AbortSignal.timeout(6000),
        cache: "no-store",
      });
      if (res.ok) {
        const d = (await res.json()) as { bankName?: string; name?: string };
        return { valid: true, bankName: d.bankName ?? d.name };
      }
    } catch (err) {
      console.error("[bank] routing lookup failed:", (err as Error).message);
    }
  }
  return { valid: true };
}

export async function verifyAccount(input: {
  accountHolder: string;
  bankName: string;
  routingNumber: string;
  accountNumber: string;
  accountType: string;
}): Promise<BankVerification> {
  if (!isValidRouting(input.routingNumber)) return { status: "failed" };
  const p = provider();
  try {
    if (p === "sandbox" && process.env.NODE_ENV !== "production") {
      return {
        status: "verified",
        bankName: SANDBOX_DIRECTORY[input.routingNumber] ?? input.bankName,
        method: "Sandbox routing + format validation",
        sandbox: true,
      };
    }
    if (p === "http" && process.env.BANK_VERIFY_URL && process.env.BANK_VERIFY_API_KEY) {
      const res = await fetch(`${process.env.BANK_VERIFY_URL}/verify`, {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.BANK_VERIFY_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          accountHolder: input.accountHolder,
          routingNumber: input.routingNumber,
          accountNumber: input.accountNumber,
          accountType: input.accountType,
        }),
        signal: AbortSignal.timeout(12_000),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const d = (await res.json()) as { status?: string; bankName?: string; method?: string };
      const status = d.status === "verified" || d.status === "failed" ? d.status : "pending";
      return { status, bankName: d.bankName, method: d.method ?? "Account validation service" };
    }
  } catch (err) {
    console.error("[bank] verification failed:", (err as Error).message);
  }
  return { status: "pending" };
}
