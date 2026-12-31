const TZ = "America/Sao_Paulo";

const percent = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const date = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeZone: TZ,
});
const dateTime = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: TZ,
});

/** "33,3%" */
export function formatPercent(value: number): string {
  return `${percent.format(value)}%`;
}

/** "1 conta", "1.250 contas" */
export function formatCount(
  count: number,
  singular: string,
  plural: string,
): string {
  return `${count.toLocaleString("pt-BR")} ${count === 1 ? singular : plural}`;
}

/** Day in São Paulo time, or a dash when there is none. */
export function formatDate(iso: string | null): string {
  return iso ? date.format(new Date(iso)) : "—";
}

/** Day and time in São Paulo, the same on every admin screen. */
export function formatDateTime(iso: string): string {
  return dateTime.format(new Date(iso));
}
