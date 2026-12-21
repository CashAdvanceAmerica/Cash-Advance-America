import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, adminConfigured, createSession, passwordMatches } from "@/lib/server/admin";
import { rateLimit } from "@/lib/server/rate-limit";

const go = (to: string) => new NextResponse(null, { status: 303, headers: { Location: to, "Cache-Control": "no-store" } });

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  try {
    if (!origin || new URL(origin).host !== req.headers.get("host")) return go("/admin/login?error=1");
  } catch {
    return go("/admin/login?error=1");
  }
  if (!adminConfigured()) return go("/admin/login");

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`admin-login:${ip}`, 5, 15 * 60 * 1000).ok) return go("/admin/login?error=rate");

  let password = "";
  try {
    const form = await req.formData();
    password = String(form.get("password") ?? "").slice(0, 200);
  } catch {
    return go("/admin/login?error=1");
  }
  if (!passwordMatches(password)) {
    console.warn("[admin] failed sign-in attempt");
    return go("/admin/login?error=1");
  }

  const session = createSession();
  const res = go("/admin");
  res.cookies.set(ADMIN_COOKIE, session.value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: session.maxAge,
  });
  console.info("[admin] signed in");
  return res;
}
