import Link from "next/link";
import { redirect } from "next/navigation";
import { Download, Mail } from "lucide-react";
import { isAdmin } from "@/lib/server/admin";
import { getApplications } from "@/lib/server/admin-data";
import { dbConfigured } from "@/lib/server/db";
import { LogoutButton, Notice, btnGold, btnGhost } from "./ui";

const fmt = (iso: string) =>
  iso ? new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/New_York" }) : "";

export default async function AdminHome() {
  if (!(await isAdmin())) redirect("/admin/login");
  if (!dbConfigured()) return <Notice title="Storage not configured">No database is connected.</Notice>;

  const apps = await getApplications(500);
  const field = (a: (typeof apps)[number], k: string) => a.fields.find(([n]) => n === k)?.[1] ?? "";

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Admin · Confidential</p>
          <h1 className="mt-2 text-3xl font-semibold text-navy-900">Applications</h1>
          <p className="mt-1 text-sm text-silver-300">
            {apps.length} most recent · times shown in Eastern Time
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/emails" className={btnGhost}>
            <Mail className="h-4 w-4" /> Emails
          </Link>
          <a href="/api/admin/export" className={btnGold} download>
            <Download className="h-4 w-4" /> Download all (CSV)
          </a>
          <LogoutButton />
        </div>
      </div>

      <p className="mt-6 rounded-xl border border-gold-400/30 bg-gold-400/10 px-4 py-3 text-sm text-silver-100">
        Downloaded files contain full SSNs and bank numbers. Store them only on encrypted, access-controlled devices and
        delete them when no longer needed.
      </p>

      {apps.length === 0 ? (
        <p className="mt-10 text-silver-300">No applications yet.</p>
      ) : (
        <div className="glass mt-6 overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-silver-300">
              <tr>
                {["Submitted", "Reference", "Name", "Amount", "Email", "Phone", "Status", ""].map((h) => (
                  <th key={h} className="border-b border-navy-900/10 px-4 py-3 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-navy-900">
              {apps.map((a) => (
                <tr key={a.ref} className="border-b border-navy-900/5 hover:bg-navy-900/5">
                  <td className="whitespace-nowrap px-4 py-3">{fmt(a.createdAt)}</td>
                  <td className="px-4 py-3 font-mono text-xs">{a.ref}</td>
                  <td className="px-4 py-3">{a.name}</td>
                  <td className="px-4 py-3">{a.amount}</td>
                  <td className="px-4 py-3 break-all">{field(a, "Email")}</td>
                  <td className="whitespace-nowrap px-4 py-3">{field(a, "Phone")}</td>
                  <td className="px-4 py-3 capitalize">{field(a, "Status")}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/applications/${encodeURIComponent(a.ref)}`} className="font-semibold text-gold-400 hover:text-gold-300">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
