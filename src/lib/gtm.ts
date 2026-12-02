/**
 * Google Analytics 4 (G-JQDPFEB2Z9) events pushed to Google Tag Manager's
 * `window.dataLayer`.
 *
 * Event names follow GA4 rules (lowercase ASCII snake_case, <= 40 chars) with
 * friendly Portuguese identifiers so they are easy to read in GA4 reports and
 * GTM. Never send personal data (email, phone, Pix key, IP) in parameters.
 */

export const GA_MEASUREMENT_ID = "G-JQDPFEB2Z9";

export type GaEventMap = {
  // Aquisição e marketing
  hero_cta_clicado: {
    hero_variant: string;
  };
  endereco_reservado: {
    origem: "landing" | "onboarding";
    com_indicacao: "sim" | "nao";
    hero_variant?: string;
  };
  login_iniciado: {
    metodo: "google" | "email";
    hero_variant?: string;
  };
  email_signup_confirmado: {
    origem: "lp_comecar";
    hero_variant?: string;
  };
  lista_espera_aberta: {
    plano: "pro" | "business";
    origem: string;
  };
  lista_espera_inscrita: {
    plano: "pro" | "business";
    origem: string;
  };

  // Onboarding e publicação
  pagina_publicada: {
    origem: "onboarding" | "painel";
    slug: string;
  };
  onboarding_concluido: {
    slug: string;
  };

  // Painel do usuário
  link_adicionado: {
    icone: string;
    destaque: "sim" | "nao";
    tipo_link?: string;
  };
  link_removido: {
    tipo_link: string;
  };
  card_redimensionado: {
    tamanho: "2x1" | "1x1" | "2x2";
    tipo_link: string;
  };
  aparencia_salva: {
    modelo: string;
    estilo: string;
    plano: string;
  };
  unsplash_foto_selecionada: {
    orientacao: "landscape" | "portrait" | "squarish";
  };
  utm_gerado: {
    modo: "link" | "page" | "ferramenta_publica";
    utm_source: string;
  };
  utm_planilha_exportada: {
    formato: "csv" | "tsv";
    quantidade: number;
  };
  link_pagina_copiado: {
    origem: "onboarding" | "painel";
    slug: string;
  };
  qrcode_baixado: {
    origem: "onboarding" | "painel" | "pagina_publica";
    formato: "png" | "svg";
    slug: string;
  };
  sugestao_enviada: {
    origem: "painel_ajuda";
  };

  // Página pública
  pagina_publica_visualizada: {
    slug: string;
    modelo: string;
    estilo: string;
  };
  link_publico_clicado: {
    slug: string;
    titulo_link: string;
    tipo_link: string;
  };
  pagina_compartilhada: {
    metodo: "nativo" | "copiar_link";
  };
  qrcode_visualizado: {
    slug: string;
  };
  chave_pix_copiada: {
    slug: string;
  };
  denuncia_enviada: {
    motivo: string;
  };

  // Cobrança e Stripe
  clique_assinar_pro: {
    plano: "pro" | "business";
    periodicidade: "month" | "year";
    origem: "planos";
  };
  begin_checkout: {
    currency: "BRL";
    value: number;
    plano: "pro" | "business";
    periodicidade: "month" | "year";
  };
  purchase: {
    currency: "BRL";
    value: number;
    transaction_id: string;
    plano: "pro" | "business";
    periodicidade: "month" | "year";
  };
  checkout_cancelado: {
    origem: "painel_plano";
  };
  portal_assinatura_aberto: {
    plano: "pro" | "business";
  };
};

export type GaEventName = keyof GaEventMap;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

/** Unique, opaque ID for one occurrence of an event (no personal data). */
function newEventId(event: string): string {
  const rand =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return `${event}_${rand}`;
}

/**
 * Builds the GA4 `ecommerce` object for the revenue events, so GTM variables
 * can read `ecommerce.value` / `ecommerce.currency` / `ecommerce.transaction_id`.
 * `value` is a plain number in BRL (reais, with a dot, never cents or text).
 */
function buildEcommerce(
  event: GaEventName,
  params: unknown,
): Record<string, unknown> | null {
  if (event !== "purchase" && event !== "begin_checkout") return null;
  const p = params as GaEventMap["purchase"] | GaEventMap["begin_checkout"];
  return {
    currency: p.currency,
    value: p.value,
    ...("transaction_id" in p ? { transaction_id: p.transaction_id } : {}),
    items: [
      {
        item_id: p.plano,
        item_name: `Plano ${p.plano === "pro" ? "Pro" : "Negócios"}`,
        item_variant: p.periodicidade,
        price: p.value,
        quantity: 1,
      },
    ],
  };
}

type TrackOptions = {
  /**
   * Stable ID for this occurrence. Use the same ID in the browser pixel and
   * in the server event (Meta CAPI) so Meta deduplicates them. Defaults to a
   * random ID per push.
   */
  eventId?: string;
};

/**
 * Pushes a typed GA4 event into `window.dataLayer` for GTM to pick up.
 *
 * Every push carries `event_id`. Revenue events (`purchase`, `begin_checkout`)
 * also carry an `ecommerce` object, kept next to the flat `currency`/`value`
 * fields so existing GTM variables keep working.
 */
export function trackGaEvent<E extends GaEventName>(
  event: E,
  params: GaEventMap[E],
  options: TrackOptions = {},
): void {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];

  const ecommerce = buildEcommerce(event, params);
  if (ecommerce) {
    // Clear the previous ecommerce object so values never leak between events.
    window.dataLayer.push({ ecommerce: null });
  }

  window.dataLayer.push({
    event,
    event_id: options.eventId ?? newEventId(event),
    ...params,
    ...(ecommerce ? { ecommerce } : {}),
  });
}
