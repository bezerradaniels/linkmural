import { detectLink, normalizeUrl } from "./link-detect";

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
