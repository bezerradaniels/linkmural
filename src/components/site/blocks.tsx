import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { SlugReserveForm } from "@/components/home/SlugReserveForm";
import { Icon, cx } from "@/components/ui";

/**
 * Building blocks of the marketing site (MIV v2): one heading scale, tinted
 * full-bleed bands, divider lists instead of pill clusters, and the Fofo
 * only on butter, paper or accent-soft.
 */

/** Section heading, shared with the home. */
export const H2 =
  "font-display text-[clamp(2rem,4.2vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-balance";

/** Smaller heading for cards and sub-blocks inside a section. */
export const H3 = "text-body-lg font-semibold text-ink";

/** Text link with arrow (accent-text on light backgrounds). */
export const TEXT_LINK =
  "inline-flex min-h-11 w-fit items-center gap-1.5 text-body-lg font-semibold text-accent-text underline-offset-4 hover:underline";

export type FofoPose =
  | "amor"
  | "compartilhar"
  | "contato"
  | "dica"
  | "metricas"
  | "ola"
  | "pro"
  | "publicado";

const TONES = {
  butter: "bg-butter",
  "accent-soft": "bg-accent-soft",
  "lilac-soft": "bg-lilac-soft",
  "peach-soft": "bg-peach-soft",
  paper: "bg-paper",
  surface: "bg-surface",
} as const;

export type Tone = keyof typeof TONES;

/** Full-bleed band with the site container inside. */
export function Section({
  id,
  tone = "paper",
  divider,
  compact,
  className,
  children,
}: {
  id?: string;
  tone?: Tone;
  /** Hairline on top, for two paper sections in a row. */
  divider?: boolean;
  /** Less vertical padding, e.g. for a tool right under the intro. */
  compact?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={cx(
        TONES[tone],
        divider && "border-t border-line",
        id && "scroll-mt-20",
      )}
    >
      <div
        className={cx(
          "mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 sm:px-8",
          compact ? "py-12 sm:py-16" : "py-20 sm:py-24",
          className,
        )}
      >
        {children}
      </div>
    </section>
  );
}

export type Crumb = { href?: string; label: string };

function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Você está em" className="text-small text-ink-muted">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">/</span>}
            {item.href ? (
              <Link
                href={item.href}
                className="underline-offset-4 transition-colors duration-(--duration-fast) ease-out hover:text-ink hover:underline"
              >
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * Opening band of an inner page: breadcrumbs, a large h1, a short lead and
 * one action, with the Fofo or another visual on the right on wide screens.
 */
export function PageIntro({
  title,
  lead,
  crumbs,
  tone = "butter",
  fofo,
  aside,
  children,
}: {
  title: string;
  lead?: ReactNode;
  crumbs?: Crumb[];
  tone?: Tone;
  fofo?: { pose: FofoPose; alt: string };
  /** Replaces the Fofo with another visual (e.g. a phone preview). */
  aside?: ReactNode;
  /** Actions under the lead. */
  children?: ReactNode;
}) {
  const side =
    aside ?? (fofo ? <Fofo pose={fofo.pose} alt={fofo.alt} /> : null);

  return (
    <section className={cx(TONES[tone], "overflow-hidden")}>
      <div
        className={cx(
          "mx-auto grid w-full max-w-7xl grid-cols-1 gap-12 px-4 pt-28 pb-16 sm:px-8 sm:pt-36 sm:pb-20",
          side
            ? "lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-20"
            : null,
        )}
      >
        <div className="flex max-w-3xl flex-col items-start gap-6">
          {crumbs && <Breadcrumbs items={crumbs} />}
          <h1 className="font-display text-[clamp(2.5rem,5.6vw,4.5rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance text-ink">
            {title}
          </h1>
          {lead && (
            <p className="max-w-[56ch] text-body-lg text-ink-muted sm:text-title sm:font-normal">
              {lead}
            </p>
          )}
          {children && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2">
              {children}
            </div>
          )}
        </div>
        {side && <div className="justify-self-center">{side}</div>}
      </div>
    </section>
  );
}

/** The mascot, floating gently. Never cropped. */
export function Fofo({
  pose,
  alt,
  className = "h-48 sm:h-64",
}: {
  pose: FofoPose;
  alt: string;
  className?: string;
}) {
  return (
    <Image
      src={`/mascote/fofo-${pose}.svg`}
      alt={alt}
      width={210}
      height={216}
      priority
      className={cx("w-auto animate-float select-none", className)}
    />
  );
}

/** Direct answer block for AEO: a question as h2 and a short paragraph. */
export function AnswerBlock({
  question,
  children,
}: {
  question: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
      <h2 className={H2}>{question}</h2>
      <p className="max-w-[62ch] text-body-lg text-ink">{children}</p>
    </div>
  );
}

/** Two-column FAQ with native disclosure, as on the home. */
export function FaqSection({
  title = "Dúvidas frequentes",
  faqs,
  id = "duvidas",
  tone = "paper",
  divider = true,
}: {
  title?: string;
  faqs: ReadonlyArray<{ q: string; a: string }>;
  id?: string;
  tone?: Tone;
  divider?: boolean;
}) {
  return (
    <Section id={id} tone={tone} divider={divider}>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <h2 className={H2}>{title}</h2>
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((item) => (
            <details key={item.q} className="group">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-body-lg font-semibold text-ink [&::-webkit-details-marker]:hidden">
                {item.q}
                <Icon
                  name="plus"
                  size={20}
                  className="shrink-0 text-ink-muted transition-transform duration-(--duration-base) ease-out group-open:rotate-45"
                />
              </summary>
              <p className="max-w-[62ch] pb-6 text-body-lg text-ink-muted">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}

/** Divider list of links with an arrow, used instead of pill clusters. */
export function LinkList({
  items,
  columns = 2,
}: {
  items: ReadonlyArray<{ href: string; label: string; detail?: string }>;
  columns?: 1 | 2 | 3 | 4;
}) {
  return (
    <ul
      className={cx(
        "grid grid-cols-1 gap-x-8 border-t border-line",
        columns >= 2 && "sm:grid-cols-2",
        columns >= 3 && "lg:grid-cols-3",
        columns === 4 && "xl:grid-cols-4",
      )}
    >
      {items.map((item) => (
        <li key={item.href} className="border-b border-line">
          <Link
            href={item.href}
            className="group flex min-h-14 items-center justify-between gap-4 py-3 text-ink"
          >
            <span className="flex flex-col gap-0.5">
              <span className="text-body-lg font-medium">{item.label}</span>
              {item.detail && (
                <span className="text-small text-ink-muted">{item.detail}</span>
              )}
            </span>
            <Icon
              name="arrow"
              size={18}
              className="shrink-0 text-ink-muted transition-transform duration-(--duration-base) ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * Comparison table: first column names the row, the highlighted one
 * (linkmural by default) sits on accent-soft, the rest are muted. Fits a phone up to 3 columns.
 */
export function DataTable({
  caption,
  head,
  rows,
  minWidth,
  highlight = 1,
}: {
  caption?: string;
  head: string[];
  rows: ReactNode[][];
  /** Only for tables with too many columns for a phone: below it, they scroll. */
  minWidth?: number;
  /** Column drawn on accent-soft (linkmural, or the featured plan). */
  highlight?: number;
}) {
  return (
    <div className="flex flex-col gap-2">
      {minWidth && (
        <p className="text-small text-ink-muted md:hidden">
          Deslize a tabela para o lado para ver todas as colunas.
        </p>
      )}
      <div className="overflow-x-auto rounded-[20px] border border-line bg-surface">
        <table
          style={{ minWidth }}
          className="w-full border-collapse text-left text-small sm:text-body"
        >
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr className="border-b border-line">
              {head.map((h, i) => (
                <th
                  key={h}
                  scope="col"
                  className={cx(
                    "px-3 py-3 align-bottom text-small font-semibold sm:px-5 sm:py-4",
                    i === highlight
                      ? "bg-accent-soft text-ink"
                      : "text-ink-muted",
                  )}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r} className="border-b border-line last:border-b-0">
                {row.map((cell, i) =>
                  i === 0 ? (
                    <th
                      key={i}
                      scope="row"
                      className={cx(
                        "px-3 py-3 align-top font-semibold text-ink sm:w-[22%] sm:px-5 sm:py-4",
                        !minWidth && "w-[34%]",
                      )}
                    >
                      {cell}
                    </th>
                  ) : (
                    <td
                      key={i}
                      className={cx(
                        "px-3 py-3 align-top sm:px-5 sm:py-4",
                        !minWidth && "hyphens-auto",
                        i === highlight
                          ? "bg-accent-soft/40 text-ink"
                          : "text-ink-muted",
                      )}
                    >
                      {cell}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Butter closing band: the Fofo celebrates next to the address field. */
export function ClosingBand({
  title = "Garanta o endereço do seu negócio hoje",
  text = "Leva menos de 3 minutos e você muda tudo depois, quantas vezes quiser.",
  pose = "publicado",
  referralSlug,
  source,
}: {
  title?: string;
  text?: string;
  pose?: FofoPose;
  referralSlug?: string;
  /** Page name sent with the reservation event. */
  source?: string;
}) {
  return (
    <section className="overflow-hidden bg-butter">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 py-20 sm:px-8 sm:py-24 md:grid-cols-[auto_1fr] md:gap-16">
        <Image
          src={`/mascote/fofo-${pose}.svg`}
          alt="Fofo, o mascote do Linkmural"
          width={210}
          height={216}
          className="mx-auto h-48 w-auto select-none sm:h-64"
        />
        <div className="flex flex-col items-center gap-6 text-center md:items-start md:text-left">
          <div className="flex flex-col gap-4">
            <h2 className={H2}>{title}</h2>
            <p className="max-w-[46ch] text-body-lg text-ink-muted">{text}</p>
          </div>
          <SlugReserveForm
            referralSlug={referralSlug}
            source={source}
            tone="butter"
          />
        </div>
      </div>
    </section>
  );
}
