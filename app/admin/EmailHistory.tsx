import Link from "next/link";
import type { EmailLogRow } from "@/lib/server/db";

const fmt = (v: unknown) => {
  const d = v instanceof Date ? v : new Date(String(v));
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/New_York" });
};

const TEMPLATE_LABELS: Record<string, string> = {
  receipt: "Automatic confirmation",
  team_notification: "Team notification",
};

const badge: Record<string, string> = {
  sent: "bg-emerald-400/15 text-emerald-300",
  failed: "bg-red-400/15 text-red-300",
  skipped: "bg-white/10 text-silver-300",
};

export function EmailHistory({ rows, showReference = false }: { rows: EmailLogRow[]; showReference?: boolean }) {
  if (!rows.length) return <p className="text-sm text-silver-300">No emails yet.</p>;
  return (
    <ul className="divide-y divide-white/5">
      {rows.map((r) => (
        <li key={r.id} className="py-3">
          <details>
            <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${badge[r.status] ?? badge.skipped}`}>
                {r.status}
              </span>
              <span className="text-sm text-white">{r.subject}</span>
              <span className="text-xs text-silver-500">
                {r.kind === "manual" ? "Manual" : TEMPLATE_LABELS[r.template ?? ""] ?? "Automatic"} · to {r.to_email} · {fmt(r.created_at)}
              </span>
              {showReference && r.reference_id && (
                <Link
                  href={r.reference_id.startsWith("AP-") ? `/admin/applications/${encodeURIComponent(r.reference_id)}` : "#"}
                  className="font-mono text-xs text-gold-400 hover:text-gold-300"
                >
                  {r.reference_id}
                </Link>
              )}
            </summary>
            <div className="mt-3 rounded-xl bg-navy-900/60 p-4 text-sm text-silver-100">
              <p className="mb-2 text-xs text-silver-500">From {r.from_email}</p>
              <pre className="whitespace-pre-wrap break-words font-[inherit]">{r.body_text}</pre>
              {r.error && <p className="mt-2 text-xs text-red-300">{r.error}</p>}
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
