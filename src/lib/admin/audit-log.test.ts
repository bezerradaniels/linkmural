import { expect, it } from "vitest";
import { auditTarget } from "./audit-log";

const names = {
  accounts: new Map([["u1", "Ana"]]),
  slugs: new Map([["p1", "novo-endereco"]]),
  reportSlugs: new Map([["r1", "padaria"]]),
};

it("names accounts and links to their details", () => {
  expect(
    auditTarget(
      { target_type: "profile", target_id: "u1", details: {} },
      names,
    ),
  ).toEqual({ name: "Ana", href: "/admin/empresas?conta=u1", external: false });
  expect(
    auditTarget({ target_type: "profile", target_id: "x", details: {} }, names)
      .href,
  ).toBeNull();
});

it("prefers the current page address over the logged one", () => {
  const entry = { target_type: "page", details: { slug: "antigo" } };
  expect(auditTarget({ ...entry, target_id: "p1" }, names).name).toBe(
    "/novo-endereco",
  );
  expect(auditTarget({ ...entry, target_id: "gone" }, names).name).toBe(
    "/antigo",
  );
});

it("names links and old report entries", () => {
  expect(
    auditTarget(
      {
        target_type: "link",
        target_id: "l1",
        details: { slug: "padaria", title: "Cardápio" },
      },
      names,
    ).name,
  ).toBe("“Cardápio” em /padaria");
  expect(
    auditTarget({ target_type: "report", target_id: "r1", details: {} }, names)
      .name,
  ).toBe("/padaria");
});
