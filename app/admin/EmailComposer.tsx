"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Send, CheckCircle2, AlertTriangle, Paperclip, X, FileText } from "lucide-react";
import { ATTACHMENT_RULES, formatBytes } from "@/lib/attachments";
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
  "w-full rounded-xl border border-navy-900/15 bg-white/60 px-4 py-3 text-base text-navy-900 outline-none focus:border-gold-400";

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
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  function addFiles(list: FileList | null) {
    if (!list?.length) return;
    const allowed = ATTACHMENT_RULES.accept.split(",");
    let next = [...files];
    let err = "";
    for (const f of Array.from(list)) {
      const ext = "." + (f.name.split(".").pop() ?? "").toLowerCase();
      if (ext === ".csv") err = `${f.name}: CSV files can't be emailed (exports contain full SSNs and bank numbers).`;
      else if (!allowed.includes(ext)) err = `${f.name}: file type not allowed.`;
      else if (f.size > ATTACHMENT_RULES.maxFileBytes) err = `${f.name} is larger than ${ATTACHMENT_RULES.maxFileMb} MB.`;
      else if (next.length >= ATTACHMENT_RULES.maxFiles) err = `You can attach up to ${ATTACHMENT_RULES.maxFiles} files.`;
      else if (next.reduce((n, x) => n + x.size, 0) + f.size > ATTACHMENT_RULES.maxTotalBytes)
        err = `Attachments can total up to ${ATTACHMENT_RULES.maxTotalMb} MB.`;
      else if (!next.some((x) => x.name === f.name && x.size === f.size)) next = [...next, f];
    }
    setFiles(next);
    setFileError(err);
    if (fileInput.current) fileInput.current.value = "";
  }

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
      const fd = new FormData();
      fd.set("to", to);
      fd.set("subject", subject);
      fd.set("body", body);
      fd.set("template", template);
      fd.set("ref", reference ?? "");
      fd.set("status", status);
      for (const f of files) fd.append("files", f, f.name);
      const res = await fetch("/api/admin/email", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; statusUpdated?: boolean };
      if (!res.ok || !data.ok) throw new Error(data.error || "The email could not be sent.");
      setState({
        kind: "sent",
        msg: `Email sent to ${to}${files.length ? ` with ${files.length} attachment${files.length > 1 ? "s" : ""}` : ""}.${
          data.statusUpdated ? ` Status updated to ${STATUS_LABELS[status] ?? status}.` : ""
        }`,
      });
      setFiles([]);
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
          <span className="mb-1.5 block text-sm font-medium text-navy-900">Template</span>
          <select value={template} onChange={(e) => pick(e.target.value)} className={field}>
            {EMAIL_TEMPLATES.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-navy-900">To</span>
          <input type="email" required value={to} onChange={(e) => setTo(e.target.value)} className={field} maxLength={254} />
        </label>
      </div>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-navy-900">Subject</span>
        <input required value={subject} onChange={(e) => setSubject(e.target.value)} className={field} maxLength={200} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-navy-900">Message</span>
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
      <div>
        <span className="mb-1.5 block text-sm font-medium text-navy-900">Attachments</span>
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            addFiles(e.dataTransfer.files);
          }}
          className="rounded-xl border border-dashed border-navy-900/20 bg-white/40 p-4"
        >
          <input
            ref={fileInput}
            type="file"
            multiple
            accept={ATTACHMENT_RULES.accept}
            onChange={(e) => addFiles(e.target.files)}
            className="sr-only"
            id={`files-${reference ?? "new"}`}
          />
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor={`files-${reference ?? "new"}`}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-navy-900/15 px-5 text-sm font-semibold text-navy-900 transition-colors hover:bg-navy-900/10"
            >
              <Paperclip className="h-4 w-4" /> Upload files
            </label>
            <span className="text-xs text-silver-500">
              or drag &amp; drop · up to {ATTACHMENT_RULES.maxFiles} files, {ATTACHMENT_RULES.maxFileMb} MB each,{" "}
              {ATTACHMENT_RULES.maxTotalMb} MB total · {ATTACHMENT_RULES.label}
            </span>
          </div>
          {files.length > 0 && (
            <ul className="mt-3 space-y-2">
              {files.map((f, i) => (
                <li key={`${f.name}-${i}`} className="flex items-center gap-3 rounded-lg bg-navy-900/5 px-3 py-2 text-sm">
                  <FileText className="h-4 w-4 shrink-0 text-gold-400" />
                  <span className="min-w-0 flex-1 truncate text-navy-900">{f.name}</span>
                  <span className="text-xs text-silver-500">{formatBytes(f.size)}</span>
                  <button
                    type="button"
                    onClick={() => setFiles(files.filter((_, j) => j !== i))}
                    className="grid h-8 w-8 place-items-center rounded-full text-silver-300 hover:bg-navy-900/10 hover:text-navy-900"
                    aria-label={`Remove ${f.name}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {fileError && (
            <p role="alert" className="mt-2 text-sm text-red-300">
              {fileError}
            </p>
          )}
        </div>
      </div>
      {needsEdit && (
        <p className="flex items-start gap-2 text-sm text-gold-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> Replace the text in [[double brackets]] before sending.
        </p>
      )}
      {reference && (
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-navy-900">Application status after sending</span>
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
        Sent from contact@cashadvanceamerica.site with the Cash Advance America email design; replies come to the contact@ inbox.
        Never include SSNs, bank numbers or passwords — in the message or in attachments.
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
