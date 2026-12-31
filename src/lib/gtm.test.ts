import fs from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { saveConsent } from "./consent";
import { GA_MEASUREMENT_ID, trackGaEvent, type GaEventName } from "./gtm";

const ALL_EVENTS: GaEventName[] = [
  "endereco_reservado",
  "login_iniciado",
  "lista_espera_aberta",
  "lista_espera_inscrita",
  "pagina_publicada",
  "onboarding_concluido",
  "link_adicionado",
  "link_removido",
  "card_redimensionado",
  "aparencia_salva",
  "unsplash_foto_selecionada",
  "utm_gerado",
  "utm_planilha_exportada",
  "link_pagina_copiado",
  "qrcode_baixado",
  "sugestao_enviada",
  "clique_assinar_pro",
  "begin_checkout",
  "purchase",
  "checkout_cancelado",
  "portal_assinatura_aberto",
];

describe("gtm", () => {
  beforeEach(() => {
    delete window.dataLayer;
    saveConsent("all");
  });

  it("queues nothing without consent", () => {
    saveConsent("essential");
    trackGaEvent("checkout_cancelado", { origem: "painel_plano" });
    expect(window.dataLayer).toBeUndefined();
  });

  it("exports the configured GA4 measurement ID", () => {
    expect(GA_MEASUREMENT_ID).toBe("G-JQDPFEB2Z9");
  });

  it("initializes dataLayer and pushes event with parameters", () => {
    trackGaEvent("endereco_reservado", {
      origem: "landing",
      com_indicacao: "nao",
    });

    expect(window.dataLayer).toEqual([
      {
        event: "endereco_reservado",
        event_id: expect.stringMatching(/^endereco_reservado_.+/),
        origem: "landing",
        com_indicacao: "nao",
      },
    ]);
  });

  it("gives each push its own event_id", () => {
    trackGaEvent("checkout_cancelado", { origem: "painel_plano" });
    trackGaEvent("checkout_cancelado", { origem: "painel_plano" });

    const [a, b] = window.dataLayer ?? [];
    expect(a.event_id).toBeTruthy();
    expect(a.event_id).not.toBe(b.event_id);
  });

  it("uses the event_id passed in options", () => {
    trackGaEvent(
      "purchase",
      {
        currency: "BRL",
        value: 29.9,
        transaction_id: "sub_123",
        plano: "pro",
        periodicidade: "month",
      },
      { eventId: "purchase_sub_123" },
    );

    const push = window.dataLayer?.at(-1);
    expect(push?.event_id).toBe("purchase_sub_123");
  });

  it("adds an ecommerce object to purchase, keeping the flat fields", () => {
    trackGaEvent("purchase", {
      currency: "BRL",
      value: 29.9,
      transaction_id: "sub_123",
      plano: "pro",
      periodicidade: "month",
    });

    // First push clears the previous ecommerce object.
    expect(window.dataLayer?.[0]).toEqual({ ecommerce: null });
    expect(window.dataLayer?.[1]).toMatchObject({
      event: "purchase",
      currency: "BRL",
      value: 29.9,
      transaction_id: "sub_123",
      ecommerce: {
        currency: "BRL",
        value: 29.9,
        transaction_id: "sub_123",
        items: [
          {
            item_id: "pro",
            item_name: "Plano Pro",
            item_variant: "month",
            price: 29.9,
            quantity: 1,
          },
        ],
      },
    });
  });

  it("adds ecommerce to begin_checkout without a transaction_id", () => {
    trackGaEvent("begin_checkout", {
      currency: "BRL",
      value: 290,
      plano: "pro",
      periodicidade: "year",
    });

    const push = window.dataLayer?.at(-1) as {
      ecommerce: Record<string, unknown>;
    };
    expect(push.ecommerce.value).toBe(290);
    expect(push.ecommerce).not.toHaveProperty("transaction_id");
  });

  it("does not add ecommerce to non-revenue events", () => {
    trackGaEvent("checkout_cancelado", { origem: "painel_plano" });

    expect(window.dataLayer).toHaveLength(1);
    expect(window.dataLayer?.[0]).not.toHaveProperty("ecommerce");
  });

  it("appends to an existing dataLayer without overwriting previous entries", () => {
    window.dataLayer = [{ event: "gtm.js" }];

    trackGaEvent("qrcode_baixado", {
      origem: "painel",
      formato: "png",
      slug: "minha-loja",
    });

    expect(window.dataLayer).toHaveLength(2);
    expect(window.dataLayer[1]).toEqual({
      event: "qrcode_baixado",
      event_id: expect.stringMatching(/^qrcode_baixado_.+/),
      origem: "painel",
      formato: "png",
      slug: "minha-loja",
    });
  });

  it("uses valid GA4 event names (lowercase ASCII snake_case, max 40 chars)", () => {
    for (const name of ALL_EVENTS) {
      expect(name).toMatch(/^[a-z][a-z0-9_]{0,39}$/);
    }
  });

  it("keeps docs/gtm/linkmural-gtm-ga4.json in sync with every tracked event", () => {
    const gtmPath = path.resolve(
      process.cwd(),
      "docs/gtm/linkmural-gtm-ga4.json",
    );
    const json = JSON.parse(fs.readFileSync(gtmPath, "utf8")) as {
      containerVersion: {
        tag: { parameter?: { key: string; value?: string }[] }[];
        trigger: {
          customEventFilter?: { parameter: { key: string; value: string }[] }[];
        }[];
      };
    };

    const tagEventNames = new Set(
      json.containerVersion.tag
        .map(
          (t) => t.parameter?.find((p) => p.key === "eventName")?.value ?? "",
        )
        .filter(Boolean),
    );
    const triggerEventNames = new Set(
      json.containerVersion.trigger
        .map(
          (tr) =>
            tr.customEventFilter?.[0]?.parameter.find((p) => p.key === "arg1")
              ?.value ?? "",
        )
        .filter(Boolean),
    );

    for (const name of ALL_EVENTS) {
      expect(tagEventNames.has(name), `missing GTM tag for ${name}`).toBe(true);
      expect(
        triggerEventNames.has(name),
        `missing GTM trigger for ${name}`,
      ).toBe(true);
    }
  });

  it("keeps third-party tracking off customer pages", () => {
    const read = (p: string) =>
      fs.readFileSync(path.join(process.cwd(), p), "utf8");
    expect(read("src/app/layout.tsx")).not.toMatch(/googletagmanager/);
    expect(read("src/components/public-page/client.tsx")).not.toMatch(
      /lib\/gtm/,
    );
  });
});
