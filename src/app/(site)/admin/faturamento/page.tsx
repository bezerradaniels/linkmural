import {
  AdminCardTitle,
  AdminPageHeader,
  AdminTag,
  adminCard,
  AdminStat,
  adminSurface,
} from "@/components/admin/AdminLayout";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminPager } from "@/components/admin/AdminPager";
import { Alert, Badge, cx, EmptyState, Icon } from "@/components/ui";
import { companyHref } from "@/lib/admin/company-filters";
import { formatDate } from "@/lib/admin/format";
import { fetchAll } from "@/lib/admin/fetch-all";
import {
  pageBounds,
  pageNumber,
  param,
  withParams,
  type SearchParams,
} from "@/lib/admin/paging";
import { isCancelScheduled, summarizeRevenue } from "@/lib/admin/revenue";
import { stripeCustomerUrl } from "@/lib/admin/stripe-url";
import { formatMetricNumber } from "@/lib/panel-helpers";
import { PLANS, formatBrl } from "@/lib/plans";
import { assertLoaded } from "@/lib/admin/load";
import { createAdminClient } from "@/utils/supabase/admin";

export const metadata: Metadata = {
  title: "Faturamento",
};

const STATUS_BADGE: Record<
  string,
  { label: string; dot: "positive" | "warning" | "negative" | "off" }
> = {
  active: { label: "Em dia", dot: "positive" },
  trialing: { label: "Em teste", dot: "positive" },
  past_due: { label: "Pagamento pendente", dot: "warning" },
  canceled: { label: "Cancelada", dot: "off" },
  unpaid: { label: "Não paga", dot: "negative" },
  incomplete: { label: "Incompleta", dot: "warning" },
  incomplete_expired: { label: "Expirada", dot: "off" },
  paused: { label: "Pausada", dot: "off" },
};

const PATH = "/admin/faturamento";

type Filter = "active" | "trialing" | "past_due" | "canceling";

const EMPTY_TEXT: Record<Filter, string> = {
  active: "Nenhuma assinatura em dia",
  trialing: "Nenhuma assinatura em teste",
  past_due: "Nenhum pagamento pendente",
  canceling: "Nenhum cancelamento agendado",
};

export default async function AdminFaturamentoPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const admin = createAdminClient();

  const res = await fetchAll((from, to) =>
    admin
      .from("subscriptions")
      .select(
        "id, user_id, billing_interval, status, current_period_end, cancel_at_period_end, created_at, profiles(email, full_name, stripe_customer_id)",
      )
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, to),
  );

  assertLoaded("faturamento", res);
  const all = res.data;
  const revenue = summarizeRevenue(all);

  const stats: {
    label: string;
    value: string;
    note?: string;
    tone?: string;
    filter: Filter;
  }[] = [
    {
      label: "Em dia",
      value: formatMetricNumber(revenue.active.count),
      filter: "active",
    },
    {
      label: "Em teste",
      value: formatMetricNumber(revenue.trialing.count),
      note: `${formatBrl(revenue.trialing.cents)} por mês se assinarem`,
      filter: "trialing",
    },
    {
      label: "Pagamento pendente",
      value: formatMetricNumber(revenue.pastDue.count),
      note: `${formatBrl(revenue.pastDue.cents)} por mês em risco`,
      tone: revenue.pastDue.count > 0 ? "text-negative" : undefined,
      filter: "past_due",
    },
    {
      label: "Cancelamento agendado",
      value: formatMetricNumber(revenue.cancelScheduled),
      note: "Seguem no Pro até o fim do período",
      filter: "canceling",
    },
  ];

  const filter = stats.find(
    (s) => s.filter === param(params, "status"),
  )?.filter;
  const rows = all.filter((sub) =>
    filter === "canceling"
      ? isCancelScheduled(sub)
      : !filter || sub.status === filter,
  );
  const page = pageNumber(param(params, "p"));
  const [first, last] = pageBounds(page);

  return (
    <div className="flex flex-col gap-5">
      <AdminPageHeader title="Faturamento">
        Assinaturas sincronizadas da Stripe. A receita mensal (MRR) é estimada e
        conta só quem está em dia.
      </AdminPageHeader>

      {res.truncated && (
        <Alert tone="warning" title="A lista está incompleta">
          Há assinaturas demais para ler de uma vez. Confira os totais na
          Stripe.
        </Alert>
      )}

      <section className="grid grid-cols-2 gap-3.5 max-sm:*:first:col-span-2 sm:max-lg:*:first:col-span-2 lg:grid-cols-5">
        <div className={cx(adminSurface, "p-4")}>
          <AdminStat
            label="MRR estimado"
            value={formatBrl(revenue.active.cents)}
            tone="text-accent-text"
          />
        </div>
        {stats.map((stat) => {
          const selected = stat.filter === filter;
          return (
            <Link
              key={stat.filter}
              href={selected ? PATH : `${PATH}?status=${stat.filter}`}
              scroll={false}
              aria-current={selected ? "true" : undefined}
              className={cx(
                adminSurface,
                "p-4 transition-transform duration-200 hover:-translate-y-0.5",
                selected && "border-positive! bg-surface!",
              )}
            >
              <AdminStat
                label={stat.label}
                value={stat.value}
                tone={stat.tone}
              />
              {stat.note && (
                <span className="mt-2 block text-caption text-ink-muted">
                  {stat.note}
                </span>
              )}
            </Link>
          );
        })}
      </section>

      <section className={adminCard}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AdminCardTitle>
              {stats.find((s) => s.filter === filter)?.label ?? "Assinaturas"}
            </AdminCardTitle>
            <AdminTag>{formatMetricNumber(rows.length)}</AdminTag>
          </div>
          {filter && (
            <Link
              href={PATH}
              scroll={false}
              className="inline-flex min-h-11 items-center text-small font-semibold text-accent-text underline underline-offset-4"
            >
              Ver todas
            </Link>
          )}
        </div>

        {rows.length === 0 ? (
          <EmptyState
            as="h3"
            icon="payment"
            title={
              filter ? EMPTY_TEXT[filter] : "Nenhuma assinatura registrada"
            }
            text={
              filter
                ? "Veja todas para conferir as outras assinaturas."
                : "Quando os clientes assinarem um plano pago, as assinaturas sincronizadas pelo webhook da Stripe aparecerão aqui."
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-small">
              <thead>
                <tr className="border-b border-line text-caption font-semibold text-ink-muted">
                  {[
                    "Cliente",
                    "Plano",
                    "Status",
                    "Período até",
                    "Criada em",
                  ].map((title) => (
                    <th
                      key={title}
                      scope="col"
                      aria-sort={
                        title === "Criada em" ? "descending" : undefined
                      }
                      className="py-3 pr-4 first:pl-1"
                    >
                      {title}
                    </th>
                  ))}
                  <th scope="col" className="py-3 pr-1 text-right">
                    Stripe
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.slice(first, last + 1).map((sub) => {
                  const prof = Array.isArray(sub.profiles)
                    ? sub.profiles[0]
                    : sub.profiles;
                  const name = prof?.full_name || prof?.email || "Sem nome";
                  const stripeUrl = stripeCustomerUrl(
                    prof?.stripe_customer_id ?? null,
                  );
                  const badge = STATUS_BADGE[sub.status] ?? {
                    label: sub.status,
                    dot: "off" as const,
                  };

                  return (
                    <tr key={sub.id} className="hover:bg-paper">
                      <td className="py-2 pr-4 pl-1">
                        <Link
                          href={companyHref(sub.user_id)}
                          className="inline-flex min-h-11 items-center font-semibold text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
                        >
                          {name}
                        </Link>
                        {prof?.email && prof.full_name && (
                          <p className="text-caption text-ink-muted">
                            {prof.email}
                          </p>
                        )}
                      </td>
                      <td className="py-2 pr-4 whitespace-nowrap text-ink-soft">
                        {PLANS.pro.label} ·{" "}
                        {sub.billing_interval === "year"
                          ? "Anual"
                          : sub.billing_interval === "month"
                            ? "Mensal"
                            : "—"}
                      </td>
                      <td className="py-2 pr-4 whitespace-nowrap">
                        <span className="inline-flex flex-col items-start gap-1">
                          <Badge variant="outline" dot={badge.dot}>
                            {badge.label}
                          </Badge>
                          {isCancelScheduled(sub) && (
                            <Badge dot="warning">Cancelamento agendado</Badge>
                          )}
                        </span>
                      </td>
                      <td className="py-2 pr-4 whitespace-nowrap text-ink-muted tabular-nums">
                        {formatDate(sub.current_period_end)}
                      </td>
                      <td className="py-2 pr-4 whitespace-nowrap text-ink-muted tabular-nums">
                        {formatDate(sub.created_at)}
                      </td>
                      <td className="py-2 pr-1 text-right">
                        {stripeUrl ? (
                          <a
                            href={stripeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Abrir ${name} na Stripe`}
                            className="inline-flex min-h-11 items-center gap-1 font-semibold text-accent-text underline underline-offset-4"
                          >
                            Abrir
                            <Icon name="external" size={14} />
                          </a>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <AdminPager
          label="assinaturas"
          page={page}
          total={rows.length}
          hrefFor={(p) =>
            withParams(PATH, params, { p: p > 1 ? `${p}` : null })
          }
        />
      </section>
    </div>
  );
}
