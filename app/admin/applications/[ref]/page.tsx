import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";
import { isAdmin } from "@/lib/server/admin";
import { getApplication } from "@/lib/server/admin-data";
import { LogoutButton, Notice, btnGold, btnGhost } from "../../ui";

const SENSITIVE = new Set(["SSN", "Date of birth", "Routing number", "Account number", "IP address"]);

export default async function AdminApplication({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  if (!(await isAdmin())) redirect(`/admin/login?next=${encodeURIComponent(`/admin/applications/${ref}`)}`);

  const app = await getApplication(decodeURIComponent(ref));
  if (!app) {
    return (
      <Notice title="Application not found">
        <Link href="/admin" className="text-gold-400 underline">
          Back to applications
        </Link>
      </Notice>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin" className="inline-flex items-center gap-1 text-sm text-silver-300 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> All applications
          </Link>
          <h1 className="mt-2 text-3xl font-semibold text-white">{app.name}</h1>
          <p className="mt-1 font-mono text-sm text-silver-300">{app.ref}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={`/api/admin/export?ref=${encodeURIComponent(app.ref)}`} className={btnGold} download>
            <Download className="h-4 w-4" /> Download CSV
          </a>
          <Link href="/admin" className={btnGhost}>
            Back
          </Link>
          <LogoutButton />
        </div>
      </div>

      <div className="glass mt-6 overflow-hidden rounded-2xl">
        <dl className="divide-y divide-white/5">
          {app.fields.map(([k, v]) => (
            <div key={k} className="grid gap-1 px-5 py-3 sm:grid-cols-[260px_1fr] sm:gap-4">
              <dt className="text-sm text-silver-500">{k}</dt>
              <dd className={`break-words text-white ${SENSITIVE.has(k) ? "font-mono text-gold-300" : ""}`}>{v || "—"}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}
