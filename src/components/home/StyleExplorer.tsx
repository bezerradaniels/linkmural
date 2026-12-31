"use client";

import { useState } from "react";
import { cx } from "@/components/ui";
import { STYLES, STYLE_KEYS, type StyleKey } from "@/lib/styles";
import { LinkPagePreview } from "./LinkPagePreview";

/** Style picker over the ink band, with a live phone preview. */
export function StyleExplorer({ children }: { children?: React.ReactNode }) {
  const [style, setStyle] = useState<StyleKey>("pop");

  return (
    <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1fr_auto] lg:gap-24">
      <div className="flex flex-col gap-10">
        {children && (
          <div className="flex max-w-2xl flex-col gap-5">{children}</div>
        )}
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
          key={style}
          palette={STYLES[style].palette}
          className="h-[600px] animate-fade-in outline-1 outline-paper/20"
        />
      </div>
    </div>
  );
}
