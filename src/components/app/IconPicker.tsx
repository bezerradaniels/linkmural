"use client";

import { useMemo, useRef, useState } from "react";
import {
  Button,
  Dialog,
  Icon,
  Input,
  ProTag,
  optionClasses,
} from "@/components/ui";
import { filterIconGroups, iconLabel } from "@/lib/panel-helpers";
import { LinkIconGlyph } from "./LinkIconGlyph";

/**
 * IconPicker (design/components/IconPicker/README.md):
 * - Search with Portuguese synonyms ("zap", "insta", "cardápio")
 * - Optional Pro-only custom image upload
 * - 4 groups, 6-column grid
 * - Arrow-key navigation
 * - Opens as a bottom Sheet on mobile via <Dialog>
 */
export function IconPicker({
  open,
  value,
  allowImage = false,
  onUploadImage,
  onProBlocked,
  onSelect,
  onClose,
}: {
  open: boolean;
  value: string;
  allowImage?: boolean;
  onUploadImage?: () => void;
  onProBlocked?: (feature: string) => void;
  onSelect: (iconRef: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const gridRef = useRef<HTMLDivElement>(null);

  const groups = useMemo(() => filterIconGroups(query), [query]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) {
      return;
    }
    const buttons = Array.from(
      gridRef.current?.querySelectorAll<HTMLButtonElement>(
        "button[data-icon-ref]",
      ) ?? [],
    );
    if (buttons.length === 0) return;

    const idx = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (idx < 0) return;

    e.preventDefault();
    const step =
      e.key === "ArrowRight"
        ? 1
        : e.key === "ArrowLeft"
          ? -1
          : e.key === "ArrowDown"
            ? 6
            : -6;
    const next = Math.min(buttons.length - 1, Math.max(0, idx + step));
    buttons[next]?.focus();
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Escolher ícone"
      actions={
        <Button variant="ghost" onClick={onClose}>
          Fechar
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        {(onUploadImage || onProBlocked) && (
          <button
            type="button"
            onClick={() => {
              onClose();
              if (allowImage) {
                onUploadImage?.();
              } else {
                onProBlocked?.("Imagem no ícone");
              }
            }}
            className={optionClasses(
              value.startsWith("img:"),
              "flex items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-left",
            )}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-[8px] bg-paper text-ink">
                {value.startsWith("img:") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={value.slice(4)}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  <Icon name="image" size={18} />
                )}
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-small font-semibold text-ink">
                  {value.startsWith("img:")
                    ? "Trocar imagem própria"
                    : "Adicionar imagem"}
                </span>
                <span className="text-caption text-ink-muted">
                  Use uma foto ou logo no lugar do ícone
                </span>
              </span>
            </span>
            {!allowImage && <ProTag />}
          </button>
        )}

        <Input
          label="Buscar ícone"
          type="search"
          placeholder="Ex.: zap, insta, cardápio, pix…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <div
          ref={gridRef}
          onKeyDown={handleKeyDown}
          className="flex max-h-[50vh] flex-col gap-4 overflow-y-auto pr-1"
        >
          {groups.length === 0 ? (
            <p className="py-6 text-center text-small text-ink-muted">
              Nenhum ícone encontrado para “{query}”.
            </p>
          ) : (
            groups.map((g) => (
              <div key={g.group} className="flex flex-col gap-2">
                <span className="text-caption font-semibold tracking-wider text-ink-muted uppercase">
                  {g.group}
                </span>
                <div className="grid grid-cols-6 gap-2">
                  {g.icons.map((ref) => {
                    const selected = value === ref;
                    const label = iconLabel(ref);
                    return (
                      <button
                        key={ref}
                        type="button"
                        data-icon-ref={ref}
                        title={label}
                        aria-label={label}
                        aria-pressed={selected}
                        onClick={() => {
                          onSelect(ref);
                          onClose();
                        }}
                        className={optionClasses(
                          selected,
                          selected
                            ? "relative grid size-11 place-items-center rounded-[12px] border-2! border-[#34d399]! ring-2 ring-[#34d399]/25"
                            : "grid size-11 place-items-center rounded-[12px]",
                        )}
                      >
                        <LinkIconGlyph iconRef={ref} size={20} />
                        {selected && (
                          <span
                            aria-hidden
                            className="absolute -top-1.5 -right-1.5 grid size-4 place-items-center rounded-full bg-[#34d399] text-white shadow-xs"
                          >
                            <Icon name="check" size={10} strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Dialog>
  );
}
