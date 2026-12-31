"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  blockPageAction,
  reactivateUserAction,
  suspendUserAction,
  unblockPageAction,
} from "@/app/(site)/admin/actions";
import {
  AdminConfirmDialog,
  type AdminConfirmRequest,
} from "@/components/admin/AdminConfirmDialog";
import {
  AdminCardTitle,
  AdminPageHeader,
  AdminStat,
  adminSurface,
} from "@/components/admin/AdminLayout";
import { useAdminSearch } from "@/components/admin/AdminSearch";
import { useAdminAction } from "@/components/admin/useAdminAction";
import {
  Alert,
  Badge,
  Button,
  buttonClasses,
  cx,
  Dialog,
  fieldClasses,
  Icon,
  optionClasses,
} from "@/components/ui";
import {
  companiesHref,
  countFilters,
  createdRange,
  matchesFilters,
  NO_FILTERS,
  parseCompanyFilters,
  parseCompanySort,
  sameFilters,
  type CompanyFilters,
  type SortDir,
  type SortField,
} from "@/lib/admin/company-filters";
import { matchesCompany } from "@/lib/admin/company-search";
import { companyStatus } from "@/lib/admin/company-status";
import { formatDate } from "@/lib/admin/format";
import { formatRange } from "@/lib/date-range";
import { formatMetricNumber } from "@/lib/panel-helpers";
import { siteHref } from "@/lib/redirect";

export type EmpresaOrigin = {
  label: string;
  referer: string | null;
  campaign: string | null;
  content: string | null;
  medium: string | null;
  source: string | null;
  term: string | null;
};

export type EmpresaRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  plan: string;
  role: string;
  created_at: string;
  suspended_at: string | null;
  page_id: string | null;
  pages_count: number;
  slug: string | null;
  business_name: string | null;
  city: string | null;
  published: boolean;
  blocked: boolean;
  onboarding_step: number;
  sub_status: string | null;
  sub_interval: string | null;
  sub_period_end: string | null;
  sub_cancel_at_end: boolean;
  stripe_url: string | null;
  links_count: number;
  views_30d: number;
  clicks_30d: number;
  has_whatsapp: boolean;
  origin: EmpresaOrigin;
};

/** Phones have no table header to sort by, so they get this list. */
const SORT_OPTIONS: { value: `${SortField}:${SortDir}`; label: string }[] = [
  { value: "created_at:desc", label: "Mais recentes" },
  { value: "created_at:asc", label: "Mais antigas" },
  { value: "name:asc", label: "Nome (A a Z)" },
  { value: "name:desc", label: "Nome (Z a A)" },
  { value: "views_30d:desc", label: "Mais visitas" },
  { value: "views_30d:asc", label: "Menos visitas" },
  { value: "clicks_30d:desc", label: "Mais cliques" },
  { value: "clicks_30d:asc", label: "Menos cliques" },
  { value: "links_count:desc", label: "Mais links" },
  { value: "links_count:asc", label: "Menos links" },
];

/** Rows drawn at a time: long lists stay quick to scroll. */
const PAGE_SIZE = 50;

const KPIS: {
  label: string;
  filters: Partial<CompanyFilters>;
  tone?: string;
}[] = [
  { label: "Empresas", filters: {} },
  {
    label: "Assinantes",
    filters: { sub: "paying" },
    tone: "text-positive",
  },
  {
    label: "Pagamento pendente",
    filters: { sub: "overdue" },
    tone: "text-warning",
  },
  {
    label: "Suspensas",
    filters: { page: "suspended" },
    tone: "text-negative",
  },
  {
    label: "Publicadas",
    filters: { page: "published" },
    tone: "text-accent-text",
  },
  { label: "Com links", filters: { links: "with" } },
  { label: "Com visitas (30d)", filters: { traffic: "with" } },
];

type FilterGroup = {
  [K in keyof CompanyFilters]: {
    key: K;
    title: string;
    defaultOpen?: boolean;
    options: readonly (readonly [CompanyFilters[K], string])[];
  };
}[keyof CompanyFilters];

const FILTER_GROUPS: FilterGroup[] = [
  {
    key: "created",
    title: "Data de criação",
    defaultOpen: true,
    options: [
      ["all", "Qualquer data"],
      ["today", "Últimas 24h"],
      ["7d", "Últimos 7 dias"],
      ["30d", "Últimos 30 dias"],
    ],
  },
  {
    key: "plan",
    title: "Plano",
    defaultOpen: true,
    options: [
      ["all", "Todos os planos"],
      ["free", "Grátis"],
      ["pro", "Pro"],
    ],
  },
  {
    key: "page",
    title: "Status",
    options: [
      ["all", "Todos"],
      ["published", "Publicada"],
      ["unpublished", "Não publicada"],
      ["draft", "Rascunho"],
      ["no_page", "Sem página"],
      ["blocked", "Página bloqueada"],
      ["suspended", "Conta suspensa"],
    ],
  },
  {
    key: "sub",
    title: "Assinatura",
    options: [
      ["all", "Todas"],
      ["paying", "Assinantes"],
      ["active", "Em dia"],
      ["trialing", "Em teste"],
      ["overdue", "Pagamento pendente"],
      ["canceled", "Cancelada"],
      ["none", "Sem assinatura"],
    ],
  },
  {
    key: "origin",
    title: "Origem",
    options: [
      ["all", "Todas as origens"],
      ["utm", "Campanha ou outro site"],
      ["direct", "Acesso direto"],
    ],
  },
  {
    key: "links",
    title: "Links criados",
    options: [
      ["all", "Todos"],
      ["with", "Com links ativos"],
      ["without", "Sem links"],
    ],
  },
  {
    key: "traffic",
    title: "Visitas (30 dias)",
    options: [
      ["all", "Todos"],
      ["with", "Com visitas ou cliques"],
      ["without", "Sem tráfego"],
    ],
  },
  {
    key: "channels",
    title: "Canais conectados",
    options: [
      ["all", "Todos"],
      ["whatsapp", "Com WhatsApp/Telefone"],
    ],
  },
];

const PLAN_LABELS: Record<string, string> = {
  free: "Grátis",
  pro: "Pro",
};

const SUB_STATUS_META: Record<
  string,
  { label: string; tone: "positive" | "warning" | "negative" | "neutral" }
> = {
  active: { label: "Em dia", tone: "positive" },
  trialing: { label: "Em teste", tone: "positive" },
  past_due: { label: "Pagamento pendente", tone: "warning" },
  unpaid: { label: "Não paga", tone: "negative" },
  canceled: { label: "Cancelada", tone: "neutral" },
  paused: { label: "Pausada", tone: "neutral" },
  incomplete: { label: "Incompleta", tone: "warning" },
  incomplete_expired: { label: "Expirada", tone: "neutral" },
};

function formatCreatedPartsUtc3(iso: string): { date: string; time: string } {
  const dt = new Date(iso);
  const date = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  }).format(dt);
  const time = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
  }).format(dt);
  return { date, time };
}

function countLabel(count: number, noun: string): string {
  return `${formatMetricNumber(count)} ${noun}${count === 1 ? "" : "s"}`;
}

function companyName(row: EmpresaRow): string {
  return row.business_name || row.full_name || row.email || row.id;
}

/** Shown beside the plan only when the subscription needs attention. */
function subscriptionWarning(
  row: EmpresaRow,
): { label: string; tone: "warning" | "negative" | "off" } | null {
  if (!row.sub_status) return null;
  const meta = SUB_STATUS_META[row.sub_status] ?? {
    label: row.sub_status,
    tone: "neutral" as const,
  };
  if (meta.tone === "positive") {
    return row.sub_cancel_at_end
      ? { label: "cancelamento agendado", tone: "warning" }
      : null;
  }
  return {
    label: meta.label.toLowerCase(),
    tone: meta.tone === "neutral" ? "off" : meta.tone,
  };
}

const kpiCard = cx(
  adminSurface,
  "flex cursor-pointer p-4 text-left *:justify-between transition-transform duration-200 hover:-translate-y-0.5",
);

function FilterAccordion({
  title,
  active,
  defaultOpen = false,
  children,
}: {
  title: string;
  active: boolean;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-line/70 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 py-2.5 text-left text-small font-medium text-ink transition-colors hover:text-ink-soft"
      >
        <span className="flex items-center gap-2">
          <span>{title}</span>
          {active && <span className="size-1.5 rounded-full bg-positive" />}
        </span>
        <svg
          viewBox="0 0 24 24"
          width={14}
          height={14}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`shrink-0 text-ink-muted transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && <div className="flex flex-col gap-1.5 pb-4">{children}</div>}
    </div>
  );
}

function FilterOption({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={optionClasses(
        selected,
        "flex min-h-11 w-full items-center justify-between gap-2 rounded-[12px] px-3.5 text-left text-small font-semibold",
      )}
    >
      <span className="truncate">{label}</span>
      {selected && (
        <Icon name="check" size={16} className="shrink-0 text-positive" />
      )}
    </button>
  );
}

function SortHeader({
  label,
  field,
  sort,
  onSort,
  className,
}: {
  label: string;
  field: SortField;
  sort: { field: SortField; dir: SortDir };
  onSort: (field: SortField) => void;
  className?: string;
}) {
  const active = sort.field === field;
  return (
    <th
      scope="col"
      aria-sort={
        active ? (sort.dir === "asc" ? "ascending" : "descending") : undefined
      }
      className={cx("py-1 pr-3 font-semibold", className)}
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        className={cx(
          "inline-flex min-h-11 cursor-pointer items-center gap-1 font-semibold whitespace-nowrap transition-colors",
          active ? "text-ink" : "text-ink-muted hover:text-ink",
        )}
      >
        {label}
        {active && (
          <Icon
            name="chevron"
            size={12}
            className={sort.dir === "asc" ? "-rotate-90" : "rotate-90"}
          />
        )}
      </button>
    </th>
  );
}

function DetailSection({
  title,
  entries,
}: {
  title: string;
  entries: readonly (readonly [string, string | null])[];
}) {
  return (
    <section>
      <h3 className="mb-2 text-small font-semibold text-ink">{title}</h3>
      <dl className="flex flex-col gap-2">
        {entries.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[110px_1fr] gap-3">
            <dt className="text-caption font-medium text-ink-muted">{label}</dt>
            <dd
              className={cx(
                "text-caption break-words",
                value ? "font-medium text-ink" : "text-ink-muted",
              )}
            >
              {value ?? "—"}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function EmpresasTable({
  rows,
  nowMs,
  truncated = false,
}: {
  rows: EmpresaRow[];
  nowMs: number;
  /** Some table was larger than the reading limit. */
  truncated?: boolean;
}) {
  const { run, succeed, busyKey } = useAdminAction();
  const router = useRouter();
  const { query: search, setQuery: setSearch } = useAdminSearch();
  // Filters, sort and the open account live in the URL; the search does not.
  const searchParams = useSearchParams();
  const filters = useMemo(
    () => parseCompanyFilters(searchParams),
    [searchParams],
  );
  const sort = useMemo(() => parseCompanySort(searchParams), [searchParams]);
  const accountId = searchParams.get("conta");
  const [shown, setShown] = useState(PAGE_SIZE);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [confirm, setConfirm] = useState<AdminConfirmRequest | null>(null);
  const [openMenu, setOpenMenu] = useState<{
    rowId: string;
    top: number;
    left: number;
    openUp: boolean;
  } | null>(null);
  const [isRefreshing, startRefreshTransition] = useTransition();
  const actionMenuRef = useRef<HTMLDivElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!openMenu) return;
    function onPointerDown(e: MouseEvent) {
      if (
        actionMenuRef.current &&
        !actionMenuRef.current.contains(e.target as Node) &&
        !menuTriggerRef.current?.contains(e.target as Node)
      ) {
        setOpenMenu(null);
      }
    }
    function onScroll() {
      setOpenMenu(null);
    }
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [openMenu]);

  // The menu is rendered far from its button, so focus has to be moved.
  useEffect(() => {
    if (!openMenu) return;
    actionMenuRef.current
      ?.querySelector<HTMLElement>('[role="menuitem"]')
      ?.focus({ preventScroll: true });
  }, [openMenu]);

  function closeMenu() {
    setOpenMenu(null);
    menuTriggerRef.current?.focus({ preventScroll: true });
  }

  function onMenuKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape" || e.key === "Tab") {
      e.preventDefault();
      closeMenu();
      return;
    }
    const items = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]'),
    );
    const current = items.indexOf(document.activeElement as HTMLElement);
    const next =
      e.key === "ArrowDown"
        ? (current + 1) % items.length
        : e.key === "ArrowUp"
          ? (current - 1 + items.length) % items.length
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? items.length - 1
              : -1;
    if (next < 0) return;
    e.preventDefault();
    items[next]?.focus({ preventScroll: true });
  }

  const activeFiltersCount = countFilters(filters) + (search.trim() ? 1 : 0);

  // Changes the address without asking the server again: rows are all here.
  function go(next: Partial<CompanyFilters>, nextSort = sort) {
    setShown(PAGE_SIZE);
    window.history.replaceState(null, "", companiesHref(next, nextSort));
  }

  const setFilter = (patch: Partial<CompanyFilters>) =>
    go({ ...filters, ...patch });

  function showAccount(id: string | null) {
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("conta", id);
    else url.searchParams.delete("conta");
    window.history.replaceState(null, "", `${url.pathname}${url.search}`);
  }

  // Each card counts with the filter it applies, so the list always matches.
  const kpis = useMemo(
    () =>
      KPIS.map((kpi) => {
        const applied = { ...NO_FILTERS, ...kpi.filters };
        return {
          ...kpi,
          applied,
          count: rows.filter((r) => matchesFilters(r, applied, nowMs)).length,
        };
      }),
    [rows, nowMs],
  );

  const filteredRows = useMemo(() => {
    const list = rows.filter((row) => {
      if (
        !matchesCompany(
          [
            row.business_name,
            row.full_name,
            row.email,
            row.slug,
            row.city,
            row.id,
          ],
          search,
        )
      )
        return false;

      if (!matchesFilters(row, filters, nowMs)) return false;

      return true;
    });

    const sorted = [...list].sort((a, b) => {
      let cmp = 0;
      switch (sort.field) {
        case "created_at":
          cmp = a.created_at.localeCompare(b.created_at);
          break;
        case "name": {
          const na = (
            a.business_name ||
            a.full_name ||
            a.email ||
            ""
          ).toLowerCase();
          const nb = (
            b.business_name ||
            b.full_name ||
            b.email ||
            ""
          ).toLowerCase();
          cmp = na.localeCompare(nb, "pt-BR");
          break;
        }
        case "links_count":
          cmp = a.links_count - b.links_count;
          break;
        case "views_30d":
          cmp = a.views_30d - b.views_30d;
          break;
        case "clicks_30d":
          cmp = a.clicks_30d - b.clicks_30d;
          break;
      }
      return sort.dir === "asc" ? cmp : -cmp;
    });

    return sorted;
  }, [rows, search, filters, sort, nowMs]);

  function toggleSort(field: SortField) {
    const flipped = sort.dir === "asc" ? "desc" : "asc";
    go(filters, {
      field,
      dir: sort.field === field ? flipped : field === "name" ? "asc" : "desc",
    });
  }

  function clearAllFilters() {
    go(NO_FILTERS);
    setSearch("");
  }

  function handleRefresh() {
    startRefreshTransition(() => {
      router.refresh();
    });
  }

  function askFirst(request: AdminConfirmRequest) {
    closeMenu();
    setConfirm(request);
  }

  function runNow(...args: Parameters<typeof run>) {
    closeMenu();
    void run(...args);
  }

  const filtered = countFilters(filters) > 0;
  const emptyMessage = search.trim() ? (
    <span className="flex flex-col items-center gap-3">
      <span className="max-w-full break-words">
        Nenhuma empresa encontrada para “{search.trim()}”
        {filtered && " com os filtros escolhidos"}.
      </span>
      <Button variant="outline" onClick={() => setSearch("")}>
        Limpar busca
      </Button>
    </span>
  ) : filtered ? (
    "Nenhuma empresa encontrada com os filtros escolhidos."
  ) : (
    "Nenhuma empresa cadastrada ainda."
  );

  const visibleRows = filteredRows.slice(0, shown);

  // Pieces shared by the table and the phone cards.
  const renderIdentity = (row: EmpresaRow) => (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => showAccount(row.id)}
          aria-haspopup="dialog"
          aria-label={`Ver detalhes de ${companyName(row)}`}
          className="-my-2 min-h-11 max-w-full cursor-pointer truncate text-left font-semibold text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink"
        >
          {companyName(row)}
        </button>
        {row.role === "admin" && (
          <span className="inline-flex items-center rounded-[6px] bg-ink px-2 py-0.5 text-caption font-semibold text-paper">
            ADMIN
          </span>
        )}
      </div>

      <div className="mt-1 flex flex-col gap-0.5 text-caption text-ink-muted">
        <span className="truncate">E-mail: {row.email ?? "—"}</span>
        <span className="flex min-w-0 gap-1">
          <span className="shrink-0">Página:</span>
          {row.slug ? (
            // The touch area (44px) grows over the space around the line.
            <Link
              href={siteHref(`/${row.slug}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="relative flex min-w-0 font-medium text-ink after:absolute after:-inset-x-1 after:-top-3 after:-bottom-4 hover:underline"
            >
              <span className="truncate">/{row.slug}</span>
            </Link>
          ) : (
            "—"
          )}
          {row.city && (
            <span className="min-w-0 shrink-[99] truncate">· {row.city}</span>
          )}
        </span>
      </div>
    </div>
  );

  const renderPlan = (row: EmpresaRow) => {
    const warn = subscriptionWarning(row);
    return (
      <span className="inline-flex flex-col gap-1 text-small text-ink">
        {PLAN_LABELS[row.plan] ?? row.plan}
        {warn && <Badge dot={warn.tone}>{warn.label}</Badge>}
      </span>
    );
  };

  const renderStatus = (row: EmpresaRow) => {
    const status = companyStatus(row);
    return (
      <Badge variant="outline" dot={status.dot}>
        {status.label}
      </Badge>
    );
  };

  const renderActions = (row: EmpresaRow) => (
    <button
      type="button"
      disabled={busyKey === row.id}
      onClick={(e) => {
        menuTriggerRef.current = e.currentTarget;
        if (openMenu?.rowId === row.id) {
          setOpenMenu(null);
          return;
        }
        const rect = e.currentTarget.getBoundingClientRect();
        const menuWidth = 208;
        const menuEstHeight = 152;
        const openUp = window.innerHeight - rect.bottom < menuEstHeight + 12;
        const left = Math.max(
          12,
          Math.min(window.innerWidth - menuWidth - 12, rect.right - menuWidth),
        );
        const top = openUp ? rect.top - 6 : rect.bottom + 6;
        setOpenMenu({
          rowId: row.id,
          top,
          left,
          openUp,
        });
      }}
      aria-label={`Ações para ${companyName(row)}`}
      aria-haspopup="menu"
      aria-expanded={openMenu?.rowId === row.id}
      className="inline-grid size-11 shrink-0 cursor-pointer place-items-center rounded-[12px] text-ink-muted transition-colors hover:bg-hover hover:text-ink disabled:opacity-40"
    >
      <svg
        viewBox="0 0 24 24"
        width={16}
        height={16}
        fill="currentColor"
        aria-hidden="true"
      >
        <circle cx="5" cy="12" r="1.7" />
        <circle cx="12" cy="12" r="1.7" />
        <circle cx="19" cy="12" r="1.7" />
      </svg>
    </button>
  );

  const customPeriod = createdRange(filters.created);

  const filterPanel = (
    <div className="flex flex-col max-xl:sm:grid max-xl:sm:grid-cols-2 max-xl:sm:items-start max-xl:sm:gap-x-6 max-xl:lg:grid-cols-4">
      {FILTER_GROUPS.map((group) => {
        const value = filters[group.key];
        const options: (readonly [string, string])[] = [...group.options];
        // Period that came from the overview.
        if (group.key === "created" && customPeriod) {
          options.push([value, formatRange(...customPeriod)]);
        }
        return (
          <FilterAccordion
            key={group.key}
            title={group.title}
            active={value !== "all"}
            defaultOpen={group.defaultOpen || value !== "all"}
          >
            {options.map(([option, label]) => (
              <FilterOption
                key={option}
                label={label}
                selected={value === option}
                onClick={() => setFilter({ [group.key]: option })}
              />
            ))}
          </FilterAccordion>
        );
      })}
    </div>
  );

  function renderDetail() {
    const row = accountId ? rows.find((r) => r.id === accountId) : null;
    const close = () => showAccount(null);
    if (!accountId) return <Dialog open={false} onClose={close} title="" />;
    if (!row) {
      return (
        <Dialog
          open
          onClose={close}
          title="Conta não encontrada"
          description="Ela pode ter sido excluída."
          actions={
            <Button variant="outline" onClick={close}>
              Fechar
            </Button>
          }
        />
      );
    }

    const status = companyStatus(row);
    const step = Math.min(7, row.onboarding_step);
    return (
      <Dialog
        open
        size="lg"
        onClose={close}
        title={companyName(row)}
        description={row.email ?? "Sem e-mail"}
        actions={
          <>
            <Button variant="outline" onClick={close}>
              Fechar
            </Button>
            {row.stripe_url && (
              <a
                href={row.stripe_url}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses({ variant: "outline" })}
              >
                Abrir na Stripe
              </a>
            )}
            {row.slug && (
              <Link
                href={siteHref(`/${row.slug}`)}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses()}
              >
                Abrir página
              </Link>
            )}
          </>
        }
      >
        <div className="grid max-h-[60dvh] gap-6 overflow-y-auto border-t border-line pt-4 sm:grid-cols-2">
          <DetailSection
            title="Conta"
            entries={[
              ["Status", status.label],
              ["Endereço", row.slug ? `linkmural.com/${row.slug}` : null],
              ["Cidade", row.city],
              ["Criada em", formatDate(row.created_at)],
              ["Cadastro", `Passo ${step} de 7`],
              ["Páginas", String(row.pages_count)],
              ["WhatsApp", row.has_whatsapp ? "Configurado" : null],
            ]}
          />
          <DetailSection
            title="Plano e cobrança"
            entries={[
              ["Plano", PLAN_LABELS[row.plan] ?? row.plan],
              [
                "Assinatura",
                row.sub_status
                  ? (SUB_STATUS_META[row.sub_status]?.label ?? row.sub_status)
                  : "Sem assinatura",
              ],
              [
                "Cobrança",
                row.sub_interval === "year"
                  ? "Anual"
                  : row.sub_interval === "month"
                    ? "Mensal"
                    : null,
              ],
              [
                "Período até",
                row.sub_period_end ? formatDate(row.sub_period_end) : null,
              ],
              [
                "Cancelamento",
                row.sub_cancel_at_end ? "Agendado para o fim do período" : null,
              ],
            ]}
          />
          <DetailSection
            title="Últimos 30 dias"
            entries={[
              ["Visitas", formatMetricNumber(row.views_30d)],
              ["Cliques", formatMetricNumber(row.clicks_30d)],
              ["Links ativos", formatMetricNumber(row.links_count)],
            ]}
          />
          <DetailSection
            title="Origem do cadastro"
            entries={[
              ["Origem", row.origin.label],
              ["Site de origem", row.origin.referer],
              ["Campanha", row.origin.campaign],
              ["Mídia", row.origin.medium],
              ["Conteúdo", row.origin.content],
              ["Termo", row.origin.term],
            ]}
          />
        </div>
      </Dialog>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <AdminPageHeader
        title="Empresas"
        aside={
          <p className="text-small text-ink-muted">
            Mostrando{" "}
            <strong className="mx-1 font-semibold text-ink">
              {formatMetricNumber(filteredRows.length)}
            </strong>{" "}
            de {formatMetricNumber(rows.length)}
          </p>
        }
      >
        Pesquise contas, acompanhe a saúde das assinaturas e gerencie páginas
        publicadas.
      </AdminPageHeader>

      {truncated && (
        <Alert tone="warning" title="A lista está incompleta">
          Há registros demais para ler de uma vez. Os números desta tela podem
          estar abaixo do real.
        </Alert>
      )}

      {/* Shortcuts: each number is the size of the list it opens */}
      <section
        aria-label="Atalhos de filtro"
        className="grid grid-cols-2 gap-3.5 max-xl:*:first:col-span-2 sm:grid-cols-4 xl:grid-cols-7"
      >
        {kpis.map((kpi) => {
          const selected = !search.trim() && sameFilters(filters, kpi.applied);
          return (
            <button
              key={kpi.label}
              type="button"
              aria-pressed={selected}
              onClick={() => {
                go(kpi.applied);
                setSearch("");
              }}
              className={cx(
                kpiCard,
                selected && "border-positive! bg-surface!",
              )}
            >
              <AdminStat
                label={kpi.label}
                value={formatMetricNumber(kpi.count)}
                tone={kpi.count > 0 ? kpi.tone : undefined}
              />
            </button>
          );
        })}
      </section>

      {/* Main Split: Collapsible Filters Sidebar + Data Table Card */}
      <div className="flex flex-col gap-3.5 xl:flex-row xl:items-start">
        {/* Left Filters Sidebar */}
        {filtersOpen && (
          <aside className="hidden w-60 shrink-0 rounded-[16px] border border-line/70 bg-card p-5 shadow-sm xl:block">
            <div className="mb-2 flex min-h-9 items-center justify-between">
              <AdminCardTitle>Filtros</AdminCardTitle>
            </div>

            {filterPanel}
          </aside>
        )}

        {/* Right Table Card */}
        <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[16px] border border-line/70 bg-card shadow-sm">
          {/* Table Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5">
            <div className="flex flex-1 items-center gap-2 max-sm:basis-full">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                aria-expanded={mobileFiltersOpen}
                className={optionClasses(
                  mobileFiltersOpen,
                  "inline-flex min-h-11 shrink-0 items-center rounded-[12px] px-3.5 text-small font-semibold xl:hidden",
                )}
              >
                {mobileFiltersOpen
                  ? "Ocultar filtros"
                  : `Filtros${countFilters(filters) ? ` (${countFilters(filters)})` : ""}`}
              </button>
              <button
                type="button"
                onClick={() => setFiltersOpen((v) => !v)}
                aria-expanded={filtersOpen}
                aria-label={filtersOpen ? "Ocultar filtros" : "Mostrar filtros"}
                title={filtersOpen ? "Ocultar filtros" : "Mostrar filtros"}
                className={optionClasses(
                  filtersOpen,
                  "hidden size-11 shrink-0 place-items-center rounded-[12px] xl:grid",
                )}
              >
                <svg
                  viewBox="0 0 24 24"
                  width={16}
                  height={16}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="4" width="18" height="16" rx="2" />
                  <path d="M9 4v16" />
                </svg>
              </button>

              <select
                aria-label="Ordenar empresas"
                value={`${sort.field}:${sort.dir}`}
                onChange={(e) => {
                  const [field, dir] = e.target.value.split(":");
                  go(filters, {
                    field: field as SortField,
                    dir: dir as SortDir,
                  });
                }}
                className={cx(fieldClasses, "h-11 min-w-0 flex-1 lg:hidden")}
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>

              {search.trim() && (
                <p className="hidden min-w-0 truncate text-small text-ink-muted lg:block">
                  Busca: <strong className="text-ink">{search.trim()}</strong>
                </p>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={handleRefresh}
                disabled={isRefreshing}
              >
                <svg
                  viewBox="0 0 24 24"
                  width={14}
                  height={14}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className={isRefreshing ? "animate-spin" : ""}
                >
                  <path d="M21 12a9 9 0 1 1-2.64-6.36L21 8M21 3v5h-5" />
                </svg>
                <span>Atualizar</span>
              </Button>

              {activeFiltersCount > 0 && (
                <Button variant="outline" onClick={clearAllFilters}>
                  Limpar filtros
                </Button>
              )}
            </div>
          </div>

          {mobileFiltersOpen && (
            <div className="border-b border-line px-5 py-2 xl:hidden">
              {filterPanel}
            </div>
          )}

          {/* Phones and tablets: one card per company */}
          <ul className="m-0 list-none divide-y divide-line/80 p-0 lg:hidden">
            {filteredRows.length === 0 && (
              <li className="px-6 py-12 text-center text-small text-ink-muted">
                {emptyMessage}
              </li>
            )}
            {visibleRows.map((row) => (
              <li key={row.id} className="flex flex-col gap-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  {renderIdentity(row)}
                  {renderActions(row)}
                </div>
                <div className="flex flex-wrap items-start gap-2">
                  {renderStatus(row)}
                  {renderPlan(row)}
                </div>
                <p className="text-caption text-ink-muted">
                  {countLabel(row.links_count, "link")} ·{" "}
                  {countLabel(row.views_30d, "visita")} ·{" "}
                  {countLabel(row.clicks_30d, "clique")} · criada em{" "}
                  {formatCreatedPartsUtc3(row.created_at).date} · origem:{" "}
                  {row.origin.label}
                </p>
              </li>
            ))}
          </ul>

          {/* Data Table */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[700px] border-collapse text-left text-small">
              <thead>
                <tr className="border-b border-line text-caption font-semibold text-ink-muted">
                  <SortHeader
                    label="Criada"
                    field="created_at"
                    sort={sort}
                    onSort={toggleSort}
                    className="pl-5"
                  />
                  <SortHeader
                    label="Empresa"
                    field="name"
                    sort={sort}
                    onSort={toggleSort}
                  />
                  <th scope="col" className="py-1 pr-3 font-semibold">
                    Origem
                  </th>
                  <th scope="col" className="py-1 pr-3 font-semibold">
                    Plano
                  </th>
                  <th scope="col" className="py-1 pr-3 font-semibold">
                    Status
                  </th>
                  <SortHeader
                    label="Links"
                    field="links_count"
                    sort={sort}
                    onSort={toggleSort}
                    className="text-center"
                  />
                  <SortHeader
                    label="Visitas"
                    field="views_30d"
                    sort={sort}
                    onSort={toggleSort}
                    className="text-center"
                  />
                  <SortHeader
                    label="Cliques"
                    field="clicks_30d"
                    sort={sort}
                    onSort={toggleSort}
                    className="text-center"
                  />
                  <th
                    scope="col"
                    className="sticky right-0 bg-card py-1 pr-5 pl-3 text-right font-semibold"
                  >
                    Ações
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line/80">
                {filteredRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-6 py-12 text-center text-small text-ink-muted"
                    >
                      {emptyMessage}
                    </td>
                  </tr>
                ) : (
                  visibleRows.map((row) => {
                    const createdParts = formatCreatedPartsUtc3(row.created_at);

                    return (
                      <tr
                        key={row.id}
                        className="group transition-colors hover:bg-paper"
                      >
                        {/* Criada (São Paulo time) */}
                        <td className="py-4 pr-3 pl-5 align-middle text-caption whitespace-nowrap">
                          <div className="flex flex-col leading-tight">
                            <span className="font-medium text-ink">
                              {createdParts.date}
                            </span>
                            <span className="text-ink-muted">
                              {createdParts.time}
                            </span>
                          </div>
                        </td>

                        {/* Empresa */}
                        <td className="max-w-[190px] py-4 pr-3 align-middle 2xl:max-w-[240px]">
                          {renderIdentity(row)}
                        </td>

                        {/* Origem */}
                        <td className="max-w-[120px] truncate py-4 pr-3 align-middle text-ink-soft">
                          {row.origin.label}
                        </td>

                        {/* Plano */}
                        <td className="py-4 pr-3 align-middle">
                          {renderPlan(row)}
                        </td>

                        {/* Status */}
                        <td className="py-4 pr-3 align-middle">
                          {renderStatus(row)}
                        </td>

                        {/* Links */}
                        <td className="py-4 pr-3 text-center align-middle font-medium text-ink">
                          {formatMetricNumber(row.links_count)}
                        </td>

                        {/* Visitas */}
                        <td className="py-4 pr-3 text-center align-middle font-medium text-ink">
                          {formatMetricNumber(row.views_30d)}
                        </td>

                        {/* Cliques */}
                        <td className="py-4 pr-3 text-center align-middle font-medium text-ink">
                          {formatMetricNumber(row.clicks_30d)}
                        </td>

                        {/* Ações (...) */}
                        <td className="sticky right-0 bg-card py-4 pr-5 pl-3 text-right align-middle transition-colors group-hover:bg-paper">
                          {renderActions(row)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {filteredRows.length > shown && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line p-5">
              <p className="text-small text-ink-muted" role="status">
                {formatMetricNumber(shown)} de{" "}
                {formatMetricNumber(filteredRows.length)} na tela
              </p>
              <Button
                variant="outline"
                onClick={() => setShown((n) => n + PAGE_SIZE)}
              >
                Mostrar mais {Math.min(PAGE_SIZE, filteredRows.length - shown)}
              </Button>
            </div>
          )}
        </section>
      </div>

      {/* Fixed Floating Row Action Menu (never clipped by table overflow) */}
      {(() => {
        const menuRow = openMenu
          ? rows.find((r) => r.id === openMenu.rowId)
          : null;
        if (!openMenu || !menuRow) return null;
        return (
          <div
            ref={actionMenuRef}
            role="menu"
            aria-label={`Ações para ${companyName(menuRow)}`}
            onKeyDown={onMenuKeyDown}
            style={{
              top: openMenu.top,
              left: openMenu.left,
              transform: openMenu.openUp ? "translateY(-100%)" : undefined,
            }}
            className="fixed z-50 flex w-52 animate-pop-in flex-col gap-0.5 rounded-[16px] border border-line bg-surface p-1.5 text-left shadow-lg"
          >
            {menuRow.slug && (
              <Link
                role="menuitem"
                tabIndex={-1}
                href={siteHref(`/${menuRow.slug}`)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpenMenu(null)}
                className="flex min-h-11 items-center rounded-[10px] px-3 text-small font-medium text-ink hover:bg-hover"
              >
                Abrir página pública
              </Link>
            )}

            {menuRow.page_id && !menuRow.suspended_at && (
              <button
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={() =>
                  menuRow.blocked
                    ? runNow(
                        menuRow.id,
                        () => unblockPageAction(menuRow.page_id!),
                        "Página desbloqueada",
                        {
                          action: () => blockPageAction(menuRow.page_id!),
                          successMessage: "Página bloqueada",
                        },
                      )
                    : askFirst({
                        title: `Bloquear a página de ${companyName(menuRow)}?`,
                        consequences: [
                          `linkmural.com/${menuRow.slug} sai do ar na hora.`,
                          "A conta continua ativa e o cliente ainda entra no painel.",
                          "Você pode desbloquear a página depois.",
                        ],
                        confirmLabel: "Bloquear página",
                        action: () => blockPageAction(menuRow.page_id!),
                        successMessage: "Página bloqueada",
                        undo: {
                          action: (res) =>
                            unblockPageAction(menuRow.page_id!, res.reportIds),
                          successMessage: "Página desbloqueada",
                        },
                      })
                }
                className="flex min-h-11 w-full cursor-pointer items-center rounded-[10px] px-3 text-left text-small font-medium text-ink hover:bg-hover"
              >
                {menuRow.blocked ? "Desbloquear página" : "Bloquear página"}
              </button>
            )}

            {menuRow.role !== "admin" && (
              <button
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={() =>
                  menuRow.suspended_at
                    ? runNow(
                        menuRow.id,
                        () => reactivateUserAction(menuRow.id),
                        "Conta reativada",
                        {
                          action: () => suspendUserAction(menuRow.id),
                          successMessage: "Conta suspensa",
                        },
                      )
                    : askFirst({
                        title: `Suspender a conta de ${companyName(menuRow)}?`,
                        consequences: [
                          menuRow.slug
                            ? `linkmural.com/${menuRow.slug} sai do ar na hora.`
                            : "Esta conta ainda não tem página no ar.",
                          "O cliente vê um aviso de conta suspensa no painel.",
                          ...(menuRow.stripe_url
                            ? [
                                <>
                                  A cobrança não para: para cancelar a
                                  assinatura,{" "}
                                  <a
                                    href={menuRow.stripe_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-semibold text-accent-text underline underline-offset-4"
                                  >
                                    abra o cliente na Stripe
                                  </a>
                                  .
                                </>,
                              ]
                            : []),
                          "Você pode reativar a conta depois.",
                        ],
                        confirmLabel: "Suspender conta",
                        action: () => suspendUserAction(menuRow.id),
                        successMessage: "Conta suspensa",
                        undo: {
                          action: () => reactivateUserAction(menuRow.id),
                          successMessage: "Conta reativada",
                        },
                      })
                }
                className={`flex min-h-11 w-full cursor-pointer items-center rounded-[10px] px-3 text-left text-small font-semibold hover:bg-hover ${
                  menuRow.suspended_at ? "text-positive" : "text-negative"
                }`}
              >
                {menuRow.suspended_at ? "Reativar conta" : "Suspender conta"}
              </button>
            )}
          </div>
        );
      })()}

      <AdminConfirmDialog
        request={confirm}
        onClose={() => setConfirm(null)}
        onSuccess={succeed}
      />

      {renderDetail()}
    </div>
  );
}
