"use client";

import Link from "next/link";
import { Avatar, buttonClasses, cx, Icon, useToast } from "@/components/ui";
import { siteHref } from "@/lib/redirect";

const iconButton = buttonClasses({ variant: "outline", iconOnly: true });

/** Top bar on phones: whose page this is, if it is live, and how to share it. */
export function MobileHeader({
  name,
  slug,
  avatarUrl,
  live,
  statusLabel,
  showOpen,
}: {
  name: string;
  slug: string;
  avatarUrl: string | null;
  live: boolean;
  statusLabel: string;
  /** Início and Mais already have their own button to open the page. */
  showOpen: boolean;
}) {
  const toast = useToast();

  async function share() {
    const url = new URL(siteHref(`/${slug}`), window.location.href).href;
    if (navigator.share) {
      try {
        await navigator.share({ title: name, url });
        return;
      } catch (error) {
        // Closing the system sheet is a choice, not a failure.
        if (error instanceof DOMException && error.name === "AbortError")
          return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copiado!");
    } catch {
      toast("Não foi possível copiar o link.");
    }
  }

  return (
    <header className="sticky top-0 z-20 rounded-b-[20px] border-b border-line bg-surface px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 shadow-[0_6px_20px_rgba(23,23,26,0.06)] sm:px-6 lg:hidden">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
        <Link
          href="/app/informacoes"
          className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-[12px] text-ink no-underline"
        >
          <Avatar src={avatarUrl} name={name} size={40} />
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-display text-body leading-5 font-semibold tracking-[-0.01em]">
              {name}
            </span>
            <span className="flex min-w-0 items-center gap-1.5 text-caption leading-4 text-ink-muted">
              <span
                aria-hidden
                className={cx(
                  "size-2 shrink-0 rounded-full",
                  live ? "bg-positive" : "bg-warning",
                )}
              />
              <span className="shrink-0">{statusLabel}</span>
              <span className="truncate max-[359px]:hidden">/{slug}</span>
            </span>
          </span>
          <span className="sr-only">Editar informações</span>
        </Link>

        {live && (
          <div className="flex shrink-0 items-center gap-2">
            {showOpen && (
              <a
                href={siteHref(`/${slug}`)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Abrir página"
                className={iconButton}
              >
                <Icon name="external" size={18} />
              </a>
            )}
            <button
              type="button"
              onClick={share}
              aria-label="Compartilhar página"
              className={iconButton}
            >
              <Icon name="share" size={18} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
