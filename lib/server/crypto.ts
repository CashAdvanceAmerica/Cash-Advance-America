import "server-only";
import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";

/**
 * Application-layer field encryption (AES-256-GCM).
 *
 * Sensitive values (SSN, date of birth, bank account & routing numbers) are
 * encrypted on the server BEFORE they are written to the database, so a
 * database leak alone does not expose them. Format: v1.<iv>.<tag>.<ciphertext>
 * (base64url). The key lives only in the server environment.
 */
const VERSION = "v1";

function key(name: "DATA_ENCRYPTION_KEY" | "DATA_HASH_KEY"): Buffer {
  const raw = process.env[name];
  if (!raw) throw new Error(`${name} is not configured`);
  const buf = Buffer.from(raw, "base64");
  if (buf.length !== 32) throw new Error(`${name} must be 32 bytes (base64)`);
  return buf;
}

export function encryptionConfigured() {
  try {
    key("DATA_ENCRYPTION_KEY");
    key("DATA_HASH_KEY");
    return true;
  } catch {
    return false;
  }
}

export function encrypt(plaintext: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key("DATA_ENCRYPTION_KEY"), iv);
  const ct = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [VERSION, iv, tag, ct].map((p) => (typeof p === "string" ? p : p.toString("base64url"))).join(".");
}

export function decrypt(payload: string): string {
  const [v, iv, tag, ct] = payload.split(".");
  if (v !== VERSION) throw new Error("Unsupported ciphertext version");
  const decipher = createDecipheriv("aes-256-gcm", key("DATA_ENCRYPTION_KEY"), Buffer.from(iv, "base64url"));
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(ct, "base64url")), decipher.final()]).toString("utf8");
}

/** Keyed, non-reversible hash for de-duplication without storing plaintext. */
export function blindIndex(value: string): string {
  return createHmac("sha256", key("DATA_HASH_KEY")).update(value.trim().toLowerCase()).digest("hex");
}

/** "123456789" → "6789" — the only form of a sensitive number we ever display. */
export const last4 = (v: string) => v.slice(-4);
