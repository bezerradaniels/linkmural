"use client";

import { useState } from "react";
import { cx, Segmented } from "@/components/ui";
import { AdminCardTitle, adminCard } from "@/components/admin/AdminLayout";
import type { HorizontalRankDatum } from "@/lib/admin/dashboard-data";
import { formatCount, formatPercent } from "@/lib/admin/format";

type Tab = "devices" | "sources";

const TABS: { value: Tab; label: string }[] = [
  { value: "devices", label: "Aparelhos" },
  { value: "sources", label: "Origens" },
];

export function AdminHorizontalRankCard({
  devices,
  sources,
}: {
  devices: HorizontalRankDatum[];
  sources: HorizontalRankDatum[];
}) {
  const [tab, setTab] = useState<Tab>("devices");
  const rows = tab === "devices" ? devices : sources;
  const deviceEvents = devices.reduce((sum, d) => sum + d.count, 0);

  return (
    <section className={cx(adminCard, "justify-between")}>
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <AdminCardTitle>
            {tab === "devices" ? "Aparelhos" : "Origens de cadastro"}
          </AdminCardTitle>

          <Segmented
            label="Dados do ranking"
            options={TABS}
            value={tab}
            onChange={setTab}
          />
        </div>

        <div className="mt-4 flex flex-col gap-4">
          {rows.length === 0 ? (
            <p className="py-6 text-center text-small text-ink-muted">
              Sem registros neste período.
            </p>
          ) : (
            rows.map((row) => (
              <div
                key={row.id}
                className="grid grid-cols-[112px_1fr_60px] items-center gap-3"
              >
                <span className="truncate text-small font-medium text-ink-soft">
                  {row.label}
                </span>
                <div className="h-2 w-full overflow-hidden rounded-[4px] bg-paper">
                  <div
                    className="h-full rounded-[4px] transition-all duration-300"
                    style={{
                      width: row.count === 0 ? 0 : `${Math.max(1, row.pct)}%`,
                      backgroundColor: row.color,
                    }}
                  />
                </div>
                <span className="text-right text-small font-semibold text-ink-muted tabular-nums">
                  {formatPercent(row.pct)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      <p className="text-caption text-ink-muted">
        {tab === "devices"
          ? `${formatCount(deviceEvents, "visita ou clique", "visitas e cliques")} no período`
          : "Principais origens dos cadastros do período"}
      </p>
    </section>
  );
}
