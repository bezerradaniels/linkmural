import { Icon } from "@/components/ui";

/** Daily clicks of the week, as a share of the busiest day. */
const WEEK = [48, 62, 55, 71, 66, 100, 38];

/**
 * A slice of the clicks report for the demo clinic: weekly total, daily bars
 * and the top link. Shared by the home hero and the sign-in page.
 */
export function ClicksCard({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex flex-col gap-4 rounded-[20px] border border-line bg-surface p-5 text-left text-ink ${className}`}
    >
      <div className="flex items-end justify-between gap-3">
        <span className="flex flex-col gap-1">
          <span className="text-small text-ink-muted">
            Cliques nesta semana
          </span>
          <span className="text-title font-semibold tabular-nums">1.284</span>
        </span>
        <span className="rounded-pill bg-positive-soft px-2 py-1 text-small font-semibold text-positive tabular-nums">
          +18%
        </span>
      </div>
      <div className="flex h-14 items-end gap-1.5">
        {WEEK.map((value, i) => (
          <span
            key={i}
            style={{ height: `${value}%` }}
            className={`flex-1 rounded-t-[6px] rounded-b-[3px] ${i === WEEK.length - 2 ? "bg-action" : "bg-accent-soft"}`}
          />
        ))}
      </div>
      <div className="flex items-center gap-3 border-t border-line pt-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-ink">
          <Icon name="calendar" size={18} />
        </span>
        <span className="flex-1 text-body font-semibold">Agendar consulta</span>
        <span className="text-body text-ink-muted tabular-nums">412</span>
      </div>
    </div>
  );
}
