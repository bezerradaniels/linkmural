import { type NextRequest, NextResponse } from "next/server";
import { hostRedirect, sessionHandoffCookies } from "@/lib/panel-host";
import { appUrl, cookieDomain, siteUrl } from "@/lib/redirect";
import { isProductionHost, PRODUCTION_HOST } from "@/lib/seo";
import { updateSession } from "@/utils/supabase/proxy";

// No Next.js 16 o antigo "middleware" se chama "proxy".

/** Routes that use the login session. Public pages skip it (docs/HANDOFF.md §4). */
const SESSION_PREFIXES = [
  "/app",
  "/editor",
  "/onboarding",
  "/admin",
  "/entrar",
  "/auth",
];

const ORIGIN_COOKIE = "lm_origin";
const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

function captureOriginCookie(
  request: NextRequest,
  response: NextResponse,
  host: string,
) {
  const { searchParams } = request.nextUrl;
  const hasUtm = UTM_KEYS.some((k) => Boolean(searchParams.get(k)?.trim()));
  const rawReferer = request.headers.get("referer")?.trim() ?? "";
  let externalReferer = "";
  if (rawReferer) {
    try {
      const refUrl = new URL(rawReferer);
      const ownHosts = [host, new URL(siteUrl()).host, new URL(appUrl()).host];
      if (refUrl.host && !ownHosts.includes(refUrl.host)) {
        externalReferer = rawReferer.slice(0, 512);
      }
    } catch {
      // Ignore malformed referer header
    }
  }

  // Only overwrite if incoming request has UTMs, or set first-touch if no cookie yet.
  const existing = request.cookies.get(ORIGIN_COOKIE)?.value;
  if (!hasUtm && (existing || !externalReferer)) return;

  const payload: Record<string, string> = {};
  if (externalReferer) payload.referer = externalReferer;
  else if (hasUtm) payload.referer = request.nextUrl.search.slice(1, 512);

  for (const key of UTM_KEYS) {
    const val = searchParams.get(key)?.trim();
    if (val) payload[key] = val.slice(0, 120);
  }

  if (Object.keys(payload).length === 0) return;

  response.cookies.set(ORIGIN_COOKIE, JSON.stringify(payload), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30, // 30 days
    path: "/",
    domain: cookieDomain(),
  });
}

export async function proxy(request: NextRequest) {
  const host =
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    request.nextUrl.host;
  const hostname = host.split(":")[0]?.trim().toLowerCase();
  if (hostname === `www.${PRODUCTION_HOST}`) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.protocol = "https:";
    redirectUrl.hostname = PRODUCTION_HOST;
    redirectUrl.port = "";
    return NextResponse.redirect(redirectUrl, 301);
  }

  const { pathname, search } = request.nextUrl;

  // Panel on its own subdomain: send each page to the host it belongs to.
  // Only GET/HEAD, so a form posted from an already open tab still works.
  if (request.method === "GET" || request.method === "HEAD") {
    const target = hostRedirect(hostname, pathname, search);
    if (target) {
      const redirect = NextResponse.redirect(target, 307);
      redirect.headers.set("Cache-Control", "no-store");
      captureOriginCookie(request, redirect, host);
      if (hostname === new URL(siteUrl()).hostname) {
        for (const cookie of sessionHandoffCookies(
          request.cookies.getAll(),
          cookieDomain(),
        )) {
          redirect.headers.append("Set-Cookie", cookie);
        }
      }
      return redirect;
    }
  }

  const needsSession = SESSION_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  const response = needsSession
    ? await updateSession(request)
    : NextResponse.next();

  if (!isProductionHost(host)) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  captureOriginCookie(request, response, host);

  return response;
}

export const config = {
  matcher: [
    // Ignora arquivos estáticos, imagens e favicon.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
