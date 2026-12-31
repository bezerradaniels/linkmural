import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hostRedirect, sessionHandoffCookies } from "./panel-host";
import { appHref, appUrl, cookieDomain, siteHref } from "./redirect";

function setHosts(site: string, app: string) {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", site);
  vi.stubEnv("NEXT_PUBLIC_APP_URL", app);
}

afterEach(() => vi.unstubAllEnvs());

describe("without a panel host", () => {
  beforeEach(() => setHosts("https://linkmural.com", ""));

  it("keeps everything on the site with relative links and host-only cookies", () => {
    expect(appUrl()).toBe("https://linkmural.com");
    expect(appHref("/entrar")).toBe("/entrar");
    expect(siteHref("/termos")).toBe("/termos");
    expect(cookieDomain()).toBeUndefined();
    expect(hostRedirect("linkmural.com", "/app", "")).toBeNull();
  });
});

describe("with the panel on app.linkmural.com", () => {
  beforeEach(() =>
    setHosts("https://linkmural.com", "https://app.linkmural.com/"),
  );

  it("builds absolute links across hosts and a shared cookie domain", () => {
    expect(appHref("/entrar")).toBe("https://app.linkmural.com/entrar");
    expect(siteHref("/ana")).toBe("https://linkmural.com/ana");
    expect(cookieDomain()).toBe("linkmural.com");
  });

  it("moves panel pages off the site, keeping path and query", () => {
    expect(hostRedirect("linkmural.com", "/app/plano", "?ok=1")).toBe(
      "https://app.linkmural.com/app/plano?ok=1",
    );
    expect(hostRedirect("linkmural.com", "/auth/callback", "?code=x")).toBe(
      "https://app.linkmural.com/auth/callback?code=x",
    );
  });

  it("leaves public pages alone, even when the slug looks like a panel path", () => {
    for (const path of ["/", "/planos", "/ana", "/apple", "/comecar"]) {
      expect(hostRedirect("linkmural.com", path, "")).toBeNull();
    }
  });

  it("sends the panel root to /app and public pages back to the site", () => {
    expect(hostRedirect("app.linkmural.com", "/", "")).toBe(
      "https://app.linkmural.com/app",
    );
    expect(hostRedirect("app.linkmural.com", "/ana", "")).toBe(
      "https://linkmural.com/ana",
    );
    expect(hostRedirect("app.linkmural.com", "/app/pagina", "")).toBeNull();
  });

  it("answers API, QR codes and files on both hosts", () => {
    for (const path of ["/api/v", "/ana/qr", "/robots.txt"]) {
      expect(hostRedirect("app.linkmural.com", path, "")).toBeNull();
      expect(hostRedirect("linkmural.com", path, "")).toBeNull();
    }
  });

  it("ignores unknown hosts", () => {
    expect(hostRedirect("localhost", "/app", "")).toBeNull();
  });
});

describe("cookieDomain", () => {
  it("uses the common parent for sibling subdomains", () => {
    setHosts("https://beta.linkmural.com", "https://app-beta.linkmural.com");
    expect(cookieDomain()).toBe("linkmural.com");
  });
  it("never shares cookies on a bare top-level domain", () => {
    setHosts("http://localhost:3000", "http://app.localhost:3000");
    expect(cookieDomain()).toBeUndefined();
    setHosts("https://a.com", "https://b.com");
    expect(cookieDomain()).toBeUndefined();
  });
});

describe("sessionHandoffCookies", () => {
  it("moves only the session chunks to the shared domain", () => {
    const out = sessionHandoffCookies(
      [
        { name: "sb-ref-auth-token.0", value: "a b" },
        { name: "sb-ref-auth-token-code-verifier", value: "x" },
        { name: "_ga", value: "1" },
      ],
      "linkmural.com",
    );
    expect(out).toHaveLength(2);
    expect(out[0]).toContain("Max-Age=0");
    expect(out[0]).not.toContain("Domain");
    expect(out[1]).toContain("sb-ref-auth-token.0=a%20b;");
    expect(out[1]).toContain("Domain=linkmural.com");
  });
  it("does nothing without a shared domain", () => {
    expect(
      sessionHandoffCookies(
        [{ name: "sb-r-auth-token", value: "a" }],
        undefined,
      ),
    ).toEqual([]);
  });
});
