"use client";

import { contactSchema } from "@/lib/validation";
import { useFormFlow } from "./useFormFlow";
import { TextField, SelectField, CheckboxField, Honeypot } from "./Fields";
import { maskPhone } from "./masks";
import { FormError } from "./Shared";
import { Button } from "@/components/ui/Button";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import Link from "next/link";

const initial = { name: "", email: "", phone: "", topic: "general", message: "", consentTerms: false, website: "" };
const TOPICS = [["general", "General question"], ["application", "My application"], ["privacy", "Privacy request"], ["complaint", "Complaint"], ["other", "Other"]] as const;

export function ContactForm() {
  const f = useFormFlow({ schema: contactSchema, endpoint: "/api/contact", initial });
  const v = f.values as Record<string, string>;

  if (f.status === "success")
    return (
      <div role="status" className="flex flex-col items-center gap-3 py-10 text-center">
        <CheckCircle2 className="h-12 w-12 text-emerald-300" strokeWidth={1.5} />
        <h3 className="text-2xl font-semibold">Message received</h3>
        <p className="text-silver-300">Thank you — we&apos;ll reply within one business day. Reference {f.referenceId}.</p>
      </div>
    );

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); f.submit(); }} className="relative space-y-4">
      <Honeypot value={v.website} onChange={(x) => f.set("website", x)} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Your name" autoComplete="name" {...f.fieldProps("name")} />
        <TextField label="Email address" type="email" inputMode="email" autoComplete="email" {...f.fieldProps("email")} />
        <TextField label="Phone" type="tel" inputMode="tel" required={false} autoComplete="tel-national" mask={maskPhone} {...f.fieldProps("phone")} />
        <SelectField label="Topic" options={TOPICS} {...f.fieldProps("topic")} />
      </div>
      <div>
        <div className="relative">
          <textarea
            id="f-message"
            name="message"
            rows={5}
            maxLength={2000}
            placeholder="How can we help?"
            value={v.message}
            onChange={(e) => f.set("message", e.target.value)}
            onBlur={() => undefined}
            aria-invalid={Boolean(f.errors.message)}
            aria-label="Message"
            className={`w-full resize-none rounded-xl border bg-white/60 px-4 py-3.5 text-[15px] text-navy-900 placeholder-silver-500 outline-none transition focus:ring-4 ${f.errors.message ? "border-patriot-500/80 focus:ring-patriot-500/15" : "border-navy-900/12 focus:border-gold-400/70 focus:ring-gold-400/10"}`}
          />
        </div>
        {f.errors.message && <p role="alert" className="mt-1.5 text-xs text-patriot-500">{f.errors.message}</p>}
        <p className="mt-1.5 text-xs text-silver-500">Please don&apos;t include your SSN or account numbers in this message.</p>
      </div>
      <CheckboxField {...f.checkProps("consentTerms")}>
        I acknowledge the <Link href="/legal/privacy" className="text-gold-400 underline">Privacy Policy</Link>.
      </CheckboxField>
      <FormError message={f.formError} />
      <Button type="submit" disabled={f.status === "submitting"} className="w-full sm:w-auto">
        {f.status === "submitting" ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : <>Send message <Send className="h-4 w-4" /></>}
      </Button>
    </form>
  );
}
