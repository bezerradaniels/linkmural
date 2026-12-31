"use client";

import Link from "next/link";
import { buttonClasses } from "@/components/ui";
import { AdminCardTitle, adminCard } from "@/components/admin/AdminLayout";
import type { PerformanceRowDatum } from "@/lib/admin/dashboard-data";

export function AdminPerformanceListCard({
  rows,
}: {
  rows: PerformanceRowDatum[];
}) {
  return (
    <section className={adminCard}>
      <div>
        <div className="flex items-center justify-between gap-2">
          <AdminCardTitle>Resumo da base</AdminCardTitle>
          <Link
            href="/admin/empresas"
            className={buttonClasses({ variant: "outline" })}
          >
            Ver empresas
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-[1fr_auto] items-center gap-3 border-b border-line pb-2 text-caption font-semibold text-ink-muted">
          <span>Categoria</span>
          <span className="text-right">Total / %</span>
        </div>

        <div className="divide-y divide-line">
          {rows.map((row) => {
            return (
              <Link
                key={row.id}
                href={row.href}
                className="grid min-h-14 grid-cols-[1fr_auto] items-center gap-3 py-2 transition-colors hover:bg-hover"
              >
                <div className="min-w-0">
                  <p className="truncate text-small font-medium text-ink">
                    {row.label}
                  </p>
                  <p className="truncate text-caption font-medium text-ink-muted">
                    {row.sublabel}
                  </p>
                </div>

                <span className="text-small font-semibold text-ink tabular-nums">
                  {row.metric}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
