"use client";

import { useId, type ReactNode, type TextareaHTMLAttributes } from "react";
import { cx } from "./cx";
import { fieldClasses } from "./Input";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  /** Text under the field, e.g. the character count. */
  help?: ReactNode;
  /** Error message. Sets aria-invalid and replaces the help text. */
  error?: ReactNode;
};

/** Long text, drawn like Input. */
export function Textarea({
  label,
  help,
  error,
  id,
  className,
  ...rest
}: TextareaProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const messageId = `${fieldId}-message`;
  const message = error ?? help;
  return (
    <div className={cx("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={fieldId} className="text-small font-semibold">
        {label}
      </label>
      <textarea
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={cx(fieldClasses, "py-2.5")}
        {...rest}
      />
      {message && (
        <p
          id={messageId}
          className={cx(
            "text-[12.5px] leading-[18px]",
            error ? "text-negative" : "text-ink-muted",
          )}
        >
          {message}
        </p>
      )}
    </div>
  );
}
