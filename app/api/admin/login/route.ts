import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, adminConfigured, createSession, credentialsMatch, safeNext } from "@/lib/server/admin";
import { rateLimit } from "@/lib/server/rate-limit";

const go = (to: string) => new NextResponse(null, { status: 303, headers: { Location: to, "Cache-Control": "no-store" } });
const back = (error: string, next: string) =>
  go(`/admin/login?error=${error}${next !== "/admin" ? `&next=${encodeURIComponent(next)}` : ""}`);

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  try {
    if (!origin || new URL(origin).host !== req.headers.get("host")) return go("/admin/login?error=1");
  } catch {
    return go("/admin/login?error=1");
  }
  if (!adminConfigured()) return go("/admin/login");

  let id = "";
  let password = "";
  let next = "/admin";
  try {
    const form = await req.formData();
    id = String(form.get("adminId") ?? "").slice(0, 100);
    password = String(form.get("password") ?? "").slice(0, 200);
    next = safeNext(form.get("next"));
  } catch {
    return go("/admin/login?error=1");
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`admin-login:${ip}`, 5, 15 * 60 * 1000).ok) return back("rate", next);

  if (!credentialsMatch(id, password)) {
    console.warn("[admin] failed sign-in attempt");
    return back("1", next);
  }

  const session = createSession();
  const res = go(next);
  res.cookies.set(ADMIN_COOKIE, session.value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: session.maxAge,
  });
  console.info("[admin] signed in");
  return res;
}
