"use client";

import { useState } from "react";
import { cx } from "@/components/ui";
import {
  STYLES,
  STYLE_KEYS,
  TEMPLATES,
  type StyleKey,
  type TemplateKey,
} from "@/lib/styles";
import { LinkPagePreview } from "./LinkPagePreview";

const TEMPLATE_ORDER: TemplateKey[] = ["balcao", "mosaico", "cartao"];

const TEMPLATE_TEXT: Record<TemplateKey, string> = {
  balcao:
    "Lista em pé com o botão principal no topo. Bom para quem atende pelo WhatsApp.",
  mosaico:
    "Blocos lado a lado, de dois tamanhos. Bom para cardápio, catálogo e portfólio.",
  cartao:
    "Cartão de visita com ações grandes e links compactos. Bom para profissionais.",
};

/** Model × style picker over the ink band, with a live phone preview. */
export function ModelExplorer({ children }: { children?: React.ReactNode }) {
  const [template, setTemplate] = useState<TemplateKey>("balcao");
  const [style, setStyle] = useState<StyleKey>("pop");

  return (
    <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_auto] lg:gap-24">
      <div className="flex flex-col gap-10">
        {children && (
          <div className="flex max-w-2xl flex-col gap-5">{children}</div>
        )}
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-4 text-body-lg font-semibold text-paper">
            Modelo
          </legend>
          <div className="inline-flex w-full max-w-md rounded-pill bg-paper/10 p-1">
            {TEMPLATE_ORDER.map((key) => {
              const active = key === template;
              return (
                <label
                  key={key}
                  className={cx(
                    "relative flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-pill text-body-lg font-medium",
                    "transition-[background-color,color] duration-(--duration-base) ease-out",
                    "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent",
                    active
                      ? "bg-paper text-ink"
                      : "text-paper/70 hover:text-paper",
                  )}
                >
                  <input
                    type="radio"
                    name="modelo"
                    value={key}
                    checked={active}
                    onChange={() => setTemplate(key)}
                    className="sr-only"
                  />
                  {TEMPLATES[key]}
                </label>
              );
            })}
          </div>
          <p className="max-w-[44ch] text-body-lg text-paper/70">
            {TEMPLATE_TEXT[template]}
          </p>
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-4 text-body-lg font-semibold text-paper">
            Estilo:{" "}
            <span className="font-normal text-paper/70">
              {STYLES[style].label}
            </span>
          </legend>
          <div className="grid max-w-md grid-cols-4 gap-x-3 gap-y-4 sm:grid-cols-8 sm:gap-3 lg:grid-cols-4 xl:grid-cols-8">
            {STYLE_KEYS.map((key) => {
              const palette = STYLES[key].palette;
              const active = key === style;
              return (
                <label
                  key={key}
                  title={STYLES[key].label}
                  className="group flex cursor-pointer flex-col items-center"
                >
                  <input
                    type="radio"
                    name="estilo"
                    value={key}
                    checked={active}
                    onChange={() => setStyle(key)}
                    className="peer sr-only"
                    aria-label={STYLES[key].label}
                  />
                  <span
                    style={{ background: palette.bg }}
                    className={cx(
                      "relative grid size-12 place-items-center rounded-full ring-offset-2 ring-offset-ink",
                      "transition-[box-shadow,transform] duration-(--duration-base) ease-out group-hover:scale-105",
                      "peer-focus-visible:ring-2 peer-focus-visible:ring-accent",
                      active ? "ring-2 ring-paper" : "ring-1 ring-paper/20",
                    )}
                  >
                    <span
                      style={{ background: palette.accent }}
                      className="size-5 rounded-full"
                    />
                  </span>
                  <span
                    className={cx(
                      "mt-1.5 text-[12px] leading-tight",
                      active ? "font-semibold text-paper" : "text-paper/70",
                    )}
                  >
                    {STYLES[key].label}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>

      <div className="mx-auto w-full max-w-[320px]">
        <LinkPagePreview
          key={`${template}-${style}`}
          palette={STYLES[style].palette}
          template={template}
          className="h-[600px] animate-fade-in outline-1 outline-paper/20"
        />
      </div>
    </div>
  );
}
