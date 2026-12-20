/** Shared (client + server) credit score band helpers. FICO®-style 300–850 scale. */
export type CreditBand = "poor" | "fair" | "good" | "very_good" | "exceptional";

export const CREDIT_BANDS: { band: CreditBand; label: string; min: number; max: number; color: string }[] = [
  { band: "poor", label: "Poor", min: 300, max: 579, color: "#C9263A" },
  { band: "fair", label: "Fair", min: 580, max: 669, color: "#e07a3a" },
  { band: "good", label: "Good", min: 670, max: 739, color: "#D9B56D" },
  { band: "very_good", label: "Very Good", min: 740, max: 799, color: "#7cc4a0" },
  { band: "exceptional", label: "Exceptional", min: 800, max: 850, color: "#3fbf8a" },
];

export function bandFor(score: number) {
  return CREDIT_BANDS.find((b) => score >= b.min && score <= b.max) ?? CREDIT_BANDS[0];
}

export type CreditResult = {
  status: "completed" | "pending";
  score?: number;
  band?: CreditBand;
  model?: string;
  factors?: string[];
  inquiry: "soft";
  sandbox?: boolean;
};

export type BankVerification = {
  status: "verified" | "pending" | "failed";
  bankName?: string;
  method?: string;
  sandbox?: boolean;
};
