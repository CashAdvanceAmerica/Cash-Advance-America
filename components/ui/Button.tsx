import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";

const base =
  "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-3.5 text-sm font-semibold tracking-wide transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-b from-patriot-500 to-patriot-600 text-white shadow-[0_10px_30px_-10px_rgba(200,16,46,0.8),inset_0_1px_0_rgba(255,255,255,0.25)] hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-12px_rgba(200,16,46,0.9),inset_0_1px_0_rgba(255,255,255,0.3)]",
  secondary:
    "glass text-navy-900 hover:-translate-y-0.5 hover:border-gold-400/50 hover:bg-navy-900/5",
  ghost: "text-silver-100 hover:text-gold-300",
};

const Shine = () => (
  <span
    aria-hidden
    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
  />
);

export function ButtonLink({
  href,
  variant = "primary",
  className = "",
  children,
  ...rest
}: { href: string; variant?: Variant; className?: string; children: ReactNode } & Omit<ComponentProps<typeof Link>, "href">) {
  return (
    <Link href={href} className={`${base} ${variants[variant]} ${className}`} {...rest}>
      {variant === "primary" && <Shine />}
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </Link>
  );
}

export function Button({
  variant = "primary",
  className = "",
  children,
  ...rest
}: { variant?: Variant } & ComponentProps<"button">) {
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...rest}>
      {variant === "primary" && <Shine />}
      <span className="relative inline-flex items-center gap-2">{children}</span>
    </button>
  );
}
