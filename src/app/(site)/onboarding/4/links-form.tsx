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
import { Alert, Button, Icon, cx } from "@/components/ui";
import { detectLink } from "@/lib/link-detect";
import {
  extractSocialDisplayValue,
  extractWhatsappDisplayValue,
  formatWhatsappInputMask,
  resolveOnboardingLink,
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
    ctaPlaceholder: "Ex.: Chamar no WhatsApp",
    icon: "si:whatsapp",
    placeholder: "(11) 99999-9999 ou 0800 123 4567",
  },
  {
    slotKind: "instagram",
    title: "Instagram",
    ctaPlaceholder: "Ex.: Seguir no Instagram",
    icon: "si:instagram",
    placeholder: "seuperfil ou instagram.com/seuperfil",
  },
  {
    slotKind: "tiktok",
    title: "TikTok",
    ctaPlaceholder: "Ex.: Vídeos no TikTok",
    icon: "si:tiktok",
    placeholder: "seuperfil ou tiktok.com/@seuperfil",
  },
  {
    slotKind: "site",
    title: "Site ou YouTube",
    ctaPlaceholder: "Ex.: Meu canal / Loja oficial",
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
  error?: string;
};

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
        title: slot.title,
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

  function addExtraLink() {
    setDrafts((prev) => [
      ...prev,
      {
        clientKey: `extra-${Date.now()}`,
        slotKind: "custom",
        title: "",
        ctaPlaceholder: "Texto do botão (ex.: Ver cardápio, Agendar)",
        titleEdited: false,
        url: "",
        icon: "lm:link",
        placeholder: "Cole qualquer link ou chave Pix",
      },
    ]);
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
    () => evaluatedDrafts.filter((d) => d.resolved.status === "ready").length,
    [evaluatedDrafts],
  );

  const serializedLinks = useMemo(() => {
    const readyItems = evaluatedDrafts.flatMap(({ item, resolved }) => {
      if (resolved.status !== "ready") return [];
      return [
        {
          id: item.id,
          title: item.title.trim() || resolved.title || "Link",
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
          const isReady = resolved.status === "ready";
          const hasError = Boolean(item.error);
          const isWhatsapp = item.slotKind === "whatsapp";
          const isSocial =
            item.slotKind === "instagram" || item.slotKind === "tiktok";

          return (
            <div
              key={item.clientKey}
              className={cx(
                "flex flex-col gap-2.5 rounded-[10px] border bg-surface p-3.5",
                "transition-[border-color] duration-(--duration-base) ease-out",
                hasError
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
                  className="h-10 min-w-0 flex-1 rounded-[8px] border border-line bg-paper/45 px-3 text-body font-semibold text-ink transition-[border-color,background-color,box-shadow] duration-(--duration-fast) ease-out placeholder:font-normal placeholder:text-ink-muted hover:border-line-strong focus:border-action focus:bg-surface focus:shadow-[0_0_0_1px_var(--action)] focus:outline-none"
                />

                {!item.isDefault && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    radius="sm"
                    iconOnly
                    className="size-10 text-ink-muted hover:text-ink"
                    aria-label={`Remover ${item.title || "link"}`}
                    onClick={() => removeDraft(item.clientKey)}
                  >
                    <Icon name="close" size={16} />
                  </Button>
                )}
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

              {hasError ? (
                <p className="flex items-center gap-1.5 text-caption text-negative">
                  <Icon name="warning" size={14} className="shrink-0" />
                  {item.error}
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
          onClick={addExtraLink}
        >
          <Icon name="plus" size={16} />
          Adicionar outro link
        </Button>
      </form>

      <IconPicker
        open={Boolean(pickerItem)}
        value={pickerItem?.icon ?? "lm:link"}
        onSelect={(iconRef) => {
          if (!pickerTargetKey) return;
          setDrafts((prev) =>
            prev.map((d) =>
              d.clientKey === pickerTargetKey ? { ...d, icon: iconRef } : d,
            ),
          );
        }}
        onClose={() => setPickerTargetKey(null)}
      />
    </OnboardingShell>
  );
}
