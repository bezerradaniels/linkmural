"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { PhoneFrame } from "@/components/app/PhoneFrame";
import { PreviewStage } from "@/components/app/PreviewStage";
import { Icon, buttonClasses } from "@/components/ui";
import type { PublicPage } from "@/lib/public-page";
import { siteHref } from "@/lib/redirect";

/** Opens the published page in a new tab. */
function PublicPageLink({ slug }: { slug: string }) {
  return (
    <Link
      href={siteHref(`/${slug}`)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-w-0 items-center gap-1 text-caption font-semibold text-ink hover:underline"
    >
      <span className="truncate">linkmural.com/{slug}</span>
      <Icon name="external" size={13} />
    </Link>
  );
}

/**
 * Live preview of the public page: a side column on wide screens, a fixed
 * button that opens the full-screen preview on the others.
 */
export function PhonePreview({
  page,
  pageUrl,
  unsaved = false,
  action,
}: {
  page: PublicPage;
  pageUrl: string;
  /** The preview shows changes the published page does not have yet. */
  unsaved?: boolean;
  /** Button shown beside "Prévia" (below xl only). */
  action?: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <aside
        aria-label="Prévia ao vivo"
        className="hidden xl:sticky xl:top-8 xl:flex xl:w-[340px] xl:shrink-0 xl:flex-col xl:gap-3 xl:self-start"
      >
        <div className="flex items-center justify-between gap-3 px-1">
          <span className="shrink-0 text-caption font-semibold tracking-wider text-ink-muted uppercase">
            Prévia ao vivo
          </span>
          <PublicPageLink slug={page.slug} />
        </div>
        <PhoneFrame page={page} pageUrl={pageUrl} reservedHeight={96} />
      </aside>

      {/* AppShell makes room for it: see has-data-preview-button. */}
      <div className="fixed right-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-20 flex items-center gap-2 sm:right-6 lg:bottom-6 xl:hidden">
        {action}
        <button
          type="button"
          data-preview-button
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
          className={buttonClasses({
            variant: "dark",
            size: "md",
            className: "drop-shadow-lg [&_svg]:size-5!",
          })}
        >
          <Icon name="smartphone" size={20} className="text-accent" />
          Prévia
        </button>
      </div>

      <PreviewStage
        open={open}
        onClose={() => setOpen(false)}
        page={page}
        pageUrl={pageUrl}
        unsaved={unsaved}
      />
    </>
  );
}
