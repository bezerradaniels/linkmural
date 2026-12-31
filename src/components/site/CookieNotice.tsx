"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import {
  type Consent,
  isNoticeOpen,
  openConsentNotice,
  saveConsent,
  subscribeConsent,
} from "@/lib/consent";
import { siteHref } from "@/lib/redirect";

/** Screens with their own bar fixed at the bottom on phones. */
const BOTTOM_BAR = /^\/(app|onboarding)(\/|$)/;

/**
 * Asks before loading Google and Meta tags. Both answers weigh the same, and
 * the page stays usable while the visitor decides.
 */
export function CookieNotice() {
  const open = useSyncExternalStore(
    subscribeConsent,
    isNoticeOpen,
    () => false,
  );
  const pathname = usePathname();
  if (!open) return null;

  function choose(choice: Consent) {
    // Tags already running can only be stopped by a new page load.
    if (saveConsent(choice)) window.location.reload();
  }

  return (
    <section
      aria-label="Aviso de cookies"
      className={cx(
        "fixed inset-x-3 z-40 mx-auto flex max-w-md flex-col gap-3 rounded-[16px] border border-line bg-surface p-4 text-ink shadow-lg sm:right-auto sm:left-6 sm:mx-0 sm:p-5",
        BOTTOM_BAR.test(pathname)
          ? "bottom-[calc(5.75rem+env(safe-area-inset-bottom))] lg:bottom-6"
          : "bottom-[calc(0.75rem+env(safe-area-inset-bottom))] sm:bottom-6",
      )}
    >
      <p className="text-small text-ink-muted">
        <strong className="font-semibold text-ink">
          Podemos usar cookies de medição e anúncios?
        </strong>{" "}
        Com eles, Google e Meta nos mostram como o site é usado e quais anúncios
        funcionam. Sem o seu aceite, eles não são carregados.{" "}
        <a
          href={siteHref("/privacidade")}
          className="font-medium text-accent-text underline underline-offset-4"
        >
          Saiba mais
        </a>
      </p>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={() => choose("essential")}>
          Recusar
        </Button>
        <Button variant="outline" onClick={() => choose("all")}>
          Aceitar
        </Button>
      </div>
    </section>
  );
}

/** Reopens the notice so the visitor can change the answer at any time. */
export function CookiePreferencesButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={openConsentNotice}
      className={cx("cursor-pointer text-left", className)}
    >
      Preferências de cookies
    </button>
  );
}
