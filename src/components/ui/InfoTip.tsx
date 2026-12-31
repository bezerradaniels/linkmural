"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "./Icon";

export type InfoTipProps = {
  /** What the tip is about, used as the button's accessible name. */
  label: string;
  /** Short help text. */
  children: string;
};

/**
 * Info icon beside a title. Opens on tap or click, so it also works on phones.
 * The parent must be `relative`: the bubble uses its full width and never
 * leaves the card.
 */
export function InfoTip({ label, children }: InfoTipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!buttonRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Ajuda: ${label}`}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setOpen(false)}
        className="-my-3 -ml-1 grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-ink-muted transition-colors hover:text-ink aria-expanded:text-ink"
      >
        <Icon name="info" size={16} />
      </button>
      <span id={id} role="status" className="contents">
        {open && (
          <span className="absolute top-full left-0 z-1 mt-2 w-max max-w-full animate-fade-in rounded-[8px] bg-ink px-3 py-2 text-caption font-medium text-paper shadow-md">
            {children}
          </span>
        )}
      </span>
    </>
  );
}
