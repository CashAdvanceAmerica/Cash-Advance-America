import { redirect } from "next/navigation";
import { Lock } from "lucide-react";
import { adminConfigured, isAdmin } from "@/lib/server/admin";
import { Notice, btnGold } from "../ui";

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (!adminConfigured()) {
    return (
      <Notice title="Admin area not configured">
        Set <code>ADMIN_PASSWORD</code> in the hosting environment variables to enable the admin area.
      </Notice>
    );
  }
  if (await isAdmin()) redirect("/admin");
  const { error } = await searchParams;
  const message =
    error === "rate" ? "Too many attempts. Please wait 15 minutes and try again." : error ? "Incorrect password." : null;

  return (
    <div className="glass mx-auto max-w-md rounded-2xl p-8">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-gold-400/15 text-gold-400">
          <Lock className="h-5 w-5" />
        </span>
        <h1 className="text-2xl font-semibold text-white">Admin sign in</h1>
      </div>
      <p className="mt-3 text-sm text-silver-300">
        Authorized staff only. Full applicant details are confidential and protected under the GLBA Safeguards Rule.
      </p>
      <form action="/api/admin/login" method="post" className="mt-6 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-white">Password</span>
          <input
            type="password"
            name="password"
            required
            autoComplete="current-password"
            autoFocus
            maxLength={200}
            className="w-full rounded-xl border border-white/15 bg-navy-900/60 px-4 py-3 text-base text-white outline-none focus:border-gold-400"
          />
        </label>
        {message && (
          <p role="alert" className="text-sm text-red-300">
            {message}
          </p>
        )}
        <button type="submit" className={`${btnGold} w-full`}>
          Sign in
        </button>
      </form>
    </div>
  );
}
