"use client";

import { useState } from "react";
import { buttonClasses, Icon, useToast } from "@/components/ui";
import { siteHref } from "@/lib/redirect";

type QuickShareBarProps = {
  slug: string;
  pageUrl: string;
};

export function QuickShareBar({ slug, pageUrl }: QuickShareBarProps) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
      toast("Link copiado!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast("Não foi possível copiar o link.");
    }
  }

  return (
    <div className="flex items-center justify-between gap-2 rounded-[16px] border border-line/70 bg-[#fafafa] py-2 pr-2 pl-4 shadow-sm dark:bg-surface">
      {/* A long address breaks after the domain instead of being cut. */}
      <p className="flex min-w-0 flex-1 flex-wrap text-small leading-snug text-ink-muted">
        <span>linkmural.com/</span>
        <strong className="max-w-full truncate font-semibold text-ink">
          {slug}
        </strong>
      </p>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={handleCopy}
          className={buttonClasses({
            variant: copied ? "success" : "primary",
            size: "sm",
          })}
        >
          <Icon name={copied ? "check" : "copy"} size={14} />
          <span>{copied ? "Copiado" : "Copiar"}</span>
        </button>

        <a
          href={siteHref(`/${slug}`)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Abrir página"
          className={buttonClasses({ variant: "outline", size: "sm" })}
        >
          <span className="max-sm:hidden">Abrir</span>
          <Icon name="external" size={14} />
        </a>
      </div>
    </div>
  );
}
