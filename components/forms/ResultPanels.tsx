"use client";

import { motion } from "motion/react";
import { BadgeCheck, Clock3, FlaskConical, Info, Landmark, SearchCheck } from "lucide-react";
import { CreditGauge } from "./CreditGauge";
import { bandFor, type BankVerification, type CreditResult } from "@/lib/credit-bands";
import { site } from "@/lib/site";

const SandboxBadge = () => (
  <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/40 bg-amber-300/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-amber-200">
    <FlaskConical className="h-3 w-3" /> Sandbox — simulated, not a real credit score
  </span>
);

export function CreditResultPanel({ credit }: { credit?: CreditResult }) {
  if (!credit) return null;
  if (credit.status !== "completed" || credit.score === undefined) {
    return (
      <div className="mx-auto mb-2 flex max-w-md items-start gap-3 rounded-2xl border border-navy-900/10 bg-navy-900/5 p-5 text-left">
        <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
        <div>
          <p className="font-semibold text-navy-900">Credit score check in progress</p>
          <p className="mt-1 text-sm text-silver-300">
            Your soft credit review is being completed as part of verification. We&apos;ll share the result when we
            contact you within {site.responseWindowHours} hours. This does not affect your credit score.
          </p>
        </div>
      </div>
    );
  }
  const band = bandFor(credit.score);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto mb-4 w-full max-w-xl rounded-3xl border border-navy-900/10 bg-gradient-to-b from-white/[0.06] to-transparent p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
          <SearchCheck className="h-4 w-4" /> Your credit score check
        </span>
        {credit.sandbox && <SandboxBadge />}
      </div>
      <div className="mt-2 flex justify-center">
        <CreditGauge score={credit.score} size={280} />
      </div>
      <p className="text-sm text-silver-300">
        Your score falls in the <strong style={{ color: band.color }}>{band.label}</strong> range ({band.min}–{band.max}).
        {credit.model ? <> Model: {credit.model}.</> : null} Soft inquiry — no impact on your credit score.
      </p>
      {credit.factors && credit.factors.length > 0 && (
        <ul className="mx-auto mt-4 max-w-md space-y-1.5 text-left text-sm text-silver-300">
          {credit.factors.map((f) => (
            <li key={f} className="flex gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" /> {f}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-[11px] leading-relaxed text-silver-500">
        Credit scores shown are for informational purposes, may differ from scores used by lenders, and are not an offer
        or approval of credit.
      </p>
    </motion.div>
  );
}

export function BankResultPanel({ bank }: { bank?: BankVerification }) {
  if (!bank) return null;
  const verified = bank.status === "verified";
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={`mx-auto mb-4 flex w-full max-w-md items-start gap-3 rounded-2xl border p-5 text-left ${
        verified ? "border-emerald-400/30 bg-emerald-400/5" : "border-navy-900/10 bg-navy-900/5"
      }`}
    >
      {verified ? <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" /> : <Landmark className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />}
      <div>
        <p className="font-semibold text-navy-900">{verified ? "Bank details verified" : bank.status === "failed" ? "Bank details need review" : "Bank verification in progress"}</p>
        <p className="mt-1 text-sm text-silver-300">
          {verified
            ? `${bank.bankName ?? "Your bank"} — account and routing number validated for eligibility pre-approval.`
            : "Our team will complete verification of your bank name, account and routing number."}
        </p>
        {bank.sandbox && <div className="mt-2"><SandboxBadge /></div>}
      </div>
    </motion.div>
  );
}
