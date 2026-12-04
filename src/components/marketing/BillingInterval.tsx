"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { Segmented, cx } from "@/components/ui";
import { PLANS, yearlySavingsPercent, type BillingInterval } from "@/lib/plans";

type Ctx = {
  interval: BillingInterval;
  setInterval: (i: BillingInterval) => void;
};

const BillingIntervalContext = createContext<Ctx>({
  interval: "year",
  setInterval: () => {},
});

/** Shares the chosen billing interval (yearly by default) between the toggle and the prices. */
export function BillingIntervalProvider({
  children,
  initial = "year",
}: {
  children: ReactNode;
  initial?: BillingInterval;
}) {
  const [interval, setInterval] = useState<BillingInterval>(initial);
  return (
    <BillingIntervalContext.Provider value={{ interval, setInterval }}>
      {children}
    </BillingIntervalContext.Provider>
  );
}

export function useBillingInterval(): BillingInterval {
  return useContext(BillingIntervalContext).interval;
}

/** Anual / Mensal switch. The yearly option carries the savings label. */
export function BillingToggle({ className }: { className?: string }) {
  const { interval, setInterval } = useContext(BillingIntervalContext);
  const savings = yearlySavingsPercent(PLANS.pro.price);

  return (
    <Segmented<BillingInterval>
      label="Periodicidade da cobrança"
      value={interval}
      onChange={setInterval}
      className={className}
      options={[
        {
          value: "year",
          label: savings > 0 ? `Anual · economize ${savings}%` : "Anual",
        },
        { value: "month", label: "Mensal" },
      ]}
    />
  );
}

/**
 * Site version of the switch (MIV v2): two pill radios, as on the home.
 * The savings note sits beside it, not inside the label.
 */
export function BillingRadio({ note }: { note?: string }) {
  const { interval, setInterval } = useContext(BillingIntervalContext);
  const savings = yearlySavingsPercent(PLANS.pro.price);
  const options: [BillingInterval, string][] = [
    ["year", "Anual"],
    ["month", "Mensal"],
  ];

  return (
    <fieldset className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
      <legend className="sr-only">Periodicidade da cobrança</legend>
      <div className="inline-flex rounded-pill border border-line bg-surface p-1">
        {options.map(([value, label]) => (
          <label
            key={value}
            className={cx(
              "flex min-h-11 cursor-pointer items-center rounded-pill px-5 text-body-lg font-medium",
              "transition-[background-color,color] duration-(--duration-base) ease-out",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink",
              interval === value
                ? "bg-ink text-paper"
                : "text-ink-muted hover:text-ink",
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
      <p className="text-small text-ink-muted">
        {note ??
          (savings > 0 ? `No anual você economiza ${savings}%.` : undefined)}
      </p>
    </fieldset>
  );
}
