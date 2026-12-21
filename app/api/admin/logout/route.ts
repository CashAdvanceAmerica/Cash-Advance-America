import { NextResponse } from "next/server";
import { ADMIN_COOKIE } from "@/lib/server/admin";

export async function POST() {
  const res = new NextResponse(null, { status: 303, headers: { Location: "/admin/login", "Cache-Control": "no-store" } });
  res.cookies.set(ADMIN_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
  return res;
}
