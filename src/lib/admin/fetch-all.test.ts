import { describe, expect, it } from "vitest";
import { fetchAll } from "./fetch-all";

const table = (size: number) => (from: number, to: number) =>
  Promise.resolve({
    data: Array.from(
      { length: Math.max(0, Math.min(size, to + 1) - from) },
      (_, i) => from + i,
    ),
    error: null,
  });

describe("fetchAll", () => {
  it("reads past the 1000-row page without gaps or repeats", async () => {
    const res = await fetchAll(table(2300));
    expect(res.data).toHaveLength(2300);
    expect(new Set(res.data).size).toBe(2300);
    expect(res.truncated).toBe(false);
  });

  it("handles an exact page and an empty table", async () => {
    expect((await fetchAll(table(1000))).data).toHaveLength(1000);
    expect((await fetchAll(table(0))).data).toEqual([]);
  });

  it("says when the ceiling cut the list", async () => {
    const res = await fetchAll(table(5000), 1500);
    expect(res.data).toHaveLength(1500);
    expect(res.truncated).toBe(true);
  });

  it("passes the error on", async () => {
    const res = await fetchAll(() =>
      Promise.resolve({ data: null, error: { message: "down" } }),
    );
    expect(res.error?.message).toBe("down");
  });
});
