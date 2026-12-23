import { useId } from "react";
import { MARK_LAYERS } from "./mark-paths";

type MarkProps = { className?: string; title?: string };

/** Cash Advance America emblem: stars-and-stripes shield with a rising arrow. */
export function BrandMark({ className, title = "Cash Advance America" }: MarkProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const fills = {
    red: `url(#r${id})`,
    white: `url(#w${id})`,
    gold: `url(#g${id})`,
    navy: "#0a1a40",
    royal: `url(#b${id})`,
    star: "#ffffff",
  };
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label={title}>
      <defs>
        <linearGradient id={`w${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#cdd6e8" />
        </linearGradient>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe09a" />
          <stop offset="0.5" stopColor="#f0ad35" />
          <stop offset="1" stopColor="#b9771a" />
        </linearGradient>
        <linearGradient id={`r${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ee2342" />
          <stop offset="1" stopColor="#a50d25" />
        </linearGradient>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2454ad" />
          <stop offset="1" stopColor="#12306b" />
        </linearGradient>
      </defs>
      {MARK_LAYERS.map((l, i) => (
        <path key={i} d={l.d} fill={fills[l.fill]} />
      ))}
    </svg>
  );
}

/** Three tapering speed lines either side of the AMERICA banner. */
function SpeedLines({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 30 16" className={`h-3 min-w-0 flex-1 ${flip ? "-scale-100" : ""}`} preserveAspectRatio="none">
      <path d="M0 1 H30 L29 4 H2 Z M5 6.5 H28 L27 9.5 H7 Z M10 12 H26 L25 15 H12 Z" fill="var(--color-patriot-500)" />
    </svg>
  );
}

type LogoProps = { className?: string; tone?: "dark" | "light" };

/** Primary horizontal logo: shield + CASH ADVANCE over the AMERICA banner. */
export function Logo({ className = "", tone = "light" }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span aria-hidden className="shrink-0">
        <BrandMark className="emblem-3d h-12 w-12" />
      </span>
      <span className="flex flex-col leading-none" aria-hidden>
        <span className={`whitespace-nowrap font-display text-[19px] font-extrabold italic ${tone === "dark" ? "text-white" : "text-navy-900"}`}>
          CASH ADVANCE
        </span>
        <span className="mt-1 flex items-center gap-1">
          <SpeedLines />
          <span className="-skew-x-[18deg] bg-gradient-to-b from-patriot-500 to-patriot-600 px-2 py-[3px]">
            <span className="block skew-x-[6deg] pl-[0.2em] font-display text-[10px] font-extrabold tracking-[0.2em] text-white">AMERICA</span>
          </span>
          <SpeedLines flip />
        </span>
      </span>
      <span className="sr-only">Cash Advance America</span>
    </span>
  );
}
