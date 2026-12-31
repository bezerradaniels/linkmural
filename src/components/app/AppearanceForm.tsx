"use client";

import { useCallback, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { saveAppearanceAction } from "@/app/(site)/app/actions/appearance";
import {
  ImageCropModal,
  type CroppedImageResult,
} from "@/components/app/ImageCropModal";
import { PhonePreview } from "@/components/app/PhonePreview";
import { UnsplashPicker } from "@/components/app/UnsplashPicker";
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Dialog,
  DraftNotice,
  Icon,
  Segmented,
  Switch,
  useToast,
} from "@/components/ui";
import { mix } from "@/lib/color";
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
  type FontName,
  type HeaderAlignKey,
  type LogoShapeKey,
  type Palette,
  type StyleKey,
} from "@/lib/styles";
import { resolveTheme, type Theme } from "@/lib/theme";
import { createClient } from "@/utils/supabase/client";

type AppearanceSection = "cabecalho" | "cards" | "estilo";

const MAX_LOGO_PX = 512;
const MAX_COVER_PX = 1280;
const MAX_BG_PX = 1080;
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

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
        {locked && <Icon name="lock" size={12} />}
        {selected && <Icon name="check" size={14} />}
      </span>
    </>
  );
  const box =
    "flex cursor-pointer flex-col gap-2 rounded-[8px] border-2 p-2 text-left transition-[transform,border-color] active:scale-[0.98]";

  if (locked) {
    return (
      <Link
        href="/app/plano"
        aria-label={`${label} (disponível no plano Pro)`}
        className={`${box} border-line text-ink-muted no-underline hover:border-ink-muted`}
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
      className={`${box} text-ink ${selected ? "border-ink" : "border-line hover:border-ink-muted"}`}
    >
      {content}
    </button>
  );
}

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
  const [previewOpen, setPreviewOpen] = useState(false);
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

  function resetHeader() {
    setTheme((prev) => {
      const next = { ...prev };
      delete next.coverStyle;
      delete next.logoShape;
      delete next.headerAlign;
      return next;
    });
    toast("Padrão aplicado ao cabeçalho");
  }

  const hasHeaderOverrides = Boolean(
    theme.coverStyle || theme.logoShape || theme.headerAlign,
  );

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
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-display-md tracking-[-0.03em]">
              Aparência
            </h1>
            <p className="text-small text-ink-muted">
              Personalize o cabeçalho (logo e capa), os cards de links e o fundo
              da sua página.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border border-line-strong bg-surface px-3 text-[13px] font-semibold text-ink transition-colors hover:border-ink xl:hidden"
            >
              <Icon name="eye" size={15} />
              Ver prévia
            </button>
            <button
              type="button"
              disabled={
                saving || uploadingLogo || uploadingCover || uploadingBg
              }
              onClick={handleSave}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-sm bg-positive px-3.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-positive/90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 dark:bg-[#1e7a43] dark:hover:bg-[#196839]"
            >
              <Icon name="check" size={15} />
              {saving ? "Salvando…" : "Salvar aparência"}
              {isDirty && !saving && (
                <span
                  aria-hidden
                  title="Alterações não salvas"
                  className="size-1.5 rounded-full bg-white/95"
                />
              )}
            </button>
          </div>
        </div>

        {draftRestored && <DraftNotice onDiscard={discardDraft} />}

        {error && (
          <Alert tone="error" title="Não foi possível salvar">
            {error}
          </Alert>
        )}

        {/* Section Tabs: Logo & Capa | Cards dos Links | Estilo & Fundo */}
        <div
          role="tablist"
          aria-label="Áreas de edição da aparência"
          className="grid grid-cols-3 gap-1.5 rounded-[12px] border border-line bg-surface p-1"
        >
          {(
            [
              {
                id: "cabecalho",
                label: "Logo & Capa",
                sub: "Logo, capa e alinhamento",
              },
              {
                id: "cards",
                label: "Cards dos Links",
                sub: "Ícones e formato",
              },
              {
                id: "estilo",
                label: "Estilo & Fundo",
                sub: "Cores, fonte e fundo",
              },
            ] as { id: AppearanceSection; label: string; sub: string }[]
          ).map((tab) => {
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
                className={`flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-[8px] px-3 py-1.5 text-center transition-colors ${
                  active
                    ? "bg-ink text-paper shadow-xs"
                    : "bg-transparent text-ink hover:bg-paper"
                }`}
              >
                <span className="text-small font-semibold">{tab.label}</span>
                <span
                  className={`hidden text-[11px] sm:inline ${
                    active ? "text-paper/75" : "text-ink-muted"
                  }`}
                >
                  {tab.sub}
                </span>
              </button>
            );
          })}
        </div>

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
            {/* Upload de Logo e Capa */}
            <section className="flex flex-col gap-5 rounded-[12px] border border-line bg-surface p-5">
              <div>
                <h2 className="text-small font-semibold">
                  Imagens de Logo e Capa
                </h2>
                <p className="text-caption text-ink-muted">
                  Sua capa aparece no topo da página com o logo em destaque.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {/* Logo Box */}
                <div className="flex flex-col justify-between gap-3 rounded-[8px] border border-line bg-paper p-4">
                  <div className="flex items-center gap-3.5">
                    <Avatar
                      src={avatarPreview}
                      name={previewBase.business_name || previewBase.slug}
                      size={64}
                      square={
                        (theme.logoShape ?? HEADER_DEFAULTS.logoShape) !==
                        "circle"
                      }
                    />
                    <div className="flex min-w-0 flex-col">
                      <span className="text-small font-semibold">
                        Logo / Foto de perfil
                      </span>
                      <span className="text-caption text-ink-muted">
                        PNG, JPG ou WEBP (quadrada recomendada).
                      </span>
                    </div>
                  </div>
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
                      variant="ghost"
                      size="sm"
                      radius="sm"
                      className="min-h-9! border-0 bg-line/60! px-3 text-caption hover:bg-line!"
                      loading={uploadingLogo}
                      onClick={() => logoInputRef.current?.click()}
                    >
                      {avatarPreview ? "Trocar" : "Escolher"}
                    </Button>
                    {avatarPreview && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        radius="sm"
                        className="min-h-9! px-3 text-caption text-negative hover:bg-negative/10!"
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

                {/* Cover Box */}
                <div className="flex flex-col gap-3 rounded-[8px] border border-line bg-paper p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-col">
                      <span className="text-small font-semibold">
                        Imagem de Capa
                      </span>
                      <span className="text-caption text-ink-muted">
                        Horizontal (1200×480px). Sem foto, usa a cor de acento.
                      </span>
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
                        variant="ghost"
                        size="sm"
                        radius="sm"
                        className="min-h-9! border-0 bg-line/60! px-3 text-caption hover:bg-line!"
                        loading={uploadingCover}
                        onClick={() => coverInputRef.current?.click()}
                      >
                        {coverPreview ? "Trocar" : "Escolher"}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        radius="sm"
                        className="min-h-9! border-0 bg-line/60! px-3 text-caption hover:bg-line!"
                        onClick={() => setUnsplashTarget("cover")}
                      >
                        Pesquisar na web
                      </Button>
                    </div>
                  </div>

                  <div
                    className="relative aspect-[16/6] w-full overflow-hidden rounded-[8px] border border-line"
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
                          className="absolute top-2 right-2 grid size-9 cursor-pointer place-items-center rounded-full bg-negative text-on-negative shadow-sm transition-transform hover:scale-105 active:scale-95"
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
                </div>
              </div>
            </section>

            {/* Customização visual do Logo & Capa */}
            <section className="flex flex-col gap-4 rounded-[12px] border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-small font-semibold">
                    Formato do cabeçalho
                  </h2>
                  <p className="text-caption text-ink-muted">
                    Ajuste o posicionamento, formato do logo e estilo da capa.
                  </p>
                </div>
                {hasHeaderOverrides && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={resetHeader}
                  >
                    Restaurar padrão
                  </Button>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-small font-semibold">
                  Alinhamento do logo e título
                </span>
                <Segmented<HeaderAlignKey>
                  label="Alinhamento do cabeçalho"
                  value={theme.headerAlign ?? HEADER_DEFAULTS.headerAlign}
                  onChange={(headerAlign) =>
                    setTheme((p) => ({ ...p, headerAlign }))
                  }
                  options={(Object.keys(HEADER_ALIGNS) as HeaderAlignKey[]).map(
                    (k) => ({
                      value: k,
                      label: HEADER_ALIGNS[k],
                    }),
                  )}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <span className="text-small font-semibold">
                    Formato do logo
                  </span>
                  <Segmented<LogoShapeKey>
                    label="Formato do logo"
                    value={theme.logoShape ?? HEADER_DEFAULTS.logoShape}
                    onChange={(logoShape) =>
                      setTheme((p) => ({ ...p, logoShape }))
                    }
                    options={(Object.keys(LOGO_SHAPES) as LogoShapeKey[]).map(
                      (k) => ({
                        value: k,
                        label: LOGO_SHAPES[k],
                      }),
                    )}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-small font-semibold">
                    Acabamento da capa
                  </span>
                  <Segmented<CoverStyleKey>
                    label="Acabamento da capa"
                    value={theme.coverStyle ?? HEADER_DEFAULTS.coverStyle}
                    onChange={(coverStyle) =>
                      setTheme((p) => ({ ...p, coverStyle }))
                    }
                    options={(Object.keys(COVER_STYLES) as CoverStyleKey[]).map(
                      (k) => ({
                        value: k,
                        label: COVER_STYLES[k],
                      }),
                    )}
                  />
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
              <div>
                <h2 className="text-small font-semibold">Ícones dos cards</h2>
                <p className="text-caption text-ink-muted">
                  Escolha entre exibir a cor oficial de cada rede social ou
                  seguir a paleta do estilo.
                </p>
              </div>
              <Segmented<"brand" | "style">
                label="Cor dos ícones"
                value={theme.iconColor ?? "brand"}
                onChange={(iconColor) =>
                  setTheme((prev) => ({ ...prev, iconColor }))
                }
                options={[
                  { value: "brand", label: "Cor oficial" },
                  { value: "style", label: "Cor do estilo" },
                ]}
              />
            </section>

            {/* Estilos prontos dos cards */}
            <section className="flex flex-col gap-4 rounded-[12px] border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-small font-semibold">Estilo dos cards</h2>
                  <p className="text-caption text-ink-muted">
                    Escolha o formato dos botões da sua página.
                  </p>
                </div>
                {!limits.customTheme && (
                  <Link
                    href="/app/plano"
                    className="inline-flex min-h-11 items-center text-caption font-medium text-ink-muted underline underline-offset-2 hover:text-ink"
                  >
                    Mais estilos no Pro
                  </Link>
                )}
              </div>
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
              <h2 className="text-small font-semibold">Estilos prontos</h2>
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
                      onClick={() => setStyle(key)}
                      className={`flex min-h-[108px] cursor-pointer flex-col justify-between rounded-[8px] border-2 p-3 text-left transition-[transform,border-color] active:scale-[0.98] ${
                        selected
                          ? "border-ink ring-2 ring-accent ring-offset-2 ring-offset-surface"
                          : "border-line hover:border-ink-muted"
                      }`}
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
                          <span className="grid size-5 shrink-0 place-items-center rounded-pill bg-ink text-accent">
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
            <section className="flex flex-col gap-4 rounded-[12px] border border-line bg-surface p-5">
              <div>
                <h2 className="text-small font-semibold">
                  Fonte, cores e fundo
                </h2>
                <p className="text-caption text-ink-muted">
                  Personalize a tipografia, paleta de cores e o preset de fundo
                  da página.
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="custom-font"
                  className="text-small font-semibold"
                >
                  Fonte
                </label>
                <select
                  id="custom-font"
                  value={theme.font ?? STYLES[style].font}
                  onChange={(e) =>
                    setTheme((p) => ({
                      ...p,
                      font: e.target.value as FontName,
                    }))
                  }
                  className="h-11 rounded-md border border-line-strong bg-surface px-3 text-small"
                >
                  {FONTS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-small font-semibold">Cores</span>
                <Segmented<"style" | "custom">
                  label="Paleta"
                  value={theme.palette ?? "style"}
                  onChange={(palette) =>
                    setTheme((p) => ({
                      ...p,
                      palette,
                      background: p.background ?? STYLES[style].palette.bg,
                      accent: p.accent ?? STYLES[style].palette.accent,
                    }))
                  }
                  options={[
                    { value: "style", label: "Do estilo" },
                    { value: "custom", label: "Personalizada" },
                  ]}
                />
                {theme.palette === "custom" && (
                  <div className="mt-1 flex flex-wrap gap-4">
                    {(theme.bgType ?? "solid") !== "gradient" &&
                      (theme.bgType ?? "solid") !== "image" && (
                        <label className="flex items-center gap-2 text-small">
                          <span>Fundo</span>
                          <input
                            type="color"
                            value={theme.background ?? STYLES[style].palette.bg}
                            onChange={(e) =>
                              setTheme((p) => ({
                                ...p,
                                background: e.target.value,
                              }))
                            }
                            className="size-10 cursor-pointer rounded border border-line"
                          />
                        </label>
                      )}
                    <label className="flex items-center gap-2 text-small">
                      <span>Acento</span>
                      <input
                        type="color"
                        value={theme.accent ?? STYLES[style].palette.accent}
                        onChange={(e) =>
                          setTheme((p) => ({ ...p, accent: e.target.value }))
                        }
                        className="size-10 cursor-pointer rounded border border-line"
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-small font-semibold">
                    Tipo de fundo
                  </span>
                  {!limits.customTheme && (
                    <Link
                      href="/app/plano"
                      className="text-caption font-medium text-ink-muted underline underline-offset-2 hover:text-ink"
                    >
                      Ilustrações e Imagem no Pro
                    </Link>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(
                    [
                      { value: "solid", label: "Cor sólida", pro: false },
                      { value: "gradient", label: "Gradiente", pro: false },
                      { value: "doodles", label: "Ilustrações", pro: true },
                      { value: "image", label: "Imagem", pro: true },
                    ] as { value: BgType; label: string; pro: boolean }[]
                  ).map((opt) => {
                    const locked = opt.pro && !limits.customTheme;
                    const active = (theme.bgType ?? "solid") === opt.value;
                    if (locked) {
                      return (
                        <Link
                          key={opt.value}
                          href="/app/plano"
                          aria-label={`${opt.label} (disponível no plano Pro)`}
                          title="Disponível no plano Pro"
                          className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border border-line bg-paper px-3 text-small font-medium text-ink-muted no-underline transition-colors hover:border-ink-muted hover:text-ink"
                        >
                          <span>{opt.label}</span>
                          <Icon name="lock" size={12} />
                        </Link>
                      );
                    }
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setTheme((p) => ({ ...p, bgType: opt.value }))
                        }
                        className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border px-3 text-small font-medium transition-colors ${
                          active
                            ? "border-ink bg-ink text-paper"
                            : "border-line bg-surface text-ink hover:border-ink-muted"
                        }`}
                      >
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>

                {(theme.bgType ?? "solid") === "gradient" && (
                  <div className="mt-1 grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {(Object.keys(BG_GRADIENTS) as BgGradientKey[]).map(
                      (gk) => {
                        const g = BG_GRADIENTS[gk];
                        const selected = (theme.bgGradient ?? "aurora") === gk;
                        return (
                          <button
                            key={gk}
                            type="button"
                            onClick={() =>
                              setTheme((p) => ({ ...p, bgGradient: gk }))
                            }
                            className={`flex h-14 cursor-pointer flex-col justify-end rounded-[8px] border-2 p-1.5 text-left transition-transform active:scale-[0.98] ${
                              selected
                                ? "border-ink ring-2 ring-accent ring-offset-1"
                                : "border-line"
                            }`}
                            style={{ background: g.css }}
                          >
                            <span className="truncate rounded bg-surface/85 px-1.5 py-0.5 text-[10px] font-semibold text-ink">
                              {g.label}
                            </span>
                          </button>
                        );
                      },
                    )}
                  </div>
                )}

                {limits.customTheme && theme.bgType === "doodles" && (
                  <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(Object.keys(BG_DOODLES) as BgDoodleKey[]).map((dk) => {
                      const selected = (theme.bgDoodle ?? "dots") === dk;
                      return (
                        <button
                          key={dk}
                          type="button"
                          onClick={() =>
                            setTheme((p) => ({ ...p, bgDoodle: dk }))
                          }
                          className={`min-h-11 cursor-pointer rounded-[8px] border px-3 text-small font-medium ${
                            selected
                              ? "border-ink bg-accent-soft font-semibold text-ink"
                              : "border-line bg-paper text-ink-muted hover:text-ink"
                          }`}
                        >
                          {BG_DOODLES[dk].label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {limits.customTheme && theme.bgType === "image" && (
                  <div className="mt-1 flex flex-col gap-3">
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {(
                        Object.keys(BG_IMAGE_PRESETS) as BgImagePresetKey[]
                      ).map((ik) => {
                        const img = BG_IMAGE_PRESETS[ik];
                        const selected =
                          !theme.bgImageUrl &&
                          (theme.bgImage ?? "mesh-lime") === ik;
                        return (
                          <button
                            key={ik}
                            type="button"
                            onClick={() =>
                              setTheme((p) => {
                                const next = { ...p, bgImage: ik };
                                delete next.bgImageUrl;
                                delete next.bgImageColor;
                                return next;
                              })
                            }
                            className={`flex h-14 cursor-pointer flex-col justify-end rounded-[8px] border-2 p-1.5 text-left ${
                              selected
                                ? "border-ink ring-2 ring-accent ring-offset-1"
                                : "border-line"
                            }`}
                            style={{ background: img.css }}
                          >
                            <span className="truncate rounded bg-surface/85 px-1.5 py-0.5 text-[10px] font-semibold text-ink">
                              {img.label}
                            </span>
                          </button>
                        );
                      })}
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
            <section className="flex items-center justify-between gap-4 rounded-[12px] border border-line bg-surface p-5">
              {limits.removeBranding ? (
                <Switch
                  label="Mostrar “Feito com linkmural” no rodapé"
                  checked={showBranding}
                  onChange={(e) => setShowBranding(e.target.checked)}
                />
              ) : (
                <>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-small font-semibold">
                      Rodapé “Feito com linkmural”
                    </span>
                    <span className="text-caption text-ink-muted">
                      Remova a assinatura do Linkmural no plano Pro.
                    </span>
                  </div>
                  <Link href="/app/plano">
                    <Badge variant="pro">
                      <Icon name="lock" size={12} />
                      Pro
                    </Badge>
                  </Link>
                </>
              )}
            </section>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            disabled={saving || uploadingLogo || uploadingCover || uploadingBg}
            onClick={handleSave}
            className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-sm bg-positive px-4 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-positive/90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55 sm:w-auto dark:bg-[#1e7a43] dark:hover:bg-[#196839]"
          >
            <Icon name="check" size={15} />
            {saving ? "Salvando…" : "Salvar aparência"}
            {isDirty && !saving && (
              <span
                aria-hidden
                title="Alterações não salvas"
                className="size-1.5 rounded-full bg-white/95"
              />
            )}
          </button>
        </div>
      </div>

      <PhonePreview page={livePreview} pageUrl={pageUrl} />

      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Prévia ao vivo"
        actions={
          <Button
            type="button"
            variant="secondary"
            onClick={() => setPreviewOpen(false)}
          >
            Fechar
          </Button>
        }
      >
        <div className="mx-auto w-full max-w-[340px] [&>aside]:flex! [&>aside]:w-full!">
          <PhonePreview page={livePreview} pageUrl={pageUrl} />
        </div>
      </Dialog>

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
