import { describe, expect, it } from "vitest";
import { demoPage } from "./demo-page";
import type { Plan } from "./plans";
import { buildModel } from "./public-actions";
import type { PublicLink, PublicPage } from "./public-page";

function link(id: string, kind: PublicLink["kind"], extra = {}): PublicLink {
  return {
    id,
    kind,
    title: id,
    subtitle: null,
    url: "https://example.com",
    icon: null,
    position: 0,
    data: {},
    ...extra,
  };
}

function page(plan: Plan, extra: Partial<PublicPage> = {}): PublicPage {
  return {
    ...demoPage(),
    plan,
    phone: "1133334444",
    address: "Rua Um, 10",
    actions: {},
    links: [
      link("wa", "whatsapp"),
      link("fotos", "gallery"),
      link("video", "youtube"),
      link("corte", "service"),
      link("site", "link"),
    ],
    ...extra,
  };
}

const ids = (p: PublicPage) => buildModel(p).links.map((l) => l.id);

describe("buildModel and plans", () => {
  it("shows contact buttons, hours and rich blocks on Pro", () => {
    const model = buildModel(page("pro"));
    expect(model.whatsapp?.href).toBe("/l/wa");
    expect(model.call).not.toBeNull();
    expect(model.directions).not.toBeNull();
    expect(model.contactHref).not.toBeNull();
    expect(model.status).not.toBeNull();
    // The quick button replaces the WhatsApp link.
    expect(model.links.map((l) => l.id)).toEqual([
      "fotos",
      "video",
      "corte",
      "site",
    ]);
  });

  it("hides them on Free, keeping WhatsApp, videos and services as links", () => {
    const model = buildModel(page("free"));
    expect(model).toMatchObject({
      whatsapp: null,
      call: null,
      directions: null,
      contactHref: null,
      status: null,
    });
    expect(model.links.map((l) => [l.id, l.kind])).toEqual([
      ["wa", "whatsapp"],
      ["video", "link"],
      ["corte", "link"],
      ["site", "link"],
    ]);
  });

  it("shows social profiles on every plan", () => {
    const actions = {
      socials: [{ network: "instagram", url: "https://instagram.com/a" }],
    };
    for (const plan of ["free", "pro"] as const)
      expect(buildModel(page(plan, { actions })).socials).toHaveLength(1);
  });

  it("keeps the WhatsApp link when its quick button is off", () => {
    expect(ids(page("pro", { actions: { whatsapp: false } }))).toContain("wa");
  });
});
