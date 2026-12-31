import { monthlyEquivalent, PLANS } from "@/lib/plans";

type Sub = {
  status: string;
  billing_interval: string | null;
  cancel_at_period_end?: boolean;
};

/** What one subscription brings per month, in cents. */
export function monthlyCents(sub: Pick<Sub, "billing_interval">): number {
  const { price } = PLANS.pro;
  return sub.billing_interval === "year"
    ? monthlyEquivalent(price.yearly)
    : price.monthly;
}

/** A canceled subscription cannot be waiting to be canceled. */
export function isCancelScheduled(sub: {
  status: string | null;
  cancel_at_period_end: boolean;
}): boolean {
  return (
    sub.cancel_at_period_end &&
    (sub.status === "active" ||
      sub.status === "trialing" ||
      sub.status === "past_due")
  );
}

export type RevenueGroup = { count: number; cents: number };

/**
 * MRR is only what is being paid. Trials have not paid yet and late payments
 * may never come, so each one has its own number.
 */
export function summarizeRevenue(subs: Sub[]): {
  active: RevenueGroup;
  trialing: RevenueGroup;
  pastDue: RevenueGroup;
  cancelScheduled: number;
} {
  const group = (status: string): RevenueGroup => {
    const rows = subs.filter((s) => s.status === status);
    return {
      count: rows.length,
      cents: rows.reduce((sum, s) => sum + monthlyCents(s), 0),
    };
  };
  return {
    active: group("active"),
    trialing: group("trialing"),
    pastDue: group("past_due"),
    cancelScheduled: subs.filter((s) =>
      isCancelScheduled({
        status: s.status,
        cancel_at_period_end: Boolean(s.cancel_at_period_end),
      }),
    ).length,
  };
}
