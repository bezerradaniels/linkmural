import "server-only";

/** Customer page in the Stripe dashboard, in the mode of this environment. */
export function stripeCustomerUrl(customerId: string | null): string | null {
  if (!customerId) return null;
  const live = /^(sk|rk)_live_/.test(process.env.STRIPE_SECRET_KEY ?? "");
  return `https://dashboard.stripe.com/${live ? "" : "test/"}customers/${encodeURIComponent(customerId)}`;
}
