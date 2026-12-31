/**
 * Plans, limits and features. The single source for the app; the database
 * enforces pages, links and branding on its own (docs/HANDOFF.md §1, §5).
 */

export type Plan = "free" | "pro";
/** Plans a customer can pay for. */
export type PaidPlan = Exclude<Plan, "free">;

export type PlanInfo = {
  label: string;
  /** What the customer pays, monthly and yearly, in cents (BRL), launch discount included. */
  price: { monthly: number; yearly: number };
  /** Regular price in cents (BRL), shown crossed out while the launch discount runs. */
  listPrice?: { monthly: number; yearly: number };
  /** Launch discount: percentage off, applied for this many months after signup. */
  promo?: { percentOff: number; months: number };
  /** null = unlimited. */
  maxLinks: number | null;
  /** Doodle and photo backgrounds, card styles. */
  customTheme: boolean;
  /** Can hide "Feito com linkmural". */
  removeBranding: boolean;
  metrics: "total" | "per_link";
  /** Gallery, YouTube video and service cards. */
  richBlocks: boolean;
  /** WhatsApp, call, directions and save contact buttons. */
  quickActions: boolean;
  /** Opening hours and the "Aberto agora" status. */
  openingHours: boolean;
};

export const PLANS: Record<Plan, PlanInfo> = {
  free: {
    label: "Grátis",
    price: { monthly: 0, yearly: 0 },
    maxLinks: 5,
    customTheme: false,
    removeBranding: false,
    metrics: "total",
    richBlocks: false,
    quickActions: false,
    openingHours: false,
  },
  pro: {
    label: "Pro",
    // 50% off the regular price (R$ 9,98 and R$ 60,00) for 12 months:
    // 998 × 0,5 = 499 and 6000 × 0,5 = 3000. After that the price doubles at most.
    price: { monthly: 499, yearly: 3000 },
    listPrice: { monthly: 998, yearly: 6000 },
    promo: { percentOff: 50, months: 12 },
    maxLinks: null,
    customTheme: true,
    removeBranding: true,
    metrics: "per_link",
    richBlocks: true,
    quickActions: true,
    openingHours: true,
  },
};

/** Plans shown on the price pages, in display order. */
export const SALE_PLANS: Plan[] = ["free", "pro"];

/** 499 → "R$ 4,99"; 0 → "R$ 0". */
export function formatBrl(cents: number): string {
  if (cents === 0) return "R$ 0";
  return `R$ ${(cents / 100).toFixed(2).replace(".", ",")}`;
}

/** Billing cadence of a paid plan. */
export type BillingInterval = "year" | "month";

/** Yearly price spread over 12 months, in cents (3000 → 250). */
export function monthlyEquivalent(yearlyCents: number): number {
  return Math.round(yearlyCents / 12);
}

/** How much cheaper the yearly price is than 12 monthly payments, in whole percent. */
export function yearlySavingsPercent(prices: {
  monthly: number;
  yearly: number;
}): number {
  if (prices.monthly <= 0) return 0;
  return Math.round((1 - prices.yearly / (prices.monthly * 12)) * 100);
}

/**
 * Plan stored in the database. The enum still has the retired "business"
 * (Studio) value; nobody can buy it, and it is read as Pro.
 */
export function toPlan(value: string | null | undefined): Plan {
  return value === "pro" || value === "business" ? "pro" : "free";
}

export function planInfo(plan: string | null | undefined): PlanInfo {
  return PLANS[toPlan(plan)];
}
