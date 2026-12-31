import { describe, expect, it } from "vitest";
import {
  addDays,
  dayStartIso,
  formatRange,
  groupForChart,
  presetRange,
  rangeLength,
  rangeQuery,
  resolveRange,
  todayInSaoPaulo,
} from "./date-range";

const TODAY = "2026-12-31";

describe("todayInSaoPaulo", () => {
  it("keeps the local day after 21h, when UTC is already tomorrow", () => {
    expect(todayInSaoPaulo(Date.parse("2027-01-01T01:30:00Z"))).toBe(TODAY);
  });
});

describe("presetRange", () => {
  it("counts today in the last N days", () => {
    const range = presetRange("7d", TODAY);
    expect(range).toMatchObject({ from: "2026-12-25", to: TODAY });
    expect(rangeLength(range)).toBe(7);
  });
  it("covers the whole previous month, across years", () => {
    expect(presetRange("mes-passado", "2027-01-15")).toMatchObject({
      from: "2026-12-01",
      to: "2026-12-31",
    });
  });
});

describe("resolveRange", () => {
  it("defaults to 30 days", () => {
    expect(resolveRange({}, TODAY, "free").preset).toBe("30d");
    expect(
      resolveRange({ de: "2026-02-31", ate: TODAY }, TODAY, "pro").preset,
    ).toBe("30d");
  });
  it("ignores Pro presets on the free plan", () => {
    expect(resolveRange({ periodo: "90d" }, TODAY, "free").preset).toBe("30d");
    expect(resolveRange({ periodo: "90d" }, TODAY, "pro").preset).toBe("90d");
  });
  it("keeps custom dates inside the plan history", () => {
    const params = { de: "2026-01-01", ate: "2027-05-01" };
    expect(resolveRange(params, TODAY, "free")).toEqual({
      from: addDays(TODAY, -29),
      to: TODAY,
      preset: null,
    });
    expect(resolveRange(params, TODAY, "pro").from).toBe(addDays(TODAY, -89));
  });
  it("swaps inverted dates", () => {
    expect(
      resolveRange({ de: "2026-12-20", ate: "2026-12-10" }, TODAY, "free"),
    ).toEqual({ from: "2026-12-10", to: "2026-12-20", preset: null });
  });
});

describe("dayStartIso", () => {
  it("starts the day at midnight in São Paulo", () => {
    expect(dayStartIso(TODAY)).toBe("2026-12-31T03:00:00.000Z");
  });
});

describe("rangeQuery", () => {
  it("round-trips through resolveRange", () => {
    for (const params of [
      {},
      { periodo: "7d" },
      { de: "2026-12-10", ate: "2026-12-20" },
    ]) {
      const range = resolveRange(params, TODAY, "free");
      const query = Object.fromEntries(new URLSearchParams(rangeQuery(range)));
      expect(resolveRange(query, TODAY, "free")).toEqual(range);
    }
  });
});

describe("formatRange", () => {
  it("shortens ranges inside one month", () => {
    expect(formatRange("2026-12-31", "2026-12-31")).toBe("31 dez");
    expect(formatRange("2026-12-18", "2026-12-31")).toBe("18 a 31 dez");
    expect(formatRange("2026-11-28", "2026-12-04")).toBe("28 nov a 4 dez");
  });
});

describe("groupForChart", () => {
  const days = (n: number) =>
    Array.from({ length: n }, (_, i) => ({
      day: addDays(TODAY, i - n + 1),
      views: 1,
      clicks: 2,
    }));
  it("keeps days up to a month and groups by week above it", () => {
    expect(groupForChart(days(31))).toHaveLength(31);
    const weeks = groupForChart(days(90));
    expect(weeks).toHaveLength(13);
    expect(weeks.at(-1)).toMatchObject({ label: "25 a 31 dez", views: 7 });
    expect(weeks.reduce((s, w) => s + w.clicks, 0)).toBe(180);
  });
});
