import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Private admin area: a single shared password (ADMIN_PASSWORD) and a signed,
 * HttpOnly session cookie. Full, decrypted applicant data is only ever shown
 * or downloaded here — never emailed.
 */
export const ADMIN_COOKIE = "caa_admin";
const SESSION_HOURS = 8;

export const adminConfigured = () =>
  Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD && secret());

/** Only allow redirects back into the admin area (no open redirects). */
export function safeNext(next: unknown) {
  const n = typeof next === "string" ? next : "";
  return /^\/admin(\/[A-Za-z0-9/_-]*)?$/.test(n) ? n : "/admin";
}

function secret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.DATA_HASH_KEY || "";
}

const sha = (s: string) => createHash("sha256").update(s).digest();

/** Checks Admin ID (case-insensitive) and password; both are always compared, in constant time. */
export function credentialsMatch(id: string, password: string) {
  const expectedId = process.env.ADMIN_USERNAME;
  const expectedPw = process.env.ADMIN_PASSWORD;
  if (!expectedId || !expectedPw) return false;
  const idOk = timingSafeEqual(sha(id.trim().toLowerCase()), sha(expectedId.trim().toLowerCase()));
  const pwOk = timingSafeEqual(sha(password), sha(expectedPw));
  return idOk && pwOk;
}

const sign = (payload: string) => createHmac("sha256", secret()).update(`admin:${payload}`).digest("base64url");

export function createSession() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_HOURS * 3600_000 })).toString("base64url");
  return { value: `${payload}.${sign(payload)}`, maxAge: SESSION_HOURS * 3600 };
}

export function sessionValid(token: string | undefined) {
  if (!token || !adminConfigured()) return false;
  const [payload, mac] = token.split(".");
  if (!payload || !mac) return false;
  const good = Buffer.from(sign(payload));
  const got = Buffer.from(mac);
  if (good.length !== got.length || !timingSafeEqual(good, got)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString()) as { exp: number };
    return typeof exp === "number" && exp > Date.now();
  } catch {
    return false;
  }
}

export async function isAdmin() {
  return sessionValid((await cookies()).get(ADMIN_COOKIE)?.value);
}
