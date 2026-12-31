import { describe, expect, it } from "vitest";
import { MAX_RANGE_DAYS, parseAdminDateRange, spDateKey } from "./date-range";

const TODAY = "2026-12-31";

describe("parseAdminDateRange", () => {
  it("defaults to 14 days compared with the 14 before", () => {
    expect(parseAdminDateRange({}, TODAY)).toMatchObject({
      fromKey: "2026-12-18",
      toKey: TODAY,
      prevFromKey: "2026-12-04",
      prevToKey: "2026-12-17",
      preset: "last_14d",
      daysCount: 14,
    });
  });

  it("works a preset out from today, not from old days in the link", () => {
    const range = parseAdminDateRange(
      { preset: "last_7d", from: "2026-11-01", to: "2026-11-07" },
      TODAY,
    );
    expect(range.fromKey).toBe("2026-12-25");
    expect(range.toKey).toBe(TODAY);
  });

  it("limits long ranges so both windows have the same length", () => {
    const range = parseAdminDateRange(
      { from: "2025-01-01", to: "2026-12-31", preset: "custom" },
      TODAY,
    );
    expect(range.daysCount).toBe(MAX_RANGE_DAYS);
    expect(range.toKey).toBe(TODAY);
    expect(range.prevToKey < range.fromKey).toBe(true);
  });

  it("accepts swapped and future days", () => {
    const range = parseAdminDateRange(
      { from: "2027-01-10", to: "2026-12-30" },
      TODAY,
    );
    expect([range.fromKey, range.toKey]).toEqual(["2026-12-30", TODAY]);
    expect(range.preset).toBeNull();
  });

  it("ignores broken days", () => {
    expect(
      parseAdminDateRange({ from: "2026-02-31", to: "x" }, TODAY).preset,
    ).toBe("last_14d");
  });
});

it("spDateKey uses the São Paulo day", () => {
  expect(spDateKey(new Date("2027-01-01T01:00:00Z"))).toBe(TODAY);
});
