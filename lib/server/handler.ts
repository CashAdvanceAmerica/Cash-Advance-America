import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import type { z } from "zod";
import { fieldErrors } from "@/lib/validation";
import { rateLimit } from "./rate-limit";
import { dbConfigured } from "./db";
import { encryptionConfigured } from "./crypto";

const MAX_BODY = 16 * 1024;

function clientIp(req: NextRequest) {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

/** Reject cross-site form posts (CSRF defence for cookie-less JSON endpoints). */
function sameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

export function referenceId(prefix: string) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return `${prefix}-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}

type Ctx = { ip: string; userAgent: string };

/**
 * Shared pipeline for every form endpoint:
 * origin check → rate limit → size limit → JSON parse → honeypot → schema
 * validation → persist (caller) → generic success response.
 * Errors never echo submitted values back to the client.
 */
export function formHandler<S extends z.ZodType>(
  schema: S,
  opts: {
    name: string;
    limit?: number;
    requiresStorage?: boolean;
    /** Development preview when storage isn't configured (e.g. sandbox credit check). Nothing is stored. */
    preview?: (data: z.output<S>) => Promise<Record<string, unknown>>;
  },
  persist: (data: z.output<S>, ctx: Ctx) => Promise<{ referenceId: string; result?: Record<string, unknown> }>,
) {
  return async function POST(req: NextRequest) {
    if (!sameOrigin(req)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }

    const ip = clientIp(req);
    const rl = rateLimit(`${opts.name}:${ip}`, opts.limit ?? 5, 10 * 60 * 1000);
    if (!rl.ok) {
      return NextResponse.json(
        { error: "Too many submissions. Please wait a few minutes and try again." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfter) } },
      );
    }

    const len = Number(req.headers.get("content-length") ?? 0);
    if (len > MAX_BODY) return NextResponse.json({ error: "Request too large." }, { status: 413 });

    let body: unknown;
    try {
      const text = await req.text();
      if (text.length > MAX_BODY) return NextResponse.json({ error: "Request too large." }, { status: 413 });
      body = JSON.parse(text);
    } catch {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    // Honeypot tripped → pretend success so bots learn nothing.
    if (body && typeof body === "object" && (body as Record<string, unknown>).website) {
      return NextResponse.json({ ok: true, referenceId: referenceId("AP") });
    }

    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please correct the highlighted fields.", fields: fieldErrors(parsed.error) },
        { status: 422 },
      );
    }

    const storageReady = dbConfigured() && encryptionConfigured();
    if (opts.requiresStorage !== false && !storageReady) {
      if (process.env.NODE_ENV === "production") {
        console.error(`[${opts.name}] storage/encryption not configured — refusing submission`);
        return NextResponse.json(
          { error: "Submissions are temporarily unavailable. Please try again later." },
          { status: 503 },
        );
      }
      // Development preview: accept without storing anything.
      const ref = referenceId("DEV");
      console.info(`[${opts.name}] DEV mode — validated submission ${ref} (not stored)`);
      const result = opts.preview ? await opts.preview(parsed.data).catch(() => undefined) : undefined;
      return NextResponse.json({ ok: true, referenceId: ref, result });
    }

    try {
      const { referenceId: ref, result } = await persist(parsed.data, {
        ip,
        userAgent: req.headers.get("user-agent")?.slice(0, 300) ?? "",
      });
      return NextResponse.json({ ok: true, referenceId: ref, result });
    } catch (err) {
      // Log the error class only — never the payload.
      console.error(`[${opts.name}] submission failed:`, (err as Error).message);
      return NextResponse.json(
        { error: "We couldn't submit your request right now. Please try again shortly." },
        { status: 500 },
      );
    }
  };
}
