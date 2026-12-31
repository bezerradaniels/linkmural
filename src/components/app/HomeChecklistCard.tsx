"use client";

/* eslint-disable @next/next/no-img-element -- QR code served by /[slug]/qr */
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveAppearanceAction } from "@/app/(site)/app/actions/appearance";
import { saveInfoAction } from "@/app/(site)/app/actions/info";
import { createLinkAction } from "@/app/(site)/app/actions/links";
import {
  buttonClasses,
  Button,
  Dialog,
  Icon,
  Input,
  Textarea,
  cx,
  useToast,
  optionClasses,
} from "@/components/ui";
import type { IconName } from "@/components/ui/icons";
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

/** Icon, reason and button of each step. */
const STEP: Record<
  ChecklistModalKind,
  { icon: IconName; hint: string; action: string }
> = {
  logo: {
    icon: "image",
    hint: "Aparece no topo da sua página.",
    action: "Enviar logo",
  },
  bio: {
    icon: "edit",
    hint: "Conte em uma frase o que você faz.",
    action: "Escrever descrição",
  },
  whatsapp: {
    icon: "chat",
    hint: "Salve o número do seu negócio.",
    action: "Adicionar WhatsApp",
  },
  hours: {
    icon: "clock",
    hint: "Mostre quando você está aberto.",
    action: "Definir horários",
  },
  first_link: {
    icon: "link",
    hint: "Crie o primeiro botão da página.",
    action: "Adicionar link",
  },
  style: {
    icon: "palette",
    hint: "Escolha as cores e a fonte.",
    action: "Escolher estilo",
  },
  copy_link: {
    icon: "copy",
    hint: "Cole o endereço na bio das suas redes.",
    action: "Pegar o link",
  },
  qr: {
    icon: "qr",
    hint: "Imprima e deixe à vista dos clientes.",
    action: "Baixar QR code",
  },
};

type BaseInfo = {
  business_name: string;
  kind: string;
  bio: string;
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
  info,
  appearance,
  items,
}: {
  pageId: string;
  slug: string;
  pageUrl: string;
  info: BaseInfo;
  appearance: BaseAppearance;
  items: ChecklistItem[];
}) {
  const router = useRouter();
  const toast = useToast();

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
  const [showDone, setShowDone] = useState(false);

  const doneCount = items.filter((c) => c.done).length;
  if (doneCount >= items.length) return null;

  const pendingItems = items.filter((c) => !c.done);
  const doneItems = items.filter((c) => c.done);

  function openModal(id: ChecklistModalKind) {
    // The logo has one editor, with its shape and crop.
    if (id === "logo") {
      router.push("/app/aparencia");
      return;
    }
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
    if (saving) return;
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

  const [next, ...later] = pendingItems;

  function renderRow(item: ChecklistItem) {
    return (
      <li key={item.id}>
        <button
          type="button"
          onClick={() => openModal(item.id)}
          className="-mx-2 flex min-h-12 w-[calc(100%+1rem)] cursor-pointer items-center gap-3 rounded-[10px] px-2 text-left text-small font-medium text-ink transition-colors hover:bg-hover"
        >
          <span
            aria-hidden
            className={cx(
              "grid size-8 shrink-0 place-items-center rounded-[10px]",
              item.done
                ? "bg-positive-soft text-positive"
                : "bg-paper text-ink-muted",
            )}
          >
            <Icon name={item.done ? "check" : STEP[item.id].icon} size={16} />
          </span>
          <span className={cx("flex-1", item.done && "text-ink-muted")}>
            {item.label}
          </span>
          <Icon name="chevron" size={14} className="text-ink-muted" />
        </button>
      </li>
    );
  }

  return (
    <>
      <section
        style={{ animationDelay: "210ms" }}
        className="flex animate-rise flex-col gap-4 rounded-[16px] border border-line/70 bg-[#fafafa] p-5 shadow-sm dark:bg-surface"
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-body font-semibold tracking-[-0.01em] text-ink">
              Primeiros passos
            </h2>
            <span className="text-caption text-ink-muted">
              {doneCount} de {items.length} prontos
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Primeiros passos"
            aria-valuemin={0}
            aria-valuemax={items.length}
            aria-valuenow={doneCount}
            className="flex gap-1"
          >
            {items.map((item, i) => (
              <span
                key={item.id}
                className={cx(
                  "h-1.5 flex-1 rounded-pill",
                  i < doneCount ? "bg-positive" : "bg-line",
                )}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-[12px] bg-paper p-4">
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-accent text-on-accent"
            >
              <Icon name={STEP[next.id].icon} size={22} />
            </span>
            <div className="min-w-0">
              <h3 className="text-body leading-snug font-semibold text-ink">
                {next.label}
              </h3>
              <p className="text-small leading-snug text-ink-muted">
                {STEP[next.id].hint}
              </p>
            </div>
          </div>
          <Button className="w-full" onClick={() => openModal(next.id)}>
            {STEP[next.id].action}
          </Button>
        </div>

        {later.length > 0 && (
          <ul className="flex flex-col">{later.map(renderRow)}</ul>
        )}

        {doneCount > 0 && (
          <div className="-mb-3 border-t border-line pt-1">
            <button
              type="button"
              aria-expanded={showDone}
              onClick={() => setShowDone((v) => !v)}
              className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 text-small font-medium text-ink-muted transition-colors hover:text-ink"
            >
              {showDone ? "Esconder prontos" : `Ver prontos (${doneCount})`}
              <Icon
                name="chevron"
                size={14}
                className={cx(
                  "transition-transform duration-200",
                  showDone ? "-rotate-90" : "rotate-90",
                )}
              />
            </button>
            {showDone && (
              <ul className="flex flex-col pb-3">{doneItems.map(renderRow)}</ul>
            )}
          </div>
        )}
      </section>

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
        <Textarea
          label="Descrição da página"
          rows={3}
          maxLength={160}
          placeholder="Ex.: Doces artesanais por encomenda em São Paulo."
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          error={error ?? undefined}
          help={`${bio.trim().length}/160 caracteres`}
        />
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
              className={optionClasses(
                false,
                "inline-flex h-10 items-center rounded-[10px] px-3 text-caption font-semibold",
              )}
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
              className={optionClasses(
                false,
                "inline-flex h-10 items-center rounded-[10px] px-3 text-caption font-semibold",
              )}
            >
              Seg a Sáb · 09h–18h
            </button>
            <button
              type="button"
              onClick={() => setHours(buildPresetHours(DAYS, "08:00", "20:00"))}
              className={optionClasses(
                false,
                "inline-flex h-10 items-center rounded-[10px] px-3 text-caption font-semibold",
              )}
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
                        className="h-8 rounded-[8px] border border-line bg-surface px-2 text-caption text-ink"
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
                        className="h-8 rounded-[8px] border border-line bg-surface px-2 text-caption text-ink"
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
                className={optionClasses(
                  active,
                  "flex items-center justify-between gap-2 rounded-[12px] p-3 text-left",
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
              className={buttonClasses({ className: "px-4" })}
            >
              <Icon name="download" size={16} />
              Baixar PNG
            </a>
            <a
              href={`/${slug}/qr?format=svg`}
              download={`${slug}-qrcode.svg`}
              onClick={() => handleQrDownload("svg")}
              className={buttonClasses({
                variant: "outline",
                className: "px-4",
              })}
            >
              <Icon name="download" size={16} />
              Baixar SVG
            </a>
          </div>
        </div>
      </Dialog>
    </>
  );
}
