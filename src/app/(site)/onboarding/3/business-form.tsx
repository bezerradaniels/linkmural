"use client";

import { useActionState, useCallback, useMemo, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import {
  ImageCropModal,
  type CroppedImageResult,
} from "@/components/app/ImageCropModal";
import { UnsplashPicker } from "@/components/app/UnsplashPicker";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import { Alert, Avatar, Button, Icon, Input } from "@/components/ui";
import { CityInput } from "@/components/ui/CityInput";
import { formatWhatsappInputMask } from "@/lib/onboarding-links";
import { useLocalDraft } from "@/lib/use-local-draft";
import { createClient } from "@/utils/supabase/client";
import { saveBusinessDataAction, type StepActionState } from "../actions";

const MAX_LOGO_PX = 512;
const MAX_COVER_PX = 1280;
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

function SubmitButton({ disabled }: { disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      form="onboarding-business-form"
      size="lg"
      radius="md"
      className="w-full"
      loading={pending}
      disabled={disabled || pending}
    >
      {pending ? "Salvando…" : "Continuar"}
    </Button>
  );
}

const initialState: StepActionState = {};

export function BusinessForm({
  userId,
  pageId,
  slug,
  initialName,
  initialWhatsapp,
  initialCity,
  initialAvatarPath,
  initialAvatarUrl,
  initialCoverPath = "",
  initialCoverUrl = null,
}: {
  userId: string;
  pageId: string;
  slug: string;
  initialName: string;
  initialWhatsapp: string;
  initialCity: string;
  initialAvatarPath: string;
  initialAvatarUrl: string | null;
  initialCoverPath?: string;
  initialCoverUrl?: string | null;
}) {
  const [state, formAction] = useActionState(
    saveBusinessDataAction,
    initialState,
  );
  const [name, setName] = useState(initialName);
  const [whatsapp, setWhatsapp] = useState(() =>
    formatWhatsappInputMask(initialWhatsapp),
  );
  const [city, setCity] = useState(initialCity);
  const [avatarPath, setAvatarPath] = useState(initialAvatarPath);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    initialAvatarUrl,
  );
  const [coverPath, setCoverPath] = useState(initialCoverPath);
  const [coverPreview, setCoverPreview] = useState<string | null>(
    initialCoverUrl,
  );
  const [unsplashOpen, setUnsplashOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [coverUploadError, setCoverUploadError] = useState<string | null>(null);
  const [cropState, setCropState] = useState<{
    file: File;
    kind: "logo" | "cover";
  } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const coverFileRef = useRef<HTMLInputElement>(null);

  const draftValue = useMemo(
    () => ({
      name,
      whatsapp,
      city,
      avatarPath,
      avatarPreview,
      coverPath,
      coverPreview,
    }),
    [
      name,
      whatsapp,
      city,
      avatarPath,
      avatarPreview,
      coverPath,
      coverPreview,
    ],
  );
  const restoreDraft = useCallback((d: typeof draftValue) => {
    if (typeof d.name === "string" && d.name) setName(d.name);
    if (typeof d.whatsapp === "string" && d.whatsapp)
      setWhatsapp(formatWhatsappInputMask(d.whatsapp));
    if (typeof d.city === "string" && d.city) setCity(d.city);
    if (typeof d.avatarPath === "string" && d.avatarPath)
      setAvatarPath(d.avatarPath);
    if (typeof d.avatarPreview === "string" && d.avatarPreview)
      setAvatarPreview(d.avatarPreview);
    if (typeof d.coverPath === "string" && d.coverPath)
      setCoverPath(d.coverPath);
    if (typeof d.coverPreview === "string" && d.coverPreview)
      setCoverPreview(d.coverPreview);
  }, []);

  useLocalDraft(`onboarding-4:${pageId}`, draftValue, restoreDraft);

  function handleFileChange(
    e: React.ChangeEvent<HTMLInputElement>,
    kind: "logo" | "cover",
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    const setErr = kind === "logo" ? setUploadError : setCoverUploadError;
    const ref = kind === "logo" ? fileRef : coverFileRef;
    setErr(null);
    if (!ALLOWED_TYPES.has(file.type)) {
      setErr("Envie uma imagem PNG, JPG ou WEBP.");
      if (ref.current) ref.current.value = "";
      return;
    }

    setCropState({ file, kind });
    if (ref.current) ref.current.value = "";
  }

  async function handleCroppedConfirm(
    kind: "logo" | "cover",
    result: CroppedImageResult,
  ) {
    const setBusy = kind === "logo" ? setUploading : setUploadingCover;
    const setErr = kind === "logo" ? setUploadError : setCoverUploadError;
    setCropState(null);
    setBusy(true);
    try {
      const { blob, ext, contentType } = result;
      if (blob.size > MAX_UPLOAD_BYTES) {
        setErr("A imagem ficou acima de 2 MB. Tente outra menor.");
        setBusy(false);
        return;
      }

      const path = `${userId}/${pageId}-${kind}-${Date.now()}.${ext}`;
      const supabase = createClient();
      const { error } = await supabase.storage
        .from("media")
        .upload(path, blob, { contentType, upsert: false });

      if (error) {
        setErr(
          kind === "logo"
            ? "Não conseguimos enviar o logo agora. Tente de novo."
            : "Não conseguimos enviar a capa agora. Tente de novo.",
        );
        setBusy(false);
        return;
      }

      const { data } = supabase.storage.from("media").getPublicUrl(path);
      if (kind === "logo") {
        setAvatarPath(path);
        setAvatarPreview(data.publicUrl);
      } else {
        setCoverPath(path);
        setCoverPreview(data.publicUrl);
      }
    } catch {
      setErr("Não foi possível processar essa imagem. Tente outra.");
    } finally {
      setBusy(false);
    }
  }

  const canContinue =
    name.trim().length > 0 && !uploading && !uploadingCover;

  return (
    <OnboardingShell
      step={3}
      title="Personalize seu perfil"
      subtitle="Só o nome é obrigatório agora. Logo, capa e contatos podem ser ajustados depois."
      slug={slug}
      footer={<SubmitButton disabled={!canContinue} />}
    >
      <form
        id="onboarding-business-form"
        action={formAction}
        className="flex flex-col gap-4"
        noValidate
      >
        {state.error && (
          <Alert tone="error" title="Confira os dados">
            {state.error}
          </Alert>
        )}

        <input type="hidden" name="avatar_path" value={avatarPath} />
        <input type="hidden" name="cover_path" value={coverPath} />

        {/* Logo / avatar */}
        <div className="flex items-center justify-between gap-3 rounded-[10px] border border-line bg-surface p-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar
              src={avatarPreview}
              name={name || slug}
              size={48}
              square
              className="shrink-0 rounded-[8px]!"
            />
            <div className="min-w-0">
              <span className="block truncate text-small font-semibold text-ink">
                Logo ou foto
              </span>
              {uploadError ? (
                <p className="mt-0.5 flex items-center gap-1 text-caption text-negative">
                  <Icon name="warning" size={13} />
                  {uploadError}
                </p>
              ) : (
                <span className="block text-caption text-ink-muted">
                  Opcional
                </span>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              id="logo-upload"
              onChange={(e) => handleFileChange(e, "logo")}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              radius="sm"
              className="h-7! min-h-7! border-0 bg-line/60! px-2.5 text-caption hover:bg-line!"
              loading={uploading}
              onClick={() => fileRef.current?.click()}
            >
              {uploading ? "Enviando…" : avatarPreview ? "Trocar" : "Escolher"}
            </Button>
            {avatarPreview && !uploading && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                radius="sm"
                className="h-7! min-h-7! border-0 bg-line/60! px-2.5 text-caption text-negative! hover:bg-negative-soft!"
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

        {/* Cover */}
        <div className="flex flex-col gap-3 rounded-[10px] border border-line bg-surface p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="block text-small font-semibold text-ink">
                Imagem de capa
              </span>
              {coverUploadError ? (
                <p className="mt-0.5 flex items-center gap-1 text-caption text-negative">
                  <Icon name="warning" size={13} />
                  {coverUploadError}
                </p>
              ) : (
                <span className="block text-caption text-ink-muted">
                  Opcional
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <input
                ref={coverFileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                id="cover-upload"
                onChange={(e) => handleFileChange(e, "cover")}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                radius="sm"
                className="h-7! min-h-7! border-0 bg-line/60! px-2.5 text-caption hover:bg-line!"
                loading={uploadingCover}
                onClick={() => coverFileRef.current?.click()}
              >
                {uploadingCover
                  ? "Enviando…"
                  : coverPreview
                    ? "Trocar"
                    : "Escolher"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                radius="sm"
                className="h-7! min-h-7! border-0 bg-line/60! px-2.5 text-caption hover:bg-line!"
                onClick={() => setUnsplashOpen(true)}
              >
                Pesquisar na web
              </Button>
            </div>
          </div>

          {coverPreview && (
            <div className="relative aspect-[16/6] w-full overflow-hidden rounded-[8px] border border-line bg-paper">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverPreview}
                alt="Capa selecionada"
                className="size-full object-cover"
              />
              <button
                type="button"
                aria-label="Remover imagem de capa"
                onClick={() => {
                  setCoverPath("");
                  setCoverPreview(null);
                }}
                className="absolute top-2 right-2 grid size-8 cursor-pointer place-items-center rounded-full bg-negative text-on-negative shadow-sm transition-transform hover:scale-105 active:scale-95"
              >
                <Icon name="trash" size={15} />
              </button>
            </div>
          )}
        </div>

        <Input
          label="Nome do perfil ou negócio *"
          hint="Nome exibido no topo da sua página para os visitantes."
          name="business_name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          required
          placeholder="Ex.: @clara.cria ou Studio Força"
          suffix={`${name.trim().length}/60`}
        />

        <Input
          label="WhatsApp (opcional)"
          hint="Adiciona um botão direto de conversa com seu DDD."
          name="whatsapp"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={whatsapp}
          onChange={(e) => setWhatsapp(formatWhatsappInputMask(e.target.value))}
          placeholder="(11) 99999-9999 ou 0800 123 4567"
        />

        <CityInput
          label="Cidade (opcional)"
          hint="Mostra onde você atende no cabeçalho do mural."
          name="city"
          value={city}
          onChange={setCity}
        />
      </form>

      <UnsplashPicker
        open={unsplashOpen}
        onClose={() => setUnsplashOpen(false)}
        orientation="landscape"
        title="Escolher capa no Unsplash"
        onSelect={(photo) => {
          setCoverPath(photo.regularUrl);
          setCoverPreview(photo.regularUrl);
        }}
      />

      <ImageCropModal
        file={cropState?.file ?? null}
        onClose={() => setCropState(null)}
        aspectRatio={cropState?.kind === "cover" ? 2.5 : 1}
        maxWidth={cropState?.kind === "cover" ? MAX_COVER_PX : MAX_LOGO_PX}
        title={
          cropState?.kind === "cover"
            ? "Recortar imagem de capa"
            : "Recortar foto de perfil ou logo"
        }
        onConfirm={(res) => {
          if (cropState) {
            return handleCroppedConfirm(cropState.kind, res);
          }
        }}
      />
    </OnboardingShell>
  );
}
