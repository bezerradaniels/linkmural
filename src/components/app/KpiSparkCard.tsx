import Link from "next/link";
import { useId, type ReactNode } from "react";
import { cx } from "@/components/ui";

type KpiTone = "positive" | "negative" | "neutral";

type KpiSparkCardProps = {
  href: string;
  title: string;
  value: string;
  subtitle: ReactNode;
  periodLabel?: string;
  deltaLabel?: string | null;
  deltaPositive?: boolean;
  tone?: KpiTone;
  series?: number[];
  animationDelay?: string;
  footerExtra?: ReactNode;
};

function buildSmoothSparkPath(
  values: number[],
  width: number,
  height: number,
): { linePath: string; areaPath: string; lastX: number; lastY: number } {
  const ptsSource = values.length >= 2 ? values : [0, 0];
  const max = Math.max(...ptsSource, 1);
  const min = Math.min(...ptsSource, 0);
  const span = Math.max(max - min, 1);
  const padTop = 8;
  const padBottom = 6;
  const usableH = height - padTop - padBottom;

  const points = ptsSource.map((v, i) => {
    const x = (i / (ptsSource.length - 1)) * width;
    const norm = (v - min) / span;
    const y = padTop + usableH - norm * usableH;
    return { x, y };
  });

  let linePath = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const cx = ((curr.x + next.x) / 2).toFixed(1);
    linePath += ` C ${cx} ${curr.y.toFixed(1)}, ${cx} ${next.y.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
  }

  const last = points[points.length - 1];
  const areaPath = `${linePath} L ${last.x.toFixed(1)} ${height} L 0 ${height} Z`;

  return { linePath, areaPath, lastX: last.x, lastY: last.y };
}

/**
 * Compact KPI card with top-right delta/period and subtle bottom-right sparkline.
 */
export function KpiSparkCard({
  href,
  title,
  value,
  subtitle,
  periodLabel,
  deltaLabel,
  deltaPositive = true,
  tone = "neutral",
  series = [],
  animationDelay,
  footerExtra,
}: KpiSparkCardProps) {
  const gradId = useId();
  const effectiveTone: KpiTone =
    deltaLabel != null ? (deltaPositive ? "positive" : "negative") : tone;

  const strokeColor =
    effectiveTone === "positive"
      ? "var(--positive)"
      : effectiveTone === "negative"
        ? "var(--negative)"
        : "var(--action)";

  const hasSeries = series.length > 0;
  const { linePath, areaPath, lastX, lastY } = hasSeries
    ? buildSmoothSparkPath(series, 140, 56)
    : { linePath: "", areaPath: "", lastX: 0, lastY: 0 };
  const hasActivity = hasSeries && series.some((v) => v > 0);

  return (
    <Link
      href={href}
      style={animationDelay ? { animationDelay } : undefined}
      className={cx(
        "animate-rise group relative flex min-h-[126px] flex-col justify-between overflow-hidden rounded-[16px] border border-line/70 bg-surface p-4 shadow-sm no-underline",
        "transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-md",
      )}
    >
      {hasActivity && (
        <>
          {/* Subtle bottom-right ambient tint */}
          <div
            aria-hidden="true"
            className={cx(
              "pointer-events-none absolute -right-6 -bottom-6 size-32 rounded-full opacity-40 blur-2xl",
              effectiveTone === "positive"
                ? "bg-positive-soft"
                : effectiveTone === "negative"
                  ? "bg-negative-soft"
                  : "bg-accent-soft",
            )}
          />

          {/* Sparkline in bottom-right corner */}
          <svg
            aria-hidden="true"
            viewBox="0 0 140 56"
            preserveAspectRatio="none"
            className="pointer-events-none absolute right-0 bottom-0 h-14 w-[58%] opacity-80"
          >
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={strokeColor} stopOpacity="0.20" />
                <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={areaPath} fill={`url(#${gradId})`} />
            <path
              d={linePath}
              fill="none"
              stroke={strokeColor}
              strokeOpacity={hasActivity ? 0.65 : 0.25}
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            {hasActivity && (
              <circle
                cx={lastX}
                cy={lastY}
                r="2.5"
                fill={strokeColor}
                className="opacity-85"
              />
            )}
          </svg>
        </>
      )}

      {/* Top row: Title + Delta / Period */}
      <div className="relative z-10 flex items-baseline justify-between gap-2">
        <span className="truncate text-caption font-semibold text-ink">
          {title}
        </span>
        <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-medium">
          {deltaLabel && (
            <span
              className={cx(
                "font-semibold tabular-nums",
                deltaPositive ? "text-positive" : "text-negative",
              )}
            >
              {deltaPositive ? "↑" : "↓"} {deltaLabel.replace(/^[+-]/, "")}
            </span>
          )}
          {periodLabel && (
            <span className="text-ink-muted">{periodLabel}</span>
          )}
        </span>
      </div>

      {/* Bottom-left: Big value + subtitle */}
      <div className="relative z-10 mt-3 flex flex-col gap-1">
        <span className="font-display text-display-md leading-none tracking-[-0.03em] text-ink tabular-nums">
          {value}
        </span>
        <div className="flex items-center gap-2 text-caption text-ink-muted tabular-nums">
          {subtitle}
        </div>
        {footerExtra}
      </div>
    </Link>
  );
}
