import { describe, expect, it } from "vitest";
import { companyStatus } from "./company-status";

const live = {
  suspended_at: null,
  blocked: false,
  published: true,
  slug: "mytest",
};

describe("companyStatus", () => {
  it("never calls a suspended or blocked page published", () => {
    expect(
      companyStatus({ ...live, blocked: true, suspended_at: "2026-12-01" })
        .label,
    ).toBe("Suspensa");
    expect(companyStatus({ ...live, blocked: true }).label).toBe("Bloqueada");
  });

  it("covers published, draft and no page", () => {
    expect(companyStatus(live).label).toBe("Publicada");
    expect(companyStatus({ ...live, published: false }).label).toBe("Rascunho");
    expect(companyStatus({ ...live, published: false, slug: null }).label).toBe(
      "Sem página",
    );
  });
});
