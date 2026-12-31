import { describe, expect, it } from "vitest";
import { matchesCompany } from "./company-search";

const company = ["Padaria São João", "ana@exemplo.com", "mytest", "Brasília"];

describe("matchesCompany", () => {
  it.each([
    "mytest",
    "@mytest",
    "/mytest",
    "linkmural.com/mytest",
    "https://linkmural.com/mytest/?utm_source=x",
    "ana@exemplo.com",
    "SAO JOAO",
    "brasilia",
    "",
    "  ",
  ])("finds the company by %j", (query) => {
    expect(matchesCompany(company, query)).toBe(true);
  });

  it("rejects what is not there", () => {
    expect(matchesCompany(company, "@outro")).toBe(false);
  });

  it("ignores empty fields", () => {
    expect(matchesCompany([null, undefined, "abc"], "abc")).toBe(true);
    expect(matchesCompany([null], "null")).toBe(false);
  });
});
