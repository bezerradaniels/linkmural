import { describe, expect, it } from "vitest";
import {
  formatCount,
  formatDate,
  formatDateTime,
  formatPercent,
} from "./format";

describe("admin formats", () => {
  it("writes percentages the Brazilian way", () => {
    expect(formatPercent(33.3)).toBe("33,3%");
    expect(formatPercent(100)).toBe("100%");
  });

  it("uses the singular only for one", () => {
    expect(formatCount(1, "conta", "contas")).toBe("1 conta");
    expect(formatCount(0, "conta", "contas")).toBe("0 contas");
    expect(formatCount(1250, "conta", "contas")).toBe("1.250 contas");
  });

  it("uses São Paulo time, whatever the server clock", () => {
    expect(formatDate("2026-12-31T01:30:00Z")).toBe("30/12/2026");
    expect(formatDateTime("2026-12-31T01:30:00Z")).toContain("22:30");
    expect(formatDate(null)).toBe("—");
  });
});
