import { expect, it } from "vitest";
import { pageBounds, pageNumber, withParams } from "./paging";

it("reads the page number safely", () => {
  expect(pageNumber("3")).toBe(3);
  for (const bad of [undefined, "0", "-1", "1.5", "x", "99999999"])
    expect(pageNumber(bad)).toBe(1);
});

it("turns pages into rows", () => {
  expect(pageBounds(1)).toEqual([0, 49]);
  expect(pageBounds(2)).toEqual([50, 99]);
});

it("changes one parameter and keeps the others", () => {
  const params = { emails: "2", acoes: "3" };
  expect(withParams("/a", params, { acoes: "4" })).toBe("/a?emails=2&acoes=4");
  expect(withParams("/a", params, { acoes: null })).toBe("/a?emails=2");
  expect(withParams("/a", {}, {})).toBe("/a");
});
