export type Plan = "free" | "standard" | "pro";

export const PLAN_LIMITS: Record<Plan, { maxBooks: number }> = {
  free: { maxBooks: Infinity },
  standard: { maxBooks: Infinity },
  pro: { maxBooks: Infinity },
  // free: { maxBooks: 5 },
  // standard: { maxBooks: 25 },
  // pro: { maxBooks: Infinity },
};

export const PLAN_PRICE_ENV: Record<Exclude<Plan, "free">, string> = {
  standard: "STRIPE_PRICE_ID_STANDARD",
  pro: "STRIPE_PRICE_ID_PRO",
};

export interface PlanDisplay {
  plan: Plan;
  name: string;
  priceUsd: number;
  maxBooks: number;
  description: string;
  features: string[];
  highlighted?: boolean;
}

// Single source of truth for what the pricing page renders — keeps the UI
// in sync with PLAN_LIMITS instead of duplicating numbers by hand.
export const PLAN_DISPLAY: Record<Plan, PlanDisplay> = {
  free: {
    plan: "free",
    name: "Free",
    priceUsd: 0,
    maxBooks: PLAN_LIMITS.free.maxBooks,
    description: "Try BookTalk with a small library.",
    features: [
      `Up to ${PLAN_LIMITS.free.maxBooks} books`,
      "Text chat with your books",
      "Basic voice chat",
    ],
  },
  standard: {
    plan: "standard",
    name: "Standard",
    priceUsd: 9,
    maxBooks: PLAN_LIMITS.standard.maxBooks,
    description: "For readers who want more room to grow.",
    features: [
      `Up to ${PLAN_LIMITS.standard.maxBooks} books`,
      "Text chat with your books",
      "Full voice chat with all personas",
      "Priority processing",
    ],
    highlighted: true,
  },
  pro: {
    plan: "pro",
    name: "Pro",
    priceUsd: 15,
    maxBooks: PLAN_LIMITS.pro.maxBooks,
    description: "For power users and heavy libraries.",
    features: [
      "Unlimited books",
      "Text chat with your books",
      "Full voice chat with all personas",
      "Priority processing",
      "Early access to new features",
    ],
  },
};
