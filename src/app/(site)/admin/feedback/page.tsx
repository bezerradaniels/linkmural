import type { Metadata } from "next";
import Link from "next/link";
import {
  AdminPageHeader,
  AdminTag,
  adminCard,
} from "@/components/admin/AdminLayout";
import { AdminPager } from "@/components/admin/AdminPager";
import { Badge, EmptyState, optionClasses } from "@/components/ui";
import { companyHref } from "@/lib/admin/company-filters";
import { formatDateTime } from "@/lib/admin/format";
import { assertLoaded } from "@/lib/admin/load";
import {
  pageBounds,
  pageNumber,
  param,
  withParams,
  type SearchParams,
} from "@/lib/admin/paging";
import { formatMetricNumber } from "@/lib/panel-helpers";
import { createAdminClient } from "@/utils/supabase/admin";
import { FeedbackReviewButton } from "./feedback-review-button";

export const metadata: Metadata = {
  title: "Feedback",
};

const PATH = "/admin/feedback";

/** Requests sent from /comecar carry the address and the e-mail in the text. */
const BRAND_REQUEST = "[SOLICITAÇÃO DE MARCA:";
const BRAND_EMAIL =
  /^\[SOLICITAÇÃO DE MARCA:[^\]]*\] E-mail: ([^\s@]+@[^\s@]+)/;

const TABS = [
  { status: "open", query: null, label: "Novas" },
  { status: "reviewed", query: "lidas", label: "Lidas" },
] as const;

export default async function AdminFeedbackPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const admin = createAdminClient();
  const tab =
    TABS.find((t) => t.query && t.query === param(params, "status")) ?? TABS[0];
  const page = pageNumber(param(params, "p"));

  const countOf = (status: string) =>
    admin
      .from("feedback")
      .select("id", { count: "exact", head: true })
      .eq("status", status);

  const [res, openRes, reviewedRes] = await Promise.all([
    admin
      .from("feedback")
      .select("id, message, created_at, user_id, profiles(email, full_name)")
      .eq("status", tab.status)
      .order("created_at", { ascending: false })
      .order("id")
      .range(...pageBounds(page)),
    countOf("open"),
    countOf("reviewed"),
  ]);

  assertLoaded("feedback", res, openRes, reviewedRes);
  const feedbacks = res.data ?? [];
  const counts = {
    open: openRes.count ?? 0,
    reviewed: reviewedRes.count ?? 0,
  };

  return (
    <div className="flex flex-col gap-5">
      <AdminPageHeader title="Feedback">
        Sugestões e comentários enviados pelos usuários no painel.
      </AdminPageHeader>

      <section className={adminCard}>
        <nav aria-label="Filtrar sugestões" className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <Link
              key={t.status}
              href={t.query ? `${PATH}?status=${t.query}` : PATH}
              aria-current={t === tab ? "page" : undefined}
              className={optionClasses(
                t === tab,
                "inline-flex min-h-11 items-center gap-2 rounded-[12px] px-3.5 text-small font-semibold",
              )}
            >
              {t.label}
              <AdminTag>{formatMetricNumber(counts[t.status])}</AdminTag>
            </Link>
          ))}
        </nav>

        {feedbacks.length === 0 ? (
          <EmptyState
            icon="mail"
            title={
              tab.status === "open"
                ? "Nenhuma sugestão nova"
                : "Nenhuma sugestão lida"
            }
            text={
              tab.status === "open"
                ? "Quando os usuários enviarem sugestões pelo painel, elas aparecerão aqui."
                : "As sugestões que você marcar como lidas ficam guardadas aqui."
            }
          />
        ) : (
          <ul className="m-0 list-none divide-y divide-line p-0">
            {feedbacks.map((f) => {
              const prof = Array.isArray(f.profiles)
                ? f.profiles[0]
                : f.profiles;
              const isBrandRequest = f.message.startsWith(BRAND_REQUEST);
              const email =
                prof?.email ?? BRAND_EMAIL.exec(f.message)?.[1] ?? null;
              const name = prof?.full_name || email || "Visitante";
              return (
                <li key={f.id} className="flex flex-col gap-2 py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2">
                      {isBrandRequest && (
                        <Badge dot="warning">Solicitação de marca</Badge>
                      )}
                      {f.user_id ? (
                        <Link
                          href={companyHref(f.user_id)}
                          className="inline-flex min-h-11 items-center text-small font-semibold text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
                        >
                          {name}
                        </Link>
                      ) : (
                        <span className="text-small font-semibold text-ink">
                          {name}
                        </span>
                      )}
                      <span className="text-caption text-ink-muted tabular-nums">
                        {formatDateTime(f.created_at)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      {email && (
                        <a
                          href={`mailto:${email}`}
                          className="inline-flex min-h-11 items-center text-small font-semibold break-all text-accent-text underline underline-offset-4"
                        >
                          {email}
                        </a>
                      )}
                      <FeedbackReviewButton
                        id={f.id}
                        author={name}
                        reviewed={tab.status === "reviewed"}
                      />
                    </div>
                  </div>
                  <p className="max-w-[75ch] text-small break-words whitespace-pre-wrap text-ink">
                    {f.message}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
        <AdminPager
          label="sugestões"
          page={page}
          total={counts[tab.status]}
          hrefFor={(p) =>
            withParams(PATH, params, { p: p > 1 ? `${p}` : null })
          }
        />
      </section>
    </div>
  );
}
