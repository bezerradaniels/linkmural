import { describe, expect, it } from "vitest";
import {
  companiesHref,
  DEFAULT_SORT,
  matchesFilters,
  NO_FILTERS,
  parseCompanyFilters,
  parseCompanySort,
  type FilterableCompany,
} from "./company-filters";

const NOW = Date.parse("2026-12-31T15:00:00Z");
const row: FilterableCompany = {
  created_at: "2026-12-30T15:00:00Z",
  suspended_at: null,
  slug: "padaria",
  published: true,
  blocked: false,
  plan: "pro",
  sub_status: "active",
  links_count: 2,
  views_30d: 0,
  clicks_30d: 0,
  has_whatsapp: false,
  origin: { source: null, campaign: null, medium: null, referer: null },
};
const match = (
  patch: Partial<FilterableCompany>,
  filters: Partial<typeof NO_FILTERS>,
) => matchesFilters({ ...row, ...patch }, { ...NO_FILTERS, ...filters }, NOW);

const params = (href: string) => new URL(href, "http://x").searchParams;

describe("company filters in the URL", () => {
  it("survives a round trip, with sort", () => {
    const filters = {
      ...NO_FILTERS,
      sub: "paying" as const,
      page: "draft" as const,
      created: "2026-12-01_2026-12-14",
    };
    const sort = { field: "name" as const, dir: "asc" as const };
    const back = params(companiesHref(filters, sort));
    expect(parseCompanyFilters(back)).toEqual(filters);
    expect(parseCompanySort(back)).toEqual(sort);
  });

  it("keeps defaults out and ignores unknown values", () => {
    expect(companiesHref(NO_FILTERS)).toBe("/admin/empresas");
    const bad = params("/x?plano=ouro&criada=ontem&ordem=cor-asc");
    expect(parseCompanyFilters(bad)).toEqual(NO_FILTERS);
    expect(parseCompanySort(bad)).toEqual(DEFAULT_SORT);
  });
});

describe("matchesFilters", () => {
  it("counts trials and late payments as subscribers", () => {
    for (const sub_status of ["active", "trialing", "past_due"])
      expect(match({ sub_status }, { sub: "paying" })).toBe(true);
    expect(match({ sub_status: "canceled" }, { sub: "paying" })).toBe(false);
    expect(match({ sub_status: null }, { sub: "none" })).toBe(true);
    expect(match({ sub_status: "unpaid" }, { sub: "overdue" })).toBe(true);
  });

  it("uses the status shown in the list", () => {
    const suspended = { suspended_at: "2026-12-30T00:00:00Z", blocked: true };
    expect(match(suspended, { page: "suspended" })).toBe(true);
    expect(match(suspended, { page: "blocked" })).toBe(false);
    expect(match(suspended, { page: "published" })).toBe(false);
    expect(match({ published: false }, { page: "unpublished" })).toBe(true);
    expect(
      match({ published: false, slug: null }, { page: "unpublished" }),
    ).toBe(true);
  });

  it("filters by window and by São Paulo days", () => {
    expect(match({}, { created: "today" })).toBe(true);
    expect(
      match({ created_at: "2026-12-01T00:00:00Z" }, { created: "7d" }),
    ).toBe(false);
    // 01:00 UTC is still the day before in São Paulo.
    const late = { created_at: "2026-12-15T01:00:00Z" };
    expect(match(late, { created: "2026-12-01_2026-12-14" })).toBe(true);
    expect(match(late, { created: "2026-12-15_2026-12-20" })).toBe(false);
  });

  it("filters by presence", () => {
    expect(match({}, { links: "with", traffic: "without" })).toBe(true);
    expect(match({ links_count: 0 }, { links: "with" })).toBe(false);
    expect(match({ views_30d: 1 }, { traffic: "with" })).toBe(true);
    expect(match({}, { channels: "whatsapp" })).toBe(false);
  });
});
