/**
 * Central business configuration.
 *
 * COMPLIANCE NOTE: Fields set to `null` MUST be completed with verified
 * information before launch. Components hide these lines when null rather
 * than displaying invented data. See README → "Pre-launch compliance checklist".
 */
export const site = {
  name: "Cash Advance America",
  legalName: null as string | null, // e.g. "Cash Advance America LLC" — exact registered entity name
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://cashadvanceamerica.site",
  tagline: "Fast Funds for Life's Next Step",
  description:
    "Explore personal, business, auto and debt consolidation financing options with a clear, secure digital experience from Cash Advance America.",
  email: {
    contact: "contact@cashadvanceamerica.site",
    noreply: "noreply@cashadvanceamerica.site",
  },
  phone: "+1 (856) 369-7859" as string | null, // customer-service number (separate from WhatsApp)
  phoneHref: "tel:+18563697859",
  whatsapp: {
    number: "+17278080006",
    display: "+1 (727) 808-0006",
    /** wa.me link with a neutral pre-filled greeting (never ask users to send SSN or bank details here). */
    url: "https://wa.me/17278080006?text=" + encodeURIComponent("Hi Cash Advance America, I have a question."),
  },
  address: "94 E River Dr, East Hartford, CT 06108, USA" as string | null, // physical business address
  addressLines: ["94 E River Dr", "East Hartford, CT 06108", "United States"],
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("94 E River Dr, East Hartford, CT 06108"),
  mapsEmbedUrl: "https://www.google.com/maps?q=" + encodeURIComponent("94 E River Dr, East Hartford, CT 06108") + "&z=15&output=embed",
  nmls: null as string | null, // NMLS ID, if applicable
  stateLicenses: [] as { state: string; license: string }[],
  /**
   * How the business operates. Drives the footer disclosure wording.
   * "lender"  – Cash Advance America funds loans itself.
   * "broker"  – Cash Advance America connects consumers with third-party lenders.
   */
  businessModel: "broker" as "lender" | "broker",
  responseWindowHours: 24,
  /** Shown wherever bank details are requested. */
  compliance: {
    headline: "Compliant, lawful verification",
    statement:
      "Our verification process is designed to comply with applicable federal and state law — including the Fair Credit Reporting Act, the Gramm-Leach-Bliley Act, the Electronic Fund Transfer Act (Regulation E) and the Nacha Operating Rules. To pre-approve your eligibility, and only with your authorization, we verify the banking details you provide — bank name, account number and routing number — together with your identity and credit information.",
  },
  lastUpdated: "December 23, 2026",
} as const;

export const nav = [
  { href: "/", label: "Home" },
  { href: "/loan-options", label: "Loan Options" },
  { href: "/apply", label: "Apply & Check Credit" },
  { href: "/#faq", label: "FAQ" },
  { href: "/#contact", label: "Contact" },
] as const;

export const legalLinks = [
  { href: "/legal/privacy", label: "Privacy Policy" },
  { href: "/legal/terms", label: "Terms of Use" },
  { href: "/legal/security", label: "Security & Encryption" },
  { href: "/legal/disclosures", label: "Lending Disclosures" },
  { href: "/legal/e-sign-consent", label: "E-Sign Consent" },
  { href: "/legal/credit-authorization", label: "Credit Authorization" },
  { href: "/legal/privacy#california", label: "Do Not Sell or Share My Info" },
] as const;
