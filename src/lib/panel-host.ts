import { appUrl, isPanelSplit, siteUrl } from "./redirect";

/** Routes served by the panel host. Everything else belongs to the site. */
const PANEL_PREFIXES = [
  "/app",
  "/editor",
  "/onboarding",
  "/admin",
  "/entrar",
  "/cadastro",
  "/recuperar-senha",
  "/auth",
];

function isUnder(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/** Paths that answer on both hosts: API, QR codes, icons and other files. */
function isShared(pathname: string) {
  if (isUnder(pathname, "/api") || isUnder(pathname, "/_next")) return true;
  if (/^\/[^/]+\/qr$/.test(pathname)) return true;
  return /\.(?!vcf$)[a-z0-9]+$/i.test(pathname);
}

/**
 * Where a page request must go when it reached the wrong host, or null when it
 * is already in the right place (always null while the panel has no own host).
 */
export function hostRedirect(
  hostname: string,
  pathname: string,
  search: string,
): string | null {
  if (!isPanelSplit() || isShared(pathname)) return null;
  const onPanel = hostname === new URL(appUrl()).hostname;
  const onSite = hostname === new URL(siteUrl()).hostname;
  const isPanelPath = PANEL_PREFIXES.some((p) => isUnder(pathname, p));

  if (onSite && isPanelPath) return `${appUrl()}${pathname}${search}`;
  if (onPanel && pathname === "/") return `${appUrl()}/app${search}`;
  if (onPanel && !isPanelPath) return `${siteUrl()}${pathname}${search}`;
  return null;
}

const SESSION_COOKIE = /^sb-.+-auth-token(\.\d+)?$/;

/**
 * Set-Cookie headers that move a session created before the split (visible
 * only to the site host) to the shared domain, so nobody has to sign in again.
 */
export function sessionHandoffCookies(
  cookies: ReadonlyArray<{ name: string; value: string }>,
  domain: string | undefined,
): string[] {
  if (!domain) return [];
  return cookies
    .filter((c) => SESSION_COOKIE.test(c.name))
    .flatMap(({ name, value }) => [
      `${name}=; Path=/; Max-Age=0; SameSite=Lax`,
      `${name}=${encodeURIComponent(value)}; Path=/; Domain=${domain}; Max-Age=34560000; SameSite=Lax; Secure`,
    ]);
}
