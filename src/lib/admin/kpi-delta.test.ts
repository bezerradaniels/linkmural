import { expect, it } from "vitest";
import { addedDelta, lowerIsBetterDelta, periodDelta } from "./kpi-delta";

it("never turns growth from zero into a percentage", () => {
  expect(periodDelta(3, 0)).toMatchObject({ text: "novo", tone: "good" });
  expect(periodDelta(0, 0)).toMatchObject({ text: "igual", tone: "neutral" });
});

it("compares two periods", () => {
  expect(periodDelta(15, 10)).toMatchObject({ text: "50%", direction: "up" });
  expect(periodDelta(5, 10)).toMatchObject({ text: "50%", tone: "bad" });
});

it("shows what a total gained", () => {
  expect(addedDelta(2, "2").text).toBe("+2");
  expect(addedDelta(0, "0").tone).toBe("neutral");
});

it("reads a lower rate as good", () => {
  expect(lowerIsBetterDelta(40, 52.5)).toMatchObject({
    text: "12,5 p.p.",
    direction: "down",
    tone: "good",
  });
});
