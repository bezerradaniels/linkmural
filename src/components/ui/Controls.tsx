import type { InputHTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";

type ControlProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  /** Visible text. The whole row is clickable (44px tall). */
  label: ReactNode;
  ref?: React.Ref<HTMLInputElement>;
};

const row =
  "inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px] has-disabled:cursor-not-allowed has-disabled:opacity-45";
const box =
  "m-0 shrink-0 cursor-pointer appearance-none disabled:cursor-not-allowed";

/** Turns something on or off immediately, without a Save button. */
export function Switch({ label, className, ...rest }: ControlProps) {
  return (
    <label className={cx(row, className)}>
      <input
        type="checkbox"
        role="switch"
        className={cx(
          box,
          "relative h-7 w-12 rounded-pill bg-line-strong/80 transition-colors duration-(--duration-base) ease-out checked:bg-[#4cd867]",
          "before:absolute before:top-1/2 before:left-[7px] before:h-[6px] before:w-[10px] before:-translate-y-[65%] before:-rotate-45 before:border-b-2 before:border-l-2 before:border-white before:opacity-0 before:content-['']",
          "before:scale-75 before:transition-[transform,opacity] before:duration-(--duration-base) before:ease-pin checked:before:scale-100 checked:before:opacity-100",
          "after:absolute after:top-[2px] after:left-[2px] after:size-6 after:rounded-full after:bg-white after:shadow-sm after:content-['']",
          "after:transition-transform after:duration-(--duration-base) after:ease-pin",
          "checked:after:translate-x-5",
        )}
        {...rest}
      />
      <span>{label}</span>
    </label>
  );
}

/** Multiple choice or acceptance. */
export function Checkbox({ label, className, ...rest }: ControlProps) {
  return (
    <label className={cx(row, className)}>
      <input
        type="checkbox"
        className={cx(
          box,
          "inline-grid size-5 place-content-center rounded-[6px] border-[1.5px] border-line-strong bg-surface",
          "transition-[background-color,border-color] duration-(--duration-fast) ease-out checked:border-ink checked:bg-ink",
          "before:h-[5px] before:w-[9px] before:border-b-2 before:border-l-2 before:border-accent before:opacity-0 before:content-['']",
          "before:translate-x-px before:-translate-y-px before:scale-40 before:-rotate-45",
          "before:transition-[transform,opacity] before:duration-(--duration-base) before:ease-pin",
          "checked:before:scale-100 checked:before:opacity-100",
        )}
        {...rest}
      />
      <span>{label}</span>
    </label>
  );
}

/** One choice among a few options. Group radios with the same name. */
export function Radio({ label, className, ...rest }: ControlProps) {
  return (
    <label className={cx(row, className)}>
      <input
        type="radio"
        className={cx(
          box,
          "size-5 rounded-full border-[1.5px] border-line-strong bg-surface",
          "transition-[border-color,border-width] duration-(--duration-fast) ease-out checked:border-[6px] checked:border-ink",
        )}
        {...rest}
      />
      <span>{label}</span>
    </label>
  );
}
