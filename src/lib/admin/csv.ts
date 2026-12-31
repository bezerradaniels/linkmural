import type { AdminDashboardData } from "@/lib/admin/dashboard-data";

type Cell = string | number | null;

const HEADER = [
  "Seção",
  "Item",
  "Valor",
  "Percentual",
  "Data",
  "Visitas",
  "Cliques",
  "Cadastros",
  "Publicações",
];

/** Numbers go without quotes, so spreadsheets can add them up. */
function cell(value: Cell): string {
  if (value === null) return "";
  if (typeof value === "number") return String(value);
  return `"${value.replace(/"/g, '""')}"`;
}

/** One number per column: totals first, then one line per day. */
export function buildAdminCsv(
  data: Pick<AdminDashboardData, "kpis" | "funnel" | "base" | "dailySeries">,
): string {
  const item = (
    section: string,
    label: string,
    value: number | null,
    pct: number | null = null,
  ): Cell[] => [section, label, value, pct, null, null, null, null, null];

  const rows: Cell[][] = [
    HEADER,
    ...data.kpis.map((kpi) => item("Indicadores", kpi.label, kpi.amount)),
    ...data.funnel.steps.map((s) =>
      item("Funil", s.label, s.count, s.pctOfTop),
    ),
    ...data.base.map((b) => item("Base", b.label, b.count, b.pct)),
    ...data.dailySeries.map((d): Cell[] => [
      "Diário",
      null,
      null,
      null,
      d.date,
      d.views,
      d.clicks,
      d.signups,
      d.published,
    ]),
  ];
  return `\uFEFF${rows.map((r) => r.map(cell).join(",")).join("\n")}`;
}
