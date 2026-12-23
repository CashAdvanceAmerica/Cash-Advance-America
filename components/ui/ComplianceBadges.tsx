import Link from "next/link";
import {
  Lock,
  KeyRound,
  ShieldCheck,
  SearchCheck,
  Scale,
  PenLine,
  Landmark,
  PhoneCall,
  EyeOff,
  type LucideIcon,
} from "lucide-react";

/**
 * Security & compliance badges.
 *
 * Each badge describes a safeguard this site actually implements or a law its
 * process is built to follow, and links to the page that explains it. These are
 * NOT third-party certifications or seals, and the page says so.
 */
export type Badge = { code: string; title: string; detail: string; href: string; icon: LucideIcon };

export const BADGES: Badge[] = [
  { code: "TLS", title: "Secure connection", detail: "256-bit TLS encryption in transit", href: "/legal/security", icon: Lock },
  { code: "AES-256", title: "Encrypted data", detail: "SSN & bank numbers encrypted at rest", href: "/legal/security", icon: KeyRound },
  { code: "GLBA", title: "Safeguards Rule", detail: "Written privacy & data-security program", href: "/legal/security", icon: ShieldCheck },
  { code: "FCRA", title: "Fair Credit Reporting", detail: "Soft credit check only with your consent", href: "/legal/credit-authorization", icon: SearchCheck },
  { code: "ECOA", title: "Equal Credit Opportunity", detail: "Fair lending under Regulation B", href: "/legal/disclosures", icon: Scale },
  { code: "E-SIGN", title: "E-SIGN Act", detail: "Lawful electronic consent & signatures", href: "/legal/e-sign-consent", icon: PenLine },
  { code: "NACHA", title: "ACH authorization", detail: "Bank verification under Nacha rules", href: "/legal/privacy", icon: Landmark },
  { code: "TCPA", title: "Consent-based contact", detail: "Calls & texts only with your permission", href: "/legal/privacy#choices", icon: PhoneCall },
  { code: "CCPA", title: "Privacy rights", detail: "We never sell your personal information", href: "/legal/privacy#california", icon: EyeOff },
];

export const BADGE_NOTE =
  "Badges describe the security measures we use and the US laws our process is designed to follow. They are not third-party certifications or endorsements.";

/** Full badge grid — home page and Security page. */
export function ComplianceBadgeGrid({ badges = BADGES, narrow = false }: { badges?: Badge[]; narrow?: boolean }) {
  return (
    <div>
      <ul className={`m-0 grid list-none grid-cols-2 gap-3 space-y-0 p-0 sm:grid-cols-3 ${narrow ? "" : "lg:grid-cols-9 lg:gap-4"}`}>
        {badges.map(({ code, title, detail, href, icon: Icon }) => (
          <li key={code}>
            <Link
              href={href}
              className="group flex h-full flex-col no-underline items-center rounded-2xl border border-navy-900/10 bg-white/85 px-3 py-5 backdrop-blur-sm text-center transition hover:border-gold-400/50 hover:bg-white"
            >
              <span className="relative grid h-16 w-16 place-items-center">
                {/* Seal: gold ring + navy core */}
                <span aria-hidden className="absolute inset-0 rounded-full bg-[conic-gradient(from_210deg,#e9a63a,#8a6f36,#F1D89B,#8a6f36,#e9a63a)] opacity-90" />
                <span aria-hidden className="absolute inset-[3px] rounded-full bg-white" />
                <span aria-hidden className="absolute inset-[7px] rounded-full border border-dashed border-gold-400/40" />
                <Icon className="relative h-6 w-6 text-gold-400 transition group-hover:scale-110" strokeWidth={1.6} aria-hidden />
              </span>
              <span className="mt-3 text-sm font-bold tracking-wide text-navy-900">{code}</span>
              <span className="mt-0.5 text-xs font-medium text-silver-100">{title}</span>
              <span className="mt-1 text-[11px] leading-snug text-silver-500">{detail}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-5 mb-0 text-center text-xs text-silver-500">{BADGE_NOTE}</p>
    </div>
  );
}

/** Compact pill row — footer and application page. */
export function ComplianceBadgeRow({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`} aria-label="Security and compliance">
      {BADGES.map(({ code, title, href, icon: Icon }) => (
        <li key={code}>
          <Link
            href={href}
            title={title}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-gold-400/30 bg-gold-400/[0.06] px-3 py-1 text-[11px] font-semibold tracking-wide text-silver-100 transition hover:border-gold-400/70 hover:text-navy-900"
          >
            <Icon className="h-3.5 w-3.5 text-gold-400" aria-hidden /> {code}
          </Link>
        </li>
      ))}
    </ul>
  );
}
