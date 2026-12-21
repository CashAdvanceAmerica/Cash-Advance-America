"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send, CheckCircle2, AlertTriangle } from "lucide-react";
import { EMAIL_TEMPLATES, fillTemplate, hasUnfilled, templateByKey, type TemplateVars } from "@/lib/email-templates";

const STATUS_LABELS: Record<string, string> = {
  received: "Received",
  verifying: "Verifying",
  contacted: "Contacted",
  approved: "Approved",
  declined: "Declined",
  closed: "Closed",
  withdrawn: "Withdrawn",
};

const field =
  "w-full rounded-xl border border-white/15 bg-navy-900/60 px-4 py-3 text-base text-white outline-none focus:border-gold-400";

export function EmailComposer({
  defaultTo = "",
  reference,
  vars,
  currentStatus,
}: {
  defaultTo?: string;
  reference?: string;
  vars: TemplateVars;
  currentStatus?: string;
}) {
  const router = useRouter();
  const first = reference ? "received" : "custom";
  const t0 = templateByKey(first)!;
  const [template, setTemplate] = useState(first);
  const [to, setTo] = useState(defaultTo);
  const [subject, setSubject] = useState(fillTemplate(t0.subject, vars));
  const [body, setBody] = useState(fillTemplate(t0.body, vars));
  // No status change is suggested until staff pick a template themselves.
  const [status, setStatus] = useState<string>("");
  const [state, setState] = useState<{ kind: "idle" | "sending" | "sent" | "error"; msg?: string }>({ kind: "idle" });

  function pick(key: string) {
    const t = templateByKey(key);
    if (!t) return;
    setTemplate(key);
    setSubject(fillTemplate(t.subject, vars));
    setBody(fillTemplate(t.body, vars));
    setStatus(reference && t.status && t.status !== currentStatus ? t.status : "");
    setState({ kind: "idle" });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (hasUnfilled(subject) || hasUnfilled(body)) {
      setState({ kind: "error", msg: "Please replace the parts in [[double brackets]] before sending." });
      return;
    }
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/admin/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to, subject, body, template, ref: reference ?? "", status }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string; statusUpdated?: boolean };
      if (!res.ok || !data.ok) throw new Error(data.error || "The email could not be sent.");
      setState({
        kind: "sent",
        msg: `Email sent to ${to}.${data.statusUpdated ? ` Status updated to ${STATUS_LABELS[status] ?? status}.` : ""}`,
      });
      router.refresh();
    } catch (err) {
      setState({ kind: "error", msg: (err as Error).message });
    }
  }

  const needsEdit = hasUnfilled(body) || hasUnfilled(subject);

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-white">Template</span>
          <select value={template} onChange={(e) => pick(e.target.value)} className={field}>
            {EMAIL_TEMPLATES.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-white">To</span>
          <input type="email" required value={to} onChange={(e) => setTo(e.target.value)} className={field} maxLength={254} />
        </label>
      </div>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-white">Subject</span>
        <input required value={subject} onChange={(e) => setSubject(e.target.value)} className={field} maxLength={200} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-white">Message</span>
        <textarea
          required
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={14}
          maxLength={10000}
          data-lenis-prevent
          className={`${field} font-[inherit] leading-relaxed`}
        />
      </label>
      {needsEdit && (
        <p className="flex items-start gap-2 text-sm text-gold-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> Replace the text in [[double brackets]] before sending.
        </p>
      )}
      {reference && (
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-white">Application status after sending</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={field}>
            <option value="">Don&apos;t change{currentStatus ? ` (currently ${STATUS_LABELS[currentStatus] ?? currentStatus})` : ""}</option>
            {Object.entries(STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                Set to {v}
              </option>
            ))}
          </select>
        </label>
      )}
      <p className="text-xs text-silver-500">
        Sent from contact@patriotfinance.site with the Patriot Finance email design; replies come to the contact@ inbox.
        Never include SSNs, bank numbers or passwords — messages containing them are blocked.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={state.kind === "sending"}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gold-400 px-6 text-sm font-semibold text-navy-950 transition-colors hover:bg-gold-300 disabled:opacity-60"
        >
          <Send className="h-4 w-4" /> {state.kind === "sending" ? "Sending…" : "Send email"}
        </button>
        {state.kind === "sent" && (
          <p role="status" className="flex items-center gap-2 text-sm text-emerald-300">
            <CheckCircle2 className="h-4 w-4" /> {state.msg}
          </p>
        )}
        {state.kind === "error" && (
          <p role="alert" className="text-sm text-red-300">
            {state.msg}
          </p>
        )}
      </div>
    </form>
  );
}
