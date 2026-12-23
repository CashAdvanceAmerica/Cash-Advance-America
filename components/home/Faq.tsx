"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";

export type FaqItem = { q: string; a: string };

export const FAQS: FaqItem[] = [
  {
    q: "Will checking my options affect my credit score?",
    a: "Pre-qualification uses a soft credit inquiry, which does not affect your credit score. If you later choose to move forward with a specific offer, the lender may perform a hard inquiry, which can affect your score. You will be told before that happens.",
  },
  {
    q: "What information do I need to apply?",
    a: "Your name, phone number, email, home address, date of birth, Social Security number, income, the amount you'd like to explore, and your bank name, routing and account number. Your SSN and date of birth are used only to verify your identity and review your credit information with your permission.",
  },
  {
    q: "How soon will I hear back?",
    a: "After your details are verified, a member of our team will get back to you within 24 hours. Submitting a request does not guarantee approval.",
  },
  {
    q: "How is my information protected?",
    a: "Every page is served over TLS encryption. Sensitive fields — Social Security number, date of birth, bank routing and account numbers — are additionally encrypted with AES-256 before they are stored, and access is restricted to authorized staff. See our Security & Encryption page for details.",
  },
  {
    q: "Why does the application ask for my bank details?",
    a: "To pre-approve eligibility we verify your bank name, account number and routing number, in line with applicable law and the Nacha Operating Rules. The ACH authorization you sign is used only if you move forward with an approved loan: it lets funds be deposited to — and, if you agree, scheduled payments drawn from — your account by ACH. You can revoke it at any time.",
  },
  {
    q: "Is Cash Advance America a government program or a bank?",
    a: "No. Cash Advance America is a private company. It is not a bank or a government agency and is not affiliated with or endorsed by any government agency.",
  },
  {
    q: "Does Cash Advance America follow US lending laws?",
    a: "Yes. Our process is designed to comply with applicable US federal and state laws and acts, including the Fair Credit Reporting Act, the Gramm-Leach-Bliley Act, the Equal Credit Opportunity Act, the Truth in Lending Act, the Electronic Fund Transfer Act, the E-SIGN Act and the Nacha Operating Rules.",
  },
];

export function Faq({ items = FAQS }: { items?: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-navy-900/10 rounded-3xl glass">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q}>
            <h3>
              <button
                type="button"
                id={`faq-btn-${i}`}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left text-base font-medium text-navy-900 sm:px-8"
              >
                {item.q}
                <Plus className={`h-5 w-5 shrink-0 text-gold-400 transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`} />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`faq-panel-${i}`}
                  role="region"
                  aria-labelledby={`faq-btn-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="px-6 pb-6 text-sm leading-relaxed text-silver-300 sm:px-8">{item.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
