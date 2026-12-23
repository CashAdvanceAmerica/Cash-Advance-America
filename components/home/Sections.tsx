import { ShieldCheck, Lock, Eye, FileText, KeyRound, UserCheck, ArrowRight, Mail, Clock3, Scale, SearchCheck, Phone, MapPin } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/Section";
import { BrandMark } from "@/components/brand/Logo";
import { ContactForm } from "@/components/forms/ContactForm";
import { WhatsAppIcon } from "@/components/ui/WhatsApp";
import { site } from "@/lib/site";
import { Tilt } from "@/components/ui/Tilt";
import { CtaVisual } from "@/components/three/CtaVisual";

export function TrustStrip() {
  const items = [
    { icon: Lock, label: "256-bit encryption", sub: "TLS in transit · AES-256 at rest" },
    { icon: SearchCheck, label: "Soft inquiry to check", sub: "Won't affect your credit score" },
    { icon: Scale, label: "Abides by US law", sub: "Federal & state lending acts" },
    { icon: Clock3, label: `${site.responseWindowHours}-hour follow-up`, sub: "After your details are verified" },
  ];
  return (
    <section aria-label="Our commitments" className="relative border-y border-white/10 bg-navy-900/60">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px px-5 sm:px-8 lg:grid-cols-4">
        {items.map(({ icon: Icon, label, sub }, i) => (
          <Reveal key={label} delay={i * 0.06} className="flex items-center gap-4 py-7 lg:justify-center">
            <span className="icon-3d h-11 w-11 shrink-0 rounded-xl" aria-hidden><Icon className="h-5 w-5" strokeWidth={1.7} /></span>
            <div>
              <p className="text-sm font-semibold text-white">{label}</p>
              <p className="text-xs text-silver-500">{sub}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function HowItWorks() {
  const steps = [
    { n: "01", title: "Tell us about you", body: "Share basic details — name, contact information, home address and what you're looking for. It takes a few minutes." },
    { n: "02", title: "We verify securely", body: "With your authorization, we verify your identity and review your credit information using a soft inquiry." },
    { n: "03", title: "Review your options", body: `Within ${site.responseWindowHours} hours of verification, our team reaches out to walk you through any available options. No obligation.` },
  ];
  return (
    <section className="relative py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow="How it works" title={<>Three clear steps.<br className="hidden sm:block" /> <span className="text-gradient-brand">No surprises.</span></>} />
        <div className="relative mt-16 grid gap-6 lg:grid-cols-3">
          <div aria-hidden className="hairline absolute left-[16%] right-[16%] top-12 hidden lg:block" />
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.12} className="relative">
              <div className="glass h-full rounded-3xl p-8">
                <div className="relative mb-6 grid h-24 w-24 place-items-center">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-royal-500/40 to-patriot-600/20 blur-xl" />
                  <div className="relative grid h-20 w-20 place-items-center rounded-full border border-white/15 bg-navy-900 font-display text-2xl font-semibold text-gradient-brand">
                    {s.n}
                  </div>
                </div>
                <h3 className="text-xl font-semibold">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-silver-300">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SecurityBento() {
  return (
    <section className="relative overflow-hidden py-28">
      <div aria-hidden className="absolute left-1/2 top-1/3 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-royal-700/30 blur-[140px]" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          eyebrow="Security & transparency"
          title="Your information, protected at every step."
          intro="Built with the same safeguards you'd expect from a modern financial platform — and plain-language policies that explain exactly how your data is used."
        />
        <div className="mt-16 grid gap-5 lg:grid-cols-6 lg:grid-rows-2">
          <Reveal className="lg:col-span-3 lg:row-span-2">
            <div className="glass-strong relative h-full overflow-hidden rounded-3xl p-8 sm:p-10">
              <BrandMark className="absolute -bottom-10 -right-10 w-72 opacity-[0.12]" />
              <ShieldCheck className="h-9 w-9 text-gold-400" strokeWidth={1.4} />
              <h3 className="mt-6 text-2xl font-semibold sm:text-3xl">Layered encryption</h3>
              <p className="mt-4 max-w-md leading-relaxed text-silver-300">
                Every connection uses TLS. Your Social Security number, date of birth and bank details are additionally
                encrypted with AES-256-GCM on our servers before they&apos;re stored — so they stay unreadable even at the
                database level.
              </p>
              <div className="mt-8 grid max-w-md grid-cols-2 gap-3 text-xs">
                {["HSTS + strict CSP", "Field-level AES-256", "Least-privilege access", "Rate-limited endpoints"].map((t) => (
                  <span key={t} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-silver-100">{t}</span>
                ))}
              </div>
            </div>
          </Reveal>
          {[
            { icon: KeyRound, title: "Verified bank details", body: "Bank name, account and routing number are verified lawfully to pre-approve eligibility." },
            { icon: Eye, title: "Clear consent", body: "You see exactly what you're authorizing — credit checks, e-sign and contact preferences." },
            { icon: UserCheck, title: "You stay in control", body: "Request access to or deletion of your data, and opt out of marketing at any time." },
            { icon: FileText, title: "Plain-language policies", body: "Privacy, terms and disclosures written to be read, not skimmed past." },
          ].map(({ icon: Icon, title, body }, i) => (
            <Reveal key={title} delay={0.08 * (i + 1)} className="lg:col-span-3 xl:col-span-3">
              <Tilt className="flex gap-5 rounded-3xl p-7">
                <span className="icon-3d h-12 w-12 shrink-0 rounded-2xl"><Icon className="h-5 w-5" strokeWidth={1.7} /></span>
                <div className="[transform:translateZ(24px)]">
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-silver-300">{body}</p>
                </div>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ContactSection() {
  return (
    <section id="contact" className="relative scroll-mt-28 py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.2fr]">
        <div className="min-w-0">
          <SectionHeading
            align="left"
            eyebrow="Contact"
            title="Talk to a real person."
            intro="Questions about an application, a privacy request, or anything else — send us a note and our team will reply within one business day."
          />
          <Reveal delay={0.1} className="mt-10 space-y-4">
            <a href={`mailto:${site.email.contact}`} className="glass flex items-center gap-4 rounded-2xl p-5 transition hover:border-gold-400/40">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold-400/10 text-gold-400"><Mail className="h-5 w-5" /></span>
              <span className="min-w-0">
                <span className="block text-xs uppercase tracking-widest text-silver-500">Email</span>
                <span className="break-all font-medium text-white">{site.email.contact}</span>
              </span>
            </a>
            <a href={site.whatsapp.url} target="_blank" rel="noopener noreferrer" className="glass flex items-center gap-4 rounded-2xl p-5 transition hover:border-[#25D366]/50">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#25D366]/15 text-[#25D366]"><WhatsAppIcon className="h-5 w-5" /></span>
              <span className="min-w-0">
                <span className="block text-xs uppercase tracking-widest text-silver-500">WhatsApp</span>
                <span className="font-medium text-white">{site.whatsapp.display}</span>
              </span>
            </a>
            {site.phone && (
              <a href={site.phoneHref} className="glass flex items-center gap-4 rounded-2xl p-5 transition hover:border-gold-400/40">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold-400/10 text-gold-400"><Phone className="h-5 w-5" /></span>
                <span className="min-w-0">
                  <span className="block text-xs uppercase tracking-widest text-silver-500">Call us</span>
                  <span className="font-medium text-white">{site.phone}</span>
                </span>
              </a>
            )}
            {site.address && (
              <div className="glass overflow-hidden rounded-2xl">
                <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-5 transition hover:bg-white/[0.03]">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold-400/10 text-gold-400"><MapPin className="h-5 w-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs uppercase tracking-widest text-silver-500">Office</span>
                    <address className="font-medium not-italic text-white">
                      {site.addressLines[0]}
                      <br />
                      {site.addressLines[1]}
                    </address>
                  </span>
                  <span className="hidden text-xs font-semibold text-gold-400 sm:block">Directions →</span>
                </a>
                <div className="relative h-56 border-t border-white/10 bg-navy-900 sm:h-64" data-lenis-prevent>
                  <iframe
                    title={`Map: ${site.address}`}
                    src={site.mapsEmbedUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="absolute inset-0 h-full w-full border-0 [filter:invert(90%)_hue-rotate(180deg)_saturate(0.7)_brightness(0.95)]"
                  />
                </div>
              </div>
            )}
            <p className="text-xs leading-relaxed text-silver-500">
              Official messages from us only come from <span className="text-silver-300">@cashadvanceamerica.site</span>. If you
              receive a suspicious message claiming to be from {site.name}, forward it to {site.email.contact}.
            </p>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <div className="glass-strong rounded-[28px] p-6 sm:p-10">
            <ContactForm />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function CtaBand({ title = "Ready to see your options?", body = "Start with a quick pre-qualification. It uses a soft inquiry and there's no obligation." }: { title?: string; body?: string }) {
  return (
    <section className="relative px-5 py-10 sm:px-8">
      <Reveal className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-br from-royal-700 via-navy-900 to-navy-950 p-10 sm:p-16">
        <div aria-hidden className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-patriot-600/30 blur-[100px]" />
        <div aria-hidden className="absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-gold-400/15 blur-[100px]" />
        <CtaVisual />
        <div className="relative max-w-2xl md:max-w-[56%]">
          <h2 className="text-3xl font-semibold sm:text-5xl">{title}</h2>
          <p className="mt-4 text-lg text-silver-300">{body}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/apply">Apply Now <ArrowRight className="h-4 w-4" /></ButtonLink>
            <ButtonLink href="/apply" variant="secondary">Start full application</ButtonLink>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
