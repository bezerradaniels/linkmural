import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  isNoticeOpen,
  openConsentNotice,
  parseConsent,
  readConsent,
  saveConsent,
  subscribeConsent,
} from "./consent";

describe("consent", () => {
  beforeEach(() => {
    for (const c of document.cookie.split(";")) {
      document.cookie = `${c.split("=")[0].trim()}=; Max-Age=0; Path=/`;
    }
  });

  it("reads only known answers of the current version", () => {
    expect(parseConsent("")).toBeNull();
    expect(parseConsent("a=b; lm_consent=1.all.2026-12-31")).toBe("all");
    expect(parseConsent("lm_consent=1.essential.2026-12-31")).toBe("essential");
    expect(parseConsent("lm_consent=0.all.2026-12-31")).toBeNull();
    expect(parseConsent("lm_consent=1.other")).toBeNull();
    expect(parseConsent("xlm_consent=1.all")).toBeNull();
  });

  it("asks until answered, tells subscribers and can be reopened", () => {
    const listener = vi.fn();
    const stop = subscribeConsent(listener);
    expect(isNoticeOpen()).toBe(true);

    saveConsent("essential");
    expect(readConsent()).toBe("essential");
    expect(isNoticeOpen()).toBe(false);

    openConsentNotice();
    expect(isNoticeOpen()).toBe(true);
    expect(listener).toHaveBeenCalledTimes(2);
    stop();
  });

  it("clears tracking cookies and asks for a reload when revoked", () => {
    expect(saveConsent("all")).toBe(false);
    document.cookie = "_ga=GA1.1.1; Path=/";
    document.cookie = "_fbp=fb.1; Path=/";
    document.cookie = "other=1; Path=/";

    expect(saveConsent("essential")).toBe(true);
    expect(document.cookie).not.toMatch(/_ga|_fbp/);
    expect(document.cookie).toMatch(/other=1/);
  });
});
