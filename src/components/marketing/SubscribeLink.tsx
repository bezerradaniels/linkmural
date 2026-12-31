"use client";

import Link from "next/link";
import { useBillingInterval } from "@/components/marketing/BillingInterval";
import { buttonClasses } from "@/components/ui";
import type { ButtonSize, ButtonVariant } from "@/components/ui/Button";
import { trackGaEvent } from "@/lib/gtm";

import { PLANS } from "@/lib/plans";
import { appHref } from "@/lib/redirect";

/**
 * "Assinar o Pro / Studio" on the public price page. A visitor has to sign in (and own
 * a page) before paying, so this goes to the login and then to the Plano
 * screen with the interval chosen in the toggle already selected.
 */
export function SubscribeLink({
  plan = "pro",
  label,
  variant = "secondary",
  size = "md",
}: {
  plan?: "pro" | "business";
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  const interval = useBillingInterval();
  const next = `/app/plano?periodo=${interval}`;
  const buttonLabel = label ?? `Assinar o ${PLANS[plan].label}`;
  return (
    <Link
      href={appHref(`/entrar?next=${encodeURIComponent(next)}`)}
      onClick={() =>
        trackGaEvent("clique_assinar_pro", {
          plano: plan,
          periodicidade: interval,
          origem: "planos",
        })
      }
      className={buttonClasses({
        variant,
        size,
        className: "w-full",
      })}
    >
      {buttonLabel}
    </Link>
  );
}
