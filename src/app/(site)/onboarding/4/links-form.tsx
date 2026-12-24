"use client";

import {
  useActionState,
  useCallback,
  useMemo,
  useState,
  useTransition,
} from "react";
import { useFormStatus } from "react-dom";
import { IconPicker } from "@/components/app/IconPicker";
import { LinkIconGlyph } from "@/components/app/LinkIconGlyph";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import { Alert, Button, Dialog, Icon, Input, cx } from "@/components/ui";
import { detectLink, detectPixKey, type PixType } from "@/lib/link-detect";
import {
  LINK_MODAL_PRESETS as MODAL_PRESETS,
  PIX_KEY_TYPES as PIX_TYPES,
  extractSocialDisplayValue,
  extractWhatsappDisplayValue,
  formatPixInputMask,
  formatWhatsappInputMask,
  resolveOnboardingLink,
  resolvePixInput,
  type LinkSlotKind,
} from "@/lib/onboarding-links";
import { useLocalDraft } from "@/lib/use-local-draft";
import { saveLinksAction, type StepActionState } from "../actions";

type DefaultSlot = {
  slotKind: Exclude<LinkSlotKind, "custom">;
  title: string;
  ctaPlaceholder: string;
  icon: string;
  placeholder: string;
};

const DEFAULT_SLOTS: DefaultSlot[] = [
  {
    slotKind: "whatsapp",
    title: "Chamar no WhatsApp",
    ctaPlaceholder: "Digite o texto do botão (ex.: Chamar no WhatsApp)",
    icon: "si:whatsapp",
    placeholder: "(11) 99999-9999 ou 0800 123 4567",
  },
  {
    slotKind: "instagram",
    title: "Instagram",
    ctaPlaceholder: "Digite o texto do botão (ex.: Seguir no Instagram)",
    icon: "si:instagram",
    placeholder: "seuperfil ou instagram.com/seuperfil",
  },
  {
    slotKind: "site",
    title: "Site ou YouTube",
    ctaPlaceholder: "Digite o texto do botão (ex.: Meu canal / Loja oficial)",
    icon: "lm:site",
    placeholder: "seusite.com.br ou link do YouTube",
  },
];

type LinkDraft = {
  clientKey: string;
  slotKind: LinkSlotKind;
  id?: string;
  title: string;
  ctaPlaceholder: string;
  titleEdited: boolean;
  url: string;
  icon: string;
  placeholder: string;
  isDefault?: boolean;
  paused?: boolean;
  error?: string;
};

type LinkModalState = {
  mode: "add" | "edit";
  clientKey?: string;
  presetId?: string;
  pixType?: PixType;
  slotKind: LinkSlotKind;
  icon: string;
  title: string;
  url: string;
  ctaPlaceholder?: string;
  urlLabel?: string;
  urlPlaceholder?: string;
  error?: string;
} | null;

function matchesSlot(
  link: { title: string; icon: string; url: string },
  slot: DefaultSlot,
): boolean {
  const lowerTitle = link.title.toLowerCase();
  const lowerUrl = link.url.toLowerCase();
  if (slot.slotKind === "whatsapp") {
    return (
      link.icon === "si:whatsapp" ||
      lowerTitle.includes("whatsapp") ||
      lowerUrl.includes("wa.me") ||
      lowerUrl.includes("whatsapp.com")
    );
  }
  if (slot.slotKind === "instagram") {
    return (
      link.icon === "si:instagram" ||
      lowerTitle.includes("instagram") ||
      lowerUrl.includes("instagram.com")
    );
  }
  if (slot.slotKind === "tiktok") {
    return (
      link.icon === "si:tiktok" ||
      lowerTitle.includes("tiktok") ||
      lowerUrl.includes("tiktok.com")
    );
  }
  return link.icon === "lm:site" || lowerTitle === "site";
}

function formatInitialInputValue(
  slotKind: LinkSlotKind,
  storedUrl: string,
): string {
  if (!storedUrl) return "";
  if (slotKind === "whatsapp") return extractWhatsappDisplayValue(storedUrl);
  if (slotKind === "instagram" || slotKind === "tiktok") {
    return extractSocialDisplayValue(slotKind, storedUrl);
  }
  return storedUrl;
}

function inferSlotKind(draft: Partial<LinkDraft>): LinkSlotKind {
  if (draft.slotKind) return draft.slotKind;
  if (draft.clientKey === "default-whatsapp" || draft.icon === "si:whatsapp") {
    return "whatsapp";
  }
  if (
    draft.clientKey === "default-instagram" ||
    draft.icon === "si:instagram"
  ) {
    return "instagram";
  }
  if (draft.clientKey === "default-tiktok" || draft.icon === "si:tiktok") {
    return "tiktok";
  }
  if (draft.clientKey === "default-site") return "site";
  return "custom";
}

function buildInitialDrafts(
  initialLinks: { id: string; title: string; url: string; icon: string }[],
): LinkDraft[] {
  const usedIds = new Set<string>();
  const drafts: LinkDraft[] = [];

  for (const slot of DEFAULT_SLOTS) {
    const existing = initialLinks.find(
      (l) => !usedIds.has(l.id) && matchesSlot(l, slot),
    );
    if (existing) {
      usedIds.add(existing.id);
      drafts.push({
        clientKey: existing.id,
        slotKind: slot.slotKind,
        id: existing.id,
        title: existing.title,
        ctaPlaceholder: slot.ctaPlaceholder,
        titleEdited: true,
        url: formatInitialInputValue(slot.slotKind, existing.url),
        icon: existing.icon || slot.icon,
        placeholder: slot.placeholder,
        isDefault: true,
      });
    } else {
      drafts.push({
        clientKey: `default-${slot.slotKind}`,
        slotKind: slot.slotKind,
        title: "",
        ctaPlaceholder: slot.ctaPlaceholder,
        titleEdited: false,
        url: "",
        icon: slot.icon,
        placeholder: slot.placeholder,
        isDefault: true,
      });
    }
  }

  // Keep any other previously saved links below the defaults.
  for (const link of initialLinks) {
    if (usedIds.has(link.id)) continue;
    drafts.push({
      clientKey: link.id,
      slotKind: "custom",
      id: link.id,
      title: link.title,
      ctaPlaceholder: "Texto do botão (ex.: Agendar horário)",
      titleEdited: true,
      url: link.url,
      icon: link.icon || "lm:link",
      placeholder: "Cole qualquer link ou chave Pix",
    });
  }

  return drafts;
}

function SubmitButton({
  onSkip,
  skipping,
  readyCount,
}: {
  onSkip: () => void;
  skipping: boolean;
  readyCount: number;
}) {
  const { pending } = useFormStatus();
  const busy = pending || skipping;
  return (
    <>
      <Button
        type="submit"
        form="onboarding-links-form"
        size="lg"
        radius="md"
        className="w-full"
        loading={pending}
        disabled={busy || readyCount === 0}
      >
        {pending
          ? "Salvando links…"
          : readyCount > 0
            ? `Continuar com ${readyCount} ${readyCount === 1 ? "link" : "links"}`
            : "Continuar"}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="md"
        radius="md"
        className="w-full"
        disabled={busy}
        onClick={onSkip}
      >
        Pular por agora
      </Button>
    </>
  );
}

const initialState: StepActionState = {};

export function LinksForm({
  slug,
  initialLinks,
}: {
  slug: string;
  initialLinks: { id: string; title: string; url: string; icon: string }[];
}) {
  const [state, formAction] = useActionState(saveLinksAction, initialState);
  const [skipping, startSkip] = useTransition();
  const [drafts, setDrafts] = useState<LinkDraft[]>(() =>
    buildInitialDrafts(initialLinks),
  );
  const [pickerTargetKey, setPickerTargetKey] = useState<string | null>(null);
  const [linkModal, setLinkModal] = useState<LinkModalState>(null);
  const [modalIconPickerOpen, setModalIconPickerOpen] = useState(false);

  const restoreDraft = useCallback((saved: Partial<LinkDraft>[]) => {
    if (Array.isArray(saved) && saved.length > 0) {
      setDrafts(
        saved.map((item, idx) => {
          const slotKind = inferSlotKind(item);
          const defaultSlot = DEFAULT_SLOTS.find(
            (s) => s.slotKind === slotKind,
          );
          const rawUrl = typeof item.url === "string" ? item.url : "";
          return {
            clientKey: item.clientKey || `restored-${idx}`,
            slotKind,
            id: item.id,
            title:
              typeof item.title === "string"
                ? item.title
                : (defaultSlot?.title ?? ""),
            ctaPlaceholder:
              item.ctaPlaceholder ||
              defaultSlot?.ctaPlaceholder ||
              "Texto do botão (ex.: Ver cardápio, Agendar)",
            titleEdited: Boolean(item.titleEdited),
            url:
              slotKind === "whatsapp"
                ? formatWhatsappInputMask(rawUrl)
                : rawUrl,
            icon: item.icon || defaultSlot?.icon || "lm:link",
            placeholder:
              defaultSlot?.placeholder ||
              item.placeholder ||
              "Cole qualquer link ou chave Pix",
            isDefault: item.isDefault,
            paused: Boolean(item.paused),
            error: undefined,
          };
        }),
      );
    }
  }, []);

  const { clear: clearDraft } = useLocalDraft(
    `onboarding-5:${slug}`,
    drafts,
    restoreDraft,
  );

  function updateTitle(clientKey: string, nextTitle: string) {
    setDrafts((prev) =>
      prev.map((item) =>
        item.clientKey === clientKey
          ? {
              ...item,
              title: nextTitle,
              titleEdited: nextTitle.trim().length > 0,
            }
          : item,
      ),
    );
  }

  function updateValue(clientKey: string, rawValue: string) {
    setDrafts((prev) =>
      prev.map((item) => {
        if (item.clientKey !== clientKey) return item;

        if (item.slotKind === "whatsapp") {
          return {
            ...item,
            url: formatWhatsappInputMask(rawValue),
            error: undefined,
          };
        }

        if (item.slotKind === "instagram" || item.slotKind === "tiktok") {
          return {
            ...item,
            url: rawValue,
            error: undefined,
          };
        }

        const detected = detectLink(rawValue);
        return {
          ...item,
          url: rawValue,
          icon: detected ? detected.icon : item.icon,
          title: detected && !item.titleEdited ? detected.title : item.title,
          error: undefined,
        };
      }),
    );
  }

  function validateValue(clientKey: string) {
    setDrafts((prev) =>
      prev.map((item) => {
        if (item.clientKey !== clientKey) return item;
        const resolved = resolveOnboardingLink(item.slotKind, item.url);
        return {
          ...item,
          error: resolved.status === "invalid" ? resolved.error : undefined,
        };
      }),
    );
  }

  function openAddLinkModal() {
    setLinkModal({
      mode: "add",
      slotKind: "custom",
      icon: "lm:link",
      title: "",
      url: "",
    });
  }

  function openEditLinkModal(item: LinkDraft) {
    const detectedPix = detectPixKey(item.url);
    const isPix = item.icon === "si:pix" || Boolean(detectedPix);
    const pixType: PixType | undefined = isPix
      ? (detectedPix?.type ?? "cpf")
      : undefined;
    setLinkModal({
      mode: "edit",
      clientKey: item.clientKey,
      presetId: isPix ? "pix" : undefined,
      pixType,
      slotKind: item.slotKind,
      icon: item.icon,
      title: item.title,
      url: pixType ? formatPixInputMask(pixType, item.url) : item.url,
    });
  }

  function togglePauseDraft(clientKey: string) {
    setDrafts((prev) =>
      prev.map((item) =>
        item.clientKey === clientKey
          ? { ...item, paused: !item.paused, error: undefined }
          : item,
      ),
    );
  }

  function handleModalUrlChange(rawValue: string) {
    setLinkModal((prev) => {
      if (!prev) return prev;
      if (prev.pixType) {
        return {
          ...prev,
          url: formatPixInputMask(prev.pixType, rawValue),
          error: undefined,
        };
      }
      if (prev.slotKind === "whatsapp") {
        return {
          ...prev,
          url: formatWhatsappInputMask(rawValue),
          error: undefined,
        };
      }
      if (prev.slotKind === "custom") {
        const detected = detectLink(rawValue);
        return {
          ...prev,
          url: rawValue,
          icon: detected ? detected.icon : prev.icon,
          error: undefined,
        };
      }
      return { ...prev, url: rawValue, error: undefined };
    });
  }

  function handleSaveModal() {
    if (!linkModal) return;
    const trimmedTitle = linkModal.title.trim();
    if (!trimmedTitle) {
      setLinkModal((prev) =>
        prev ? { ...prev, error: "Digite o texto do botão." } : prev,
      );
      return;
    }

    let nextUrl = linkModal.url;
    if (linkModal.pixType) {
      const pixRes = resolvePixInput(linkModal.pixType, linkModal.url);
      if (!pixRes.ok) {
        setLinkModal((prev) =>
          prev ? { ...prev, error: pixRes.error } : prev,
        );
        return;
      }
      nextUrl = pixRes.key;
    } else {
      const resolved = resolveOnboardingLink(linkModal.slotKind, linkModal.url);
      if (resolved.status === "empty") {
        setLinkModal((prev) =>
          prev ? { ...prev, error: "Informe o link ou telefone." } : prev,
        );
        return;
      }
      if (resolved.status === "invalid") {
        setLinkModal((prev) =>
          prev ? { ...prev, error: resolved.error } : prev,
        );
        return;
      }
    }

    if (linkModal.mode === "add") {
      setDrafts((prev) => [
        ...prev,
        {
          clientKey: `extra-${Date.now()}`,
          slotKind: linkModal.slotKind,
          title: trimmedTitle,
          ctaPlaceholder:
            linkModal.ctaPlaceholder ??
            "Digite o texto do botão (ex.: Ver cardápio, Agendar)",
          titleEdited: true,
          url: nextUrl,
          icon: linkModal.icon,
          placeholder:
            linkModal.urlPlaceholder ?? "Cole qualquer link ou chave Pix",
        },
      ]);
    } else if (linkModal.clientKey) {
      setDrafts((prev) =>
        prev.map((item) =>
          item.clientKey === linkModal.clientKey
            ? {
                ...item,
                icon: linkModal.icon,
                title: trimmedTitle,
                titleEdited: true,
                url: nextUrl,
                error: undefined,
              }
            : item,
        ),
      );
    }
    setLinkModal(null);
  }

  function removeDraft(clientKey: string) {
    setDrafts((prev) => prev.filter((item) => item.clientKey !== clientKey));
  }

  const evaluatedDrafts = useMemo(
    () =>
      drafts.map((item) => ({
        item,
        resolved: resolveOnboardingLink(item.slotKind, item.url),
      })),
    [drafts],
  );

  const readyCount = useMemo(
    () =>
      evaluatedDrafts.filter(
        ({ item, resolved }) =>
          !item.paused &&
          resolved.status === "ready" &&
          item.title.trim().length > 0,
      ).length,
    [evaluatedDrafts],
  );

  const serializedLinks = useMemo(() => {
    const readyItems = evaluatedDrafts.flatMap(({ item, resolved }) => {
      if (
        item.paused ||
        resolved.status !== "ready" ||
        item.title.trim().length === 0
      ) {
        return [];
      }
      return [
        {
          id: item.id,
          title: item.title.trim(),
          url: resolved.url,
          icon: item.icon,
        },
      ];
    });
    return JSON.stringify(readyItems);
  }, [evaluatedDrafts]);

  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    let hasInvalid = false;

    const validated = drafts.map((item) => {
      if (item.paused) {
        return { ...item, error: undefined };
      }
      const resolved = resolveOnboardingLink(item.slotKind, item.url);
      if (resolved.status === "invalid") {
        hasInvalid = true;
        return { ...item, error: resolved.error };
      }
      return { ...item, error: undefined };
    });

    if (hasInvalid || readyCount === 0) {
      e.preventDefault();
      setDrafts(validated);
      return;
    }

    clearDraft();
  }

  function handleSkip() {
    clearDraft();
    const fd = new FormData();
    fd.set("skip", "1");
    startSkip(() => {
      formAction(fd);
    });
  }

  const pickerItem = pickerTargetKey
    ? drafts.find((d) => d.clientKey === pickerTargetKey)
    : null;

  return (
    <OnboardingShell
      step={4}
      title="Adicione seus primeiros links"
      subtitle="Informe seu WhatsApp, perfil ou link. Quando o campo ficar verde, já está pronto para aparecer na página."
      backHref="/onboarding/3"
      slug={slug}
      footer={
        <SubmitButton
          onSkip={handleSkip}
          skipping={skipping}
          readyCount={readyCount}
        />
      }
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-small font-medium text-ink-muted">
          Seus links principais
        </span>

        <span
          aria-live="polite"
          className={cx(
            "inline-flex h-6 items-center gap-1.5 rounded-[6px] border px-2.5 text-caption font-semibold whitespace-nowrap",
            "transition-[background-color,color,border-color] duration-(--duration-base) ease-out",
            readyCount === 0 &&
              "border-negative/25 bg-negative-soft text-negative",
            readyCount >= 1 &&
              readyCount <= 5 &&
              "border-positive/25 bg-positive-soft text-positive",
            readyCount > 5 && "border-warning/25 bg-warning-soft text-warning",
          )}
        >
          {readyCount >= 1 && readyCount <= 5 && (
            <Icon name="check" size={12} strokeWidth={2.6} />
          )}
          {readyCount} de 5 no Grátis
        </span>
      </div>

      {state.error && (
        <Alert tone="warning" title="Atenção">
          {state.error}
        </Alert>
      )}

      <form
        id="onboarding-links-form"
        action={formAction}
        onSubmit={handleFormSubmit}
        className="flex flex-col gap-3"
        noValidate
      >
        <input type="hidden" name="links" value={serializedLinks} />

        {evaluatedDrafts.map(({ item, resolved }) => {
          const isPaused = Boolean(item.paused);
          const isUrlReady = resolved.status === "ready";
          const hasTitle = item.title.trim().length > 0;
          const missingTitle = !isPaused && isUrlReady && !hasTitle;
          const isReady = !isPaused && isUrlReady && hasTitle;
          const hasError = !isPaused && Boolean(item.error);
          const isWhatsapp = item.slotKind === "whatsapp";
          const isSocial =
            item.slotKind === "instagram" || item.slotKind === "tiktok";

          return (
            <div
              key={item.clientKey}
              className={cx(
                "flex flex-col gap-2.5 rounded-[10px] border bg-surface p-3.5",
                "transition-[border-color,opacity] duration-(--duration-base) ease-out",
                isPaused
                  ? "border-line opacity-60"
                  : hasError
                    ? "border-negative/50"
                    : isReady
                      ? "border-positive/45"
                      : "border-line",
              )}
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`Trocar ícone de ${item.title || "link"}`}
                  title="Trocar ícone"
                  onClick={() => setPickerTargetKey(item.clientKey)}
                  className={cx(
                    "grid size-10 shrink-0 cursor-pointer place-items-center rounded-[8px] border text-ink",
                    "transition-[border-color,background-color] duration-(--duration-fast) ease-out hover:border-ink",
                    isReady
                      ? "border-positive/35 bg-positive-soft/35"
                      : "border-line bg-paper",
                  )}
                >
                  <LinkIconGlyph iconRef={item.icon} size={19} />
                </button>

                <input
                  type="text"
                  aria-label={`Texto do botão (${item.ctaPlaceholder})`}
                  placeholder={item.ctaPlaceholder}
                  maxLength={80}
                  value={item.title}
                  onChange={(e) => updateTitle(item.clientKey, e.target.value)}
                  className={cx(
                    "h-10 min-w-0 flex-1 rounded-[8px] border px-3 text-body font-semibold text-ink transition-[border-color,background-color,box-shadow] duration-(--duration-fast) ease-out placeholder:font-normal placeholder:text-ink-muted focus:bg-surface focus:outline-none",
                    missingTitle
                      ? "border-warning bg-warning-soft/25 focus:border-warning focus:shadow-[0_0_0_1px_var(--warning)]"
                      : "border-line bg-paper/45 hover:border-line-strong focus:border-action focus:shadow-[0_0_0_1px_var(--action)]",
                  )}
                />

                <div className="flex shrink-0 items-center gap-0.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    radius="sm"
                    iconOnly
                    className="size-9 text-ink-muted hover:text-ink"
                    aria-label={`Editar ${item.title || "link"}`}
                    title="Editar"
                    onClick={() => openEditLinkModal(item)}
                  >
                    <Icon name="edit" size={16} />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    radius="sm"
                    iconOnly
                    aria-pressed={isPaused}
                    className={cx(
                      "size-9",
                      isPaused
                        ? "text-action hover:text-action-strong"
                        : "text-ink-muted hover:text-ink",
                    )}
                    aria-label={
                      isPaused
                        ? `Retomar ${item.title || "link"}`
                        : `Pausar ${item.title || "link"}`
                    }
                    title={isPaused ? "Retomar" : "Pausar"}
                    onClick={() => togglePauseDraft(item.clientKey)}
                  >
                    <Icon name={isPaused ? "play" : "pause"} size={16} />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    radius="sm"
                    iconOnly
                    className="size-9 text-ink-muted hover:bg-negative-soft hover:text-negative"
                    aria-label={`Excluir ${item.title || "link"}`}
                    title="Excluir"
                    onClick={() => removeDraft(item.clientKey)}
                  >
                    <Icon name="trash" size={16} />
                  </Button>
                </div>
              </div>

              <div
                className={cx(
                  "flex h-10 w-full items-center rounded-[8px] border",
                  "transition-[border-color,background-color,box-shadow] duration-(--duration-fast) ease-out",
                  hasError
                    ? "border-negative bg-surface focus-within:border-negative focus-within:shadow-[0_0_0_1px_var(--negative)]"
                    : isReady
                      ? "border-positive/45 bg-positive-soft/20 focus-within:border-positive focus-within:bg-surface focus-within:shadow-[0_0_0_1px_var(--positive)]"
                      : "border-line-strong/55 bg-paper/55 hover:border-ink-muted focus-within:border-action focus-within:bg-surface focus-within:shadow-[0_0_0_1px_var(--action)]",
                )}
              >
                {isWhatsapp && (
                  <span
                    aria-hidden="true"
                    className="shrink-0 border-r border-line pr-2.5 pl-3 text-body font-medium text-ink-muted select-none"
                  >
                    +55
                  </span>
                )}

                <input
                  type={isWhatsapp ? "tel" : isSocial ? "text" : "url"}
                  inputMode={isWhatsapp ? "tel" : isSocial ? "text" : "url"}
                  autoComplete={isWhatsapp ? "tel" : "off"}
                  aria-label={
                    isWhatsapp
                      ? "Telefone do WhatsApp com DDD"
                      : isSocial
                        ? `Perfil ou link de ${item.title || item.slotKind}`
                        : `Endereço de ${item.title || "link"}`
                  }
                  aria-invalid={hasError ? true : undefined}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={isWhatsapp ? undefined : 2048}
                  placeholder={item.placeholder}
                  value={item.url}
                  onChange={(e) => updateValue(item.clientKey, e.target.value)}
                  onBlur={() => validateValue(item.clientKey)}
                  className={cx(
                    "h-full min-w-0 flex-1 bg-transparent text-body text-ink placeholder:text-ink-muted focus:outline-none",
                    isWhatsapp ? "pl-2.5" : "pl-3",
                    isReady ? "pr-2" : "pr-3",
                  )}
                />

                {isReady && (
                  <span
                    aria-label="Link pronto para exibir"
                    className="mr-2.5 grid size-5 shrink-0 animate-pop-in place-items-center rounded-full bg-positive-soft text-positive"
                  >
                    <Icon name="check" size={12} strokeWidth={2.6} />
                  </span>
                )}
              </div>

              {isPaused ? (
                <p className="text-caption text-ink-muted">
                  Pausado · não aparece na página
                </p>
              ) : hasError ? (
                <p className="flex items-center gap-1.5 text-caption text-negative">
                  <Icon name="warning" size={14} className="shrink-0" />
                  {item.error}
                </p>
              ) : missingTitle ? (
                <p className="flex items-center gap-1.5 text-caption text-warning">
                  <Icon name="warning" size={14} className="shrink-0" />
                  Digite o texto do botão acima para ativar este link.
                </p>
              ) : isReady ? (
                <p className="truncate text-caption text-positive">
                  Pronto para exibir ·{" "}
                  <span className="font-medium">{resolved.preview}</span>
                </p>
              ) : null}
            </div>
          );
        })}

        <Button
          type="button"
          variant="outline"
          size="md"
          radius="sm"
          className="mt-1 self-start"
          onClick={openAddLinkModal}
        >
          <Icon name="plus" size={16} />
          Adicionar outro link
        </Button>
      </form>

      <Dialog
        open={Boolean(linkModal)}
        onClose={() => setLinkModal(null)}
        title={linkModal?.mode === "edit" ? "Editar link" : "Adicionar link"}
        actions={
          <>
            <Button variant="ghost" onClick={() => setLinkModal(null)}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={handleSaveModal}>
              {linkModal?.mode === "edit" ? "Salvar alterações" : "Adicionar link"}
            </Button>
          </>
        }
      >
        {linkModal && (
          <div className="flex flex-col gap-4 pt-1">
            {linkModal.mode === "add" && (
              <div className="flex flex-col gap-2">
                <span className="text-small font-semibold text-ink">
                  Principais
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {MODAL_PRESETS.map((preset) => {
                    const active = linkModal.presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          setLinkModal((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  presetId: preset.id,
                                  pixType:
                                    preset.id === "pix"
                                      ? (prev.pixType ?? "cpf")
                                      : undefined,
                                  slotKind: preset.slotKind,
                                  icon: preset.icon,
                                  ctaPlaceholder: preset.ctaPlaceholder,
                                  urlLabel: preset.urlLabel,
                                  urlPlaceholder: preset.urlPlaceholder,
                                  url:
                                    preset.id === "pix"
                                      ? formatPixInputMask(
                                          prev.pixType ?? "cpf",
                                          prev.url,
                                        )
                                      : preset.slotKind === "whatsapp"
                                        ? formatWhatsappInputMask(prev.url)
                                        : prev.url,
                                  error: undefined,
                                }
                              : prev,
                          )
                        }
                        className={cx(
                          "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-pill border px-3 text-caption font-medium transition-colors",
                          active
                            ? "border-ink bg-ink text-paper"
                            : "border-line bg-paper text-ink hover:border-line-strong",
                        )}
                      >
                        <LinkIconGlyph iconRef={preset.icon} size={14} />
                        <span>{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {linkModal.pixType && (
              <Alert
                tone="warning"
                title="Como funciona o Pix na página"
                className="border border-line bg-butter/65!"
              >
                Ao clicar no botão, o visitante copia sua chave Pix para pagar
                no app do banco. O pagamento não é feito diretamente pela página.
              </Alert>
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Escolher ícone do link"
                onClick={() => setModalIconPickerOpen(true)}
                className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-[10px] border border-line bg-paper text-ink transition-colors hover:border-line-strong"
              >
                <LinkIconGlyph iconRef={linkModal.icon} size={22} />
              </button>
              <div className="flex flex-col items-start gap-1">
                <span className="text-small font-semibold text-ink">Ícone</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  radius="sm"
                  className="h-7! min-h-7! border-0 bg-line/60! px-2.5 text-caption hover:bg-line!"
                  onClick={() => setModalIconPickerOpen(true)}
                >
                  Escolher ícone
                </Button>
              </div>
            </div>

            <Input
              label="Texto do botão *"
              placeholder={
                linkModal.ctaPlaceholder ?? "Ex.: Ver cardápio, Agendar horário"
              }
              maxLength={80}
              value={linkModal.title}
              onChange={(e) =>
                setLinkModal((prev) =>
                  prev ? { ...prev, title: e.target.value, error: undefined } : prev,
                )
              }
            />

            {linkModal.pixType && (
              <div className="flex flex-col gap-2">
                <span className="text-small font-semibold text-ink">
                  Tipo de chave
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PIX_TYPES.map((pt) => {
                    const active = linkModal.pixType === pt.id;
                    return (
                      <button
                        key={pt.id}
                        type="button"
                        onClick={() =>
                          setLinkModal((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  pixType: pt.id,
                                  url: "",
                                  error: undefined,
                                }
                              : prev,
                          )
                        }
                        className={cx(
                          "inline-flex h-8 cursor-pointer items-center rounded-pill border px-3 text-caption font-medium transition-colors",
                          active
                            ? "border-ink bg-ink text-paper"
                            : "border-line bg-paper text-ink hover:border-line-strong",
                        )}
                      >
                        {pt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <Input
              label={
                linkModal.pixType
                  ? `Chave Pix (${PIX_TYPES.find((p) => p.id === linkModal.pixType)?.label}) *`
                  : (linkModal.urlLabel ??
                    (linkModal.slotKind === "whatsapp"
                      ? "Telefone do WhatsApp *"
                      : linkModal.slotKind === "instagram" ||
                          linkModal.slotKind === "tiktok"
                        ? "Perfil ou link *"
                        : "Link ou chave Pix *"))
              }
              prefix={
                linkModal.slotKind === "whatsapp" ||
                linkModal.pixType === "phone"
                  ? "+55"
                  : undefined
              }
              inputMode={
                linkModal.pixType
                  ? PIX_TYPES.find((p) => p.id === linkModal.pixType)?.inputMode
                  : undefined
              }
              maxLength={
                linkModal.pixType
                  ? PIX_TYPES.find((p) => p.id === linkModal.pixType)?.maxLength
                  : undefined
              }
              placeholder={
                linkModal.pixType
                  ? PIX_TYPES.find((p) => p.id === linkModal.pixType)
                      ?.placeholder
                  : (linkModal.urlPlaceholder ??
                    (linkModal.slotKind === "whatsapp"
                      ? "(11) 99999-9999"
                      : "https://seusite.com.br ou chave Pix"))
              }
              value={linkModal.url}
              onChange={(e) => handleModalUrlChange(e.target.value)}
              error={linkModal.error}
            />
          </div>
        )}
      </Dialog>

      <IconPicker
        open={Boolean(pickerItem) || modalIconPickerOpen}
        value={
          modalIconPickerOpen
            ? (linkModal?.icon ?? "lm:link")
            : (pickerItem?.icon ?? "lm:link")
        }
        onSelect={(iconRef) => {
          if (modalIconPickerOpen) {
            setLinkModal((prev) =>
              prev ? { ...prev, icon: iconRef } : prev,
            );
            setModalIconPickerOpen(false);
            return;
          }
          if (!pickerTargetKey) return;
          setDrafts((prev) =>
            prev.map((d) =>
              d.clientKey === pickerTargetKey ? { ...d, icon: iconRef } : d,
            ),
          );
        }}
        onClose={() => {
          setModalIconPickerOpen(false);
          setPickerTargetKey(null);
        }}
      />
    </OnboardingShell>
  );
}
