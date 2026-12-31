/** Only allow same-site relative paths ("/app", "/onboarding/3"). Falls back to /app. */
export function safeNext(value: unknown, fallback = "/app"): string {
  if (typeof value !== "string" || value.length === 0 || value.length > 512)
    return fallback;
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.startsWith("/\\")
  )
    return fallback;
  return value;
}

/** Public base URL of this deployment (localhost, beta or production). */
export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/+$/,
    "",
  );
}

/**
 * Public base URL of the panel (login, sign-up, /app, /editor, /admin). It is
 * its own subdomain when NEXT_PUBLIC_APP_URL is set, else the site itself.
 */
export function appUrl(): string {
  const url = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/+$/, "");
  return url || siteUrl();
}

/** True when the panel is served from a different host than the public site. */
export function isPanelSplit(): boolean {
  return new URL(appUrl()).host !== new URL(siteUrl()).host;
}

/** Link to a panel path from anywhere. Relative while both share one host. */
export function appHref(path: string): string {
  return isPanelSplit() ? `${appUrl()}${path}` : path;
}

/** Link to a public path from the panel. Relative while both share one host. */
export function siteHref(path: string): string {
  return isPanelSplit() ? `${siteUrl()}${path}` : path;
}

/**
 * Domain shared by the site and the panel ("linkmural.com" for linkmural.com
 * + app.linkmural.com), so the session and the address reservation made on one
 * are visible on the other. Undefined (host-only cookies) on a single host.
 */
export function cookieDomain(): string | undefined {
  if (!isPanelSplit()) return undefined;
  const site = new URL(siteUrl()).hostname.split(".").reverse();
  const app = new URL(appUrl()).hostname.split(".").reverse();
  const shared: string[] = [];
  for (let i = 0; i < site.length && site[i] === app[i]; i++) {
    shared.push(site[i]);
  }
  return shared.length >= 2 ? shared.reverse().join(".") : undefined;
}

/** Cookie that remembers where to go after the magic link (same browser). */
export const NEXT_COOKIE = "lm_next";

/**
 * Cookie that remembers an upgrade destination (e.g. /app/plano?periodo=year)
 * across onboarding when a brand-new user arrives from "Assinar o Pro".
 */
export const POST_ONBOARDING_COOKIE = "lm_after_onboarding";

/** Returns true when `path` points to the Plano screen (with optional query). */
export function isPlanDestination(path: string): boolean {
  return path === "/app/plano" || path.startsWith("/app/plano?");
}
