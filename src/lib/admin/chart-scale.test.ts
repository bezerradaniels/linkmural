import { describe, expect, it } from "vitest";
import { integerTicks } from "./chart-scale";

describe("integerTicks", () => {
  it("keeps small numbers whole and evenly spaced", () => {
    expect(integerTicks(0)).toEqual([0, 1]);
    expect(integerTicks(3)).toEqual([0, 1, 2, 3]);
    expect(integerTicks(5)).toEqual([0, 2, 4, 6]);
  });

  it("covers any maximum in at most four whole steps", () => {
    for (let max = 1; max < 3000; max++) {
      const ticks = integerTicks(max);
      expect(ticks.length).toBeLessThanOrEqual(5);
      expect(ticks.at(-1)).toBeGreaterThanOrEqual(max);
      expect(ticks.every(Number.isInteger)).toBe(true);
    }
  });
});
