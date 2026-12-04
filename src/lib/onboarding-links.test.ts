import { describe, expect, it } from "vitest";
import {
  extractSocialDisplayValue,
  extractWhatsappDisplayValue,
  formatWhatsappInputMask,
  resolveOnboardingLink,
} from "./onboarding-links";

describe("formatWhatsappInputMask", () => {
  it("formats DDD + 8, 9 and 10 digits with strict 12-digit lock", () => {
    expect(formatWhatsappInputMask("")).toBe("");
    expect(formatWhatsappInputMask("11")).toBe("(11");
    expect(formatWhatsappInputMask("1133334444")).toBe("(11) 3333-4444");
    expect(formatWhatsappInputMask("11999998888")).toBe("(11) 99999-8888");
    expect(formatWhatsappInputMask("119999988880")).toBe("(11) 99999-88880");
    expect(formatWhatsappInputMask("1199999888809999")).toBe(
      "(11) 99999-88880",
    );
  });

  it("preserves DDD 55 when typed locally without stripping it", () => {
    expect(formatWhatsappInputMask("55991234567")).toBe("(55) 99123-4567");
    expect(formatWhatsappInputMask("5532221111")).toBe("(55) 3222-1111");
  });

  it("formats 0800 and 0300 toll-free numbers cleanly", () => {
    expect(formatWhatsappInputMask("0800")).toBe("0800");
    expect(formatWhatsappInputMask("08001234567")).toBe("0800 123 4567");
    expect(formatWhatsappInputMask("080012345678")).toBe("0800 1234 5678");
    expect(formatWhatsappInputMask("03007891234")).toBe("0300 789 1234");
  });

  it("extracts local digits when pasting a wa.me URL or +55 number", () => {
    expect(extractWhatsappDisplayValue("https://wa.me/5511999998888")).toBe(
      "(11) 99999-8888",
    );
    expect(extractWhatsappDisplayValue("https://wa.me/551133334444")).toBe(
      "(11) 3333-4444",
    );
    expect(extractWhatsappDisplayValue("https://wa.me/5508001234567")).toBe(
      "0800 123 4567",
    );
    expect(formatWhatsappInputMask("+55 (21) 98888-7777")).toBe(
      "(21) 98888-7777",
    );
  });
});

describe("resolveOnboardingLink", () => {
  it("resolves valid WhatsApp numbers (10, 11, 12 digits and 0800)", () => {
    expect(resolveOnboardingLink("whatsapp", "(11) 3333-4444")).toMatchObject({
      status: "ready",
      url: "https://wa.me/551133334444",
    });
    expect(resolveOnboardingLink("whatsapp", "(11) 99999-8888")).toMatchObject({
      status: "ready",
      url: "https://wa.me/5511999998888",
    });
    expect(
      resolveOnboardingLink("whatsapp", "(11) 99999-88880"),
    ).toMatchObject({
      status: "ready",
      url: "https://wa.me/55119999988880",
    });
    expect(resolveOnboardingLink("whatsapp", "0800 123 4567")).toMatchObject({
      status: "ready",
      url: "https://wa.me/5508001234567",
    });
    expect(resolveOnboardingLink("whatsapp", "(11) 9999")).toMatchObject({
      status: "invalid",
    });
  });

  it("accepts Instagram handles with or without @ as well as full URLs", () => {
    expect(resolveOnboardingLink("instagram", "padariadoze")).toMatchObject({
      status: "ready",
      url: "https://instagram.com/padariadoze",
    });
    expect(resolveOnboardingLink("instagram", "@clara.cria")).toMatchObject({
      status: "ready",
      url: "https://instagram.com/clara.cria",
    });
    expect(
      resolveOnboardingLink("instagram", "https://www.instagram.com/studio_1/"),
    ).toMatchObject({
      status: "ready",
      url: "https://instagram.com/studio_1/",
    });
    expect(
      resolveOnboardingLink("instagram", "instagram.com/padariadoze"),
    ).toMatchObject({
      status: "ready",
      url: "https://instagram.com/padariadoze",
    });
    expect(resolveOnboardingLink("instagram", "instagram.com/")).toMatchObject({
      status: "invalid",
    });
    expect(resolveOnboardingLink("instagram", "com espaco")).toMatchObject({
      status: "invalid",
    });
  });

  it("accepts TikTok handles with or without @ as well as full URLs", () => {
    expect(resolveOnboardingLink("tiktok", "padariadoze")).toMatchObject({
      status: "ready",
      url: "https://tiktok.com/@padariadoze",
    });
    expect(resolveOnboardingLink("tiktok", "@padaria.doze")).toMatchObject({
      status: "ready",
      url: "https://tiktok.com/@padaria.doze",
    });
    expect(
      resolveOnboardingLink("tiktok", "https://www.tiktok.com/@studioforca"),
    ).toMatchObject({
      status: "ready",
      url: "https://tiktok.com/@studioforca",
    });
    expect(
      resolveOnboardingLink("tiktok", "https://vm.tiktok.com/ZMabc123/"),
    ).toMatchObject({
      status: "ready",
      url: "https://vm.tiktok.com/ZMabc123/",
    });
    expect(resolveOnboardingLink("tiktok", "tiktok.com/")).toMatchObject({
      status: "invalid",
    });
  });

  it("extracts clean social handles from stored profile URLs", () => {
    expect(
      extractSocialDisplayValue("instagram", "https://instagram.com/padaria"),
    ).toBe("padaria");
    expect(
      extractSocialDisplayValue("tiktok", "https://tiktok.com/@padaria"),
    ).toBe("padaria");
    expect(
      extractSocialDisplayValue(
        "instagram",
        "https://instagram.com/p/abc123/",
      ),
    ).toBe("https://instagram.com/p/abc123/");
  });
});
