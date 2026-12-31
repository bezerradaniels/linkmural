import { afterEach, describe, expect, it, vi } from "vitest";
import { assertLoaded } from "./load";

describe("assertLoaded", () => {
  afterEach(() => vi.restoreAllMocks());

  it("passes when every query worked", () => {
    expect(() =>
      assertLoaded("moderacao", { error: null }, { error: null }),
    ).not.toThrow();
  });

  it("throws when one query failed", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      assertLoaded(
        "moderacao",
        { error: null },
        { error: { message: "timeout" } },
      ),
    ).toThrow("moderacao");
  });
});
