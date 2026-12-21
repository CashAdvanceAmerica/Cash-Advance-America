import Link from "next/link";
import { Mail, Phone, ShieldCheck, MapPin } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { site, nav, legalLinks } from "@/lib/site";
import { WhatsAppIcon } from "@/components/ui/WhatsApp";
import { ComplianceBadgeRow, BADGE_NOTE } from "@/components/ui/ComplianceBadges";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative mt-24 border-t border-white/10 bg-navy-950">
      <div aria-hidden className="hairline absolute inset-x-0 top-0" />
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr_1fr]">
          <div className="flex flex-col gap-5">
            <Logo />
            <p className="max-w-sm text-sm leading-relaxed text-silver-500">{site.tagline}</p>
            <a href={`mailto:${site.email.contact}`} className="inline-flex items-center gap-2 text-sm text-silver-300 hover:text-gold-300">
              <Mail className="h-4 w-4 text-gold-400" aria-hidden /> {site.email.contact}
            </a>
            <a href={site.whatsapp.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-silver-300 hover:text-[#25D366]">
              <WhatsAppIcon className="h-4 w-4 text-[#25D366]" /> WhatsApp {site.whatsapp.display}
            </a>
            {site.phone && (
              <a href={site.phoneHref} className="inline-flex items-center gap-2 text-sm text-silver-300 hover:text-gold-300">
                <Phone className="h-4 w-4 text-gold-400" aria-hidden /> {site.phone}
              </a>
            )}
            {site.address && (
              <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-2 text-sm text-silver-300 hover:text-gold-300">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden />
                <address className="not-italic">{site.address}</address>
              </a>
            )}
            <p className="inline-flex items-center gap-2 text-xs text-silver-500">
              <ShieldCheck className="h-4 w-4 text-gold-400" aria-hidden /> TLS-encrypted connection · AES-256 encrypted sensitive data
            </p>
          </div>

          <div>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-silver-500">Explore</h2>
            <ul className="space-y-2.5">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="text-sm text-silver-300 hover:text-white">{n.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-silver-500">Legal</h2>
            <ul className="space-y-2.5">
              {legalLinks.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="text-sm text-silver-300 hover:text-white">{n.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 border-t border-white/10 pt-8">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-silver-500">Security &amp; compliance</h2>
          <ComplianceBadgeRow />
          <p className="mt-3 text-[11px] text-silver-500">{BADGE_NOTE}</p>
        </div>

        <div className="mt-8 space-y-3 border-t border-white/10 pt-8 text-xs leading-relaxed text-silver-500">
          <p>
            <strong className="text-silver-300">Important information.</strong>{" "}
            {site.businessModel === "broker"
              ? `${site.name} is not a lender and does not make credit decisions. We help consumers explore financing options and, with your permission, may share your request with lenders or funding partners who make their own decisions.`
              : `${site.name} makes credit decisions based on its own underwriting criteria.`}{" "}
            Submitting a request does not guarantee approval, a specific rate, or a specific loan amount. Loan
            availability, amounts, rates, fees and terms vary by applicant, state and lending partner, and are
            subject to verification and eligibility requirements. Not all applicants will qualify, and options are
            not available in all states.
          </p>
          <p>
            {site.name} is a private company. It is not a bank, is not a government agency, and is not affiliated with,
            endorsed by, or acting on behalf of the United States government or any government agency.
          </p>
          <p>
            Checking your options may involve a soft credit inquiry, which does not affect your credit score. If you
            choose to proceed with a specific lender, that lender may perform a hard credit inquiry, which may affect
            your credit score.
          </p>
          <p>{site.compliance.statement}</p>
          {site.nmls && <p>NMLS ID: {site.nmls}. <Link href="/legal/disclosures" className="underline">State licenses</Link>.</p>}
          <p className="pt-2">
            © {year} {site.legalName ?? site.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
