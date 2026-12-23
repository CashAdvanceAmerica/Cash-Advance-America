import { redirect } from "next/navigation";
import { Lock } from "lucide-react";
import { adminConfigured, isAdmin, safeNext } from "@/lib/server/admin";
import { Notice, btnGold } from "../ui";

const input =
  "w-full rounded-xl border border-navy-900/15 bg-white/60 px-4 py-3 text-base text-navy-900 outline-none focus:border-gold-400";

export default async function AdminLogin({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  if (!adminConfigured()) {
    return (
      <Notice title="Admin area not configured">
        Set <code>ADMIN_USERNAME</code> and <code>ADMIN_PASSWORD</code> in the hosting environment variables to enable
        the admin area.
      </Notice>
    );
  }
  const { error, next: rawNext } = await searchParams;
  const next = safeNext(rawNext);
  if (await isAdmin()) redirect(next);

  const message =
    error === "rate"
      ? "Too many attempts. Please wait 15 minutes and try again."
      : error
        ? "Incorrect Admin ID or password."
        : null;
  const viewingRecord = next.startsWith("/admin/applications/");

  return (
    <div className="glass mx-auto max-w-md rounded-2xl p-8">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-gold-400/15 text-gold-400">
          <Lock className="h-5 w-5" />
        </span>
        <h1 className="text-2xl font-semibold text-navy-900">Admin sign in</h1>
      </div>
      <p className="mt-3 text-sm text-silver-300">
        {viewingRecord
          ? "Sign in to view this application. "
          : ""}
        Authorized staff only. Full applicant details are confidential and protected under the GLBA Safeguards Rule.
      </p>
      <form action="/api/admin/login" method="post" className="mt-6 space-y-4">
        <input type="hidden" name="next" value={next} />
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-navy-900">Admin ID</span>
          <input
            type="text"
            name="adminId"
            required
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            autoFocus
            maxLength={100}
            className={input}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-navy-900">Password</span>
          <input type="password" name="password" required autoComplete="current-password" maxLength={200} className={input} />
        </label>
        {message && (
          <p role="alert" className="text-sm text-red-300">
            {message}
          </p>
        )}
        <button type="submit" className={`${btnGold} w-full`}>
          {viewingRecord ? "Sign in & view application" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
