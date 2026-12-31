"use client";

/* eslint-disable @next/next/no-img-element -- QR code served by /[slug]/qr and local avatar preview */
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveAppearanceAction } from "@/app/(site)/app/actions/appearance";
import { saveInfoAction } from "@/app/(site)/app/actions/info";
import { createLinkAction } from "@/app/(site)/app/actions/links";
import { ImageCropModal } from "@/components/app/ImageCropModal";
import {
  Avatar,
  Button,
  Dialog,
  Icon,
  Input,
  Progress,
  cx,
  useToast,
} from "@/components/ui";
import { DAYS, parseHours, type DayKey, type Hours } from "@/lib/hours";
import { formatWhatsappInputMask } from "@/lib/onboarding-links";
import { STYLES, STYLE_KEYS, type StyleKey } from "@/lib/styles";
import { parseTheme } from "@/lib/theme";

export type ChecklistModalKind =
  | "logo"
  | "bio"
  | "whatsapp"
  | "hours"
  | "first_link"
  | "style"
  | "copy_link"
  | "qr";

export type ChecklistItem = {
  id: ChecklistModalKind;
  label: string;
  done: boolean;
};

type BaseInfo = {
  business_name: string;
  kind: string;
  bio: string;
  avatar_path: string;
  whatsapp: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  hours: unknown;
  allow_indexing: boolean;
};

type BaseAppearance = {
  style: StyleKey;
  theme: unknown;
  show_branding: boolean;
};

const DAY_NAMES: Record<DayKey, string> = {
  sun: "Domingo",
  mon: "Segunda",
  tue: "Terça",
  wed: "Quarta",
  thu: "Quinta",
  fri: "Sexta",
  sat: "Sábado",
};

const MAX_LOGO_BYTES = 2 * 1024 * 1024;
const ALLOWED_LOGO_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

async function trackOnboardingEvent(
  pageId: string,
  event: "link_copiado" | "qr_baixado",
  format?: "png" | "svg",
): Promise<void> {
  try {
    await fetch("/api/onboarding/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pageId, event, format }),
      keepalive: true,
    });
  } catch {
    // Ignore telemetry network errors
  }
}

function buildPresetHours(
  days: readonly DayKey[],
  open = "09:00",
  close = "18:00",
): Hours {
  const out: Hours = {};
  for (const d of days) {
    out[d] = [[open, close]];
  }
  return out;
}

export function HomeChecklistCard({
  pageId,
  slug,
  pageUrl,
  avatarUrl,
  info,
  appearance,
  items,
}: {
  pageId: string;
  slug: string;
  pageUrl: string;
  avatarUrl: string | null;
  info: BaseInfo;
  appearance: BaseAppearance;
  items: ChecklistItem[];
}) {
  const router = useRouter();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [activeModal, setActiveModal] = useState<ChecklistModalKind | null>(
    null,
  );
  const [saving, startSave] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Modal states
  const [bio, setBio] = useState(info.bio);
  const [whatsapp, setWhatsapp] = useState(
    info.whatsapp ? formatWhatsappInputMask(info.whatsapp) : "",
  );
  const [hours, setHours] = useState<Hours>(() => parseHours(info.hours) ?? {});
  const [linkTitle, setLinkTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [selectedStyle, setSelectedStyle] = useState<StyleKey>(
    appearance.style,
  );
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [showDone, setShowDone] = useState(false);

  const doneCount = items.filter((c) => c.done).length;
  if (doneCount >= items.length) return null;

  const pendingItems = items.filter((c) => !c.done);
  const doneItems = items.filter((c) => c.done);

  function openModal(id: ChecklistModalKind) {
    setError(null);
    if (id === "bio") setBio(info.bio);
    if (id === "whatsapp") {
      setWhatsapp(info.whatsapp ? formatWhatsappInputMask(info.whatsapp) : "");
    }
    if (id === "hours") setHours(parseHours(info.hours) ?? {});
    if (id === "first_link") {
      setLinkTitle("");
      setLinkUrl("");
    }
    if (id === "style") setSelectedStyle(appearance.style);
    setActiveModal(id);
  }

  function closeModal() {
    if (saving || uploadingLogo) return;
    setActiveModal(null);
    setError(null);
  }

  function saveInfoPatch(patch: Partial<BaseInfo>, successMessage: string) {
    setError(null);
    startSave(async () => {
      const res = await saveInfoAction({
        ...info,
        ...patch,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      toast(successMessage);
      setActiveModal(null);
      router.refresh();
    });
  }

  async function handleLogoCropped(res: {
    blob: Blob;
    ext: "webp" | "jpg";
    contentType: string;
  }) {
    setUploadingLogo(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.set("kind", "logo");
      fd.set(
        "file",
        new File([res.blob], `logo.${res.ext}`, { type: res.contentType }),
      );
      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: fd,
      });
      const json = (await uploadRes.json().catch(() => null)) as {
        path?: string;
        error?: string;
      } | null;
      if (!uploadRes.ok || !json?.path) {
        setError(json?.error ?? "Não deu para enviar a imagem.");
        return;
      }

      const saveRes = await saveInfoAction({
        ...info,
        avatar_path: json.path,
      });
      if (!saveRes.ok) {
        setError(saveRes.error);
        return;
      }
      toast("Logo atualizado!");
      setCropFile(null);
      setActiveModal(null);
      router.refresh();
    } catch {
      setError("Não deu para enviar a imagem agora.");
    } finally {
      setUploadingLogo(false);
    }
  }

  function handleSaveFirstLink() {
    if (!linkTitle.trim()) {
      setError("Digite o texto do botão.");
      return;
    }
    if (!linkUrl.trim()) {
      setError("Informe o link ou telefone.");
      return;
    }
    setError(null);
    startSave(async () => {
      const res = await createLinkAction({
        title: linkTitle.trim(),
        url: linkUrl.trim(),
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      toast("Link adicionado!");
      setActiveModal(null);
      router.refresh();
    });
  }

  function handleSaveStyle() {
    setError(null);
    startSave(async () => {
      const res = await saveAppearanceAction({
        style: selectedStyle,
        theme: parseTheme(appearance.theme),
        show_branding: appearance.show_branding,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      toast("Estilo atualizado!");
      setActiveModal(null);
      router.refresh();
    });
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(pageUrl);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = pageUrl;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    await trackOnboardingEvent(pageId, "link_copiado");
    toast("Link copiado!");
    setActiveModal(null);
    router.refresh();
  }

  async function handleQrDownload(format: "png" | "svg") {
    await trackOnboardingEvent(pageId, "qr_baixado", format);
    toast("QR code baixado!");
    router.refresh();
  }

  function renderChecklistItem(item: ChecklistItem) {
    return (
      <li key={item.id}>
        <button
          type="button"
          onClick={() => openModal(item.id)}
          className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 py-2 text-left text-small transition-colors hover:text-ink"
        >
          <span className="flex items-center gap-2.5">
            <span
              aria-hidden
              className={`grid size-5 shrink-0 place-items-center rounded-full border ${
                item.done
                  ? "border-ink bg-ink text-accent"
                  : "border-line-strong bg-paper text-transparent"
              }`}
            >
              <Icon name="check" size={12} />
            </span>
            <span
              className={
                item.done
                  ? "text-caption text-ink-muted line-through"
                  : "text-small font-medium text-ink"
              }
            >
              {item.label}
            </span>
          </span>
          {!item.done && (
            <Icon name="arrow" size={14} className="text-ink-muted" />
          )}
        </button>
      </li>
    );
  }

  return (
    <>
      <section
        style={{ animationDelay: "210ms" }}
        className="flex animate-rise flex-col gap-3.5 rounded-[16px] border border-line/70 bg-surface p-5 shadow-sm"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-body font-semibold tracking-[-0.01em] text-ink">
            Primeiros passos
          </h2>
          <span className="rounded-pill bg-accent-soft px-2.5 py-0.5 text-caption font-semibold text-ink">
            {doneCount}/{items.length}
          </span>
        </div>

        <Progress value={doneCount} max={items.length} label="Progresso" />

        <ul className="flex flex-col divide-y divide-line/60">
          {pendingItems.map(renderChecklistItem)}
        </ul>

        {doneCount > 0 && doneCount < items.length && (
          <div className="border-t border-line/60 pt-1">
            <button
              type="button"
              aria-expanded={showDone}
              onClick={() => setShowDone((v) => !v)}
              className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 text-caption font-semibold text-ink-muted transition-colors hover:text-ink"
            >
              <span>{`${doneCount} concluídos`}</span>
              <Icon
                name="chevron"
                size={14}
                className={cx(
                  "transition-transform duration-200",
                  showDone ? "rotate-90" : "",
                )}
              />
            </button>
            {showDone && (
              <ul className="flex flex-col divide-y divide-line/60">
                {doneItems.map(renderChecklistItem)}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* Logo Modal */}
      <Dialog
        open={activeModal === "logo"}
        onClose={closeModal}
        title="Logo da página"
        description="Envie uma imagem para aparecer no topo do seu mural."
        actions={
          <>
            <Button variant="ghost" onClick={closeModal} disabled={saving}>
              Fechar
            </Button>
            {info.avatar_path && (
              <Button
                variant="outline"
                disabled={saving}
                onClick={() =>
                  saveInfoPatch({ avatar_path: "" }, "Logo removido.")
                }
              >
                Remover
              </Button>
            )}
            <Button
              variant="primary"
              loading={uploadingLogo || saving}
              onClick={() => fileRef.current?.click()}
            >
              {info.avatar_path ? "Trocar logo" : "Escolher imagem"}
            </Button>
          </>
        }
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            if (!ALLOWED_LOGO_TYPES.has(file.type)) {
              setError("Use uma imagem PNG, JPG ou WEBP.");
              return;
            }
            if (file.size > MAX_LOGO_BYTES) {
              setError("A imagem precisa ter no máximo 2 MB.");
              return;
            }
            setError(null);
            setCropFile(file);
          }}
        />
        <div className="flex flex-col items-center gap-3 py-2">
          <Avatar src={avatarUrl} name={info.business_name || slug} size={64} />
          {error && <p className="text-caption text-negative">{error}</p>}
        </div>
      </Dialog>

      {/* Descrição Modal */}
      <Dialog
        open={activeModal === "bio"}
        onClose={closeModal}
        title="Descrição"
        description="Conte em uma frase o que você faz ou vende."
        actions={
          <>
            <Button variant="ghost" onClick={closeModal} disabled={saving}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              loading={saving}
              onClick={() => saveInfoPatch({ bio }, "Descrição salva!")}
            >
              Salvar descrição
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="modal-bio" className="text-small font-semibold">
            Descrição da página
          </label>
          <textarea
            id="modal-bio"
            rows={3}
            maxLength={160}
            placeholder="Ex.: Doces artesanais por encomenda em São Paulo."
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-[12px] border border-line bg-surface px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-muted focus:border-action focus:shadow-[0_0_0_1px_var(--action)] focus:outline-none"
          />
          <div className="flex items-center justify-between text-caption text-ink-muted">
            <span>
              {error ? <span className="text-negative">{error}</span> : null}
            </span>
            <span className="tabular-nums">{bio.trim().length}/160</span>
          </div>
        </div>
      </Dialog>

      {/* WhatsApp Modal */}
      <Dialog
        open={activeModal === "whatsapp"}
        onClose={closeModal}
        title="WhatsApp"
        description="Adicione seu número com DDD para criar um botão de conversa."
        actions={
          <>
            <Button variant="ghost" onClick={closeModal} disabled={saving}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              loading={saving}
              onClick={() =>
                saveInfoPatch(
                  {
                    whatsapp: whatsapp
                      ? `55${whatsapp.replace(/\D/g, "")}`
                      : "",
                  },
                  "WhatsApp salvo!",
                )
              }
            >
              Salvar WhatsApp
            </Button>
          </>
        }
      >
        <Input
          label="Número com DDD"
          prefix="+55"
          type="tel"
          inputMode="tel"
          placeholder="(11) 99999-9999"
          value={whatsapp}
          onChange={(e) => setWhatsapp(formatWhatsappInputMask(e.target.value))}
          error={error ?? undefined}
        />
      </Dialog>

      {/* Horários Modal */}
      <Dialog
        open={activeModal === "hours"}
        onClose={closeModal}
        title="Horários de atendimento"
        description="Escolha um modelo rápido ou ajuste os dias em que você atende."
        actions={
          <>
            <Button variant="ghost" onClick={closeModal} disabled={saving}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              loading={saving}
              onClick={() => saveInfoPatch({ hours }, "Horários salvos!")}
            >
              Salvar horários
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() =>
                setHours(buildPresetHours(["mon", "tue", "wed", "thu", "fri"]))
              }
              className="inline-flex min-h-10 cursor-pointer items-center rounded-pill border border-line bg-paper px-3 text-caption font-medium text-ink hover:border-line-strong"
            >
              Seg a Sex · 09h–18h
            </button>
            <button
              type="button"
              onClick={() =>
                setHours(
                  buildPresetHours(["mon", "tue", "wed", "thu", "fri", "sat"]),
                )
              }
              className="inline-flex min-h-10 cursor-pointer items-center rounded-pill border border-line bg-paper px-3 text-caption font-medium text-ink hover:border-line-strong"
            >
              Seg a Sáb · 09h–18h
            </button>
            <button
              type="button"
              onClick={() => setHours(buildPresetHours(DAYS, "08:00", "20:00"))}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-pill border border-line bg-paper px-3 text-caption font-medium text-ink hover:border-line-strong"
            >
              Todos os dias · 08h–20h
            </button>
          </div>

          <div className="flex max-h-60 flex-col divide-y divide-line/60 overflow-y-auto rounded-[12px] border border-line px-3">
            {DAYS.map((day) => {
              const pair = hours[day]?.[0];
              const enabled = Boolean(pair);
              return (
                <div
                  key={day}
                  className="flex min-h-11 items-center justify-between gap-2 py-1.5 text-small"
                >
                  <label className="flex cursor-pointer items-center gap-2 font-medium text-ink">
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={(e) => {
                        setHours((prev) => {
                          const next = { ...prev };
                          if (e.target.checked) {
                            next[day] = [["09:00", "18:00"]];
                          } else {
                            delete next[day];
                          }
                          return next;
                        });
                      }}
                      className="size-4 rounded border-line-strong accent-ink"
                    />
                    <span>{DAY_NAMES[day]}</span>
                  </label>

                  {enabled && pair ? (
                    <div className="flex items-center gap-1.5 text-caption">
                      <input
                        type="time"
                        aria-label={`Abertura ${DAY_NAMES[day]}`}
                        value={pair[0]}
                        onChange={(e) =>
                          setHours((prev) => ({
                            ...prev,
                            [day]: [[e.target.value, pair[1]]],
                          }))
                        }
                        className="h-8 rounded-[8px] border border-line bg-paper px-2 text-caption text-ink"
                      />
                      <span className="text-ink-muted">às</span>
                      <input
                        type="time"
                        aria-label={`Fechamento ${DAY_NAMES[day]}`}
                        value={pair[1]}
                        onChange={(e) =>
                          setHours((prev) => ({
                            ...prev,
                            [day]: [[pair[0], e.target.value]],
                          }))
                        }
                        className="h-8 rounded-[8px] border border-line bg-paper px-2 text-caption text-ink"
                      />
                    </div>
                  ) : (
                    <span className="text-caption text-ink-muted">Fechado</span>
                  )}
                </div>
              );
            })}
          </div>
          {error && <p className="text-caption text-negative">{error}</p>}
        </div>
      </Dialog>

      {/* Primeiro Link Modal */}
      <Dialog
        open={activeModal === "first_link"}
        onClose={closeModal}
        title="Adicionar primeiro link"
        description="Coloque um botão para seu Instagram, cardápio, agenda ou site."
        actions={
          <>
            <Button variant="ghost" onClick={closeModal} disabled={saving}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              loading={saving}
              onClick={handleSaveFirstLink}
            >
              Adicionar link
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <Input
            label="Texto do botão *"
            placeholder="Ex.: Seguir no Instagram"
            maxLength={80}
            value={linkTitle}
            onChange={(e) => setLinkTitle(e.target.value)}
          />
          <Input
            label="Link ou chave Pix *"
            placeholder="https://instagram.com/seunegocio"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            error={error ?? undefined}
          />
        </div>
      </Dialog>

      {/* Estilo Modal */}
      <Dialog
        open={activeModal === "style"}
        onClose={closeModal}
        title="Estilo da página"
        description="Escolha a paleta de cores do seu mural."
        actions={
          <>
            <Button variant="ghost" onClick={closeModal} disabled={saving}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              loading={saving}
              onClick={handleSaveStyle}
            >
              Aplicar estilo
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-2">
          {STYLE_KEYS.map((key) => {
            const st = STYLES[key];
            const active = selectedStyle === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedStyle(key)}
                style={{
                  backgroundColor: st.palette.bg,
                  color: st.palette.ink,
                }}
                className={cx(
                  "flex cursor-pointer items-center justify-between gap-2 rounded-[12px] border p-3 text-left transition-all",
                  active
                    ? "border-ink ring-2 ring-accent"
                    : "border-line hover:border-line-strong",
                )}
              >
                <span className="text-small font-semibold">{st.label}</span>
                <span
                  className="size-4 shrink-0 rounded-full"
                  style={{ backgroundColor: st.palette.accent }}
                />
              </button>
            );
          })}
        </div>
        {error && <p className="text-caption text-negative">{error}</p>}
      </Dialog>

      {/* Link na Bio Modal */}
      <Dialog
        open={activeModal === "copy_link"}
        onClose={closeModal}
        title="Seu link na bio"
        description="Copie o endereço abaixo e cole no perfil do Instagram, TikTok ou WhatsApp."
        actions={
          <>
            <Button variant="ghost" onClick={closeModal}>
              Fechar
            </Button>
            <Button variant="primary" onClick={handleCopyLink}>
              <Icon name="copy" size={16} />
              Copiar link
            </Button>
          </>
        }
      >
        <div className="rounded-[12px] border border-line bg-paper px-4 py-3 text-center">
          <p className="truncate font-display text-body font-semibold text-ink">
            {pageUrl}
          </p>
        </div>
      </Dialog>

      {/* QR Code Modal */}
      <Dialog
        open={activeModal === "qr"}
        onClose={closeModal}
        title="QR code da página"
        description="Baixe em PNG ou SVG para imprimir no balcão, cardápio ou embalagem."
        actions={
          <Button variant="ghost" onClick={closeModal}>
            Fechar
          </Button>
        }
      >
        <div className="flex flex-col items-center gap-4">
          <div className="size-44 overflow-hidden rounded-[12px] border border-line bg-white p-3">
            <img
              src={`/${slug}/qr?format=svg`}
              alt={`QR code de ${pageUrl}`}
              width={176}
              height={176}
              className="size-full object-contain"
            />
          </div>
          <div className="grid w-full grid-cols-2 gap-2.5">
            <a
              href={`/${slug}/qr?format=png`}
              download={`${slug}-qrcode.png`}
              onClick={() => handleQrDownload("png")}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-pill bg-action px-4 text-small font-semibold text-on-action no-underline transition-colors hover:bg-action-strong"
            >
              <Icon name="download" size={16} />
              Baixar PNG
            </a>
            <a
              href={`/${slug}/qr?format=svg`}
              download={`${slug}-qrcode.svg`}
              onClick={() => handleQrDownload("svg")}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-line-strong bg-surface px-4 text-small font-semibold text-ink no-underline transition-colors hover:border-ink"
            >
              <Icon name="download" size={16} />
              Baixar SVG
            </a>
          </div>
        </div>
      </Dialog>

      <ImageCropModal
        file={cropFile}
        onClose={() => setCropFile(null)}
        aspectRatio={1}
        maxWidth={512}
        title="Recortar logo"
        onConfirm={handleLogoCropped}
      />
    </>
  );
}
