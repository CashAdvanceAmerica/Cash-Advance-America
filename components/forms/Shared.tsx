"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, ShieldCheck, AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { CheckboxField } from "./Fields";
import { site } from "@/lib/site";

type CheckProps = { name: string; checked: boolean; error?: string; onChange: (v: boolean) => void };

const L = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} target="_blank" rel="noopener" className="font-medium text-gold-400 underline underline-offset-2 hover:text-gold-300">
    {children}
  </Link>
);

export function ConsentTerms(p: CheckProps) {
  return (
    <CheckboxField {...p}>
      I have read and agree to the <L href="/legal/terms">Terms of Use</L> and acknowledge the{" "}
      <L href="/legal/privacy">Privacy Policy</L>, including the Privacy Notice and how my information may be shared.
    </CheckboxField>
  );
}

export function ConsentEsign(p: CheckProps) {
  return (
    <CheckboxField {...p}>
      I consent to receive disclosures, notices and records electronically and to sign electronically, as described in
      the <L href="/legal/e-sign-consent">E-Sign Consent</L>. I can access and keep electronic records and may withdraw
      consent at any time.
    </CheckboxField>
  );
}

export function ConsentCredit(p: CheckProps) {
  return (
    <CheckboxField {...p}>
      <strong className="text-navy-900">Credit authorization (written instructions).</strong> I authorize {site.name}
      {site.businessModel === "broker" ? " and its lending partners" : ""} to obtain my consumer credit report and related
      information from one or more consumer reporting agencies under the Fair Credit Reporting Act, to verify my identity
      and evaluate my request. Pre-qualification uses a soft inquiry that does not affect my credit score. See the{" "}
      <L href="/legal/credit-authorization">Credit Authorization</L>.
    </CheckboxField>
  );
}

export function ConsentContact(p: CheckProps) {
  return (
    <CheckboxField {...p} required={false}>
      I agree that {site.name} may contact me by phone call and text message, including with automated technology, at the
      number I provided, about my request. Consent is not a condition of any loan or service. Message and data rates may
      apply; message frequency varies. Reply STOP to opt out or HELP for help.
    </CheckboxField>
  );
}

export function StepIndicator({ steps, current }: { steps: string[]; current: number }) {
  return (
    <div className="mb-8">
      {/* Phones: one clear line for the current step, so long labels never clip. */}
      <p className="mb-3 text-xs font-medium uppercase tracking-wider text-navy-900 sm:hidden" aria-hidden>
        <span className="text-gold-400">Step {current + 1} of {steps.length}</span> · {steps[current]}
      </p>
      <ol className="grid gap-2" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }} aria-label="Progress">
        {steps.map((s, i) => {
          const state = i < current ? "done" : i === current ? "current" : "todo";
          return (
            <li key={s} aria-current={state === "current" ? "step" : undefined} className="min-w-0">
              <div className="h-1 overflow-hidden rounded-full bg-navy-900/10">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-patriot-500 to-gold-400"
                  initial={false}
                  animate={{ width: state === "todo" ? "0%" : "100%" }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
              <p className={`mt-2 hidden truncate text-[11px] font-medium uppercase tracking-wider sm:block ${state === "todo" ? "text-silver-500" : "text-navy-900"}`}>
                <span className="text-gold-400">{String(i + 1).padStart(2, "0")}</span> {s}
              </p>
              <span className="sr-only">{`Step ${i + 1}: ${s}${state === "done" ? " (complete)" : ""}`}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function StepTransition({ step, children }: { step: number; children: ReactNode }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={step}
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -24 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-5"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-patriot-500/40 bg-patriot-600/10 px-4 py-3 text-sm text-red-700">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-patriot-500" aria-hidden /> {message}
    </div>
  );
}

export function WizardNav({
  step,
  last,
  submitting,
  onBack,
  submitLabel,
}: {
  step: number;
  last: number;
  submitting: boolean;
  onBack: () => void;
  submitLabel: string;
}) {
  return (
    <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
      {step > 0 ? (
        <Button type="button" variant="ghost" onClick={onBack} className="px-0">
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
      ) : (
        <span className="hidden text-xs text-silver-500 sm:flex sm:items-center sm:gap-1.5">
          <ShieldCheck className="h-4 w-4 text-gold-400" aria-hidden /> Your information is encrypted
        </span>
      )}
      <Button type="submit" disabled={submitting} className="w-full sm:w-auto sm:min-w-48">
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Submitting securely…
          </>
        ) : step === last ? (
          <>
            {submitLabel} <ShieldCheck className="h-4 w-4" />
          </>
        ) : (
          <>
            Continue <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>
    </div>
  );
}

export function SuccessPanel({ referenceId, title = "Thank you for submitting!", next, children }: { referenceId: string | null; title?: string; next?: ReactNode; children?: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center px-2 py-6 text-center"
      role="status"
      aria-live="polite"
    >
      <motion.div
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.15 }}
        className="relative mb-6 grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-emerald-400/25 to-emerald-400/5 ring-1 ring-emerald-300/40"
      >
        <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/10" aria-hidden />
        <CheckCircle2 className="h-10 w-10 text-emerald-300" strokeWidth={1.6} />
      </motion.div>
      <h2 className="text-3xl font-semibold">{title}</h2>
      {children && <div className="mt-6 w-full">{children}</div>}
      <p className="mt-4 max-w-md text-base leading-relaxed text-silver-300">
        After verification of your details, we will get back to you within the next{" "}
        <strong className="text-navy-900">{site.responseWindowHours} hours</strong>.
      </p>
      {referenceId && (
        <div className="mt-6 rounded-2xl border border-navy-900/10 bg-navy-900/5 px-6 py-4">
          <p className="text-[11px] uppercase tracking-[0.2em] text-silver-500">Reference ID</p>
          <p className="mt-1 font-mono text-xl font-semibold tracking-wider text-gold-300">{referenceId}</p>
          <p className="mt-1 text-xs text-silver-500">Keep this for your records. A confirmation email is on its way.</p>
        </div>
      )}
      <ul className="mt-8 w-full max-w-md space-y-3 text-left text-sm text-silver-300">
        <li className="flex gap-3"><span className="text-gold-400">01</span> We verify the details you submitted.</li>
        <li className="flex gap-3"><span className="text-gold-400">02</span> <span>A team member contacts you by phone or email from <span className="text-navy-900">@cashadvanceamerica.site</span>.</span></li>
        <li className="flex gap-3"><span className="text-gold-400">03</span> You review any available options — there&apos;s no obligation to accept.</li>
      </ul>
      <p className="mt-6 max-w-md text-xs text-silver-500">
        Submitting a request does not guarantee approval.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        {next}
        <ButtonLink href="/" variant="secondary">Back to home</ButtonLink>
      </div>
    </motion.div>
  );
}

export function FormCard({ children }: { children: ReactNode }) {
  return (
    <div className="glass-strong relative rounded-[28px] p-6 sm:p-10">
      <div aria-hidden className="hairline absolute inset-x-10 top-0" />
      {children}
    </div>
  );
}
