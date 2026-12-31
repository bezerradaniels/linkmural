"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Button, cx, Dialog, Icon, optionClasses } from "@/components/ui";
import {
  addDays,
  formatRange,
  monthStart,
  rangeLength,
} from "@/lib/date-range";

const WEEKDAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

const monthFormat = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const dayFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  timeZone: "UTC",
});
const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);

function Month({
  first,
  from,
  to,
  min,
  max,
  onPick,
  className,
}: {
  /** First day of the month. */
  first: string;
  from: string;
  to: string;
  min: string;
  max: string;
  onPick: (iso: string) => void;
  className?: string;
}) {
  const offset = utc(first).getUTCDay();
  const count = rangeLength({
    from: first,
    to: addDays(monthStart(first, 1), -1),
  });

  return (
    <div className={className}>
      <p className="mb-3 text-center text-small leading-11 font-semibold first-letter:uppercase">
        {monthFormat.format(utc(first))}
      </p>
      <div className="grid grid-cols-7 gap-y-1 text-center">
        {WEEKDAYS.map((name) => (
          <span
            key={name}
            aria-hidden
            className="pb-1 text-caption text-ink-muted"
          >
            {name}
          </span>
        ))}
        {Array.from({ length: count }, (_, i) => {
          const iso = addDays(first, i);
          const isFrom = iso === from;
          const isTo = iso === to;
          const inside = iso >= from && iso <= to;
          return (
            <span
              key={iso}
              style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
              className={cx(
                inside && "bg-positive-soft",
                isFrom && "rounded-l-[12px]",
                isTo && "rounded-r-[12px]",
              )}
            >
              <button
                type="button"
                data-day={iso}
                disabled={iso < min || iso > max}
                aria-pressed={inside}
                aria-label={dayFormat.format(utc(iso))}
                onClick={() => onPick(iso)}
                className={cx(
                  "h-11 w-full cursor-pointer rounded-[12px] text-small font-medium tabular-nums transition-colors sm:h-10",
                  "disabled:cursor-not-allowed disabled:text-ink-muted disabled:opacity-45",
                  isFrom || isTo
                    ? "bg-positive font-semibold text-surface"
                    : inside
                      ? "text-positive"
                      : "not-disabled:hover:bg-hover",
                )}
              >
                {i + 1}
              </button>
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** Button plus dialog to choose a period: ready-made choices and a calendar. */
export function RangeDialog({
  range,
  label,
  shortcuts,
  min,
  today,
  maxDays,
  pending = false,
  note,
  onShortcut,
  onRange,
}: {
  range: { from: string; to: string };
  /** Text of the button. */
  label: string;
  shortcuts: { key: string; label: string; active: boolean }[];
  min: string;
  today: string;
  /** Longest period that can be picked. */
  maxDays?: number;
  pending?: boolean;
  /** Shown after the number of days. */
  note?: ReactNode;
  onShortcut: (key: string) => void;
  onRange: (from: string, to: string) => void;
}) {
  const calendarRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(range.from);
  const [to, setTo] = useState(range.to);
  /** True after the first tap, while the other end is missing. */
  const [picking, setPicking] = useState(false);
  const [month, setMonth] = useState(monthStart(range.to));

  const previous = monthStart(month, -1);
  const length = rangeLength({ from, to });
  // Picking other dates in the calendar clears the ready-made choice.
  const untouched = from === range.from && to === range.to;

  // While the last day is missing, days too far from the first are off.
  const farBack = picking && maxDays ? addDays(from, 1 - maxDays) : min;
  const farAhead = picking && maxDays ? addDays(from, maxDays - 1) : today;
  const firstDay = farBack > min ? farBack : min;
  const lastDay = farAhead < today ? farAhead : today;

  function show() {
    setFrom(range.from);
    setTo(range.to);
    setPicking(false);
    setMonth(monthStart(range.to));
    setOpen(true);
  }

  function apply() {
    setOpen(false);
    onRange(from, to);
  }

  function pick(iso: string) {
    if (picking) {
      setFrom(iso < from ? iso : from);
      setTo(iso < from ? from : iso);
    } else {
      setFrom(iso);
      setTo(iso);
    }
    setPicking(!picking);
  }

  /** Arrow keys move between days, changing month when needed. */
  function handleKey(e: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[
      e.key
    ];
    const current = (e.target as HTMLElement).dataset.day;
    if (!step || !current) return;
    e.preventDefault();
    const next = addDays(current, step);
    if (next < firstDay || next > lastDay) return;
    const focus = () => {
      const days = calendarRef.current?.querySelectorAll<HTMLElement>(
        `[data-day="${next}"]`,
      );
      const visible = [...(days ?? [])].find((el) => el.offsetParent);
      visible?.focus();
      return Boolean(visible);
    };
    if (!focus()) {
      setMonth(monthStart(next));
      requestAnimationFrame(focus);
    }
  }

  const navClasses = optionClasses(
    false,
    "grid size-11 place-items-center rounded-[12px]",
  );
  const monthProps = { from, to, min: firstDay, max: lastDay, onPick: pick };

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Período: ${label}`}
        aria-busy={pending}
        onClick={show}
        className={optionClasses(
          false,
          cx(
            "inline-flex h-11 shrink-0 items-center gap-2 rounded-[12px] px-3.5 text-small font-semibold whitespace-nowrap",
            pending && "opacity-60",
          ),
        )}
      >
        <Icon name="calendar" size={18} className="text-accent-text" />
        {label}
        <Icon name="chevron" size={14} className="rotate-90 text-ink-muted" />
      </button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Período"
        size="lg"
        actions={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={apply}>Ver {formatRange(from, to)}</Button>
          </>
        }
      >
        <div
          role="group"
          aria-label="Atalhos"
          className="flex flex-wrap gap-1.5 sm:gap-2"
        >
          {shortcuts.map((shortcut) => {
            const active = shortcut.active && untouched;
            return (
              <button
                key={shortcut.key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setOpen(false);
                  onShortcut(shortcut.key);
                }}
                className={optionClasses(
                  active,
                  "h-11 rounded-[12px] px-2 text-small font-semibold whitespace-nowrap max-sm:grow sm:h-10 sm:px-3.5",
                )}
              >
                {shortcut.label}
              </button>
            );
          })}
        </div>

        <div
          ref={calendarRef}
          onKeyDown={handleKey}
          className="relative mt-2 border-t border-line pt-4"
        >
          <div className="pointer-events-none absolute inset-x-0 top-4 flex justify-between *:pointer-events-auto">
            <button
              type="button"
              aria-label="Mês anterior"
              disabled={month <= monthStart(min)}
              onClick={() => setMonth(previous)}
              className={navClasses}
            >
              <Icon name="chevron" size={16} className="rotate-180" />
            </button>
            <button
              type="button"
              aria-label="Próximo mês"
              disabled={month >= monthStart(today)}
              onClick={() => setMonth(monthStart(month, 1))}
              className={navClasses}
            >
              <Icon name="chevron" size={16} />
            </button>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <Month {...monthProps} first={previous} className="max-sm:hidden" />
            <Month {...monthProps} first={month} />
          </div>
        </div>

        <p role="status" className="text-small text-ink-muted">
          {picking
            ? "Agora toque no último dia."
            : `${length} ${length === 1 ? "dia" : "dias"} no período.`}
          {note && <> {note}</>}
        </p>
      </Dialog>
    </>
  );
}
