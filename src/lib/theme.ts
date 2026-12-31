import { z } from "zod";
import {
  bestOn,
  contrast,
  ensureContrast,
  isHex,
  luminance,
  mix,
} from "./color";
import { planInfo, type Plan } from "./plans";
import { isAllowedBgImageUrl } from "./unsplash";
import {
  BG_DOODLES,
  BG_GRADIENTS,
  BG_IMAGE_PRESETS,
  CARD_STYLE_KEYS,
  CARD_STYLES,
  DEFAULT_CARD_STYLE,
  DEFAULT_STYLE,
  FONTS,
  HEADER_DEFAULTS,
  STYLES,
  type BgDoodleKey,
  type BgGradientKey,
  type BgImagePresetKey,
  type BgType,
  type CardFill,
  type CardStyleKey,
  type CoverStyleKey,
  type FontName,
  type HeaderAlignKey,
  type LogoShapeKey,
  type Palette,
  type StyleKey,
} from "./styles";

const GRADIENT_KEYS = Object.keys(BG_GRADIENTS) as [
  BgGradientKey,
  ...BgGradientKey[],
];
const DOODLE_KEYS = Object.keys(BG_DOODLES) as [BgDoodleKey, ...BgDoodleKey[]];
const IMAGE_PRESET_KEYS = Object.keys(BG_IMAGE_PRESETS) as [
  BgImagePresetKey,
  ...BgImagePresetKey[],
];

/**
 * pages.theme:
 * - Free: font, palette/background/accent, bgType (solid|gradient), bgGradient, iconColor
 *         and the header (coverStyle, logoShape, headerAlign).
 * - Pro: doodle and image backgrounds, cardStyle.
 * Fields from the retired visual editor may still be stored; they are ignored.
 */
export const themeSchema = z.object({
  font: z.enum(FONTS).optional(), // all plans
  palette: z.enum(["style", "custom"]).optional(), // all plans
  accent: z.string().refine(isHex).optional(), // all plans, with palette = custom
  background: z.string().refine(isHex).optional(), // all plans, with palette = custom
  bgType: z.enum(["solid", "gradient", "doodles", "image"]).optional(), // solid|gradient all plans; doodles|image Pro
  bgGradient: z.enum(GRADIENT_KEYS).optional(), // all plans
  bgDoodle: z.enum(DOODLE_KEYS).optional(), // Pro
  bgImage: z.enum(IMAGE_PRESET_KEYS).optional(), // Pro
  bgImageUrl: z.string().max(600).refine(isAllowedBgImageUrl).optional(), // Pro (uploaded or Unsplash photo background)
  bgImageColor: z.string().refine(isHex).optional(), // Pro (dominant hex for contrast)
  coverStyle: z.enum(["clean", "fade", "tint"]).optional(), // all plans
  logoShape: z.enum(["rounded", "circle", "square"]).optional(), // all plans
  headerAlign: z.enum(["left", "center"]).optional(), // all plans
  cardStyle: z
    .enum(CARD_STYLE_KEYS as [CardStyleKey, ...CardStyleKey[]])
    .optional(), // Pro
  iconColor: z.enum(["brand", "style"]).optional(), // all plans
});

export type Theme = z.infer<typeof themeSchema>;

/** Keeps only valid fields; anything malformed is dropped, never thrown. */
export function parseTheme(raw: unknown): Theme {
  if (!raw || typeof raw !== "object") return {};
  const out: Record<string, unknown> = {};
  const shape = themeSchema.shape;
  for (const [key, value] of Object.entries(raw)) {
    const field = shape[key as keyof typeof shape];
    if (field && field.safeParse(value).success) out[key] = value;
  }
  return out as Theme;
}

/** Font, colors or background chosen by hand, on top of the ready-made style. */
export function hasStyleOverrides(style: StyleKey, theme: Theme): boolean {
  return (
    (theme.font !== undefined && theme.font !== STYLES[style].font) ||
    theme.palette === "custom" ||
    (theme.bgType ?? "solid") !== "solid"
  );
}

/**
 * Theme for a newly picked style: drops the font, colors and background chosen
 * by hand, which would hide the style. Header, cards and icons stay.
 */
export function withoutStyleOverrides(theme: Theme): Theme {
  const next = { ...theme };
  delete next.font;
  delete next.palette;
  delete next.background;
  delete next.accent;
  delete next.bgType;
  return next;
}

export type ResolvedTheme = {
  style: StyleKey;
  font: FontName;
  palette: Palette;
  bgType: BgType;
  bgGradient: BgGradientKey;
  bgDoodle: BgDoodleKey;
  bgImage: BgImagePresetKey;
  bgCss: string;
  coverStyle: CoverStyleKey;
  logoShape: LogoShapeKey;
  headerAlign: HeaderAlignKey;
  cardStyle: CardStyleKey;
  iconColor: "brand" | "style";
  /** CSS custom properties for the page root. */
  vars: Record<`--${string}`, string>;
};

/** Icon box of a link card (size-11). */
const CARD_ICON_PX = 44;
const LIGHT_INK = "#F4F4F5";
const DARK_INK = "#151515";

/** Palette from a custom background and accent, with readable text. */
export function customPalette(background: string, accent: string): Palette {
  const bg = background;
  const ink = bestOn(bg, [DARK_INK, LIGHT_INK]);
  const dark = ink === LIGHT_INK;
  const extreme = dark ? "#FFFFFF" : "#000000";
  let surface = dark
    ? mix(bg, "#FFFFFF", 0.08)
    : luminance(bg) > 0.92
      ? "#FFFFFF"
      : mix(bg, "#FFFFFF", 0.65);
  // Mid-tone backgrounds: a lighter surface can sink below 4.5:1 for light
  // text. Then cards share the page background (solid cards get a border).
  if (contrast(extreme, surface) < 4.5) surface = bg;
  const finalInk = ensureContrast(ink, [bg, surface], extreme);
  // Prefer the softer #111111; pure black or white always reaches 4.5:1.
  const soft = bestOn(accent, ["#FFFFFF", "#111111"]);
  const onAccent =
    contrast(soft, accent) >= 4.5
      ? soft
      : bestOn(accent, ["#FFFFFF", "#000000"]);
  return {
    bg,
    surface,
    ink: finalInk,
    muted: ensureContrast(
      dark ? "#B4B4BC" : "#55555A",
      [bg, surface],
      finalInk,
    ),
    accent,
    onAccent,
    line: dark ? mix(bg, "#FFFFFF", 0.16) : mix(bg, "#000000", 0.12),
    soft: dark ? mix(bg, "#FFFFFF", 0.12) : mix(bg, "#000000", 0.06),
  };
}

function isStyle(value: unknown): value is StyleKey {
  return typeof value === "string" && value in STYLES;
}

/**
 * Turns a style + page theme + plan into everything the public page needs.
 * The plan rule lives here, not in the UI: on Free the Pro fields are ignored.
 */
export function resolveTheme(
  styleKey: string | null | undefined,
  rawTheme: unknown,
  plan: Plan | null | undefined,
): ResolvedTheme {
  const style = isStyle(styleKey) ? styleKey : DEFAULT_STYLE;
  const base = STYLES[style];
  const theme = parseTheme(rawTheme);
  const paid = planInfo(plan).customTheme;

  // Background type: Free gets solid & gradient; Pro unlocks doodles & image.
  const requestedBgType = theme.bgType ?? "solid";
  const bgType: BgType =
    !paid && (requestedBgType === "doodles" || requestedBgType === "image")
      ? "solid"
      : requestedBgType;
  const bgGradient: BgGradientKey = theme.bgGradient ?? "aurora";
  const bgDoodle: BgDoodleKey = theme.bgDoodle ?? "dots";
  const bgImage: BgImagePresetKey = theme.bgImage ?? "mesh-lime";

  // Accent can be customized on all plans; background hex follows solid/doodle or preset baseHex.
  const customAccent =
    theme.palette === "custom" ? theme.accent : base.palette.accent;
  let palette: Palette;
  let bgCss: string;

  if (bgType === "gradient") {
    const grad = BG_GRADIENTS[bgGradient];
    palette = customPalette(grad.baseHex, customAccent ?? base.palette.accent);
    bgCss = grad.css;
  } else if (bgType === "image") {
    if (paid && theme.bgImageUrl) {
      const baseHex = theme.bgImageColor ?? "#16181D";
      palette = customPalette(baseHex, customAccent ?? base.palette.accent);
      bgCss = `linear-gradient(180deg, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0.52) 100%), url("${theme.bgImageUrl}") center / cover no-repeat fixed`;
    } else {
      const img = BG_IMAGE_PRESETS[bgImage];
      palette = customPalette(img.baseHex, customAccent ?? base.palette.accent);
      bgCss = img.css;
    }
  } else if (theme.palette === "custom") {
    palette = customPalette(
      theme.background ?? base.palette.bg,
      theme.accent ?? base.palette.accent,
    );
    bgCss = palette.bg;
  } else {
    palette = { ...base.palette };
    bgCss = palette.bg;
  }

  const coverStyle: CoverStyleKey =
    theme.coverStyle ?? HEADER_DEFAULTS.coverStyle;
  const logoShape: LogoShapeKey = theme.logoShape ?? HEADER_DEFAULTS.logoShape;
  const headerAlign: HeaderAlignKey =
    theme.headerAlign ?? HEADER_DEFAULTS.headerAlign;

  const font: FontName = theme.font ?? base.font;
  const cardStyle: CardStyleKey =
    (paid && theme.cardStyle) || DEFAULT_CARD_STYLE;
  const { fill, radius } = CARD_STYLES[cardStyle];
  const iconColor = theme.iconColor ?? "brand";

  const card = cardColors(palette, fill);
  const px = (n: number) => `${Math.round(n * 10) / 10}px`;
  const logoRadiusCss =
    logoShape === "circle" ? "9999px" : logoShape === "square" ? "6px" : "24px";

  return {
    style,
    font,
    palette,
    bgType,
    bgGradient,
    bgDoodle,
    bgImage,
    bgCss,
    coverStyle,
    logoShape,
    headerAlign,
    cardStyle,
    iconColor,
    vars: {
      "--bg": palette.bg,
      "--surface": palette.surface,
      "--ink": palette.ink,
      "--muted": palette.muted,
      "--accent": palette.accent,
      "--on-accent": palette.onAccent,
      "--line": palette.line,
      "--soft": palette.soft,
      "--accent-on-bg":
        contrast(palette.accent, palette.bg) >= 3
          ? palette.accent
          : palette.ink,
      "--chip-on-accent":
        palette.onAccent.toUpperCase() === "#FFFFFF"
          ? "rgba(255,255,255,0.2)"
          : "rgba(0,0,0,0.1)",
      "--r": px(radius),
      "--r-big": px(Math.min(radius + 6, 28)),
      "--r-logo": logoRadiusCss,
      "--card-bg": card.bg,
      "--card-border": card.border,
      "--card-shadow": card.shadow,
      "--card-ink": card.ink,
      "--card-muted": card.muted,
      "--card-icon-bg": card.iconBg,
      "--card-icon-ink": card.iconInk,
      "--card-icon-r": card.iconRadius,
    },
  };
}

function cardColors(p: Palette, fill: CardFill) {
  const darkBg = luminance(p.bg) < 0.35;
  const darkSurface = luminance(p.surface) < 0.35;

  switch (fill) {
    case "glass":
      return {
        bg: darkBg ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.64)",
        border: darkBg
          ? "rgba(255, 255, 255, 0.22)"
          : "rgba(255, 255, 255, 0.72)",
        shadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
        ink: p.ink,
        muted: p.muted,
        iconBg: darkBg ? "rgba(255, 255, 255, 0.92)" : "#FFFFFF",
        iconInk: "#111111",
        iconRadius: "9999px",
      };
    case "brutal":
      return {
        bg: p.surface,
        border: p.ink,
        shadow: `4px 4px 0 ${p.ink}`,
        ink: p.ink,
        muted: p.muted,
        iconBg: p.soft,
        iconInk: p.ink,
        iconRadius: "9999px",
      };
    case "tint": {
      const tintBg = mix(p.bg, p.accent, 0.16);
      const darkTint = luminance(tintBg) < 0.35;
      return {
        bg: tintBg,
        border: "transparent",
        shadow: "none",
        ink: p.ink,
        muted: ensureContrast(p.muted, [tintBg], p.ink),
        iconBg: darkTint ? "rgba(255, 255, 255, 0.92)" : "#FFFFFF",
        iconInk: "#111111",
        iconRadius: "14px",
      };
    }
    case "glow": {
      const glowStart = mix(p.surface, p.accent, darkSurface ? 0.28 : 0.22);
      const glowMid = mix(p.surface, p.accent, darkSurface ? 0.1 : 0.06);
      return {
        bg: `linear-gradient(98deg, ${glowStart} 0%, ${glowMid} 34%, ${p.surface} 62%)`,
        border: p.line,
        shadow: "0 4px 18px rgba(0, 0, 0, 0.05)",
        ink: p.ink,
        muted: p.muted,
        iconBg: p.surface,
        iconInk: p.ink,
        iconRadius: "12px",
      };
    }
    default: {
      return {
        bg: p.surface,
        border: contrast(p.surface, p.bg) < 1.08 ? p.line : "rgba(0,0,0,0.06)",
        shadow: "0 4px 16px rgba(0, 0, 0, 0.06)",
        ink: p.ink,
        muted: p.muted,
        iconBg: darkSurface
          ? "rgba(255, 255, 255, 0.14)"
          : luminance(p.surface) > 0.94
            ? "#F2F2EE"
            : "#FFFFFF",
        iconInk: p.ink,
        iconRadius: "9999px",
      };
    }
  }
}
