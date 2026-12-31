"use client";

import { useEffect, useRef } from "react";
import { PhoneFrame } from "@/components/app/PhoneFrame";
import { Icon, buttonClasses } from "@/components/ui";
import type { PublicPage } from "@/lib/public-page";
import { siteHref } from "@/lib/redirect";

/** Top bar plus the gap under the phone, in px. */
const CHROME_HEIGHT = 92;

/**
 * Full-screen live preview for screens without the side column. The phone takes
 * all the height there is, over the brand color and the bars of the logo.
 */
export function PreviewStage({
  open,
  onClose,
  page,
  pageUrl,
  unsaved,
}: {
  open: boolean;
  onClose: () => void;
  page: PublicPage;
  pageUrl: string;
  /** The preview shows changes the published page does not have yet. */
  unsaved: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
    if (!open) return;
    // The page behind must not scroll along with the preview.
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = overflow;
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="preview-stage-title"
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-accent p-0 text-on-accent"
    >
      {open && (
        <div className="relative flex h-full flex-col pt-[env(safe-area-inset-top)]">
          {/* The three bars of the logo, at stage size */}
          <div
            aria-hidden
            className="absolute inset-y-0 left-0 hidden w-full flex-col justify-center gap-[6vh] sm:flex"
          >
            <span className="h-[18vh] w-[94%] rounded-r-pill bg-accent-soft" />
            <span className="h-[18vh] w-[74%] rounded-r-pill bg-lilac" />
            <span className="h-[18vh] w-[44%] rounded-r-pill bg-peach" />
          </div>

          <header className="relative flex h-17 shrink-0 items-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              aria-label="Fechar prévia"
              onClick={onClose}
              className={buttonClasses({ variant: "dark", iconOnly: true })}
            >
              <Icon name="close" size={18} />
            </button>
            <div className="min-w-0 flex-1">
              <h2
                id="preview-stage-title"
                className="m-0 truncate font-display text-[20px] leading-6 font-semibold tracking-[-0.03em]"
              >
                Prévia ao vivo
              </h2>
              <p className="m-0 truncate text-caption">
                {unsaved
                  ? "Com mudanças não salvas"
                  : `linkmural.com/${page.slug}`}
              </p>
            </div>
            <a
              href={siteHref(`/${page.slug}`)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Abrir página publicada em nova aba"
              className={buttonClasses({ variant: "dark", className: "px-4" })}
            >
              Abrir
              <Icon name="external" size={16} />
            </a>
          </header>

          <div className="relative min-h-0 flex-1 animate-rise px-4">
            <PhoneFrame
              page={page}
              pageUrl={pageUrl}
              reservedHeight={CHROME_HEIGHT}
            />
          </div>
        </div>
      )}
    </dialog>
  );
}
