import {
  detectLink,
  detectPixKey,
  isValidCnpj,
  isValidCpf,
  normalizeUrl,
  type PixType,
} from "./link-detect";

export type LinkSlotKind =
  | "whatsapp"
  | "instagram"
  | "tiktok"
  | "site"
  | "custom";

export type ResolvedOnboardingLink =
  | { status: "empty" }
  | {
      status: "ready";
      url: string;
      preview: string;
      icon?: string;
      title?: string;
    }
  | { status: "invalid"; error: string };

const TOLL_FREE_PREFIX = /^0[3589]/;
const WA_URL_RE = /(?:wa\.me\/|whatsapp\.com\/send\?[^#]*phone=)(\d+)/i;

function extractWhatsappDigits(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const urlMatch = trimmed.match(WA_URL_RE);
  if (urlMatch) {
    let digits = urlMatch[1];
    if (
      digits.startsWith("55") &&
      digits.length >= 12 &&
      digits.length <= 14
    ) {
      digits = digits.slice(2);
    }
    return digits.slice(0, 12);
  }

  if (trimmed.startsWith("+55")) {
    return trimmed.slice(3).replace(/\D/g, "").slice(0, 12);
  }

  return trimmed.replace(/\D/g, "").slice(0, 12);
}

/**
 * Masks a Brazilian WhatsApp / phone number with a strict 12-digit lock:
 * - DDD (2 digits) + 8 digits (landline): (11) 3333-4444
 * - DDD (2 digits) + 9 digits (mobile):   (11) 99999-8888
 * - DDD (2 digits) + 10 digits:           (11) 99999-88880
 * - 0800 / 0300 / 0500 / 0900 toll-free:  0800 123 4567 / 0800 1234 5678
 */
export function formatWhatsappInputMask(raw: string): string {
  const digits = extractWhatsappDigits(raw);
  if (digits.length === 0) return "";

  if (digits === "0" || TOLL_FREE_PREFIX.test(digits)) {
    if (digits.length <= 4) return digits;
    if (digits.length <= 7) return `${digits.slice(0, 4)} ${digits.slice(4)}`;
    if (digits.length <= 11) {
      return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
    }
    return `${digits.slice(0, 4)} ${digits.slice(4, 8)} ${digits.slice(8, 12)}`;
  }

  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 12)}`;
}

/** Converts a stored wa.me URL back into a clean masked phone value for editing. */
export function extractWhatsappDisplayValue(storedUrl: string): string {
  return formatWhatsappInputMask(storedUrl);
}

/** Converts a simple stored Instagram/TikTok profile URL into a clean handle. */
export function extractSocialDisplayValue(
  slot: "instagram" | "tiktok",
  storedUrl: string,
): string {
  const parsed = normalizeUrl(storedUrl);
  if (!parsed || parsed.search || parsed.hash) return storedUrl;

  const host = parsed.hostname.toLowerCase();
  const segments = parsed.pathname.split("/").filter(Boolean);
  if (segments.length !== 1) return storedUrl;

  const rawSegment = segments[0];
  if (
    slot === "instagram" &&
    (host === "instagram.com" || host === "instagr.am")
  ) {
    return rawSegment.replace(/^@+/, "");
  }
  if (slot === "tiktok" && host === "tiktok.com") {
    return rawSegment.replace(/^@+/, "");
  }
  return storedUrl;
}

function cleanPreview(url: string): string {
  return url.replace(/^https?:\/\//i, "").replace(/\/$/, "");
}

function looksLikeExplicitUrl(value: string, hosts: string[]): boolean {
  if (/^(https?:\/\/|www\.)/i.test(value)) return true;
  const lower = value.toLowerCase();
  return hosts.some(
    (h) => lower === h || lower.startsWith(`${h}/`) || lower.includes(`.${h}/`),
  );
}

function isValidSocialHandle(handle: string, maxLength: number): boolean {
  if (handle.length < 2 || handle.length > maxLength) return false;
  if (!/^[a-zA-Z0-9._]+$/.test(handle)) return false;
  if (handle.startsWith(".") || handle.endsWith(".") || handle.includes("..")) {
    return false;
  }
  return /[a-zA-Z0-9]/.test(handle);
}

/**
 * Validates and normalizes an onboarding Step 5 input according to its slot:
 * - whatsapp: Brazilian phone with DDD (10–12 digits, including landlines and 0800)
 * - instagram: username (with or without @) or full Instagram URL
 * - tiktok: username (with or without @) or full TikTok URL
 * - site / custom: any valid URL, tel:, mailto:, or Pix key
 */
export function resolveOnboardingLink(
  slotKind: LinkSlotKind,
  raw: string,
): ResolvedOnboardingLink {
  const trimmed = raw.trim();
  if (!trimmed) return { status: "empty" };

  if (slotKind === "whatsapp") {
    const digits = extractWhatsappDigits(trimmed);
    if (digits.length < 10 || digits.length > 12) {
      return {
        status: "invalid",
        error: "Informe DDD e número completo (ex.: (11) 99999-9999).",
      };
    }
    const url = `https://wa.me/55${digits}`;
    return {
      status: "ready",
      url,
      preview: `wa.me/55${digits}`,
      icon: "si:whatsapp",
    };
  }

  if (slotKind === "instagram") {
    if (looksLikeExplicitUrl(trimmed, ["instagram.com", "instagr.am"])) {
      const parsed = normalizeUrl(trimmed);
      if (!parsed) {
        return {
          status: "invalid",
          error: "Esse link do Instagram não parece válido.",
        };
      }
      const host = parsed.hostname.toLowerCase();
      if (
        (host === "instagram.com" || host === "instagr.am") &&
        parsed.pathname.replace(/\//g, "").length === 0
      ) {
        return {
          status: "invalid",
          error: "Complete com o nome do seu perfil no Instagram.",
        };
      }
      const detected = detectLink(parsed.href);
      return {
        status: "ready",
        url: parsed.href,
        preview: cleanPreview(parsed.href),
        icon: detected?.icon ?? "si:instagram",
      };
    }

    const handle = trimmed.replace(/^@+/, "");
    if (!isValidSocialHandle(handle, 30)) {
      return {
        status: "invalid",
        error: "Digite seu perfil (ex.: seuperfil) ou cole o link do Instagram.",
      };
    }
    const url = `https://instagram.com/${handle}`;
    return {
      status: "ready",
      url,
      preview: `instagram.com/${handle}`,
      icon: "si:instagram",
    };
  }

  if (slotKind === "tiktok") {
    if (looksLikeExplicitUrl(trimmed, ["tiktok.com"])) {
      const parsed = normalizeUrl(trimmed);
      if (!parsed) {
        return {
          status: "invalid",
          error: "Esse link do TikTok não parece válido.",
        };
      }
      const host = parsed.hostname.toLowerCase();
      if (
        host === "tiktok.com" &&
        parsed.pathname.replace(/\//g, "").length === 0
      ) {
        return {
          status: "invalid",
          error: "Complete com o nome do seu perfil no TikTok.",
        };
      }
      const detected = detectLink(parsed.href);
      return {
        status: "ready",
        url: parsed.href,
        preview: cleanPreview(parsed.href),
        icon: detected?.icon ?? "si:tiktok",
      };
    }

    const handle = trimmed.replace(/^@+/, "");
    if (!isValidSocialHandle(handle, 24)) {
      return {
        status: "invalid",
        error: "Digite seu perfil (ex.: seuperfil) ou cole o link do TikTok.",
      };
    }
    const url = `https://tiktok.com/@${handle}`;
    return {
      status: "ready",
      url,
      preview: `tiktok.com/@${handle}`,
      icon: "si:tiktok",
    };
  }

  const detected = detectLink(trimmed);
  if (!detected) {
    return {
      status: "invalid",
      error: "Esse endereço não parece válido. Confira e tente de novo.",
    };
  }

  return {
    status: "ready",
    url: detected.url,
    preview:
      detected.kind === "pix"
        ? "Chave Pix reconhecida"
        : cleanPreview(detected.url),
    icon: detected.icon,
    title: detected.title,
  };
}

/**
 * Formats and locks characters for a given Pix key type as the user types.
 */
export function formatPixInputMask(type: PixType, raw: string): string {
  if (type === "cpf") {
    const d = raw.replace(/\D/g, "").slice(0, 11);
    if (d.length <= 3) return d;
    if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
    if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
  }

  if (type === "cnpj") {
    const d = raw.replace(/\D/g, "").slice(0, 14);
    if (d.length <= 2) return d;
    if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`;
    if (d.length <= 8) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`;
    if (d.length <= 12) {
      return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8)}`;
    }
    return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`;
  }

  if (type === "phone") {
    const digits = raw.replace(/\D/g, "");
    const local =
      digits.startsWith("55") && (digits.length === 12 || digits.length === 13)
        ? digits.slice(2)
        : digits;
    const d = local.slice(0, 11);
    if (!d) return "";
    if (d.length <= 2) return `(${d}`;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) {
      return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    }
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }

  if (type === "email") {
    return raw.replace(/\s+/g, "").toLowerCase();
  }

  // random (UUID 8-4-4-4-12 hex)
  const hex = raw.replace(/[^0-9a-fA-F]/g, "").toLowerCase().slice(0, 32);
  const parts: string[] = [];
  if (hex.length > 0) parts.push(hex.slice(0, 8));
  if (hex.length > 8) parts.push(hex.slice(8, 12));
  if (hex.length > 12) parts.push(hex.slice(12, 16));
  if (hex.length > 16) parts.push(hex.slice(16, 20));
  if (hex.length > 20) parts.push(hex.slice(20, 32));
  return parts.join("-");
}

/**
 * Validates and normalizes a Pix key according to the selected type.
 */
export function resolvePixInput(
  type: PixType,
  raw: string,
): { ok: true; key: string } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: "Informe a chave Pix." };
  }

  if (type === "cpf") {
    if (!isValidCpf(trimmed)) {
      return { ok: false, error: "CPF inválido. Confira os 11 dígitos." };
    }
    return { ok: true, key: trimmed.replace(/\D/g, "") };
  }

  if (type === "cnpj") {
    if (!isValidCnpj(trimmed)) {
      return { ok: false, error: "CNPJ inválido. Confira os 14 dígitos." };
    }
    return { ok: true, key: trimmed.replace(/\D/g, "") };
  }

  if (type === "phone") {
    const digits = trimmed.replace(/\D/g, "");
    const local =
      digits.startsWith("55") && (digits.length === 12 || digits.length === 13)
        ? digits.slice(2)
        : digits;
    if (local.length !== 10 && local.length !== 11) {
      return {
        ok: false,
        error: "Informe o celular com DDD (ex.: (11) 99999-9999).",
      };
    }
    const detected = detectPixKey(`+55${local}`);
    if (!detected) {
      return {
        ok: false,
        error: "Número inválido. Confira o DDD e os dígitos.",
      };
    }
    return { ok: true, key: detected.key };
  }

  if (type === "email") {
    const detected = detectPixKey(trimmed);
    if (!detected || detected.type !== "email") {
      return {
        ok: false,
        error: "E-mail inválido (ex.: voce@seudominio.com.br).",
      };
    }
    return { ok: true, key: detected.key };
  }

  const detected = detectPixKey(trimmed);
  if (!detected || detected.type !== "random") {
    return {
      ok: false,
      error: "Chave aleatória inválida (32 caracteres no formato UUID).",
    };
  }
  return { ok: true, key: detected.key };
}

export const LINK_MODAL_PRESETS: {
  id: string;
  label: string;
  slotKind: LinkSlotKind;
  icon: string;
  ctaPlaceholder: string;
  urlLabel: string;
  urlPlaceholder: string;
}[] = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    slotKind: "whatsapp",
    icon: "si:whatsapp",
    ctaPlaceholder: "Ex.: Chamar no WhatsApp",
    urlLabel: "Telefone do WhatsApp *",
    urlPlaceholder: "(11) 99999-9999 ou 0800 123 4567",
  },
  {
    id: "instagram",
    label: "Instagram",
    slotKind: "instagram",
    icon: "si:instagram",
    ctaPlaceholder: "Ex.: Seguir no Instagram",
    urlLabel: "Perfil ou link *",
    urlPlaceholder: "seuperfil ou instagram.com/seuperfil",
  },
  {
    id: "tiktok",
    label: "TikTok",
    slotKind: "tiktok",
    icon: "si:tiktok",
    ctaPlaceholder: "Ex.: Vídeos no TikTok",
    urlLabel: "Perfil ou link *",
    urlPlaceholder: "seuperfil ou tiktok.com/@seuperfil",
  },
  {
    id: "googlemaps",
    label: "Google Maps",
    slotKind: "custom",
    icon: "si:googlemaps",
    ctaPlaceholder: "Ex.: Como chegar",
    urlLabel: "Link do Google Maps *",
    urlPlaceholder: "https://maps.google.com/...",
  },
  {
    id: "youtube",
    label: "YouTube",
    slotKind: "custom",
    icon: "si:youtube",
    ctaPlaceholder: "Ex.: Canal no YouTube",
    urlLabel: "Link do YouTube *",
    urlPlaceholder: "https://youtube.com/@seucanal",
  },
  {
    id: "pix",
    label: "Pix",
    slotKind: "custom",
    icon: "si:pix",
    ctaPlaceholder: "Ex.: Pagar com Pix",
    urlLabel: "Chave Pix *",
    urlPlaceholder: "CPF, CNPJ, e-mail, celular ou chave aleatória",
  },
  {
    id: "site",
    label: "Site",
    slotKind: "site",
    icon: "lm:site",
    ctaPlaceholder: "Ex.: Acessar site",
    urlLabel: "Link do site *",
    urlPlaceholder: "https://seusite.com.br",
  },
];

export const PIX_KEY_TYPES: {
  id: PixType;
  label: string;
  placeholder: string;
  maxLength?: number;
  inputMode: "numeric" | "tel" | "email" | "text";
}[] = [
  {
    id: "cpf",
    label: "CPF",
    placeholder: "000.000.000-00",
    maxLength: 14,
    inputMode: "numeric",
  },
  {
    id: "cnpj",
    label: "CNPJ",
    placeholder: "00.000.000/0000-00",
    maxLength: 18,
    inputMode: "numeric",
  },
  {
    id: "phone",
    label: "Celular",
    placeholder: "(11) 99999-9999",
    maxLength: 15,
    inputMode: "tel",
  },
  {
    id: "email",
    label: "E-mail",
    placeholder: "voce@seudominio.com.br",
    inputMode: "email",
  },
  {
    id: "random",
    label: "Aleatória",
    placeholder: "00000000-0000-0000-0000-000000000000",
    maxLength: 36,
    inputMode: "text",
  },
];
