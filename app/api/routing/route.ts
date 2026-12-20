import { NextResponse, type NextRequest } from "next/server";
import { lookupRouting } from "@/lib/server/bank-verify";
import { rateLimit } from "@/lib/server/rate-limit";

export const runtime = "nodejs";

/** Routing-number lookup used to auto-fill and confirm the bank name. */
export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`routing:${ip}`, 30, 10 * 60 * 1000).ok) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }
  const n = (req.nextUrl.searchParams.get("number") ?? "").replace(/\D/g, "");
  if (n.length !== 9) return NextResponse.json({ valid: false }, { status: 400 });
  return NextResponse.json(await lookupRouting(n), { headers: { "Cache-Control": "no-store" } });
}
