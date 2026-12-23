import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { isAdmin } from "@/lib/server/admin";
import { readEmailLog } from "@/lib/server/db";
import { site } from "@/lib/site";
import { LogoutButton } from "../ui";
import { EmailComposer } from "../EmailComposer";
import { EmailHistory } from "../EmailHistory";

export default async function AdminEmails() {
  if (!(await isAdmin())) redirect("/admin/login?next=%2Fadmin%2Femails");
  const emails = await readEmailLog({ limit: 300 }).catch(() => []);
  const sent = emails.filter((e) => e.status === "sent").length;
  const failed = emails.filter((e) => e.status === "failed").length;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin" className="flex w-fit items-center gap-1 text-sm text-silver-300 hover:text-navy-900">
            <ArrowLeft className="h-4 w-4" /> All applications
          </Link>
          <p className="eyebrow mt-3">Admin · Email</p>
          <h1 className="mt-2 text-3xl font-semibold text-navy-900">Emails</h1>
        </div>
        <LogoutButton />
      </div>

      <section className="glass mt-6 rounded-2xl p-5 sm:p-6">
        <h2 className="text-xl font-semibold text-navy-900">Compose a new email</h2>
        <p className="mt-1 mb-5 text-sm text-silver-300">
          Send to anyone — for example to answer a contact-form message. To email an applicant about their application, open
          the application and use &ldquo;Email applicant&rdquo; so it is linked to their record.
        </p>
        <EmailComposer
          vars={{
            phone: site.phone ?? site.whatsapp.display,
            whatsapp: site.whatsapp.display,
            email: site.email.contact,
            hours: site.responseWindowHours,
          }}
        />
      </section>

      <section className="glass mt-8 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold text-navy-900">Email log</h2>
          <p className="text-sm text-silver-300">
            Last {emails.length} · {sent} sent{failed ? ` · ${failed} failed` : ""}
          </p>
        </div>
        <p className="mt-1 mb-3 text-sm text-silver-300">
          Every email the system sent — automatic confirmations and team notifications, and emails sent from this portal.
        </p>
        <EmailHistory rows={emails} showReference />
      </section>
    </>
  );
}
