"use client";

import Link from "next/link";
import { AdminCardTitle } from "@/components/admin/AdminLayout";
import type { InsightDatum } from "@/lib/admin/dashboard-data";

const TONE_STYLES: Record<
  InsightDatum["tone"],
  { bg: string; fg: string; iconPath: string }
> = {
  danger: {
    bg: "bg-negative-soft",
    fg: "text-negative",
    iconPath:
      "M12 9v4m0 4h.01M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z",
  },
  emerald: {
    bg: "bg-positive-soft",
    fg: "text-positive",
    iconPath: "M3 17l6-6 4 4 8-8m0 0h-5m5 0v5",
  },
  indigo: {
    bg: "bg-accent-soft",
    fg: "text-accent-text",
    iconPath:
      "M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4L12 3Z",
  },
};

export function AdminInsightsCard({ insights }: { insights: InsightDatum[] }) {
  return (
    <section className="flex flex-col gap-4 rounded-[16px] border border-line/70 bg-accent-soft/60 p-5 shadow-sm">
      <AdminCardTitle>Pontos de atenção</AdminCardTitle>

      <div className="flex flex-col gap-2">
        {insights.map((item) => {
          const tone = TONE_STYLES[item.tone];
          return (
            <div key={item.id} className="rounded-[12px] bg-surface p-4">
              <div className="flex items-start gap-3">
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-[8px] ${tone.bg} ${tone.fg}`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    width={16}
                    height={16}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d={tone.iconPath} />
                  </svg>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-small font-semibold text-ink">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-small leading-snug text-ink-muted">
                    {item.description}
                  </p>
                  <Link
                    href={item.href}
                    className="-mb-3 inline-flex min-h-11 items-center text-small font-semibold text-accent-text hover:underline"
                  >
                    {item.ctaLabel}
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
