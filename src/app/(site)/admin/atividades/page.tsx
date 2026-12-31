import type { Metadata } from "next";
import Link from "next/link";
import { AdminPager } from "@/components/admin/AdminPager";
import { formatDateTime } from "@/lib/admin/format";
import { ACTION_LABELS, auditTarget } from "@/lib/admin/audit-log";
import {
  pageBounds,
  pageNumber,
  param,
  withParams,
  type SearchParams,
} from "@/lib/admin/paging";
import { formatMetricNumber } from "@/lib/panel-helpers";
import {
  AdminCardTitle,
  AdminPageHeader,
  AdminTag,
  adminCard,
} from "@/components/admin/AdminLayout";
import { Badge, EmptyState } from "@/components/ui";
import { assertLoaded } from "@/lib/admin/load";
import { createAdminClient } from "@/utils/supabase/admin";

export const metadata: Metadata = {
  title: "Atividades",
};

const PATH = "/admin/atividades";

const EMAIL_KIND_LABELS: Record<string, string> = {
  onboarding_1h: "Cadastro parado (1h)",
  onboarding_24h: "Cadastro parado (24h)",
  put_in_bio: "Coloque na bio (Dia 1)",
  day3_first_clicks: "Primeiros cliques (Dia 3)",
  day7_tip: "Dica da semana (Dia 7)",
  free_link_limit: "Limite de 5 links",
  renewal_price_increase: "Aviso de renovação (preço regular)",
};

const one = <T,>(value: T | T[] | null): T | null =>
  Array.isArray(value) ? (value[0] ?? null) : value;

export default async function AdminAtividadesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const admin = createAdminClient();
  const actionsPage = pageNumber(param(params, "acoes"));
  const emailsPage = pageNumber(param(params, "emails"));

  const [actionsRes, emailsRes, actionsCount, emailsCount] = await Promise.all([
    admin
      .from("admin_actions")
      .select(
        "id, action, target_type, target_id, details, created_at, profiles(email)",
      )
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(...pageBounds(actionsPage)),
    admin
      .from("email_logs")
      .select("id, kind, sent_at, user_id, profiles(email)")
      .order("sent_at", { ascending: false })
      .order("id", { ascending: false })
      .range(...pageBounds(emailsPage)),
    // Counted apart: asking for a page past the end would fail with a count.
    admin.from("admin_actions").select("id", { count: "exact", head: true }),
    admin.from("email_logs").select("id", { count: "exact", head: true }),
  ]);

  assertLoaded("atividades", actionsRes, emailsRes, actionsCount, emailsCount);

  const actions = actionsRes.data ?? [];
  const emails = emailsRes.data ?? [];
  const actionsTotal = actionsCount.count ?? 0;
  const emailsTotal = emailsCount.count ?? 0;

  // Names of what each action was about.
  const idsOf = (type: string) => [
    ...new Set(
      actions.filter((a) => a.target_type === type).map((a) => a.target_id),
    ),
  ];
  const [accountsRes, pagesRes, reportsRes] = await Promise.all([
    admin
      .from("profiles")
      .select("id, full_name, email")
      .in("id", idsOf("profile")),
    admin.from("pages").select("id, slug").in("id", idsOf("page")),
    admin.from("reports").select("id, pages(slug)").in("id", idsOf("report")),
  ]);
  assertLoaded("atividades: nomes", accountsRes, pagesRes, reportsRes);

  const names = {
    accounts: new Map(
      (accountsRes.data ?? []).map((p) => [
        p.id,
        p.full_name || p.email || "Conta sem nome",
      ]),
    ),
    slugs: new Map((pagesRes.data ?? []).map((p) => [p.id, p.slug])),
    reportSlugs: new Map(
      (reportsRes.data ?? []).flatMap((r) => {
        const slug = one(r.pages)?.slug;
        return slug ? [[r.id, slug] as const] : [];
      }),
    ),
  };

  return (
    <div className="flex flex-col gap-5">
      <AdminPageHeader title="Atividades">
        Registro de ações administrativas e histórico de e-mails automáticos
        disparados.
      </AdminPageHeader>

      {/* Admin audit log */}
      <section className={adminCard}>
        <div className="flex items-center justify-between gap-2">
          <AdminCardTitle>Ações do admin</AdminCardTitle>
          <AdminTag>{formatMetricNumber(actionsTotal)}</AdminTag>
        </div>

        {actionsTotal === 0 ? (
          <EmptyState
            as="h3"
            icon="check"
            title="Nenhuma ação administrativa registrada"
            text="Suspensões, bloqueios e resoluções de denúncias aparecem aqui com data e responsável."
          />
        ) : (
          <div className="divide-y divide-line">
            {actions.map((row) => {
              const prof = one(row.profiles);
              const target = auditTarget(row, names);
              return (
                <div
                  key={row.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3.5 text-small"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">
                      {ACTION_LABELS[row.action] ?? row.action}:{" "}
                      {target.href ? (
                        <Link
                          href={target.href}
                          {...(target.external && {
                            target: "_blank",
                            rel: "noopener noreferrer",
                          })}
                          className="inline-flex min-h-11 items-center font-medium break-all text-accent-text underline underline-offset-4"
                        >
                          {target.name}
                        </Link>
                      ) : (
                        <span className="font-medium text-ink-muted">
                          {target.name}
                        </span>
                      )}
                    </p>
                    <p className="text-caption text-ink-muted">
                      Por {prof?.email ?? "admin removido"}
                    </p>
                  </div>
                  <span className="text-caption text-ink-muted tabular-nums">
                    {formatDateTime(row.created_at)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
        <AdminPager
          label="ações"
          page={actionsPage}
          total={actionsTotal}
          hrefFor={(p) =>
            withParams(PATH, params, { acoes: p > 1 ? `${p}` : null })
          }
        />
      </section>

      {/* Lifecycle emails sent */}
      <section className={adminCard}>
        <div className="flex items-center justify-between gap-2">
          <AdminCardTitle>E-mails automáticos enviados</AdminCardTitle>
          <AdminTag>{formatMetricNumber(emailsTotal)}</AdminTag>
        </div>

        {emailsTotal === 0 ? (
          <EmptyState
            as="h3"
            icon="mail"
            title="Nenhum e-mail automático enviado ainda"
            text="Os disparos de onboarding, dicas e renovação aparecerão aqui conforme forem enviados."
          />
        ) : (
          <div className="divide-y divide-line">
            {emails.map((row) => {
              const prof = one(row.profiles);
              return (
                <div
                  key={row.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3.5 text-small"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="neutral">
                      {EMAIL_KIND_LABELS[row.kind] ?? row.kind}
                    </Badge>
                    <span className="text-ink">
                      {prof?.email ?? "(sem e-mail)"}
                    </span>
                  </div>
                  <span className="text-caption text-ink-muted tabular-nums">
                    {formatDateTime(row.sent_at)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
        <AdminPager
          label="e-mails"
          page={emailsPage}
          total={emailsTotal}
          hrefFor={(p) =>
            withParams(PATH, params, { emails: p > 1 ? `${p}` : null })
          }
        />
      </section>
    </div>
  );
}
