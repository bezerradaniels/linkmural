import type { ButtonHTMLAttributes } from "react";
import { optionClasses } from "./Button";
import { cx } from "./cx";

export type ChipProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  selected?: boolean;
};

/** Toggleable filter or choice (onboarding link picks, filters). */
export function Chip({
  selected = false,
  className,
  type = "button",
  ...rest
}: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={optionClasses(
        selected,
        cx(
          "inline-flex h-10 items-center gap-1.5 rounded-[10px] px-3.5 text-small font-semibold [&_svg]:size-4",
          className,
        ),
      )}
      {...rest}
    />
  );
}
