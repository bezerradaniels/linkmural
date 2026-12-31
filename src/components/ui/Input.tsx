"use client";

import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "./cx";
import { Icon } from "./Icon";

export type InputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "prefix"
> & {
  label: string;
  /** Short explanatory text placed directly below the label. */
  hint?: ReactNode;
  /** Help text under the field. */
  help?: ReactNode;
  /** Error message. Sets aria-invalid and replaces the help text. */
  error?: ReactNode;
  /** Success message (e.g. "Endereço livre"). */
  success?: ReactNode;
  /** Fixed text before the value, e.g. "linkmural.com/". */
  prefix?: string;
  /** Trailing content inside the field, e.g. a character counter. */
  suffix?: ReactNode;
  /** Extra classes applied directly to the <input> element. */
  inputClassName?: string;
  ref?: React.Ref<HTMLInputElement>;
};

/** Look shared by every text field; the height comes from the caller. */
export const fieldClasses =
  "w-full min-w-0 rounded-[12px] border border-line-strong bg-surface px-3.5 text-[15px] text-ink placeholder:text-ink-muted " +
  "transition-[border-color,box-shadow] duration-(--duration-fast) ease-out hover:border-ink-muted " +
  "focus:border-action focus:shadow-[0_0_0_1px_var(--action)] focus:outline-none " +
  "aria-invalid:border-negative focus:aria-invalid:border-negative focus:aria-invalid:shadow-[0_0_0_1px_var(--negative)] " +
  "disabled:cursor-not-allowed disabled:bg-hover disabled:text-ink-muted";

export function Input({
  label,
  hint,
  help,
  error,
  success,
  prefix,
  suffix,
  inputClassName,
  id,
  className,
  ...rest
}: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-message`;
  const message = error ?? success ?? help;
  const tone = error ? "error" : success ? "ok" : "help";

  const input = (
    <input
      id={inputId}
      aria-invalid={error ? true : undefined}
      aria-describedby={message ? messageId : undefined}
      className={cx(
        fieldClasses,
        "h-11",
        Boolean(prefix || suffix) &&
          "border-0 shadow-none hover:border-0 focus:border-0 focus:shadow-none focus:aria-invalid:border-0 focus:aria-invalid:shadow-none",
        Boolean(prefix) && "pl-0",
        Boolean(suffix) && "pr-0",
        inputClassName,
      )}
      {...rest}
    />
  );

  return (
    <div className={cx("flex min-w-0 flex-col gap-1.5", className)}>
      <div className="flex flex-col gap-0.5">
        <label htmlFor={inputId} className="text-small font-semibold">
          {label}
        </label>
        {hint && <p className="text-caption text-ink-muted">{hint}</p>}
      </div>
      {prefix || suffix ? (
        <div
          className={cx(
            "flex items-stretch overflow-hidden rounded-[12px] border border-line-strong bg-surface",
            "transition-[border-color,box-shadow] duration-(--duration-fast) ease-out hover:border-ink-muted",
            "focus-within:border-action focus-within:shadow-[0_0_0_1px_var(--action)]",
            !!error &&
              "border-negative focus-within:border-negative focus-within:shadow-[0_0_0_1px_var(--negative)]",
          )}
        >
          {prefix && (
            <span className="flex items-center pr-0.5 pl-3.5 text-[15px] text-ink-muted select-none">
              {prefix}
            </span>
          )}
          {input}
          {suffix && (
            <span className="flex shrink-0 items-center pr-3.5 pl-2 text-caption text-ink-muted tabular-nums select-none">
              {suffix}
            </span>
          )}
        </div>
      ) : (
        input
      )}
      {message && (
        <p
          id={messageId}
          className={cx(
            "flex items-center gap-1.5 text-[12.5px] leading-[18px]",
            tone === "error" && "text-negative",
            tone === "ok" && "text-positive",
            tone === "help" && "text-ink-muted",
          )}
        >
          {tone === "error" && <Icon name="warning" size={14} />}
          {tone === "ok" && <Icon name="check" size={14} />}
          {message}
        </p>
      )}
    </div>
  );
}
