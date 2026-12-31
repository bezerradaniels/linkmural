import { expect, it } from "vitest";
import { groupReports, pageState, type Report } from "./moderation";

const page = (id: string) => ({
  id,
  slug: id,
  business_name: id,
  blocked: false,
  owner_id: "o",
  owner_suspended: false,
  links: [],
});
const report = (id: string, pageId: string): Report => ({
  id,
  reason: "spam",
  details: null,
  status: "open",
  created_at: "2026-12-31T00:00:00Z",
  page: page(pageId),
});

it("puts the reports of one page together, keeping the order", () => {
  const groups = groupReports([
    report("1", "a"),
    report("2", "b"),
    report("3", "a"),
  ]);
  expect(groups.map((g) => g.page.id)).toEqual(["a", "b"]);
  expect(groups[0].reports.map((r) => r.id)).toEqual(["1", "3"]);
});

it("shows the suspension before the block", () => {
  const p = page("a");
  expect(pageState(p).label).toBe("Página liberada");
  expect(pageState({ ...p, blocked: true }).label).toBe("Página bloqueada");
  expect(pageState({ ...p, blocked: true, owner_suspended: true }).label).toBe(
    "Conta suspensa",
  );
});
