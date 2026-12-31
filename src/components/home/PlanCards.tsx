"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, buttonClasses, cx, optionClasses } from "@/components/ui";
import { WaitlistButton } from "@/components/marketing/WaitlistButton";
import { appHref } from "@/lib/redirect";

export type PlanCard = {
  id: string;
  name: string;
  summary: string;
  features: string[];
  /** Per-interval price lines; null for the free plan. */
  price: {
    year: { perMonth: string; note: string; list?: string };
    month: { perMonth: string; note: string; list?: string };
  } | null;
  /** null while the plan is not on sale: the card offers the waiting list. */
  cta: string | null;
  highlight?: boolean;
};

type Interval = "year" | "month";

export function PlanCards({
  plans,
  promoNote,
}: {
  plans: PlanCard[];
  promoNote?: string;
}) {
  const [interval, setInterval] = useState<Interval>("year");

  return (
    <div className="flex flex-col gap-8">
      <fieldset className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
        <legend className="sr-only">Período de cobrança</legend>
        <div className="inline-flex gap-1 rounded-[14px] bg-hover p-1">
          {(
            [
              ["year", "Anual"],
              ["month", "Mensal"],
            ] as const
          ).map(([value, label]) => (
            <label
              key={value}
              className={cx(
                "flex min-h-11 cursor-pointer items-center rounded-[10px] px-5 text-body font-semibold",
                "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink",
                interval === value
                  ? optionClasses(true)
                  : "border border-transparent text-ink-muted transition-colors hover:text-ink",
              )}
            >
              <input
                type="radio"
                name="periodo"
                value={value}
                checked={interval === value}
                onChange={() => setInterval(value)}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
        {promoNote && <p className="text-small text-ink-muted">{promoNote}</p>}
      </fieldset>

      <div className="grid grid-cols-1 gap-4 lg:max-w-4xl lg:grid-cols-2">
        {plans.map((plan) => {
          const price = plan.price?.[interval];
          return (
            <article
              key={plan.id}
              className={cx(
                "flex flex-col gap-6 rounded-[28px] border p-7 sm:p-8",
                plan.highlight
                  ? "border-ink bg-surface shadow-[0_0_0_1px_var(--ink)]"
                  : "border-line bg-surface",
              )}
            >
              <div className="flex flex-col gap-2">
                <h3 className="flex items-baseline justify-between gap-3 text-body-lg font-semibold text-ink">
                  {plan.name}
                  {!plan.cta && (
                    <span className="text-small font-medium text-ink-muted">
                      Em breve
                    </span>
                  )}
                </h3>
                <p className="text-body-lg text-ink-muted">{plan.summary}</p>
              </div>

              <div className="flex flex-col gap-1">
                <p className="flex items-baseline gap-2 text-ink">
                  <span className="font-display text-display-lg font-bold tabular-nums">
                    {price ? price.perMonth : "R$ 0"}
                  </span>
                  <span className="text-body-lg text-ink-muted">/mês</span>
                </p>
                <p className="min-h-[18px] text-small text-ink-muted">
                  {price ? (
                    <>
                      {price.list && (
                        <s className="mr-1.5 tabular-nums">{price.list}</s>
                      )}
                      {price.note}
                    </>
                  ) : (
                    "Para sempre, sem cartão de crédito"
                  )}
                </p>
              </div>

              <ul className="flex flex-1 flex-col gap-3 border-t border-line pt-6">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-3 text-body-lg text-ink"
                  >
                    <Icon
                      name="check"
                      size={20}
                      className="mt-[3px] shrink-0 text-ink"
                    />
                    {feature}
                  </li>
                ))}
              </ul>

              {plan.cta ? (
                <Link
                  href={appHref(
                    `/cadastro?plano=${encodeURIComponent(plan.id)}&periodo=${interval}`,
                  )}
                  className={buttonClasses({
                    variant: plan.highlight ? "primary" : "outline",
                    size: "lg",
                    className: "w-full",
                  })}
                >
                  {plan.cta}
                </Link>
              ) : (
                <WaitlistButton
                  plan="pro"
                  label="Quero ser avisado"
                  source="home"
                  variant="primary"
                  size="lg"
                />
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
