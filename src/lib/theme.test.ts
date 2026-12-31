import { describe, expect, it } from "vitest";
import { contrast } from "./color";
import { CARD_STYLE_KEYS, COLOR_PRESETS, STYLE_KEYS, STYLES } from "./styles";
import {
  customPalette,
  hasStyleOverrides,
  parseTheme,
  resolveTheme,
  withoutStyleOverrides,
} from "./theme";

const MIN = 4.5;

describe("style palettes", () => {
  it.each(STYLE_KEYS)("%s has readable text everywhere", (key) => {
    const p = STYLES[key].palette;
    expect(contrast(p.ink, p.bg)).toBeGreaterThanOrEqual(MIN);
    expect(contrast(p.ink, p.surface)).toBeGreaterThanOrEqual(MIN);
    expect(contrast(p.muted, p.bg)).toBeGreaterThanOrEqual(MIN);
    expect(contrast(p.muted, p.surface)).toBeGreaterThanOrEqual(MIN);
    expect(contrast(p.onAccent, p.accent)).toBeGreaterThanOrEqual(MIN);
  });

  it.each(STYLE_KEYS)("%s keeps card text readable in every fill", (key) => {
    for (const cardFill of ["solid", "outline", "tint", "accent"] as const) {
      const { vars } = resolveTheme(key, { cardFill }, "pro");
      const cardBg =
        vars["--card-bg"] === "transparent" ? vars["--bg"] : vars["--card-bg"];
      expect(
        contrast(vars["--card-ink"], cardBg),
        cardFill,
      ).toBeGreaterThanOrEqual(MIN);
      expect(
        contrast(vars["--card-muted"], cardBg),
        cardFill,
      ).toBeGreaterThanOrEqual(MIN);
    }
  });
});

describe("custom palette", () => {
  // Deterministic pseudo-random colors so failures are reproducible.
  let seed = 42;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2 ** 31;
    return seed / 2 ** 31;
  };
  const color = () =>
    "#" +
    Array.from({ length: 3 }, () =>
      Math.floor(rand() * 256)
        .toString(16)
        .padStart(2, "0"),
    ).join("");

  it("always meets 4.5:1 for text, muted text and text on the accent", () => {
    for (let i = 0; i < 500; i++) {
      const bg = color();
      const accent = color();
      const p = customPalette(bg, accent);
      const label = `bg ${bg} accent ${accent}`;
      expect(contrast(p.ink, p.bg), label).toBeGreaterThanOrEqual(MIN);
      expect(contrast(p.ink, p.surface), label).toBeGreaterThanOrEqual(MIN);
      expect(contrast(p.muted, p.bg), label).toBeGreaterThanOrEqual(MIN);
      expect(contrast(p.muted, p.surface), label).toBeGreaterThanOrEqual(MIN);
      expect(contrast(p.onAccent, p.accent), label).toBeGreaterThanOrEqual(MIN);
    }
  });
});

describe("resolveTheme and plans", () => {
  const paidTheme = {
    font: "Inter",
    palette: "custom",
    accent: "#FF0000",
    background: "#000000",
    bgType: "doodles",
    bgDoodle: "waves",
    cardStyle: "glass",
    iconColor: "style",
  };

  it("keeps font, custom colors and gradient on Free, while ignoring Pro backgrounds and card styles", () => {
    const t = resolveTheme("calm", paidTheme, "free");
    expect(t.font).toBe("Inter");
    expect(t.palette.bg).toBe("#000000");
    expect(t.bgType).toBe("solid"); // doodles downgraded to solid on Free
    expect(t.cardStyle).toBe("soft");
    expect(t.vars["--r"]).toBe("28px");
    expect(t.iconColor).toBe("style");

    const grad = resolveTheme(
      "calm",
      { bgType: "gradient", bgGradient: "sunset" },
      "free",
    );
    expect(grad.bgType).toBe("gradient");
    expect(grad.bgGradient).toBe("sunset");
  });

  it("applies all Pro fields on paid plans", () => {
    const t = resolveTheme("calm", paidTheme, "pro");
    expect(t.font).toBe("Inter");
    expect(t.palette.bg).toBe("#000000");
    expect(t.bgType).toBe("doodles");
    expect(t.bgDoodle).toBe("waves");
    expect(t.cardStyle).toBe("glass");
    expect(t.vars["--card-bg"]).toContain("rgba(255, 255, 255");
  });

  it("gives every card style its own look", () => {
    const looks = CARD_STYLE_KEYS.map((cardStyle) => {
      const { vars } = resolveTheme("calm", { cardStyle }, "pro");
      return `${vars["--r"]} ${vars["--card-bg"]} ${vars["--card-border"]} ${vars["--card-shadow"]}`;
    });
    expect(new Set(looks).size).toBe(CARD_STYLE_KEYS.length);
  });

  it("keeps the header choices on Free and has defaults for the rest", () => {
    expect(resolveTheme("calm", {}, "free")).toMatchObject({
      headerAlign: "center",
      logoShape: "circle",
      coverStyle: "fade",
    });
    expect(
      resolveTheme(
        "calm",
        { headerAlign: "left", logoShape: "square", coverStyle: "tint" },
        "free",
      ),
    ).toMatchObject({
      headerAlign: "left",
      logoShape: "square",
      coverStyle: "tint",
    });
  });

  it("falls back to Classic for an unknown style", () => {
    expect(resolveTheme("nope", {}, "free").style).toBe("classic");
    expect(resolveTheme(null, null, null).font).toBe("Fraunces");
  });

  it("shows the whole style once hand-made choices are dropped", () => {
    const theme = parseTheme({
      font: "DM Sans",
      palette: "custom",
      background: "#1BB607",
      accent: "#E858EE",
      bgType: "gradient",
      logoShape: "circle",
    });
    expect(hasStyleOverrides("sport", theme)).toBe(true);
    const clean = withoutStyleOverrides(theme);
    expect(hasStyleOverrides("sport", clean)).toBe(false);
    expect(clean).toEqual({ logoShape: "circle" });
    const resolved = resolveTheme("sport", clean, "free");
    expect(resolved.font).toBe(STYLES.sport.font);
    expect(resolved.palette).toEqual(STYLES.sport.palette);
  });

  it("drops malformed theme fields instead of failing", () => {
    expect(
      parseTheme({
        font: "Comic Sans",
        accent: "red",
        cardStyle: "tint",
        cardEffect: "glass", // retired field, may still be stored
        extra: 1,
      }),
    ).toEqual({ cardStyle: "tint" });
    expect(parseTheme("oops")).toEqual({});
  });
});

describe("ready-made colors", () => {
  it.each(COLOR_PRESETS)("$label keeps text readable", ({ hex }) => {
    for (const other of COLOR_PRESETS) {
      const p = customPalette(hex, other.hex);
      expect(contrast(p.ink, p.bg)).toBeGreaterThanOrEqual(MIN);
      expect(contrast(p.ink, p.surface)).toBeGreaterThanOrEqual(MIN);
      expect(contrast(p.muted, p.bg)).toBeGreaterThanOrEqual(MIN);
      expect(contrast(p.onAccent, p.accent)).toBeGreaterThanOrEqual(MIN);
    }
  });
});
