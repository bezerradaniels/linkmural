import { beforeEach, describe, expect, it, vi } from "vitest";

type Row = Record<string, unknown>;

/** Tiny in-memory stand-in for the few Supabase calls the actions make. */
const db = vi.hoisted(() => ({
  tables: {} as Record<string, Record<string, unknown>[]>,
  /** "table:operation" that must fail, with how many times. */
  failures: {} as Record<string, number>,
}));

function query(table: string) {
  const filters: ((row: Row) => boolean)[] = [];
  let patch: Row | null = null;
  const run = () => {
    const op = `${table}:${patch ? "update" : "select"}`;
    if (db.failures[op] > 0) {
      db.failures[op]--;
      return { data: null, error: { message: "raw database text" } };
    }
    const rows = db.tables[table].filter((r) => filters.every((f) => f(r)));
    if (patch) for (const r of rows) Object.assign(r, patch);
    return {
      data: rows.map((r) => ({
        ...r,
        profiles: db.tables.profiles.find((p) => p.id === r.owner_id),
      })),
      error: null,
    };
  };
  const builder = {
    select: () => builder,
    update: (p: Row) => ((patch = p), builder),
    insert: async (row: Row) => {
      if (db.failures[`${table}:insert`] > 0)
        return { error: { message: "raw database text" } };
      db.tables[table].push(row);
      return { error: null };
    },
    eq: (k: string, v: unknown) => (filters.push((r) => r[k] === v), builder),
    is: (k: string, v: unknown) => (filters.push((r) => r[k] === v), builder),
    in: (k: string, v: unknown[]) => (
      filters.push((r) => v.includes(r[k])),
      builder
    ),
    maybeSingle: async () => {
      const { data, error } = run();
      return { data: data?.[0] ?? null, error };
    },
    then: (resolve: (value: unknown) => unknown) => resolve(run()),
  };
  return builder;
}

const ADMIN = "00000000-0000-4000-8000-000000000001";
const USER = "00000000-0000-4000-8000-000000000002";
const PAGE = "00000000-0000-4000-8000-000000000003";
const OLD_PAGE = "00000000-0000-4000-8000-000000000004";
const REPORTS = [
  "00000000-0000-4000-8000-000000000005",
  "00000000-0000-4000-8000-000000000006",
];

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
  updateTag: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({
  requireAdmin: async () => ({
    userId: "00000000-0000-4000-8000-000000000001",
    email: null,
  }),
}));
vi.mock("@/lib/public-page", () => ({
  linkTag: (id: string) => `link:${id}`,
  pageTag: (slug: string) => `page:${slug}`,
}));
vi.mock("@/utils/supabase/admin", () => ({
  createAdminClient: () => ({ from: query }),
}));

import {
  blockPageAction,
  reactivateUserAction,
  setReportsDismissedAction,
  suspendUserAction,
  unblockPageAction,
} from "./actions";

const user = () => db.tables.profiles[1];
const page = (id: string) => db.tables.pages.find((p) => p.id === id)!;

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  db.failures = {};
  db.tables = {
    profiles: [
      { id: ADMIN, suspended_at: null },
      { id: USER, suspended_at: null },
    ],
    pages: [
      { id: PAGE, slug: "loja", owner_id: USER, blocked_at: null },
      {
        id: OLD_PAGE,
        slug: "antiga",
        owner_id: USER,
        blocked_at: "2026-12-01T00:00:00Z",
      },
    ],
    reports: REPORTS.map((id) => ({
      id,
      page_id: PAGE,
      status: "open",
      resolved_at: null,
    })),
    admin_actions: [],
  };
});

describe("suspend and reactivate", () => {
  it("brings back only what the suspension took down", async () => {
    expect(await suspendUserAction(USER)).toEqual({ ok: true });
    expect(user().suspended_at).toBeTruthy();
    expect(page(PAGE).blocked_at).toBe(user().suspended_at);

    expect(await reactivateUserAction(USER)).toEqual({ ok: true });
    expect(user().suspended_at).toBeNull();
    expect(page(PAGE).blocked_at).toBeNull();
    expect(page(OLD_PAGE).blocked_at).toBe("2026-12-01T00:00:00Z");
  });

  it("works without the log and says it was not registered", async () => {
    db.failures["admin_actions:insert"] = 1;
    const res = await suspendUserAction(USER);
    expect(res).toMatchObject({ ok: true, warning: expect.any(String) });
    await reactivateUserAction(USER);
    expect(page(PAGE).blocked_at).toBeNull();
  });

  it("changes nothing when either half of the suspension fails", async () => {
    for (const op of ["pages:update", "profiles:update"]) {
      db.failures = { [op]: 1 };
      const res = await suspendUserAction(USER);
      expect(res.ok).toBe(false);
      expect(JSON.stringify(res)).not.toContain("raw database text");
      expect(user().suspended_at).toBeNull();
      expect(page(PAGE).blocked_at).toBeNull();
    }
  });

  it("keeps the page down when the reactivation fails", async () => {
    await suspendUserAction(USER);
    db.failures = { "profiles:update": 1 };
    expect((await reactivateUserAction(USER)).ok).toBe(false);
    expect(page(PAGE).blocked_at).toBe(user().suspended_at);
  });

  it("refuses the own account and a second suspension", async () => {
    expect((await suspendUserAction(ADMIN)).ok).toBe(false);
    await suspendUserAction(USER);
    expect((await suspendUserAction(USER)).ok).toBe(false);
  });
});

describe("block and reports", () => {
  it("closes every report of the page and undoes it all", async () => {
    const res = await blockPageAction(PAGE);
    expect(res).toMatchObject({ ok: true, reportIds: REPORTS });
    expect(db.tables.reports.every((r) => r.status === "actioned")).toBe(true);

    expect(await unblockPageAction(PAGE, REPORTS)).toEqual({ ok: true });
    expect(page(PAGE).blocked_at).toBeNull();
    expect(db.tables.reports.every((r) => r.status === "open")).toBe(true);
  });

  it("does not unblock the page of a suspended account", async () => {
    await suspendUserAction(USER);
    expect((await unblockPageAction(PAGE)).ok).toBe(false);
    expect(page(PAGE).blocked_at).toBeTruthy();
  });

  it("dismisses and reopens", async () => {
    await setReportsDismissedAction(PAGE, "loja", REPORTS, true);
    expect(db.tables.reports[0].status).toBe("dismissed");
    await setReportsDismissedAction(PAGE, "loja", REPORTS, false);
    expect(db.tables.reports[0]).toMatchObject({
      status: "open",
      resolved_at: null,
    });
  });
});
