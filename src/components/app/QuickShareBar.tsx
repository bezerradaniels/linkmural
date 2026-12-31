"use client";

import { useState } from "react";
import { Icon, useToast } from "@/components/ui";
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
    <div className="flex items-center justify-between gap-2 rounded-[16px] border border-line/70 bg-surface px-3.5 py-2 shadow-sm">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <span className="inline-grid size-7 shrink-0 place-items-center rounded-[8px] bg-paper text-ink-muted">
          <Icon name="link" size={14} />
        </span>
        <span className="truncate text-caption font-medium text-ink">
          linkmural.com/<strong className="font-semibold">{slug}</strong>
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-sm px-3 text-caption font-semibold transition-all active:scale-[0.98] ${
            copied
              ? "bg-positive text-white dark:bg-[#1e7a43]"
              : "bg-accent text-on-accent hover:opacity-90"
          }`}
        >
          <Icon name={copied ? "check" : "copy"} size={14} />
          <span>{copied ? "Copiado" : "Copiar"}</span>
        </button>

        <a
          href={siteHref(`/${slug}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-9 items-center gap-1.5 rounded-sm border border-line bg-paper px-3 text-caption font-semibold text-ink transition-colors hover:border-line-strong active:scale-[0.98]"
        >
          <span>Abrir</span>
          <Icon name="external" size={14} />
        </a>
      </div>
    </div>
  );
}
