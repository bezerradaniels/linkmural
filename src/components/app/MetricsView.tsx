import Link from "next/link";
import type { ReactNode } from "react";
import { DateRangePicker } from "@/components/app/DateRangePicker";
import { UserPerformanceChart } from "@/components/app/UserPerformanceChart";
import { UtmLinkButton } from "@/components/app/UtmLinkButton";
import { Badge, buttonClasses, cx, Icon, ProTag } from "@/components/ui";
import {
  groupForChart,
  rangeLength,
  type DateRange,
  type DayStats,
} from "@/lib/date-range";
import type {
  ActionBreakdown,
  LinkClickSummary,
  UtmSourceSummary,
} from "@/lib/metrics-helpers";
import {
  calcDeltaPercent,
  deltaColor,
  formatDelta,
  formatMetricNumber,
} from "@/lib/panel-helpers";
import type { Plan } from "@/lib/plans";

const card =
  "flex flex-col gap-4 rounded-[16px] border border-line/70 bg-[#fafafa] p-5 shadow-sm dark:bg-surface";
const cardTitle =
  "font-display text-body font-semibold tracking-[-0.01em] text-ink";

/** One number with the value of the period before it. */
function StatCard({
  title,
  value,
  before,
  delta,
  note,
}: {
  title: string;
  value: string;
  before: string;
  delta?: string | null;
  note: string;
}) {
  return (
    <div className={cx(card, "justify-between gap-3! p-4!")}>
      <h2 className="text-small font-semibold text-ink">{title}</h2>
      <div className="flex flex-col gap-1.5">
        <p className="flex items-baseline gap-2">
          <span className="font-display text-display-md leading-none tracking-[-0.03em]">
            {value}
          </span>
          {delta && (
            <span
              className={cx(
                "text-caption font-semibold tabular-nums",
                deltaColor(delta),
              )}
            >
              {delta}
            </span>
          )}
        </p>
        <p className="text-caption text-ink-muted">
          {note}
          <span className="block">Antes: {before}</span>
        </p>
      </div>
    </div>
  );
}

/** Ranking row: name, number, share and a bar in the color of the series. */
function RankRow({
  label,
  value,
  share,
  top,
  barClass,
}: {
  label: ReactNode;
  value: number;
  share: number;
  top: number;
  barClass: string;
}) {
  return (
    <li className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3 text-small">
        <span className="flex min-w-0 items-center gap-2 font-medium">
          {label}
        </span>
        <span className="flex shrink-0 items-baseline gap-2 tabular-nums">
          <span className="font-semibold">{formatMetricNumber(value)}</span>
          <span className="w-9 text-right text-caption text-ink-muted">
            {share}%
          </span>
        </span>
      </div>
      <span aria-hidden className="h-2 overflow-hidden rounded-[4px] bg-paper">
        <span
          className={cx("block h-full rounded-[4px]", barClass)}
          style={{ width: value > 0 ? `max(4px, ${(value / top) * 100}%)` : 0 }}
        />
      </span>
    </li>
  );
}

function EmptyNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-[12px] bg-paper px-4 py-4 text-small text-ink-muted">
      {children}
    </p>
  );
}

const PRO_BENEFITS = [
  "Cliques e participação de cada link",
  "Quem salvou seu contato ou abriu o QR Code",
  "Histórico de até 90 dias",
];

/** Free plan: the user's own links, with the numbers still closed. */
function ProLinksCard({ titles }: { titles: string[] }) {
  return (
    <section className={card}>
      <div>
        <h2 className={cx(cardTitle, "flex items-center gap-2")}>
          Qual link traz mais cliques?
          <ProTag />
        </h2>
        <p className="mt-0.5 text-small text-ink-muted">
          No Pro, cada link mostra o próprio resultado.
        </p>
      </div>

      {titles.length > 0 && (
        <ul className="flex flex-col divide-y divide-line rounded-[12px] bg-paper px-4">
          {titles.map((title, i) => (
            <li
              key={i}
              className="flex min-h-11 items-center justify-between gap-3 text-small font-medium"
            >
              <span className="truncate">{title}</span>
              <span className="flex shrink-0 items-center gap-1.5 text-caption text-ink-muted">
                <Icon name="lock" size={14} />
                cliques
              </span>
            </li>
          ))}
        </ul>
      )}

      <ul className="flex flex-col gap-2 text-small">
        {PRO_BENEFITS.map((benefit) => (
          <li key={benefit} className="flex items-start gap-2">
            <Icon
              name="check"
              size={16}
              className="mt-px shrink-0 text-positive"
            />
            {benefit}
          </li>
        ))}
      </ul>

      <Link
        href="/app/plano"
        className={buttonClasses({ className: "mt-auto sm:self-start" })}
      >
        Conhecer o Pro
      </Link>
    </section>
  );
}

export type MetricsTotals = {
  views: number;
  clicks: number;
  whatsapp: number;
};

export function MetricsView({
  range,
  today,
  plan,
  days,
  current,
  before,
  perLink,
  actions,
  utmSources,
  pageUrl,
}: {
  range: DateRange;
  today: string;
  plan: Plan;
  days: DayStats[];
  current: MetricsTotals;
  /** Same number of days, right before the period. */
  before: MetricsTotals;
  perLink: LinkClickSummary[];
  actions: ActionBreakdown;
  utmSources: UtmSourceSummary[];
  pageUrl: string;
}) {
  const length = rangeLength(range);
  const conversion = (t: MetricsTotals) =>
    `${t.views > 0 ? Math.round((t.clicks / t.views) * 100) : 0}%`;
  const delta = (key: keyof MetricsTotals) =>
    formatDelta(calcDeltaPercent(current[key], before[key]));
  const hasLinkClicks = perLink.some((l) => l.clicks > 0);
  const topLink = Math.max(1, ...perLink.map((l) => l.clicks));
  const topSource = Math.max(1, ...utmSources.map((s) => s.views));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-display-md tracking-[-0.03em]">
          Métricas
        </h1>
        <DateRangePicker range={range} today={today} plan={plan} />
      </div>

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <UserPerformanceChart
            key={`${range.from}:${range.to}`}
            title="Visitas e cliques"
            series={groupForChart(days)}
            deltas={{ views: delta("views"), clicks: delta("clicks") }}
            deltaNote={
              length === 1 ? "vs. dia anterior" : `vs. ${length} dias antes`
            }
            tall
          />
        </div>
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-1">
          <StatCard
            title="Conversão"
            value={conversion(current)}
            before={conversion(before)}
            note="Cliques por visita"
          />
          <StatCard
            title="WhatsApp"
            value={formatMetricNumber(current.whatsapp)}
            before={formatMetricNumber(before.whatsapp)}
            delta={delta("whatsapp")}
            note="Toques no botão"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {plan === "free" ? (
          <ProLinksCard titles={perLink.slice(0, 3).map((l) => l.title)} />
        ) : (
          <section className={card}>
            <h2 className={cardTitle}>Cliques por link</h2>
            {hasLinkClicks ? (
              <ul className="flex flex-col gap-4">
                {perLink.map((link) => (
                  <RankRow
                    key={link.id}
                    label={
                      <>
                        <span className="truncate">{link.title}</span>
                        {!link.active && <Badge>Pausado</Badge>}
                      </>
                    }
                    value={link.clicks}
                    share={link.sharePct}
                    top={topLink}
                    barClass="bg-accent"
                  />
                ))}
              </ul>
            ) : (
              <EmptyNote>
                Nenhum clique nos links neste período. O ranking aparece aqui
                assim que alguém clicar.
              </EmptyNote>
            )}
            <dl className="mt-auto flex flex-col divide-y divide-line border-t border-line text-small">
              {(
                [
                  ["Salvaram seu contato", actions.contact],
                  ["Abriram o QR Code", actions.qr],
                ] as const
              ).map(([label, value]) => (
                <div
                  key={label}
                  className="flex min-h-10 items-center justify-between gap-3"
                >
                  <dt className="text-ink-muted">{label}</dt>
                  <dd className="font-semibold tabular-nums">
                    {formatMetricNumber(value)}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <section className={card}>
          <div>
            <h2 className={cardTitle}>Origem das visitas</h2>
            <p className="mt-0.5 text-small text-ink-muted">
              Use um link com UTM em cada canal para saber de onde vêm seus
              clientes.
            </p>
          </div>
          {utmSources.length > 0 ? (
            <ul className="flex flex-col gap-4">
              {utmSources.map((item) => (
                <RankRow
                  key={item.source}
                  label={<span className="truncate">{item.source}</span>}
                  value={item.views}
                  share={item.sharePct}
                  top={topSource}
                  barClass="bg-action"
                />
              ))}
            </ul>
          ) : (
            <EmptyNote>Nenhuma visita com UTM neste período.</EmptyNote>
          )}
          <UtmLinkButton pageUrl={pageUrl} />
        </section>
      </div>

      <p className="text-caption text-ink-muted">
        Contamos visitas e cliques sem coletar dados pessoais dos visitantes. Os
        dias seguem o horário de Brasília.
      </p>
    </div>
  );
}
