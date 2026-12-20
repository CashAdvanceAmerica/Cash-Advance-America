import { Wallet, Briefcase, Car, Layers, type LucideIcon } from "lucide-react";

export type LoanProduct = {
  slug: string;
  title: string;
  short: string;
  icon: LucideIcon;
  accent: string; // tailwind gradient classes
  uses: string[];
  needs: string[];
  consider: string[];
};

/**
 * Product descriptions are intentionally general. Do NOT add rates, APRs,
 * amounts or terms here unless they are verified and accompanied by the
 * disclosures required by TILA / Regulation Z and applicable state law.
 */
export const LOANS: LoanProduct[] = [
  {
    slug: "personal",
    title: "Personal Loans",
    short: "Explore financing options for personal expenses and planned purchases.",
    icon: Wallet,
    accent: "from-patriot-500/30 to-patriot-600/5",
    uses: ["Planned purchases", "Home improvement projects", "Medical or dental expenses", "Major life events"],
    needs: ["Government-issued photo ID", "Proof of income", "Active bank account", "Contact and address details"],
    consider: [
      "Compare the APR, not just the monthly payment.",
      "Ask whether there are origination fees or prepayment penalties.",
      "Borrow only what you need and can comfortably repay.",
    ],
  },
  {
    slug: "business",
    title: "Business Funding",
    short: "Explore potential funding options for business needs.",
    icon: Briefcase,
    accent: "from-gold-400/30 to-gold-400/5",
    uses: ["Working capital", "Equipment purchases", "Inventory", "Expansion or seasonal needs"],
    needs: ["Business information and EIN", "Time in business", "Recent business bank statements", "Owner identification"],
    consider: [
      "Understand whether the funding is a loan, line of credit or another product.",
      "Review total cost of capital and repayment schedule.",
      "Personal guarantees may be required by some providers.",
    ],
  },
  {
    slug: "auto",
    title: "Auto Financing",
    short: "Explore financing options for your next vehicle.",
    icon: Car,
    accent: "from-royal-500/40 to-royal-700/5",
    uses: ["New or used vehicle purchase", "Refinancing an existing auto loan", "Private-party purchases (where available)"],
    needs: ["Driver's license", "Proof of income and residence", "Vehicle details if already selected", "Proof of insurance"],
    consider: [
      "Longer terms can lower payments but increase total interest.",
      "Check the vehicle's value against the amount financed.",
      "Optional add-ons are optional — you can decline them.",
    ],
  },
  {
    slug: "debt-consolidation",
    title: "Debt Consolidation",
    short: "Explore options for managing eligible existing debts.",
    icon: Layers,
    accent: "from-silver-100/25 to-silver-100/5",
    uses: ["Combining eligible credit card balances", "Simplifying multiple payments into one", "Replacing higher-cost debt where it makes sense"],
    needs: ["List of current debts and balances", "Proof of income", "Identification", "Bank account details"],
    consider: [
      "Consolidation only helps if the new total cost is lower.",
      "Avoid running balances back up on paid-off cards.",
      "Nonprofit credit counseling is another option worth considering.",
    ],
  },
];
