import type { ReactNode } from "react";
import { cx } from "@/components/ui";

/** Card surface shared with the app panel. Padding comes from the caller. */
export const adminSurface =
  "rounded-[16px] border border-line/70 bg-card shadow-sm";

export const adminCard = `flex flex-col gap-4 p-5 ${adminSurface}`;

/** Page title, one-line description and an optional element on the right. */
export function AdminPageHeader({
  title,
  aside,
  children,
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-display-md tracking-[-0.03em] text-ink">
          {title}
        </h1>
        <p className="mt-0.5 text-small text-ink-muted">{children}</p>
      </div>
      {aside}
    </div>
  );
}

export function AdminCardTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="font-display text-body font-semibold tracking-[-0.01em] text-ink">
      {children}
    </h2>
  );
}

/** Small label beside a card title: a count or a short word. */
export function AdminTag({
  className = "bg-accent-soft",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        "inline-flex h-[22px] shrink-0 items-center rounded-[6px] px-2 text-caption font-semibold whitespace-nowrap text-accent-text tabular-nums",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** One number with its name, like the cards of the app home. */
export function AdminStat({
  label,
  value,
  tone = "text-ink",
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <span className="flex flex-col gap-3">
      <span className="text-caption font-semibold text-ink">{label}</span>
      <span
        className={cx(
          "font-display text-display-md leading-none tracking-[-0.03em] tabular-nums",
          tone,
        )}
      >
        {value}
      </span>
    </span>
  );
}
