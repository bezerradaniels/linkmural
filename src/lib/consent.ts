import { cookieDomain } from "./redirect";

/**
 * Choice about third-party measurement and ads cookies (Google, Meta) on our
 * site and panel. Customer pages (/[slug]) never load them, so they never ask.
 */
export type Consent = "all" | "essential";

export const CONSENT_COOKIE = "lm_consent";

/** Bump when the purposes or vendors change, so everyone is asked again. */
export const CONSENT_VERSION = "1";

const MAX_AGE = 60 * 60 * 24 * 180; // ask again after 180 days

/** Cookies the tags leave behind (GA4, Google Ads, Meta). */
const TRACKING_COOKIE = /^(_ga|_gid|_gat|_gcl|_gac|FPLC|FPID|_fbp|_fbc)/;

/** Reads the choice from a `document.cookie` string. Null = not asked yet. */
export function parseConsent(cookies: string): Consent | null {
  const raw = cookies
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${CONSENT_COOKIE}=`))
    ?.slice(CONSENT_COOKIE.length + 1);
  const [version, choice] = (raw ?? "").split(".");
  if (version !== CONSENT_VERSION) return null;
  return choice === "all" || choice === "essential" ? choice : null;
}

export function readConsent(): Consent | null {
  return typeof document === "undefined" ? null : parseConsent(document.cookie);
}

const listeners = new Set<() => void>();
let reopened = false;

export function subscribeConsent(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** True while the notice must be on screen. */
export function isNoticeOpen(): boolean {
  return reopened || readConsent() === null;
}

/** Shows the notice again, from "Preferências de cookies". */
export function openConsentNotice() {
  reopened = true;
  listeners.forEach((l) => l());
}

/** Domains a tag may have used for its cookies: host only, host and parents. */
function cookieDomains(host: string): string[] {
  const parts = host.split(".");
  return parts.slice(0, -1).map((_, i) => parts.slice(i).join("."));
}

function clearTrackingCookies() {
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (!TRACKING_COOKIE.test(name)) continue;
    const expired = `${name}=; Max-Age=0; Path=/`;
    document.cookie = expired;
    for (const domain of cookieDomains(location.hostname)) {
      document.cookie = `${expired}; Domain=${domain}`;
    }
  }
}

/** Saves the choice. Returns true when the page must reload to stop the tags. */
export function saveConsent(choice: Consent): boolean {
  const revoked = readConsent() === "all" && choice === "essential";
  const domain = cookieDomain();
  // The date documents when the choice was made.
  const value = `${CONSENT_VERSION}.${choice}.${new Date().toISOString().slice(0, 10)}`;
  document.cookie = [
    `${CONSENT_COOKIE}=${value}`,
    "Path=/",
    `Max-Age=${MAX_AGE}`,
    "SameSite=Lax",
    ...(location.protocol === "https:" ? ["Secure"] : []),
    ...(domain ? [`Domain=${domain}`] : []),
  ].join("; ");
  if (choice === "essential") clearTrackingCookies();
  reopened = false;
  listeners.forEach((l) => l());
  return revoked;
}
