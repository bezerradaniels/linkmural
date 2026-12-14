import Link from "next/link";
import type { ReactNode } from "react";
import { H3 } from "@/components/site/blocks";
import { Icon } from "@/components/ui";
import type { BlogBlock } from "@/lib/blog";

const INLINE = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g;
const INLINE_LINK =
  "font-semibold text-accent-text underline underline-offset-4";

/** Renders `**bold**` and `[label](href)` inside a paragraph. */
export function renderInline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (part.startsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (!link) return part;
    const [, label, href] = link;
    return href.startsWith("/") ? (
      <Link key={i} href={href} className={INLINE_LINK}>
        {label}
      </Link>
    ) : (
      <a key={i} href={href} rel="noopener noreferrer" className={INLINE_LINK}>
        {label}
      </a>
    );
  });
}

/** Stable anchor of an h2, used by the table of contents. */
export function headingId(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function Block({ block }: { block: BlogBlock }) {
  switch (block.type) {
    case "h2":
      return (
        <h2
          id={headingId(block.text)}
          className="scroll-mt-24 pt-6 font-display text-[clamp(1.5rem,3vw,1.875rem)] leading-[1.2] font-semibold tracking-[-0.02em] text-balance text-ink"
        >
          {block.text}
        </h2>
      );
    case "p":
      return (
        <p className="text-body-lg text-ink">{renderInline(block.text)}</p>
      );
    case "ul":
      return (
        <ul className="list-disc space-y-2 pl-5 text-body-lg text-ink marker:text-ink-muted">
          {block.items.map((item) => (
            <li key={item}>{renderInline(item)}</li>
          ))}
        </ul>
      );
    case "steps":
      return (
        <ol className="border-t border-line">
          {block.items.map((step, i) => (
            <li
              key={step.title}
              className="flex items-start gap-4 border-b border-line py-5"
            >
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-body font-semibold text-ink tabular-nums"
              >
                {i + 1}
              </span>
              <div className="flex min-w-0 flex-col gap-1">
                <h3 className={H3}>{step.title}</h3>
                <p className="text-body wrap-anywhere text-ink-muted">
                  {renderInline(step.text)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      );
    case "snippet":
      return (
        <figure className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4">
          <figcaption className="text-small text-ink-muted">
            {block.label}
          </figcaption>
          <code className="font-mono text-small break-all text-ink select-all">
            {block.text}
          </code>
        </figure>
      );
    case "card":
      return (
        <Link
          href={block.href}
          className="group flex items-center justify-between gap-4 rounded-2xl bg-lilac-soft p-5 text-ink"
        >
          <span className="flex flex-col gap-1">
            <span className={H3}>{block.title}</span>
            <span className="text-body text-ink-muted">{block.text}</span>
          </span>
          <Icon
            name="arrow"
            size={20}
            className="shrink-0 transition-transform duration-(--duration-base) ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </Link>
      );
  }
}

export function PostBody({ blocks }: { blocks: BlogBlock[] }) {
  return (
    <div className="flex flex-col gap-5">
      {blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </div>
  );
}
