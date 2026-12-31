import type { ButtonHTMLAttributes } from "react";
import { cx } from "./cx";
import { Spinner } from "./Spinner";

export type ButtonVariant =
  "primary" | "success" | "secondary" | "outline" | "ghost" | "danger" | "dark";
export type ButtonSize = "sm" | "md" | "lg";
export type ButtonRadius = "pill" | "md" | "sm";

const base =
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap border font-sans font-semibold leading-none no-underline " +
  "transition-[background-color,border-color,box-shadow,translate] duration-(--duration-fast) ease-out " +
  "not-disabled:active:translate-y-0.5 motion-reduce:not-disabled:active:translate-y-0 " +
  "disabled:cursor-not-allowed disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45 " +
  "[&_svg]:size-[18px] cursor-pointer";

const radii: Record<ButtonRadius, string> = {
  pill: "rounded-pill",
  md: "rounded-[12px]",
  sm: "rounded-[10px]",
};

/** A tinted key: thin outline and a thicker bottom edge that sinks on press. */
const key =
  "shadow-[inset_0_-3px_0_var(--edge)] border-(--edge) not-disabled:active:shadow-[inset_0_-1px_0_var(--edge)]";

/**
 * Same key for choices (chips, samples): green when selected. Size, radius and
 * layout come from the caller.
 */
export function optionClasses(selected: boolean, className?: string) {
  return cx(
    "cursor-pointer border transition-[background-color,box-shadow,translate] duration-(--duration-fast) ease-out",
    "not-disabled:active:translate-y-0.5 motion-reduce:not-disabled:active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-45",
    key,
    selected
      ? "[--edge:var(--positive)] bg-positive-soft text-positive"
      : "[--edge:var(--neutral-edge)] bg-surface text-ink hover:bg-paper",
    className,
  );
}

const variants: Record<ButtonVariant, string> = {
  primary: `${key} [--edge:var(--action-edge)] bg-accent-soft text-accent-text not-disabled:hover:bg-accent-hover`,
  success: `${key} [--edge:var(--positive-edge)] bg-positive-soft text-positive not-disabled:hover:bg-positive-hover`,
  secondary: `${key} [--edge:var(--neutral-edge)] bg-line text-ink not-disabled:hover:bg-neutral-hover`,
  outline: `${key} [--edge:var(--neutral-edge)] bg-surface text-ink not-disabled:hover:bg-paper`,
  ghost:
    "border-transparent bg-transparent text-ink not-disabled:hover:bg-hover",
  danger: `${key} [--edge:var(--negative-edge)] bg-negative-soft text-negative not-disabled:hover:bg-negative-hover`,
  dark: `${key} [--edge:var(--ink-edge)] bg-ink text-paper not-disabled:hover:bg-ink-soft`,
};

/** Phones: a 36px key that still answers to a 44px tall touch. */
const smTouch =
  "relative after:absolute after:inset-x-0 after:-inset-y-[5px] sm:after:hidden";

const sizes: Record<ButtonSize, string> = {
  sm: `${smTouch} h-9 px-2.5 text-[13px]`,
  md: "h-11 px-4 text-[15px]",
  lg: "h-13 px-5 text-base",
};

const iconSizes: Record<ButtonSize, string> = {
  sm: "size-11 sm:size-9 px-0",
  md: "size-11 px-0",
  lg: "size-13 px-0",
};

/** Classes for a button look-alike (e.g. a Next <Link>). */
export function buttonClasses({
  variant = "primary",
  size = "md",
  radius = "md",
  iconOnly = false,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  radius?: ButtonRadius;
  iconOnly?: boolean;
  className?: string;
} = {}) {
  return cx(
    base,
    radii[radius],
    variants[variant],
    iconOnly ? iconSizes[size] : sizes[size],
    className,
  );
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  radius?: ButtonRadius;
  /** Square icon button. Requires aria-label. */
  iconOnly?: boolean;
  /** Shows a spinner and blocks clicks. Use a gerund label ("Publicando…"). */
  loading?: boolean;
  ref?: React.Ref<HTMLButtonElement>;
};

export function Button({
  variant = "primary",
  size = "md",
  radius = "md",
  iconOnly = false,
  loading = false,
  disabled,
  type = "button",
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses({ variant, size, radius, iconOnly, className })}
      {...rest}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}
