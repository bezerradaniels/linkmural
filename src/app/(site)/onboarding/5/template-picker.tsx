"use client";

import { useState, useTransition, type ReactNode } from "react";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import { Alert, Button, Icon, cx } from "@/components/ui";
import type { TemplateKey } from "@/lib/styles";
import { saveTemplateAction } from "../actions";

const TEMPLATE_META: {
  key: TemplateKey;
  label: string;
  description: string;
}[] = [
  {
    key: "balcao",
    label: "Balcão",
    description:
      "Ação principal em destaque, atalhos rápidos no topo e links logo abaixo.",
  },
  {
    key: "mosaico",
    label: "Mosaico",
    description:
      "Capa ampla com degradê suave, perfil centralizado e foco nos links.",
  },
  {
    key: "cartao",
    label: "Cartão",
    description:
      "Cartão de visita digital no topo com capa integrada e links abaixo.",
  },
];

export function TemplatePicker({
  slug,
  initialTemplate,
  previews,
}: {
  slug: string;
  initialTemplate: TemplateKey;
  previews: Record<TemplateKey, ReactNode>;
}) {
  const [selected, setSelected] = useState<TemplateKey>(initialTemplate);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleContinue() {
    if (!selected) return;
    setError(null);
    const fd = new FormData();
    fd.set("template", selected);
    startTransition(async () => {
      try {
        await saveTemplateAction(fd);
      } catch (err) {
        if ((err as { digest?: string })?.digest?.startsWith("NEXT_REDIRECT")) {
          throw err;
        }
        setError("Não conseguimos salvar o modelo agora. Tente de novo.");
      }
    });
  }

  return (
    <OnboardingShell
      step={5}
      title="Escolha o modelo da página"
      subtitle="Prévia com os seus dados reais. Você pode mudar de modelo quando quiser."
      backHref="/onboarding/4"
      slug={slug}
      footer={
        <Button
          type="button"
          size="lg"
          radius="md"
          className="w-full"
          loading={isPending}
          disabled={!selected || isPending}
          onClick={handleContinue}
        >
          {isPending ? "Salvando…" : "Continuar"}
        </Button>
      }
    >
      {error && (
        <Alert tone="error" title="Ops">
          {error}
        </Alert>
      )}

      <div
        role="radiogroup"
        aria-label="Modelos de página"
        className="flex flex-col gap-3.5"
      >
        {TEMPLATE_META.map((item) => {
          const isSelected = selected === item.key;
          return (
            <div
              key={item.key}
              role="radio"
              tabIndex={0}
              aria-checked={isSelected}
              onClick={() => setSelected(item.key)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelected(item.key);
                }
              }}
              className={cx(
                "flex cursor-pointer flex-col gap-3 rounded-[10px] border-2 bg-surface p-4 text-left",
                "transition-[border-color] duration-(--duration-fast) ease-out",
                isSelected
                  ? "border-action"
                  : "border-line hover:border-line-strong",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="font-display text-body font-semibold text-ink">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block text-small text-ink-muted">
                    {item.description}
                  </span>
                </div>
                <span
                  aria-hidden
                  className={cx(
                    "grid size-5 shrink-0 place-items-center rounded-full border-2",
                    isSelected
                      ? "border-action bg-action text-on-action"
                      : "border-line-strong bg-transparent",
                  )}
                >
                  {isSelected && <Icon name="check" size={12} strokeWidth={2.6} />}
                </span>
              </div>

              <div
                aria-hidden
                inert
                className="pointer-events-none relative h-[268px] w-full overflow-hidden rounded-[8px] border border-line select-none"
              >
                <div className="w-[172.4%] origin-top-left scale-[0.58]">
                  {previews[item.key]}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </OnboardingShell>
  );
}
