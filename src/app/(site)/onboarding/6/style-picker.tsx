"use client";

import { useState, useTransition } from "react";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import { Alert, Button, Icon, cx } from "@/components/ui";
import { publicFont } from "@/lib/public-fonts";
import { STYLE_KEYS, STYLES, type StyleKey } from "@/lib/styles";
import { saveStyleAction } from "../actions";

export function StylePicker({
  slug,
  initialStyle,
}: {
  slug: string;
  initialStyle: StyleKey;
}) {
  const [selected, setSelected] = useState<StyleKey>(initialStyle);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function submit(skip = false) {
    setError(null);
    const fd = new FormData();
    fd.set("style", selected);
    if (skip) fd.set("skip", "1");
    startTransition(async () => {
      try {
        await saveStyleAction(fd);
      } catch (err) {
        if ((err as { digest?: string })?.digest?.startsWith("NEXT_REDIRECT")) {
          throw err;
        }
        setError("Não conseguimos salvar o estilo agora. Tente de novo.");
      }
    });
  }

  return (
    <OnboardingShell
      step={6}
      title="Escolha o estilo da sua página"
      subtitle="Paleta e tipografia prontas para o seu negócio. Você pode trocar quando quiser."
      backHref="/onboarding/4"
      slug={slug}
      footer={
        <>
          <Button
            type="button"
            size="lg"
            radius="md"
            className="w-full"
            loading={isPending}
            disabled={!selected || isPending}
            onClick={() => submit(false)}
          >
            {isPending ? "Salvando…" : "Continuar"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="md"
            radius="md"
            className="w-full"
            disabled={isPending}
            onClick={() => submit(true)}
          >
            Pular (usar o Clássico)
          </Button>
        </>
      }
    >
      {error && (
        <Alert tone="error" title="Ops">
          {error}
        </Alert>
      )}

      <div
        role="radiogroup"
        aria-label="Estilos disponíveis"
        className="grid grid-cols-2 gap-3"
      >
        {STYLE_KEYS.map((key) => {
          const style = STYLES[key];
          const font = publicFont(style.font);
          const isSelected = selected === key;

          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setSelected(key)}
              className={cx(
                "group relative flex min-h-[152px] cursor-pointer flex-col justify-between overflow-hidden rounded-[16px] border-2 p-3.5 text-left",
                "transition-[transform,border-color] duration-(--duration-fast) ease-out active:scale-[0.98]",
                isSelected
                  ? "border-positive"
                  : "border-line hover:border-line-strong",
              )}
              style={{
                backgroundColor: style.palette.bg,
                color: style.palette.ink,
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden
                    className="grid size-7 shrink-0 place-items-center rounded-[6px] text-caption font-bold"
                    style={{
                      backgroundColor: style.palette.accent,
                      color: style.palette.onAccent,
                    }}
                  >
                    {style.label.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <span
                      className={`${font.className} block truncate text-[16px] leading-tight font-bold`}
                      style={{ fontFamily: font.family }}
                    >
                      {style.label}
                    </span>
                    <span
                      className="block truncate text-caption"
                      style={{ color: style.palette.muted }}
                    >
                      {style.font}
                    </span>
                  </div>
                </div>

                {isSelected && (
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-positive text-surface">
                    <Icon name="check" size={12} strokeWidth={2.6} />
                  </span>
                )}
              </div>

              {/* Mini preview bars */}
              <div className="mt-3 flex flex-col gap-1.5">
                <span
                  className="flex h-6 items-center justify-between rounded-[6px] px-2 text-[10.5px] font-semibold"
                  style={{
                    backgroundColor: style.palette.accent,
                    color: style.palette.onAccent,
                  }}
                >
                  <span>WhatsApp</span>
                  <Icon name="arrow" size={11} />
                </span>
                <span
                  className="flex h-6 items-center justify-between rounded-[6px] border px-2 text-caption font-semibold"
                  style={{
                    backgroundColor: style.palette.surface,
                    borderColor: style.palette.line,
                    color: style.palette.ink,
                  }}
                >
                  <span className="truncate">Instagram</span>
                  <Icon name="arrow" size={11} />
                </span>
                <span
                  className="flex h-6 items-center justify-between rounded-[6px] border px-2 text-caption font-semibold"
                  style={{
                    backgroundColor: style.palette.surface,
                    borderColor: style.palette.line,
                    color: style.palette.ink,
                  }}
                >
                  <span className="truncate">Site</span>
                  <Icon name="arrow" size={11} />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </OnboardingShell>
  );
}
