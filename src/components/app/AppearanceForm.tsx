"use client";

import {
  useCallback,
  useMemo,
  useRef,
  useState,
  useTransition,
  type CSSProperties,
  type ReactNode,
} from "react";
import Link from "next/link";
import { saveAppearanceAction } from "@/app/(site)/app/actions/appearance";
import {
  ImageCropModal,
  type CroppedImageResult,
} from "@/components/app/ImageCropModal";
import { LinkIconGlyph } from "@/components/app/LinkIconGlyph";
import { PhonePreview } from "@/components/app/PhonePreview";
import { UnsplashPicker } from "@/components/app/UnsplashPicker";
import {
  Alert,
  Avatar,
  Badge,
  Button,
  DraftNotice,
  Icon,
  InfoTip,
  Switch,
  useToast,
  type IconName,
  ProTag,
  buttonClasses,
  optionClasses,
  cx,
} from "@/components/ui";
import { DoodleOverlay } from "@/components/public-page/parts";
import { bestOn, mix } from "@/lib/color";
import { planInfo, type Plan } from "@/lib/plans";
import { trackGaEvent } from "@/lib/gtm";
import { publicFont } from "@/lib/public-fonts";
import type { PublicPage } from "@/lib/public-page";
import { useLocalDraft } from "@/lib/use-local-draft";
import {
  BG_DOODLES,
  BG_GRADIENTS,
  BG_IMAGE_PRESETS,
  CARD_STYLES,
  CARD_STYLE_KEYS,
  COLOR_PRESETS,
  COVER_STYLES,
  DEFAULT_CARD_STYLE,
  FONTS,
  HEADER_ALIGNS,
  HEADER_DEFAULTS,
  LOGO_SHAPES,
  STYLE_KEYS,
  STYLES,
  type BgDoodleKey,
  type BgGradientKey,
  type BgImagePresetKey,
  type BgType,
  type CardStyleKey,
  type CoverStyleKey,
  type HeaderAlignKey,
  type LogoShapeKey,
  type Palette,
  type StyleKey,
} from "@/lib/styles";
import {
  hasStyleOverrides,
  resolveTheme,
  withoutStyleOverrides,
  type Theme,
} from "@/lib/theme";
import { createClient } from "@/utils/supabase/client";

type AppearanceSection = "cabecalho" | "cards" | "estilo";

/** Each area has its own color, repeated in the section titles inside it. */
const TABS: {
  id: AppearanceSection;
  label: string;
  icon: IconName;
  tile: string;
}[] = [
  { id: "cabecalho", label: "Cabeçalho", icon: "image", tile: "bg-accent" },
  { id: "cards", label: "Cards", icon: "link", tile: "bg-peach" },
  { id: "estilo", label: "Estilo", icon: "palette", tile: "bg-lilac" },
];

function IconTile({ icon, tile }: { icon: IconName; tile: string }) {
  return (
    <span
      aria-hidden
      className={cx(
        "grid size-8 shrink-0 place-items-center rounded-[10px] text-on-accent",
        tile,
      )}
    >
      <Icon name={icon} size={20} />
    </span>
  );
}

/** Title of a section: colored icon, name, help and an optional action. */
function SectionTitle({
  icon,
  tile,
  title,
  tip,
  action,
}: {
  icon: IconName;
  tile: string;
  title: string;
  tip?: string;
  action?: ReactNode;
}) {
  return (
    <div className="relative -my-1.5 flex min-h-11 items-center justify-between gap-2">
      <div className="flex min-w-0 items-center">
        <IconTile icon={icon} tile={tile} />
        <h2 className="ml-2.5 min-w-0 text-body leading-5 font-semibold">
          {title}
        </h2>
        {tip && <InfoTip label={title}>{tip}</InfoTip>}
      </div>
      {action}
    </div>
  );
}

const textLink =
  "inline-flex min-h-11 shrink-0 cursor-pointer items-center text-small font-semibold text-accent-text underline-offset-4 hover:underline";

const MAX_LOGO_PX = 512;
const MAX_COVER_PX = 1280;
const MAX_BG_PX = 1080;
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

/** Real photo that stands for the "Imagem" background. */
const PHOTO_SAMPLE =
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=360&q=70";

/** A small sample of the card look, in the colors of the page. */
function CardStyleOption({
  styleKey,
  palette,
  locked,
  selected,
  onSelect,
}: {
  styleKey: CardStyleKey;
  palette: Palette;
  locked: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  const { label, fill, radius } = CARD_STYLES[styleKey];
  const content = (
    <>
      <span
        aria-hidden
        className="flex h-16 w-full items-center rounded-[6px] px-3"
        style={{ backgroundColor: palette.bg }}
      >
        <span
          className="flex h-9 w-full items-center gap-2 border px-2.5"
          style={{
            // Half of the real radius: the sample is half as tall.
            borderRadius: radius / 2,
            borderColor: fill === "tint" ? "transparent" : palette.line,
            backgroundColor:
              fill === "outline"
                ? "transparent"
                : fill === "tint"
                  ? mix(palette.bg, palette.accent, 0.14)
                  : palette.surface,
          }}
        >
          <span
            className="size-3.5 shrink-0 rounded-full"
            style={{ backgroundColor: palette.accent }}
          />
          <span
            className="h-1.5 w-1/2 rounded-full opacity-70"
            style={{ backgroundColor: palette.ink }}
          />
        </span>
      </span>
      <span className="flex items-center justify-between gap-2 text-small font-semibold">
        {label}
        {locked && <ProTag />}
        {selected && <Icon name="check" size={14} />}
      </span>
    </>
  );
  const box =
    "flex flex-col gap-2 rounded-[12px] p-2 pb-3 text-left no-underline";

  if (locked) {
    return (
      <Link
        href="/app/plano"
        aria-label={`${label} (disponível no plano Pro)`}
        className={optionClasses(false, box)}
      >
        {content}
      </Link>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={optionClasses(selected, box)}
    >
      {content}
    </button>
  );
}

/** One visual choice: a small sample with its name below. */
function SampleOption({
  label,
  selected,
  locked = false,
  onSelect,
  sampleStyle,
  children,
}: {
  label: string;
  selected: boolean;
  /** Pro only: leads to the plans instead of selecting. */
  locked?: boolean;
  onSelect: () => void;
  sampleStyle: CSSProperties;
  children?: ReactNode;
}) {
  const box = optionClasses(
    selected,
    "flex flex-col gap-2 rounded-[12px] p-1.5 pb-2.5 text-center no-underline",
  );
  const content = (
    <>
      <span
        aria-hidden
        className="relative block h-14 w-full overflow-hidden rounded-[7px]"
        style={sampleStyle}
      >
        {children}
      </span>
      <span className="flex flex-1 items-center justify-center gap-1 pb-0.5 text-caption leading-tight font-semibold">
        {label}
        {locked && <ProTag />}
      </span>
    </>
  );
  if (locked) {
    return (
      <Link
        href="/app/plano"
        aria-label={`${label} (disponível no plano Pro)`}
        className={box}
      >
        {content}
      </Link>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={box}
    >
      {content}
    </button>
  );
}

/** A palette as solid bands: background, accent and text. */
function PaletteSample({ colors }: { colors: string[] }) {
  return (
    <span className="flex size-full">
      {colors.map((color, i) => (
        <span
          key={i}
          className={i === 0 ? "flex-[2]" : "flex-1"}
          style={{ backgroundColor: color }}
        />
      ))}
    </span>
  );
}

/** Small circle inside a 44px touch target. */
const dot =
  "grid size-7 place-items-center rounded-full transition-transform duration-(--duration-fast) ease-out group-hover:scale-110";
const dotSelected = "ring-2 ring-ink ring-offset-2 ring-offset-surface";

/** Five ready-made colors, plus one circle for any other color. */
function ColorDots({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const isCustom = !COLOR_PRESETS.some(
    (c) => c.hex.toLowerCase() === value.toLowerCase(),
  );
  const inkOn = (hex: string) => bestOn(hex, ["#FFFFFF", "#000000"]);
  return (
    <div role="group" aria-label={label} className="flex flex-col">
      <span className="flex items-baseline gap-2 text-small font-medium">
        {label}
        <span className="text-caption text-ink-muted uppercase">{value}</span>
      </span>
      <div className="-ml-2 flex">
        {COLOR_PRESETS.map(({ label: name, hex }) => {
          const selected = hex.toLowerCase() === value.toLowerCase();
          return (
            <button
              key={hex}
              type="button"
              aria-label={name}
              aria-pressed={selected}
              title={name}
              onClick={() => onChange(hex)}
              className="group grid size-11 cursor-pointer place-items-center rounded-full"
            >
              <span
                className={`${dot} ${selected ? dotSelected : ""}`}
                style={{ backgroundColor: hex, color: inkOn(hex) }}
              >
                {selected && <Icon name="check" size={14} />}
              </span>
            </button>
          );
        })}
        <label
          title="Outra cor"
          className="group relative grid size-11 cursor-pointer place-items-center rounded-full has-focus-visible:outline-2 has-focus-visible:outline-(--focus)"
        >
          <span
            className={`${dot} ${isCustom ? dotSelected : "border border-line-strong text-ink"}`}
            style={
              isCustom
                ? { backgroundColor: value, color: inkOn(value) }
                : undefined
            }
          >
            <Icon name={isCustom ? "check" : "plus"} size={14} />
          </span>
          <input
            type="color"
            aria-label={`${label}: outra cor`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
      </div>
    </div>
  );
}

/** The page's own cover with one of the finishes. */
function CoverSample({
  styleKey,
  coverUrl,
  palette,
}: {
  styleKey: CoverStyleKey;
  coverUrl: string | null;
  palette: Palette;
}) {
  return (
    <>
      {coverUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={coverUrl} alt="" className="size-full object-cover" />
      )}
      {styleKey === "fade" && (
        <span
          className="absolute inset-x-0 bottom-0 h-3/4"
          style={{
            background: `linear-gradient(to top, ${palette.bg} 10%, transparent)`,
          }}
        />
      )}
      {styleKey === "tint" && (
        <span
          className="absolute inset-0 opacity-40 mix-blend-multiply"
          style={{ backgroundColor: palette.accent }}
        />
      )}
    </>
  );
}

/** Networks shown in the icon color sample. */
const SAMPLE_ICONS = ["si:instagram", "si:whatsapp", "si:youtube"];

/** Logo corners in the 40px sample, in proportion to the public page. */
const LOGO_SAMPLE_RADIUS: Record<LogoShapeKey, number> = {
  rounded: 12,
  circle: 20,
  square: 3,
};

export function AppearanceForm({
  userId,
  pageId,
  initialStyle,
  initialTheme,
  initialShowBranding,
  initialAvatarPath,
  initialAvatarUrl,
  initialCoverPath,
  initialCoverUrl,
  previewBase,
  pageUrl,
  plan,
}: {
  userId: string;
  pageId: string;
  initialStyle: StyleKey;
  initialTheme: Theme;
  initialShowBranding: boolean;
  initialAvatarPath: string;
  initialAvatarUrl: string | null;
  initialCoverPath: string;
  initialCoverUrl: string | null;
  previewBase: PublicPage;
  pageUrl: string;
  plan: Plan;
}) {
  const toast = useToast();
  const limits = planInfo(plan);
  const [activeTab, setActiveTab] = useState<AppearanceSection>("cabecalho");
  const [style, setStyle] = useState<StyleKey>(initialStyle);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [showBranding, setShowBranding] =
    useState<boolean>(initialShowBranding);

  const [avatarPath, setAvatarPath] = useState(initialAvatarPath);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    initialAvatarUrl,
  );
  const [coverPath, setCoverPath] = useState(initialCoverPath);
  const [coverPreview, setCoverPreview] = useState<string | null>(
    initialCoverUrl,
  );

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingBg, setUploadingBg] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [cropState, setCropState] = useState<{
    file: File;
    kind: "logo" | "cover" | "background";
  } | null>(null);
  const [unsplashTarget, setUnsplashTarget] = useState<
    "cover" | "background" | null
  >(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    JSON.stringify({
      style: initialStyle,
      theme: initialTheme,
      showBranding: initialShowBranding,
      avatarPath: initialAvatarPath,
      coverPath: initialCoverPath,
    }),
  );

  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);

  const isDirty = useMemo(
    () =>
      JSON.stringify({
        style,
        theme,
        showBranding,
        avatarPath,
        coverPath,
      }) !== savedSnapshot,
    [style, theme, showBranding, avatarPath, coverPath, savedSnapshot],
  );

  const appearanceDraft = useMemo(
    () => ({
      style,
      theme,
      showBranding,
      avatarPath,
      avatarPreview,
      coverPath,
      coverPreview,
    }),
    [
      style,
      theme,
      showBranding,
      avatarPath,
      avatarPreview,
      coverPath,
      coverPreview,
    ],
  );
  const restoreDraft = useCallback((d: typeof appearanceDraft) => {
    if (d.style) setStyle(d.style);
    if (d.theme && typeof d.theme === "object") setTheme(d.theme);
    if (typeof d.showBranding === "boolean") setShowBranding(d.showBranding);
    if (typeof d.avatarPath === "string") setAvatarPath(d.avatarPath);
    if (d.avatarPreview !== undefined) setAvatarPreview(d.avatarPreview);
    if (typeof d.coverPath === "string") setCoverPath(d.coverPath);
    if (d.coverPreview !== undefined) setCoverPreview(d.coverPreview);
  }, []);
  const {
    clear: clearDraft,
    discard: discardDraft,
    restored: draftRestored,
  } = useLocalDraft(
    `panel-appearance:${previewBase.id}`,
    appearanceDraft,
    restoreDraft,
  );

  function handleUploadMedia(
    e: React.ChangeEvent<HTMLInputElement>,
    kind: "logo" | "cover" | "background",
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    const inputRef =
      kind === "logo"
        ? logoInputRef
        : kind === "cover"
          ? coverInputRef
          : bgInputRef;
    if (!ALLOWED_TYPES.has(file.type)) {
      setUploadError("Envie uma imagem PNG, JPG ou WEBP.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setCropState({ file, kind });
    if (inputRef.current) inputRef.current.value = "";
  }

  async function handleCroppedConfirm(
    kind: "logo" | "cover" | "background",
    result: CroppedImageResult,
  ) {
    const setBusy =
      kind === "logo"
        ? setUploadingLogo
        : kind === "cover"
          ? setUploadingCover
          : setUploadingBg;
    setCropState(null);
    setBusy(true);

    try {
      const { blob, ext, contentType } = result;
      if (blob.size > MAX_UPLOAD_BYTES) {
        setUploadError("A imagem ficou acima de 2 MB.");
        setBusy(false);
        return;
      }
      const path = `${userId}/${pageId}-${kind}-${Date.now()}.${ext}`;
      const supabase = createClient();
      const { error: upErr } = await supabase.storage
        .from("media")
        .upload(path, blob, { contentType, upsert: true });
      if (upErr) {
        setUploadError(
          kind === "logo"
            ? "Não conseguimos enviar o logo agora."
            : kind === "cover"
              ? "Não conseguimos enviar a capa agora."
              : "Não conseguimos enviar a imagem de fundo agora.",
        );
        setBusy(false);
        return;
      }
      const { data } = supabase.storage.from("media").getPublicUrl(path);
      if (kind === "logo") {
        setAvatarPath(path);
        setAvatarPreview(data.publicUrl);
      } else if (kind === "cover") {
        setCoverPath(path);
        setCoverPreview(data.publicUrl);
      } else {
        setTheme((p) => ({
          ...p,
          bgType: "image",
          bgImageUrl: data.publicUrl,
          bgImageColor: "#16181D",
        }));
      }
    } catch {
      setUploadError("Não foi possível processar essa imagem.");
    } finally {
      setBusy(false);
    }
  }

  function resetHeader(
    keys: ("coverStyle" | "logoShape" | "headerAlign")[],
    message: string,
  ) {
    setTheme((prev) => {
      const next = { ...prev };
      for (const key of keys) delete next[key];
      return next;
    });
    toast(message);
  }

  function pickStyle(key: StyleKey) {
    setStyle(key);
    setTheme(withoutStyleOverrides);
  }
  const styleAdjusted = hasStyleOverrides(style, theme);
  const bgType = theme.bgType ?? "solid";
  const customBg = theme.background ?? STYLES[style].palette.bg;
  const solidBg =
    theme.palette === "custom" ? customBg : STYLES[style].palette.bg;
  const customAccent = theme.accent ?? STYLES[style].palette.accent;

  function handleSave() {
    setError(null);
    startSaving(async () => {
      const res = await saveAppearanceAction({
        style,
        theme,
        show_branding: showBranding,
        avatar_path: avatarPath,
        cover_path: coverPath,
      });
      if (res.ok) {
        trackGaEvent("aparencia_salva", {
          estilo: style,
          plano: plan,
        });
        setSavedSnapshot(
          JSON.stringify({
            style,
            theme,
            showBranding,
            avatarPath,
            coverPath,
          }),
        );
        clearDraft();
        toast("Salvo");
      } else {
        setError(res.error);
        toast(res.error);
      }
    });
  }

  /** Only exists while there is something to save. */
  const saveButton = (
    <Button
      variant="success"
      aria-label="Salvar aparência"
      loading={saving}
      disabled={uploadingLogo || uploadingCover || uploadingBg}
      onClick={handleSave}
      className="animate-rise drop-shadow-lg xl:drop-shadow-none"
    >
      {!saving && <Icon name="check" size={18} />}
      {saving ? "Salvando…" : "Salvar"}
    </Button>
  );

  const previewTheme = resolveTheme(style, theme, plan);

  const livePreview: PublicPage = {
    ...previewBase,
    style,
    theme,
    avatarUrl: avatarPreview,
    coverUrl: coverPreview,
    show_branding: limits.removeBranding ? showBranding : true,
  };

  return (
    <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:gap-8">
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <h1 className="font-display text-display-md tracking-[-0.03em]">
          Aparência
        </h1>

        {/* Desktop: the tabs stay on screen; wide ones also get the save button, next to the preview. */}
        <div className="-mt-4 lg:sticky lg:top-0 lg:z-10 lg:flex lg:min-h-15 lg:items-center lg:justify-between lg:gap-6 lg:bg-paper/95 lg:py-2 lg:backdrop-blur-sm">
          <div
            role="tablist"
            aria-label="Áreas de edição da aparência"
            className="relative grid grid-cols-3 border-b border-line lg:max-w-md lg:min-w-0 lg:flex-1"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex min-h-13 cursor-pointer items-center justify-center gap-2 text-small font-semibold transition-colors max-[359px]:flex-col max-[359px]:gap-1 max-[359px]:pb-2 ${
                    active ? "text-ink" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <IconTile icon={tab.icon} tile={tab.tile} />
                  {tab.label}
                </button>
              );
            })}
            {/* The underline slides to the active tab. */}
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-px left-0 h-[3px] w-1/3 rounded-full bg-ink transition-transform duration-300 ease-out motion-reduce:transition-none"
              style={{
                transform: `translateX(${TABS.findIndex((t) => t.id === activeTab) * 100}%)`,
              }}
            />
          </div>
          {isDirty && (
            <div className="hidden shrink-0 xl:block">{saveButton}</div>
          )}
        </div>

        {draftRestored && <DraftNotice onDiscard={discardDraft} />}

        {error && (
          <Alert tone="error" title="Não foi possível salvar">
            {error}
          </Alert>
        )}

        {uploadError && (
          <Alert tone="error" title="Upload de imagem">
            {uploadError}
          </Alert>
        )}

        {/* TAB 1: LOGO & CAPA */}
        {activeTab === "cabecalho" && (
          <div
            id="panel-cabecalho"
            role="tabpanel"
            aria-labelledby="tab-cabecalho"
            className="flex flex-col gap-5"
          >
            {/* Everything about the logo */}
            <section className="flex flex-col gap-5 rounded-[12px] border border-line bg-surface p-5">
              <SectionTitle
                icon="user"
                tile="bg-accent"
                title="Logo ou foto de perfil"
                tip="PNG, JPG ou WEBP. Prefira uma imagem quadrada."
                action={
                  (theme.logoShape || theme.headerAlign) && (
                    <button
                      type="button"
                      aria-label="Restaurar padrão do logo"
                      onClick={() =>
                        resetHeader(
                          ["logoShape", "headerAlign"],
                          "Padrão aplicado ao logo",
                        )
                      }
                      className={textLink}
                    >
                      Restaurar
                    </button>
                  )
                }
              />
              <div className="flex items-center gap-4">
                <Avatar
                  src={avatarPreview}
                  name={previewBase.business_name || previewBase.slug}
                  size={64}
                  square={
                    (theme.logoShape ?? HEADER_DEFAULTS.logoShape) !== "circle"
                  }
                />
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(e) => handleUploadMedia(e, "logo")}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    radius="sm"
                    loading={uploadingLogo}
                    onClick={() => logoInputRef.current?.click()}
                  >
                    {avatarPreview ? "Trocar" : "Escolher"}
                  </Button>
                  {avatarPreview && (
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      radius="sm"
                      onClick={() => {
                        setAvatarPath("");
                        setAvatarPreview(null);
                      }}
                    >
                      Remover
                    </Button>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-small font-semibold">
                  Formato do logo
                </span>
                <div
                  role="group"
                  aria-label="Formato do logo"
                  className="grid max-w-md grid-cols-3 gap-2"
                >
                  {(Object.keys(LOGO_SHAPES) as LogoShapeKey[]).map((k) => (
                    <SampleOption
                      key={k}
                      label={LOGO_SHAPES[k]}
                      selected={previewTheme.logoShape === k}
                      onSelect={() => setTheme((p) => ({ ...p, logoShape: k }))}
                      sampleStyle={{
                        backgroundColor: previewTheme.palette.bg,
                      }}
                    >
                      <span className="grid size-full place-items-center">
                        <span
                          className="block size-10 overflow-hidden"
                          style={{
                            borderRadius: LOGO_SAMPLE_RADIUS[k],
                            backgroundColor: previewTheme.palette.accent,
                          }}
                        >
                          {avatarPreview && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={avatarPreview}
                              alt=""
                              className="size-full object-cover"
                            />
                          )}
                        </span>
                      </span>
                    </SampleOption>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-small font-semibold">
                  Alinhamento do logo e título
                </span>
                <div
                  role="group"
                  aria-label="Alinhamento do cabeçalho"
                  className="grid max-w-md grid-cols-2 gap-2"
                >
                  {(Object.keys(HEADER_ALIGNS) as HeaderAlignKey[]).map((k) => (
                    <SampleOption
                      key={k}
                      label={HEADER_ALIGNS[k]}
                      selected={previewTheme.headerAlign === k}
                      onSelect={() =>
                        setTheme((p) => ({ ...p, headerAlign: k }))
                      }
                      sampleStyle={{ backgroundColor: previewTheme.palette.bg }}
                    >
                      <span
                        className={`flex size-full flex-col justify-center gap-1 px-3 ${k === "center" ? "items-center" : "items-start"}`}
                      >
                        <span
                          className="size-5 rounded-full"
                          style={{
                            backgroundColor: previewTheme.palette.accent,
                          }}
                        />
                        <span
                          className="h-1.5 w-14 rounded-full"
                          style={{ backgroundColor: previewTheme.palette.ink }}
                        />
                        <span
                          className="h-1 w-9 rounded-full opacity-50"
                          style={{ backgroundColor: previewTheme.palette.ink }}
                        />
                      </span>
                    </SampleOption>
                  ))}
                </div>
              </div>
            </section>

            {/* Everything about the cover */}
            <section className="flex flex-col gap-5 rounded-[12px] border border-line bg-surface p-5">
              <SectionTitle
                icon="image"
                tile="bg-accent"
                title="Capa"
                tip="Imagem horizontal (1200×480px). Sem foto, usa a cor de acento."
                action={
                  theme.coverStyle && (
                    <button
                      type="button"
                      aria-label="Restaurar padrão da capa"
                      onClick={() =>
                        resetHeader(["coverStyle"], "Padrão aplicado à capa")
                      }
                      className={textLink}
                    >
                      Restaurar
                    </button>
                  )
                }
              />
              <div className="flex flex-col gap-3">
                <div
                  className="relative aspect-[16/6] w-full max-w-md overflow-hidden rounded-[8px] border border-line"
                  style={{
                    backgroundColor:
                      theme.accent ?? STYLES[style].palette.accent,
                  }}
                >
                  {coverPreview ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={coverPreview}
                        alt="Prévia da capa"
                        className="size-full object-cover"
                      />
                      <button
                        type="button"
                        aria-label="Remover imagem de capa"
                        onClick={() => {
                          setCoverPath("");
                          setCoverPreview(null);
                        }}
                        className={buttonClasses({
                          variant: "danger",
                          iconOnly: true,
                          className: "absolute top-2 right-2",
                        })}
                      >
                        <Icon name="trash" size={15} />
                      </button>
                    </>
                  ) : (
                    <div className="grid size-full place-items-center">
                      <span className="rounded-pill bg-surface/85 px-3 py-1 text-caption font-semibold text-ink shadow-xs">
                        Cor de acento do tema
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(e) => handleUploadMedia(e, "cover")}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    radius="sm"
                    loading={uploadingCover}
                    onClick={() => coverInputRef.current?.click()}
                  >
                    {coverPreview ? "Trocar" : "Escolher"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    radius="sm"
                    onClick={() => setUnsplashTarget("cover")}
                  >
                    Pesquisar na web
                  </Button>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-small font-semibold">
                  Acabamento da capa
                </span>
                <div
                  role="group"
                  aria-label="Acabamento da capa"
                  className="grid max-w-md grid-cols-3 gap-2"
                >
                  {(Object.keys(COVER_STYLES) as CoverStyleKey[]).map((k) => (
                    <SampleOption
                      key={k}
                      label={COVER_STYLES[k]}
                      selected={previewTheme.coverStyle === k}
                      onSelect={() =>
                        setTheme((p) => ({ ...p, coverStyle: k }))
                      }
                      sampleStyle={{
                        backgroundColor: previewTheme.palette.accent,
                      }}
                    >
                      <CoverSample
                        styleKey={k}
                        coverUrl={coverPreview}
                        palette={previewTheme.palette}
                      />
                    </SampleOption>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: CARDS DOS LINKS */}
        {activeTab === "cards" && (
          <div
            id="panel-cards"
            role="tabpanel"
            aria-labelledby="tab-cards"
            className="flex flex-col gap-5"
          >
            {/* Cor dos ícones (todos os planos) */}
            <section className="flex flex-col gap-3 rounded-[12px] border border-line bg-surface p-5">
              <SectionTitle
                icon="sparkle"
                tile="bg-peach"
                title="Ícones dos cards"
                tip="Escolha entre exibir a cor oficial de cada rede social ou seguir a paleta do estilo."
              />
              <div
                role="group"
                aria-label="Cor dos ícones"
                className="grid max-w-md grid-cols-2 gap-2"
              >
                {(
                  [
                    ["brand", "Cor oficial"],
                    ["style", "Cor do estilo"],
                  ] as const
                ).map(([value, label]) => (
                  <SampleOption
                    key={value}
                    label={label}
                    selected={previewTheme.iconColor === value}
                    onSelect={() =>
                      setTheme((prev) => ({ ...prev, iconColor: value }))
                    }
                    sampleStyle={{ backgroundColor: previewTheme.palette.bg }}
                  >
                    <span className="flex size-full items-center justify-center gap-1.5">
                      {SAMPLE_ICONS.map((icon) => (
                        <span
                          key={icon}
                          className="grid size-8 place-items-center rounded-[8px]"
                          style={{
                            backgroundColor:
                              previewTheme.vars["--card-icon-bg"],
                            color: previewTheme.vars["--card-icon-ink"],
                          }}
                        >
                          <LinkIconGlyph
                            iconRef={icon}
                            size={16}
                            monochrome={value === "style"}
                          />
                        </span>
                      ))}
                    </span>
                  </SampleOption>
                ))}
              </div>
            </section>

            {/* Estilos prontos dos cards */}
            <section className="flex flex-col gap-4 rounded-[12px] border border-line bg-surface p-5">
              <SectionTitle
                icon="link"
                tile="bg-peach"
                title="Estilo dos cards"
                tip="Escolha o formato dos botões da sua página."
                action={
                  !limits.customTheme && (
                    <Link
                      href="/app/plano"
                      className={buttonClasses({ size: "sm" })}
                    >
                      Mais no Pro
                    </Link>
                  )
                }
              />
              <div
                role="group"
                aria-label="Estilo dos cards"
                className="grid grid-cols-2 gap-3 sm:grid-cols-3"
              >
                {CARD_STYLE_KEYS.map((key) => (
                  <CardStyleOption
                    key={key}
                    styleKey={key}
                    palette={previewTheme.palette}
                    locked={!limits.customTheme && key !== DEFAULT_CARD_STYLE}
                    selected={previewTheme.cardStyle === key}
                    onSelect={() => setTheme((p) => ({ ...p, cardStyle: key }))}
                  />
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: ESTILO & FUNDO */}
        {activeTab === "estilo" && (
          <div
            id="panel-estilo"
            role="tabpanel"
            aria-labelledby="tab-estilo"
            className="flex flex-col gap-5"
          >
            {/* 8 Styles */}
            <section className="flex flex-col gap-3 rounded-[12px] border border-line bg-surface p-5">
              <SectionTitle
                icon="palette"
                tile="bg-lilac"
                title="Estilos prontos"
              />
              <p className="text-caption text-ink-muted">
                {styleAdjusted
                  ? `${STYLES[style].label} com ajustes seus. Toque em um estilo para aplicá-lo por inteiro.`
                  : "Cada estilo troca a fonte, as cores e o fundo da página."}
              </p>
              <div
                role="radiogroup"
                aria-label="Estilos disponíveis"
                className="grid grid-cols-2 gap-3 sm:grid-cols-4"
              >
                {STYLE_KEYS.map((key) => {
                  const def = STYLES[key];
                  const font = publicFont(def.font);
                  const selected = style === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => pickStyle(key)}
                      className={optionClasses(
                        selected,
                        cx(
                          "flex min-h-[112px] flex-col justify-between rounded-[12px] p-3 pb-4 text-left",
                          selected &&
                            "ring-2 ring-positive ring-offset-2 ring-offset-surface",
                        ),
                      )}
                      style={{
                        backgroundColor: def.palette.bg,
                        color: def.palette.ink,
                      }}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span
                          className={`${font.className} truncate text-[15px] font-bold`}
                          style={{ fontFamily: font.family }}
                        >
                          {def.label}
                        </span>
                        {selected && (
                          <span className="grid size-5 shrink-0 place-items-center rounded-pill bg-positive text-surface">
                            <Icon name="check" size={12} />
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col gap-1">
                        <span
                          className="h-4 rounded-sm"
                          style={{ backgroundColor: def.palette.accent }}
                        />
                        <span
                          className="h-3 rounded-sm border"
                          style={{
                            backgroundColor: def.palette.surface,
                            borderColor: def.palette.line,
                          }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Font, Colors & Background */}
            <section className="flex flex-col gap-6 rounded-[12px] border border-line bg-surface p-5">
              <SectionTitle
                icon="edit"
                tile="bg-lilac"
                title="Fonte, cores e fundo"
                tip="Ajuste o estilo escolhido. As amostras usam as cores da sua página."
              />

              <div className="flex flex-col gap-2">
                <span className="text-small font-semibold">Fonte</span>
                <div
                  role="group"
                  aria-label="Fonte"
                  className="grid max-w-md grid-cols-3 gap-2"
                >
                  {FONTS.map((f) => {
                    const font = publicFont(f);
                    return (
                      <SampleOption
                        key={f}
                        label={f}
                        selected={previewTheme.font === f}
                        onSelect={() => setTheme((p) => ({ ...p, font: f }))}
                        sampleStyle={{
                          backgroundColor: previewTheme.palette.bg,
                          color: previewTheme.palette.ink,
                        }}
                      >
                        <span
                          className={`${font.className} grid size-full place-items-center text-[32px] leading-none font-bold tracking-[-0.03em]`}
                          style={{ fontFamily: font.family }}
                        >
                          Aa
                        </span>
                      </SampleOption>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-small font-semibold">Cores</span>
                <div
                  role="group"
                  aria-label="Paleta"
                  className="grid max-w-md grid-cols-2 gap-2"
                >
                  <SampleOption
                    label="Do estilo"
                    selected={theme.palette !== "custom"}
                    onSelect={() =>
                      setTheme((p) => ({ ...p, palette: "style" }))
                    }
                    sampleStyle={{}}
                  >
                    <PaletteSample
                      colors={[
                        STYLES[style].palette.bg,
                        STYLES[style].palette.accent,
                        STYLES[style].palette.ink,
                      ]}
                    />
                  </SampleOption>
                  <SampleOption
                    label="Personalizada"
                    selected={theme.palette === "custom"}
                    onSelect={() =>
                      setTheme((p) => ({
                        ...p,
                        palette: "custom",
                        background: customBg,
                        accent: customAccent,
                      }))
                    }
                    sampleStyle={{}}
                  >
                    <PaletteSample
                      colors={[
                        customBg,
                        customAccent,
                        bestOn(customBg, ["#151515", "#F4F4F5"]),
                      ]}
                    />
                  </SampleOption>
                </div>
                {theme.palette === "custom" && (
                  <div className="mt-2 flex flex-wrap gap-x-8 gap-y-3">
                    {bgType !== "gradient" && bgType !== "image" && (
                      <ColorDots
                        label="Fundo"
                        value={customBg}
                        onChange={(background) =>
                          setTheme((p) => ({ ...p, background }))
                        }
                      />
                    )}
                    <ColorDots
                      label="Acento"
                      value={customAccent}
                      onChange={(accent) => setTheme((p) => ({ ...p, accent }))}
                    />
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex min-h-11 items-center justify-between gap-2">
                  <span className="text-small font-semibold">
                    Tipo de fundo
                  </span>
                  {!limits.customTheme && (
                    <Link
                      href="/app/plano"
                      className={buttonClasses({ size: "sm" })}
                    >
                      Mais fundos no Pro
                    </Link>
                  )}
                </div>
                <div
                  role="group"
                  aria-label="Tipo de fundo"
                  className="grid max-w-md grid-cols-2 gap-2 sm:grid-cols-4"
                >
                  {(
                    [
                      {
                        value: "solid",
                        label: "Cor sólida",
                        background: solidBg,
                      },
                      {
                        value: "gradient",
                        label: "Gradiente",
                        background:
                          BG_GRADIENTS[theme.bgGradient ?? "aurora"].css,
                      },
                      {
                        value: "doodles",
                        label: "Ilustrações",
                        background: solidBg,
                      },
                      {
                        value: "image",
                        label: "Imagem",
                        background: `url("${theme.bgImageUrl ?? PHOTO_SAMPLE}") center / cover`,
                      },
                    ] as {
                      value: BgType;
                      label: string;
                      background: string;
                    }[]
                  ).map((opt) => (
                    <SampleOption
                      key={opt.value}
                      label={opt.label}
                      selected={previewTheme.bgType === opt.value}
                      locked={
                        !limits.customTheme &&
                        (opt.value === "doodles" || opt.value === "image")
                      }
                      onSelect={() =>
                        setTheme((p) => ({ ...p, bgType: opt.value }))
                      }
                      sampleStyle={{
                        background: opt.background,
                        color: bestOn(solidBg, ["#151515", "#F4F4F5"]),
                        boxShadow: "inset 0 0 0 1px var(--line)",
                      }}
                    >
                      {opt.value === "doodles" && (
                        <DoodleOverlay
                          doodle={theme.bgDoodle ?? "organic"}
                          preview
                          className="text-current! opacity-70"
                        />
                      )}
                    </SampleOption>
                  ))}
                </div>

                {bgType === "gradient" && (
                  <div
                    role="group"
                    aria-label="Gradiente"
                    className="grid max-w-md grid-cols-3 gap-2"
                  >
                    {(Object.keys(BG_GRADIENTS) as BgGradientKey[]).map(
                      (gk) => (
                        <SampleOption
                          key={gk}
                          label={BG_GRADIENTS[gk].label}
                          selected={previewTheme.bgGradient === gk}
                          onSelect={() =>
                            setTheme((p) => ({ ...p, bgGradient: gk }))
                          }
                          sampleStyle={{ background: BG_GRADIENTS[gk].css }}
                        />
                      ),
                    )}
                  </div>
                )}

                {limits.customTheme && bgType === "doodles" && (
                  <div
                    role="group"
                    aria-label="Ilustração"
                    className="grid max-w-md grid-cols-2 gap-2 sm:grid-cols-4"
                  >
                    {(Object.keys(BG_DOODLES) as BgDoodleKey[]).map((dk) => (
                      <SampleOption
                        key={dk}
                        label={BG_DOODLES[dk].label}
                        selected={previewTheme.bgDoodle === dk}
                        onSelect={() =>
                          setTheme((p) => ({ ...p, bgDoodle: dk }))
                        }
                        sampleStyle={{
                          backgroundColor: previewTheme.palette.bg,
                          color: previewTheme.palette.ink,
                        }}
                      >
                        <DoodleOverlay
                          doodle={dk}
                          preview
                          className="text-current! opacity-50"
                        />
                      </SampleOption>
                    ))}
                  </div>
                )}

                {limits.customTheme && theme.bgType === "image" && (
                  <div className="mt-1 flex flex-col gap-3">
                    <div
                      role="group"
                      aria-label="Imagem de fundo"
                      className="grid max-w-md grid-cols-2 gap-2 sm:grid-cols-4"
                    >
                      {(
                        Object.keys(BG_IMAGE_PRESETS) as BgImagePresetKey[]
                      ).map((ik) => (
                        <SampleOption
                          key={ik}
                          label={BG_IMAGE_PRESETS[ik].label}
                          selected={
                            !theme.bgImageUrl && previewTheme.bgImage === ik
                          }
                          onSelect={() =>
                            setTheme((p) => {
                              const next = { ...p, bgImage: ik };
                              delete next.bgImageUrl;
                              delete next.bgImageColor;
                              return next;
                            })
                          }
                          sampleStyle={{ background: BG_IMAGE_PRESETS[ik].css }}
                        />
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-line bg-paper p-3">
                      <div className="flex items-center gap-3">
                        {theme.bgImageUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={theme.bgImageUrl}
                            alt="Fundo da página"
                            className="h-10 w-16 rounded border border-line object-cover"
                          />
                        )}
                        <div className="flex flex-col">
                          <span className="text-small font-semibold">
                            {theme.bgImageUrl
                              ? "Imagem de fundo personalizada"
                              : "Envie sua própria foto ou pesquise na web"}
                          </span>
                          <span className="text-caption text-ink-muted">
                            Upload com recorte ou fotos gratuitas da web.
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <input
                          ref={bgInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="sr-only"
                          onChange={(e) => handleUploadMedia(e, "background")}
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          loading={uploadingBg}
                          onClick={() => bgInputRef.current?.click()}
                        >
                          {uploadingBg ? "Enviando…" : "Enviar arquivo"}
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => setUnsplashTarget("background")}
                        >
                          Pesquisar na web
                        </Button>
                        {theme.bgImageUrl && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setTheme((p) => {
                                const next = { ...p };
                                delete next.bgImageUrl;
                                delete next.bgImageColor;
                                return next;
                              })
                            }
                          >
                            Remover
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Rodapé / Branding */}
            <section className="flex flex-col gap-4 rounded-[12px] border border-line bg-surface p-5">
              <SectionTitle
                icon="heart"
                tile="bg-lilac"
                title="Rodapé “Feito com linkmural”"
              />
              <div
                aria-hidden
                className="grid h-24 place-items-center rounded-[8px] border border-line"
                style={{
                  background: previewTheme.bgCss,
                  color: previewTheme.palette.muted,
                }}
              >
                <span
                  className={`text-[20px] font-medium tracking-[-0.02em] transition-opacity duration-(--duration-base) ${livePreview.show_branding ? "" : "line-through opacity-40"}`}
                  style={{ fontFamily: publicFont(previewTheme.font).family }}
                >
                  Feito com{" "}
                  <span
                    className="font-bold"
                    style={{ color: previewTheme.palette.ink }}
                  >
                    linkmural
                  </span>
                </span>
              </div>
              {limits.removeBranding ? (
                <Switch
                  label="Mostrar “Feito com linkmural” no rodapé"
                  checked={showBranding}
                  onChange={(e) => setShowBranding(e.target.checked)}
                />
              ) : (
                <Link
                  href="/app/plano"
                  className="-my-2 flex min-h-11 items-center justify-between gap-4 text-ink no-underline"
                >
                  <span className="text-caption font-medium">
                    Remova a assinatura do Linkmural no plano Pro.
                  </span>
                  <Badge variant="pro">
                    <Icon name="lock" size={12} />
                    Pro
                  </Badge>
                </Link>
              )}
            </section>
          </div>
        )}
      </div>

      <PhonePreview
        page={livePreview}
        pageUrl={pageUrl}
        unsaved={isDirty}
        action={isDirty && saveButton}
      />

      <UnsplashPicker
        open={unsplashTarget !== null}
        onClose={() => setUnsplashTarget(null)}
        orientation={unsplashTarget === "background" ? "portrait" : "landscape"}
        title={
          unsplashTarget === "background"
            ? "Escolher fundo da página"
            : "Escolher imagem de capa"
        }
        onSelect={(photo) => {
          if (unsplashTarget === "cover") {
            setCoverPath(photo.regularUrl);
            setCoverPreview(photo.regularUrl);
          } else if (unsplashTarget === "background") {
            setTheme((p) => ({
              ...p,
              bgType: "image",
              bgImageUrl: photo.regularUrl,
              bgImageColor: photo.color,
            }));
          }
        }}
      />
      <ImageCropModal
        file={cropState?.file ?? null}
        onClose={() => setCropState(null)}
        aspectRatio={
          cropState?.kind === "cover"
            ? 2.5
            : cropState?.kind === "background"
              ? 9 / 16
              : 1
        }
        maxWidth={
          cropState?.kind === "cover"
            ? MAX_COVER_PX
            : cropState?.kind === "background"
              ? MAX_BG_PX
              : MAX_LOGO_PX
        }
        title={
          cropState?.kind === "cover"
            ? "Recortar imagem de capa"
            : cropState?.kind === "background"
              ? "Recortar imagem de fundo"
              : "Recortar logo ou foto de perfil"
        }
        onConfirm={(res) => {
          if (cropState) {
            return handleCroppedConfirm(cropState.kind, res);
          }
        }}
      />
    </div>
  );
}
