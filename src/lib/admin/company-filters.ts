import { spDateKey } from "./date-range";
import { companyStatus } from "./company-status";

/*
 * Filters of the companies list. They live in the URL, so a filtered list can
 * be reloaded, shared and opened from the overview. The text search is NOT
 * here on purpose: people search by e-mail, and that must not reach the URL.
 */

export const CREATED_VALUES = ["all", "today", "7d", "30d"] as const;
export const PLAN_VALUES = ["all", "free", "pro"] as const;
export const ORIGIN_VALUES = ["all", "utm", "direct"] as const;
export const SUB_VALUES = [
  "all",
  "paying",
  "active",
  "trialing",
  "overdue",
  "canceled",
  "none",
] as const;
export const PAGE_VALUES = [
  "all",
  "published",
  "unpublished",
  "draft",
  "no_page",
  "blocked",
  "suspended",
] as const;
export const PRESENCE_VALUES = ["all", "with", "without"] as const;
export const CHANNEL_VALUES = ["all", "whatsapp"] as const;

export type CompanyFilters = {
  /** One of CREATED_VALUES, or two days: "2026-12-01_2026-12-14". */
  created: string;
  plan: (typeof PLAN_VALUES)[number];
  origin: (typeof ORIGIN_VALUES)[number];
  sub: (typeof SUB_VALUES)[number];
  page: (typeof PAGE_VALUES)[number];
  links: (typeof PRESENCE_VALUES)[number];
  traffic: (typeof PRESENCE_VALUES)[number];
  channels: (typeof CHANNEL_VALUES)[number];
};

export const NO_FILTERS: CompanyFilters = {
  created: "all",
  plan: "all",
  origin: "all",
  sub: "all",
  page: "all",
  links: "all",
  traffic: "all",
  channels: "all",
};

export type SortField =
  "created_at" | "name" | "links_count" | "views_30d" | "clicks_30d";
export type SortDir = "asc" | "desc";
export type CompanySort = { field: SortField; dir: SortDir };

export const DEFAULT_SORT: CompanySort = { field: "created_at", dir: "desc" };

const SORT_PARAMS: Record<SortField, string> = {
  created_at: "criada",
  name: "nome",
  links_count: "links",
  views_30d: "visitas",
  clicks_30d: "cliques",
};

const FILTER_PARAMS: Record<keyof CompanyFilters, string> = {
  created: "criada",
  plan: "plano",
  origin: "origem",
  sub: "assinatura",
  page: "pagina",
  links: "links",
  traffic: "trafego",
  channels: "canal",
};

const DAY_RANGE = /^(\d{4}-\d{2}-\d{2})_(\d{4}-\d{2}-\d{2})$/;

/** The two days of a custom creation period, or null. */
export function createdRange(value: string): [string, string] | null {
  const match = DAY_RANGE.exec(value);
  return match ? [match[1], match[2]] : null;
}

function pick<T extends string>(
  values: readonly T[],
  value: string | null,
): T | "all" {
  return values.find((v) => v === value) ?? "all";
}

type Params = { get: (name: string) => string | null };

/** Unknown values are ignored: a wrong URL shows the whole list. */
export function parseCompanyFilters(params: Params): CompanyFilters {
  const get = (key: keyof CompanyFilters) => params.get(FILTER_PARAMS[key]);
  const created = get("created") ?? "all";
  return {
    created: createdRange(created) ? created : pick(CREATED_VALUES, created),
    plan: pick(PLAN_VALUES, get("plan")),
    origin: pick(ORIGIN_VALUES, get("origin")),
    sub: pick(SUB_VALUES, get("sub")),
    page: pick(PAGE_VALUES, get("page")),
    links: pick(PRESENCE_VALUES, get("links")),
    traffic: pick(PRESENCE_VALUES, get("traffic")),
    channels: pick(CHANNEL_VALUES, get("channels")),
  };
}

export function parseCompanySort(params: Params): CompanySort {
  const [name, dir] = (params.get("ordem") ?? "").split("-");
  const field = (Object.keys(SORT_PARAMS) as SortField[]).find(
    (f) => SORT_PARAMS[f] === name,
  );
  if (!field) return DEFAULT_SORT;
  return { field, dir: dir === "asc" ? "asc" : "desc" };
}

/** Link to the list with these filters. Defaults stay out of the URL. */
export function companiesHref(
  filters: Partial<CompanyFilters> = {},
  sort: CompanySort = DEFAULT_SORT,
): string {
  const params = new URLSearchParams();
  for (const key of Object.keys(FILTER_PARAMS) as (keyof CompanyFilters)[]) {
    const value = filters[key];
    if (value && value !== "all") params.set(FILTER_PARAMS[key], value);
  }
  if (sort.field !== DEFAULT_SORT.field || sort.dir !== DEFAULT_SORT.dir) {
    params.set("ordem", `${SORT_PARAMS[sort.field]}-${sort.dir}`);
  }
  const query = params.toString();
  return `/admin/empresas${query ? `?${query}` : ""}`;
}

/** Link that opens the details of one account. */
export function companyHref(userId: string): string {
  return `/admin/empresas?conta=${userId}`;
}

export function countFilters(filters: CompanyFilters): number {
  return Object.values(filters).filter((v) => v !== "all").length;
}

export function sameFilters(a: CompanyFilters, b: CompanyFilters): boolean {
  return (Object.keys(FILTER_PARAMS) as (keyof CompanyFilters)[]).every(
    (key) => a[key] === b[key],
  );
}

export type FilterableCompany = {
  created_at: string;
  suspended_at: string | null;
  slug: string | null;
  published: boolean;
  blocked: boolean;
  plan: string;
  sub_status: string | null;
  links_count: number;
  views_30d: number;
  clicks_30d: number;
  has_whatsapp: boolean;
  origin: {
    source: string | null;
    campaign: string | null;
    medium: string | null;
    referer: string | null;
  };
};

const DAY_MS = 86_400_000;
const WINDOW_DAYS: Record<string, number> = { today: 1, "7d": 7, "30d": 30 };

const SUB_GROUPS: Record<string, readonly (string | null)[]> = {
  paying: ["active", "trialing", "past_due"],
  overdue: ["past_due", "unpaid"],
  none: [null],
};

/** The cards and the list both use this, so their numbers always agree. */
export function matchesFilters(
  row: FilterableCompany,
  filters: CompanyFilters,
  nowMs: number,
): boolean {
  if (filters.created !== "all") {
    const range = createdRange(filters.created);
    if (range) {
      const day = spDateKey(new Date(row.created_at));
      if (day < range[0] || day > range[1]) return false;
    } else {
      const age = nowMs - new Date(row.created_at).getTime();
      if (age > (WINDOW_DAYS[filters.created] ?? Infinity) * DAY_MS)
        return false;
    }
  }

  if (filters.plan !== "all" && row.plan !== filters.plan) return false;

  if (filters.origin !== "all") {
    const { source, campaign, medium, referer } = row.origin;
    const tracked = Boolean(source || campaign || medium || referer);
    if (tracked !== (filters.origin === "utm")) return false;
  }

  if (filters.sub !== "all") {
    const group = SUB_GROUPS[filters.sub] ?? [filters.sub];
    if (!group.includes(row.sub_status)) return false;
  }

  if (filters.page !== "all") {
    const { key } = companyStatus(row);
    if (filters.page === "unpublished") {
      if (key !== "draft" && key !== "no_page") return false;
    } else if (key !== filters.page) return false;
  }

  if (filters.links !== "all") {
    if (row.links_count > 0 !== (filters.links === "with")) return false;
  }

  if (filters.traffic !== "all") {
    const hasTraffic = row.views_30d > 0 || row.clicks_30d > 0;
    if (hasTraffic !== (filters.traffic === "with")) return false;
  }

  return filters.channels === "all" || row.has_whatsapp;
}
