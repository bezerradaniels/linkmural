import { describe, expect, it } from "vitest";
import { isKnownIcon } from "./icons";
import {
  mergeActions,
  normalizeSocial,
  parseSocials,
  SOCIAL_KEYS,
  socialNetwork,
  socialsFromLinks,
} from "./socials";

describe("normalizeSocial", () => {
  it("builds the profile address from a user name", () => {
    expect(normalizeSocial("instagram", " @studio.forca ")).toBe(
      "https://instagram.com/studio.forca",
    );
    expect(normalizeSocial("tiktok", "studioforca")).toBe(
      "https://tiktok.com/@studioforca",
    );
  });

  it("accepts links on the network's domain and forces https", () => {
    expect(normalizeSocial("instagram", "www.instagram.com/forca")).toBe(
      "https://instagram.com/forca",
    );
    expect(normalizeSocial("youtube", "http://m.youtube.com/@forca")).toBe(
      "https://m.youtube.com/@forca",
    );
  });

  it("refuses other domains, schemes and empty profiles", () => {
    for (const bad of [
      "https://golpe.com/instagram.com",
      "https://instagram.com.golpe.com/a",
      "https://instagram.com@golpe.com/a",
      "javascript:alert(1)//instagram.com/a",
      "https://instagram.com/",
      "",
    ]) {
      expect(normalizeSocial("instagram", bad)).toBeNull();
    }
  });

  it("needs a full link where there is no user name address", () => {
    expect(normalizeSocial("linkedin", "forca")).toBeNull();
    expect(
      normalizeSocial("whatsapp", "https://whatsapp.com/channel/abc"),
    ).toBe("https://whatsapp.com/channel/abc");
    expect(normalizeSocial("whatsapp", "https://whatsapp.com/abc")).toBeNull();
  });
});

describe("parseSocials", () => {
  it("drops invalid and repeated entries", () => {
    const instagram = { network: "instagram", url: "https://instagram.com/a" };
    expect(
      parseSocials({
        socials: [
          instagram,
          { network: "instagram", url: "https://instagram.com/b" },
          { network: "toString", url: "https://instagram.com/b" },
          { network: "x", url: "https://golpe.com/b" },
          null,
        ],
      }),
    ).toEqual([instagram]);
    expect(parseSocials(null)).toEqual([]);
    expect(parseSocials({ whatsapp: true })).toEqual([]);
  });
});

it("finds the profiles already saved as links", () => {
  expect(
    socialsFromLinks([
      { url: "https://exemplo.com/a" },
      { url: "chavepix@exemplo.com" },
      { url: "https://tiktok.com/@a" },
      { url: "https://instagram.com/a" },
    ]).map((s) => s.network),
  ).toEqual(["instagram", "tiktok"]);
});

it("keeps the other actions when one changes", () => {
  expect(
    mergeActions({ socials: [1], whatsapp: true }, { whatsapp: false }),
  ).toEqual({ socials: [1], whatsapp: false });
});

it("has an icon for every network", () => {
  for (const key of SOCIAL_KEYS)
    expect(isKnownIcon(socialNetwork(key).icon)).toBe(true);
});
