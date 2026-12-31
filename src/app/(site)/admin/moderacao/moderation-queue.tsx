"use client";

import { useState } from "react";
import Link from "next/link";
import {
  blockPageAction,
  setLinkFlaggedAction,
  setReportsDismissedAction,
  unblockPageAction,
} from "@/app/(site)/admin/actions";
import {
  AdminConfirmDialog,
  type AdminConfirmRequest,
} from "@/components/admin/AdminConfirmDialog";
import {
  AdminCardTitle,
  AdminPageHeader,
  AdminTag,
  adminCard,
} from "@/components/admin/AdminLayout";
import { useAdminAction } from "@/components/admin/useAdminAction";
import {
  Badge,
  Button,
  buttonClasses,
  EmptyState,
  Icon,
} from "@/components/ui";
import { companyHref } from "@/lib/admin/company-filters";
import { formatDateTime } from "@/lib/admin/format";
import {
  pageState,
  type Report,
  type ReportedLink,
  type ReportedPage,
  type ReportGroup,
} from "@/lib/admin/moderation";
import { siteHref } from "@/lib/redirect";
import { CopyButton } from "./copy-button";

const REASON_LABELS: Record<string, string> = {
  golpe: "Golpe / phishing",
  spam: "Spam",
  conteudo_improprio: "Conteúdo impróprio",
  marca: "Uso indevido de marca",
  outro: "Outro",
};

const pageName = (page: ReportedPage) => page.business_name || `/${page.slug}`;

function PageIdentity({ page }: { page: ReportedPage }) {
  const state = pageState(page);
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-small">
      <strong className="font-semibold text-ink">{pageName(page)}</strong>
      <Link
        href={siteHref(`/${page.slug}`)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center text-accent-text underline underline-offset-4"
      >
        linkmural.com/{page.slug}
      </Link>
      <Badge variant="outline" dot={state.dot}>
        {state.label}
      </Badge>
    </div>
  );
}

export function ModerationQueue({
  open,
  resolved,
  resolvedTotal,
}: {
  open: ReportGroup[];
  resolved: Report[];
  resolvedTotal: number;
}) {
  const { run, succeed, busyKey } = useAdminAction();
  const [confirm, setConfirm] = useState<AdminConfirmRequest | null>(null);

  function askBlock({ page, reports }: ReportGroup) {
    setConfirm({
      title: `Bloquear a página de ${pageName(page)}?`,
      consequences: [
        `linkmural.com/${page.slug} sai do ar na hora.`,
        reports.length === 1
          ? "Esta denúncia é encerrada."
          : `As ${reports.length} denúncias desta página são encerradas.`,
        "Você pode desbloquear a página depois.",
      ],
      confirmLabel: "Bloquear página",
      action: () => blockPageAction(page.id),
      successMessage: "Página bloqueada",
      undo: {
        action: (res) => unblockPageAction(page.id, res.reportIds),
        successMessage: "Página desbloqueada e denúncias reabertas",
      },
    });
  }

  function askFlag(page: ReportedPage, link: ReportedLink) {
    setConfirm({
      title: `Tirar “${link.title}” do ar?`,
      consequences: [
        `O link some de linkmural.com/${page.slug} e para de abrir.`,
        "O resto da página continua no ar.",
        "Você pode restaurar o link depois, aqui mesmo.",
      ],
      confirmLabel: "Tirar link do ar",
      action: () => setLinkFlaggedAction(link.id, page.slug, true),
      successMessage: "Link fora do ar",
      undo: {
        action: () => setLinkFlaggedAction(link.id, page.slug, false),
        successMessage: "Link restaurado",
      },
    });
  }

  function setDismissed(
    page: ReportedPage,
    reportIds: string[],
    dismissed: boolean,
  ) {
    const plural = reportIds.length > 1;
    const dismissedText = plural
      ? "Denúncias descartadas"
      : "Denúncia descartada";
    const reopenedText = plural ? "Denúncias reabertas" : "Denúncia reaberta";
    const change = (value: boolean) =>
      setReportsDismissedAction(page.id, page.slug, reportIds, value);
    return run(
      `reports-${reportIds[0]}`,
      () => change(dismissed),
      dismissed ? dismissedText : reopenedText,
      {
        action: () => change(!dismissed),
        successMessage: dismissed ? reopenedText : dismissedText,
      },
    );
  }

  /** A suspended account keeps its page down, so the way back is the account. */
  const renderPageAction = (page: ReportedPage) =>
    page.owner_suspended ? (
      <Link
        href={companyHref(page.owner_id)}
        className={buttonClasses({ variant: "outline" })}
      >
        Ver conta suspensa
      </Link>
    ) : (
      page.blocked && (
        <Button
          variant="outline"
          loading={busyKey === `unblock-${page.id}`}
          aria-label={`Desbloquear página de ${pageName(page)}`}
          onClick={() =>
            run(
              `unblock-${page.id}`,
              () => unblockPageAction(page.id),
              "Página desbloqueada",
              {
                action: () => blockPageAction(page.id),
                successMessage: "Página bloqueada",
              },
            )
          }
        >
          Desbloquear página
        </Button>
      )
    );

  const renderLinks = (page: ReportedPage) => (
    <details className="group">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-small font-semibold text-ink [&::-webkit-details-marker]:hidden">
        <Icon
          name="chevron"
          size={14}
          className="transition-transform group-open:rotate-90"
        />
        Links da página ({page.links.length})
      </summary>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {page.links.map((link) => (
          <li
            key={link.id}
            className="flex min-h-14 flex-wrap items-center justify-between gap-2 rounded-[12px] bg-paper px-4 py-2 text-caption"
          >
            <div className="flex min-w-0 flex-1 basis-64 items-center justify-between gap-2">
              <span className="min-w-0 break-words">
                <strong>{link.title}</strong>
                <span className="block break-all text-ink-muted">
                  {link.url}
                </span>
              </span>
              <CopyButton
                value={link.url}
                label={`Copiar endereço do link ${link.title}`}
              />
            </div>
            {link.flagged ? (
              <div className="flex flex-wrap items-center gap-2">
                <Badge dot="negative">Fora do ar</Badge>
                <Button
                  variant="outline"
                  loading={busyKey === `restore-${link.id}`}
                  aria-label={`Restaurar link ${link.title}`}
                  onClick={() =>
                    run(
                      `restore-${link.id}`,
                      () => setLinkFlaggedAction(link.id, page.slug, false),
                      "Link restaurado",
                    )
                  }
                >
                  Restaurar link
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                aria-haspopup="dialog"
                aria-label={`Tirar link do ar: ${link.title}`}
                onClick={() => askFlag(page, link)}
              >
                Tirar link do ar
              </Button>
            )}
          </li>
        ))}
      </ul>
    </details>
  );

  return (
    <div className="flex flex-col gap-5">
      <AdminPageHeader title="Moderação">
        Denúncias enviadas nas páginas públicas, das mais antigas para as mais
        novas.
      </AdminPageHeader>

      {open.length === 0 ? (
        <div className={adminCard}>
          <EmptyState
            icon="check"
            title="Nenhuma denúncia aberta"
            text="Quando alguém denunciar uma página pública, ela aparece aqui."
          />
        </div>
      ) : (
        open.map((group) => {
          const { page, reports } = group;
          const ids = reports.map((r) => r.id);
          return (
            <article key={page.id} className={adminCard}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-body font-semibold tracking-[-0.01em] text-ink">
                    {reports.length === 1
                      ? "1 denúncia aberta"
                      : `${reports.length} denúncias abertas`}
                  </h2>
                  <PageIdentity page={page} />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="ghost"
                    loading={busyKey === `reports-${ids[0]}`}
                    aria-label={`Descartar denúncias de ${pageName(page)}`}
                    onClick={() => setDismissed(page, ids, true)}
                  >
                    {reports.length === 1 ? "Descartar" : "Descartar todas"}
                  </Button>
                  {renderPageAction(page) || (
                    <Button
                      variant="danger"
                      aria-haspopup="dialog"
                      aria-label={`Bloquear página de ${pageName(page)}`}
                      onClick={() => askBlock(group)}
                    >
                      Bloquear página
                    </Button>
                  )}
                </div>
              </div>

              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {reports.map((r) => (
                  <li key={r.id} className="rounded-[12px] bg-paper p-4">
                    <p className="flex flex-wrap items-center justify-between gap-2 text-small">
                      <strong className="font-semibold text-ink">
                        {REASON_LABELS[r.reason] ?? r.reason}
                      </strong>
                      <span className="text-caption text-ink-muted tabular-nums">
                        {formatDateTime(r.created_at)}
                      </span>
                    </p>
                    {r.details && (
                      <p className="mt-1 text-small break-words whitespace-pre-wrap text-ink">
                        {r.details}
                      </p>
                    )}
                  </li>
                ))}
              </ul>

              {page.links.length > 0 && renderLinks(page)}
            </article>
          );
        })
      )}

      {resolved.length > 0 && (
        <section className={adminCard}>
          <div className="flex items-center justify-between gap-2">
            <AdminCardTitle>Resolvidas</AdminCardTitle>
            <AdminTag>
              {resolvedTotal > resolved.length
                ? `${resolved.length} mais recentes de ${resolvedTotal}`
                : resolvedTotal}
            </AdminTag>
          </div>
          <ul className="m-0 list-none divide-y divide-line p-0">
            {resolved.map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5"
              >
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-small">
                    <Badge dot={r.status === "actioned" ? "positive" : "off"}>
                      {r.status === "actioned" ? "Resolvida" : "Descartada"}
                    </Badge>
                    <span className="font-semibold text-ink">
                      {REASON_LABELS[r.reason] ?? r.reason}
                    </span>
                    <span className="text-caption text-ink-muted tabular-nums">
                      {formatDateTime(r.created_at)}
                    </span>
                  </p>
                  <PageIdentity page={r.page} />
                  {r.details && (
                    <p className="text-small break-words text-ink-muted">
                      {r.details}
                    </p>
                  )}
                  {/* A link taken down needs a way back after the report closes. */}
                  {r.page.links.some((l) => l.flagged) && renderLinks(r.page)}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    loading={busyKey === `reports-${r.id}`}
                    aria-label={`Reabrir denúncia de ${pageName(r.page)}`}
                    onClick={() =>
                      run(
                        `reports-${r.id}`,
                        () =>
                          setReportsDismissedAction(
                            r.page.id,
                            r.page.slug,
                            [r.id],
                            false,
                          ),
                        "Denúncia reaberta",
                      )
                    }
                  >
                    Reabrir
                  </Button>
                  {renderPageAction(r.page)}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <AdminConfirmDialog
        request={confirm}
        onClose={() => setConfirm(null)}
        onSuccess={succeed}
      />
    </div>
  );
}
