import { expect, it } from "vitest";
import { PLANS } from "@/lib/plans";
import { isCancelScheduled, summarizeRevenue } from "./revenue";

it("keeps trials and late payments out of the MRR", () => {
  const { monthly, yearly } = PLANS.pro.price;
  const res = summarizeRevenue([
    { status: "active", billing_interval: "month" },
    { status: "active", billing_interval: "year", cancel_at_period_end: true },
    { status: "trialing", billing_interval: "month" },
    { status: "past_due", billing_interval: "month" },
    {
      status: "canceled",
      billing_interval: "month",
      cancel_at_period_end: true,
    },
  ]);
  expect(res.active).toEqual({
    count: 2,
    cents: monthly + Math.round(yearly / 12),
  });
  expect(res.trialing).toEqual({ count: 1, cents: monthly });
  expect(res.pastDue).toEqual({ count: 1, cents: monthly });
  expect(res.cancelScheduled).toBe(1);
});

it("does not schedule the end of what already ended", () => {
  expect(
    isCancelScheduled({ status: "canceled", cancel_at_period_end: true }),
  ).toBe(false);
});
