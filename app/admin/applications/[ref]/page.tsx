import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Download, Mail } from "lucide-react";
import { isAdmin } from "@/lib/server/admin";
import { getApplication } from "@/lib/server/admin-data";
import { readEmailLog } from "@/lib/server/db";
import { site } from "@/lib/site";
import { LogoutButton, Notice, btnGold, btnGhost } from "../../ui";
import { EmailComposer } from "../../EmailComposer";
import { EmailHistory } from "../../EmailHistory";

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

  const f = (k: string) => app.fields.find(([n]) => n === k)?.[1] ?? "";
  const emails = await readEmailLog({ ref: app.ref, limit: 100 }).catch(() => []);
  const vars = {
    firstName: f("First name"),
    fullName: app.name,
    reference: app.ref,
    phone: site.phone ?? site.whatsapp.display,
    whatsapp: site.whatsapp.display,
    email: site.email.contact,
    hours: site.responseWindowHours,
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin" className="inline-flex items-center gap-1 text-sm text-silver-300 hover:text-navy-900">
            <ArrowLeft className="h-4 w-4" /> All applications
          </Link>
          <h1 className="mt-2 text-3xl font-semibold text-navy-900">{app.name}</h1>
          <p className="mt-1 font-mono text-sm text-silver-300">{app.ref}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href="#email" className={btnGhost}>
            <Mail className="h-4 w-4" /> Email applicant
          </a>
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
        <dl className="divide-y divide-navy-900/5">
          {app.fields.map(([k, v]) => (
            <div key={k} className="grid gap-1 px-5 py-3 sm:grid-cols-[260px_1fr] sm:gap-4">
              <dt className="text-sm text-silver-500">{k}</dt>
              <dd className={`break-words text-navy-900 ${SENSITIVE.has(k) ? "font-mono text-gold-300" : ""}`}>{v || "—"}</dd>
            </div>
          ))}
        </dl>
      </div>

      <section id="email" className="glass mt-8 scroll-mt-28 rounded-2xl p-5 sm:p-6">
        <h2 className="text-xl font-semibold text-navy-900">Email the applicant</h2>
        <p className="mt-1 mb-5 text-sm text-silver-300">
          Pick a template, edit it if needed, and send. The applicant receives it in the Cash Advance America email design.
        </p>
        <EmailComposer defaultTo={f("Email")} reference={app.ref} vars={vars} currentStatus={f("Status")} />
      </section>

      <section className="glass mt-8 rounded-2xl p-5 sm:p-6">
        <h2 className="text-xl font-semibold text-navy-900">Email history</h2>
        <p className="mt-1 mb-3 text-sm text-silver-300">Every email sent about this application, automatic and manual. Click one to read it.</p>
        <EmailHistory rows={emails} />
      </section>
    </>
  );
}
