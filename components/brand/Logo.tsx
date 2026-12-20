import { useId } from "react";
import { EAGLE_LAYERS } from "./eagle-paths";

type MarkProps = { className?: string; title?: string; /** "dark" bg (default) uses navy cut-outs; "light" bg uses the same palette */ tone?: "dark" | "light" };

export function EagleMark({ className, title = "Patriot Finance", tone = "dark" }: MarkProps) {
  const id = useId().replace(/:/g, "");
  const navy = tone === "dark" ? "#07152F" : "#ffffff";
  const fills: Record<string, string> = {
    red: `url(#r${id})`,
    white: tone === "dark" ? `url(#w${id})` : `url(#wl${id})`,
    gold: `url(#g${id})`,
    navy,
    royal: "#12346B",
    eye: "#d9a441",
    star: "#ffffff",
  };
  return (
    <svg viewBox="0 0 120 100" className={className} role="img" aria-label={title}>
      <defs>
        <linearGradient id={`w${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c9d2e3" />
        </linearGradient>
        <linearGradient id={`wl${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1a3f7d" />
          <stop offset="1" stopColor="#07152F" />
        </linearGradient>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6d27a" />
          <stop offset="1" stopColor="#d99a2b" />
        </linearGradient>
        <linearGradient id={`r${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e03a4f" />
          <stop offset="1" stopColor="#a81c2f" />
        </linearGradient>
      </defs>
      {EAGLE_LAYERS.map((l, i) => (
        <path key={i} d={l.d} fill={fills[l.fill]} />
      ))}
    </svg>
  );
}

type LogoProps = { className?: string; tone?: "dark" | "light"; compact?: boolean };

/** Primary horizontal logo: eagle mark + PATRIOT / — FINANCE — wordmark. */
export function Logo({ className = "", tone = "dark", compact = false }: LogoProps) {
  const word = tone === "dark" ? "text-white" : "text-navy-900";
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <EagleMark className="h-10 w-12 shrink-0 drop-shadow-[0_4px_14px_rgba(201,38,58,0.25)]" tone={tone} />
      {!compact && (
        <>
          <span aria-hidden className="h-8 w-px bg-gradient-to-b from-transparent via-gold-400/80 to-transparent" />
          <span className="flex flex-col leading-none" aria-hidden>
            <span className={`font-display text-[19px] font-extrabold italic tracking-[0.02em] ${word}`}>
              PATRIOT
            </span>
            <span className="mt-1 flex items-center gap-1.5">
              <span className="hidden h-px w-3 bg-gold-400 min-[360px]:block" />
              <span className="font-display text-[9.5px] font-bold tracking-[0.42em] text-gold-400">FINANCE</span>
              <span className="hidden h-px w-3 bg-gold-400 min-[360px]:block" />
            </span>
          </span>
          <span className="sr-only">Patriot Finance</span>
        </>
      )}
    </span>
  );
}
