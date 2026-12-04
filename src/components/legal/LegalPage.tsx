import Link from "next/link";
import type { ReactNode } from "react";
import { MarketingChrome } from "@/components/marketing/MarketingChrome";

/** Reading layout for legal pages, inside the site header and footer. */
export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <MarketingChrome>
      <section className="bg-accent-soft">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 pt-28 pb-14 sm:px-8 sm:pt-36 sm:pb-16">
          <h1 className="font-display text-[clamp(2.5rem,5.6vw,4rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance text-ink">
            {title}
          </h1>
          <p className="text-body-lg text-ink-muted">
            Última atualização: {updated}
          </p>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-4 py-14 sm:px-8 sm:py-20">
        <article className="flex flex-col gap-5 text-body-lg text-ink [&_a]:font-medium [&_a]:text-accent-text [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-title [&_h2]:font-semibold [&_h2]:tracking-[-0.02em] [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_p]:max-w-[68ch] [&_strong]:font-semibold [&_ul]:flex [&_ul]:max-w-[68ch] [&_ul]:flex-col [&_ul]:gap-2">
          {children}
        </article>

        <nav
          aria-label="Documentos"
          className="flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-6 text-body"
        >
          <Link
            href="/privacidade"
            className="inline-flex min-h-11 items-center font-medium text-accent-text underline-offset-4 hover:underline"
          >
            Política de Privacidade
          </Link>
          <Link
            href="/termos"
            className="inline-flex min-h-11 items-center font-medium text-accent-text underline-offset-4 hover:underline"
          >
            Termos de uso
          </Link>
          <a
            href="mailto:oi@linkmural.com"
            className="inline-flex min-h-11 items-center font-medium text-accent-text underline-offset-4 hover:underline"
          >
            oi@linkmural.com
          </a>
        </nav>
      </div>
    </MarketingChrome>
  );
}
