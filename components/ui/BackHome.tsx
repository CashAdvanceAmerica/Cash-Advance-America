import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";

/** "Back to home" link used across inner pages. */
export function BackHome({ label = "Back to home", className = "" }: { label?: string; className?: string }) {
  return (
    <Link
      href="/"
      className={`group inline-flex min-h-11 w-fit items-center gap-2 rounded-full border border-navy-900/15 bg-white/60 px-4 text-sm font-medium text-silver-100 backdrop-blur transition hover:border-gold-400/60 hover:text-navy-900 ${className}`}
    >
      <ArrowLeft className="h-4 w-4 text-gold-400 transition-transform group-hover:-translate-x-0.5" aria-hidden />
      {label}
    </Link>
  );
}

/** Larger end-of-page block: back to the homepage. */
export function BackHomeBar({ text = "Finished here?" }: { text?: string }) {
  return (
    <div className="mx-auto mt-6 flex max-w-7xl flex-wrap items-center justify-between gap-4 rounded-2xl border border-navy-900/10 bg-navy-900/[0.03] px-5 py-4 sm:px-6">
      <p className="flex items-center gap-2 text-sm text-silver-300">
        <Home className="h-4 w-4 text-gold-400" aria-hidden /> {text}
      </p>
      <BackHome label="Back to homepage" />
    </div>
  );
}
