"use client";

import { useBillingInterval } from "@/components/marketing/BillingInterval";
import { formatBrl, monthlyEquivalent, PLANS, type Plan } from "@/lib/plans";

/**
 * Price of a plan for the interval chosen in the BillingToggle (yearly by
 * default). Yearly shows the monthly equivalent, with a note that the amount
 * is charged once a year. Shows the launch discount when there is one.
 */
export function PlanPrice({ plan }: { plan: Plan }) {
  const interval = useBillingInterval();
  const { price, listPrice, promo } = PLANS[plan];

  if (price.monthly === 0) {
    return (
      <div>
        <span className="font-display text-display-md">{formatBrl(0)}</span>
      </div>
    );
  }

  const yearly = interval === "year";
  const shown = yearly ? monthlyEquivalent(price.yearly) : price.monthly;
  const listShown = listPrice
    ? yearly
      ? monthlyEquivalent(listPrice.yearly)
      : listPrice.monthly
    : null;

  return (
    <div>
      {listShown !== null && promo ? (
        <p className="text-caption text-ink-muted">
          de{" "}
          <s aria-label={`preço normal ${formatBrl(listShown)} por mês`}>
            {formatBrl(listShown)}
          </s>{" "}
          por
        </p>
      ) : null}

      <div className="flex flex-wrap items-baseline gap-x-1">
        <span className="font-display text-display-md">{formatBrl(shown)}</span>
        <span className="text-small text-ink-muted">/mês</span>
      </div>

      {yearly ? (
        <p className="mt-1 text-caption text-ink">
          Pagamento único de <strong>{formatBrl(price.yearly)}</strong> por ano,
          não é cobrado todo mês.
        </p>
      ) : (
        <p className="mt-1 text-caption text-ink">
          Cobrado todo mês, <strong>{formatBrl(price.monthly)}</strong> por mês.
        </p>
      )}

      {listPrice && promo ? (
        <p className="mt-2 text-caption text-ink-muted">
          Desconto de lançamento de {promo.percentOff}% nos primeiros{" "}
          {promo.months} meses. Depois,{" "}
          {yearly
            ? `${formatBrl(listPrice.yearly)} por ano (pagamento único, renovado todo ano)`
            : `${formatBrl(listPrice.monthly)} por mês`}
          .
        </p>
      ) : null}
    </div>
  );
}

/**
 * Large price for the site's plan cards (MIV v2): one display number, then
 * a single muted line with the list price crossed out and how it is charged.
 */
export function PlanPriceDisplay({ plan }: { plan: Plan }) {
  const interval = useBillingInterval();
  const { price, listPrice } = PLANS[plan];
  const yearly = interval === "year";
  const free = price.monthly === 0;
  const shown = yearly ? monthlyEquivalent(price.yearly) : price.monthly;
  const listShown = listPrice
    ? yearly
      ? monthlyEquivalent(listPrice.yearly)
      : listPrice.monthly
    : null;

  return (
    <div className="flex flex-col gap-1">
      <p className="flex items-baseline gap-2 text-ink">
        <span className="font-display text-display-lg font-bold tabular-nums">
          {formatBrl(free ? 0 : shown)}
        </span>
        <span className="text-body-lg text-ink-muted">/mês</span>
      </p>
      <p className="min-h-[18px] text-small text-ink-muted">
        {free ? (
          "Para sempre, sem cartão de crédito"
        ) : (
          <>
            {listShown !== null && (
              <s
                className="mr-1.5 tabular-nums"
                aria-label={`preço normal ${formatBrl(listShown)} por mês`}
              >
                {formatBrl(listShown)}
              </s>
            )}
            {yearly
              ? `${formatBrl(price.yearly)} uma vez por ano`
              : "cobrado todo mês"}
          </>
        )}
      </p>
    </div>
  );
}
