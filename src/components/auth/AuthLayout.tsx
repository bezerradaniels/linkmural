import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { CookiePreferencesButton } from "@/components/site/CookieNotice";
import { siteHref } from "@/lib/redirect";

type AuthLayoutProps = {
  /** Link to the other auth page, shown at the top right. */
  switchTo: { prompt: string; label: string; href: string };
  /** Short promise shown next to the Fofo on the butter panel. */
  statement: string;
  /** Product glimpse under the statement (desktop only). */
  aside: ReactNode;
  children: ReactNode;
};

const TEXT_LINK =
  "font-semibold text-accent-text underline-offset-4 transition-colors duration-(--duration-fast) ease-out hover:underline";

/**
 * Frame for /entrar and /cadastro: the form on paper and,
 * from lg up, a butter panel with the official Fofo, one line of promise and
 * a glimpse of the product. On phones the Fofo sits above the form instead.
 */
export function AuthLayout({
  switchTo,
  statement,
  aside,
  children,
}: AuthLayoutProps) {
  return (
    <div className="grid min-h-dvh grid-cols-1 bg-paper text-ink lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex min-h-dvh flex-col">
        <header className="flex h-16 items-center justify-between gap-4 px-5 sm:h-[72px] sm:px-10">
          <Link
            href={siteHref("/")}
            aria-label="linkmural, página inicial"
            className="shrink-0 rounded-md"
          >
            <Image
              src="/brand/linkmural-logo-principal.svg"
              alt="linkmural"
              width={144}
              height={32}
              priority
              className="h-7 w-auto sm:h-8"
            />
          </Link>
          <p className="shrink-0 text-body text-ink-muted">
            <span className="max-sm:sr-only">{switchTo.prompt} </span>
            <Link
              href={switchTo.href}
              className={`inline-flex min-h-11 items-center ${TEXT_LINK}`}
            >
              {switchTo.label}
            </Link>
          </p>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center px-5 pt-4 pb-12 sm:px-10">
          <div className="flex w-full max-w-[420px] flex-col gap-8">
            {children}
          </div>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 pb-6 text-small text-ink-muted sm:px-10">
          <p>© {new Date().getFullYear()} Linkmural</p>
          <nav aria-label="Documentos" className="flex flex-wrap gap-x-5">
            <Link
              href={siteHref("/termos")}
              className="inline-flex min-h-11 items-center transition-colors duration-(--duration-fast) ease-out hover:text-ink"
            >
              Termos de uso
            </Link>
            <Link
              href={siteHref("/privacidade")}
              className="inline-flex min-h-11 items-center transition-colors duration-(--duration-fast) ease-out hover:text-ink"
            >
              Privacidade
            </Link>
            <CookiePreferencesButton className="inline-flex min-h-11 items-center transition-colors duration-(--duration-fast) ease-out hover:text-ink" />
          </nav>
        </footer>
      </div>

      <aside
        aria-hidden="true"
        className="relative m-3 hidden flex-col items-center justify-center gap-10 overflow-hidden rounded-[28px] bg-butter px-12 py-16 lg:flex"
      >
        <div className="flex w-full max-w-[400px] flex-col items-center gap-8 text-center">
          <Image
            src="/mascote/fofo-base.svg"
            alt=""
            width={210}
            height={216}
            priority
            className="h-[230px] w-auto animate-float xl:h-[270px]"
          />
          <p className="font-display text-[clamp(2rem,2.6vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-balance">
            {statement}
          </p>
        </div>
        <div className="w-full max-w-[360px]">{aside}</div>
      </aside>
    </div>
  );
}

export { TEXT_LINK as AUTH_TEXT_LINK };

/** Page title on the auth screens. */
export const AUTH_TITLE =
  "font-display text-[clamp(2rem,4vw,2.75rem)] leading-[1.08] font-semibold tracking-[-0.035em] text-balance";
