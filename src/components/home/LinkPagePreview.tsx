import type { CSSProperties } from "react";
import { Icon } from "@/components/ui";
import type { IconName } from "@/components/ui/icons";
import type { Palette } from "@/lib/styles";

/**
 * Illustration of a public page inside a phone frame, with the same parts as
 * public-page/PageLayout.tsx. Pure markup, so it renders on the server and
 * inside the client style explorer.
 * Colors come from a style palette (or brand tokens), never from the panel UI.
 */

export type PreviewLink = {
  id: string;
  label: string;
  icon: IconName;
  subtitle?: string;
};

export type PreviewBusiness = {
  name: string;
  initials: string;
  bio: string;
  /** "Aberto agora" pill. */
  status?: string;
  /** City pill. */
  place?: string;
  links: PreviewLink[];
};

export const SAMPLE_BUSINESS: PreviewBusiness = {
  name: "Padaria Doze",
  initials: "PD",
  bio: "Pães de fermentação natural, todo dia.",
  status: "Aberto agora",
  place: "Salvador, BA",
  links: [
    { id: "whatsapp", label: "Pedir pelo WhatsApp", icon: "chat" },
    { id: "cardapio", label: "Cardápio da semana", icon: "menu" },
    { id: "chegar", label: "Como chegar", icon: "map" },
    { id: "encomendas", label: "Encomendas de Natal", icon: "calendar" },
    { id: "avaliacoes", label: "Avaliações", icon: "reviews" },
  ],
};

/** Brand v2 tokens as a palette, so the hero follows light and dark themes. */
export const BRAND_PALETTE: Palette = {
  bg: "var(--paper)",
  surface: "var(--surface)",
  ink: "var(--ink)",
  muted: "var(--ink-muted)",
  accent: "var(--accent)",
  onAccent: "var(--on-accent)",
  line: "var(--line)",
  soft: "var(--accent-soft)",
};

const ROUND =
  "grid size-9 place-items-center rounded-full bg-[color-mix(in_srgb,var(--pv-bg)_88%,transparent)] shadow-[0_1px_4px_rgba(0,0,0,0.14)]";
const PILL =
  "inline-flex h-7 items-center gap-1.5 rounded-full bg-(--pv-soft) px-2.5 text-caption font-medium";

type Props = {
  palette: Palette;
  business?: PreviewBusiness;
  /** Line at the foot of the page. */
  footer?: string;
  className?: string;
};

export function LinkPagePreview({
  palette,
  business = SAMPLE_BUSINESS,
  footer = "Feito com linkmural",
  className = "",
}: Props) {
  const vars = {
    "--pv-bg": palette.bg,
    "--pv-surface": palette.surface,
    "--pv-ink": palette.ink,
    "--pv-muted": palette.muted,
    "--pv-accent": palette.accent,
    "--pv-on-accent": palette.onAccent,
    "--pv-line": palette.line,
    "--pv-soft": palette.soft,
  } as CSSProperties;

  return (
    <div
      aria-hidden="true"
      className={`relative rounded-[44px] border-[9px] border-ink bg-ink shadow-lg ${className}`}
    >
      <div
        style={vars}
        className="relative flex h-full flex-col overflow-hidden rounded-[35px] bg-(--pv-bg) text-(--pv-ink) transition-[background-color,color] duration-(--duration-base) ease-out"
      >
        <div className="relative h-28 shrink-0 bg-(--pv-accent) bg-[radial-gradient(circle_at_85%_20%,rgba(255,255,255,0.22),transparent_55%),linear-gradient(135deg,rgba(0,0,0,0.06),rgba(0,0,0,0.22))]">
          <span className="absolute top-3 left-1/2 h-5 w-20 -translate-x-1/2 rounded-pill bg-ink" />
          <div className="absolute inset-x-4 top-11 flex justify-between">
            <span className={ROUND}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/linkmural-simbolo-principal.svg"
                alt=""
                width={18}
                height={18}
                loading="lazy"
                decoding="async"
              />
            </span>
            <span className={ROUND}>
              <Icon name="share" size={17} />
            </span>
          </div>
        </div>

        <Layout business={business} />

        <div className="mt-auto flex items-center justify-center gap-1.5 pt-4 pb-5 text-small text-(--pv-muted)">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/linkmural-simbolo-principal.svg"
            alt=""
            width={16}
            height={16}
            loading="lazy"
            decoding="async"
          />
          {footer}
        </div>
      </div>
    </div>
  );
}

function Layout({ business }: { business: PreviewBusiness }) {
  return (
    <div className="flex flex-col gap-3 px-5">
      <div className="flex flex-col items-start gap-2">
        <span className="relative -mt-8 grid size-16 shrink-0 place-items-center rounded-full border-4 border-(--pv-bg) bg-(--pv-surface) text-body font-semibold shadow-sm">
          {business.initials}
        </span>
        <span className="text-title leading-tight font-bold tracking-[-0.02em]">
          {business.name}
        </span>
        {(business.status || business.place) && (
          <span className="flex flex-wrap gap-1.5">
            {business.status && (
              <span className={PILL}>
                <span className="size-2 rounded-full bg-positive" />
                {business.status}
              </span>
            )}
            {business.place && (
              <span className={PILL}>
                <Icon name="pin" size={13} />
                {business.place}
              </span>
            )}
          </span>
        )}
        <span className="text-small text-(--pv-muted)">{business.bio}</span>
      </div>

      <div className="flex flex-col gap-2 pt-1">
        {business.links.map((link) => (
          <span
            key={link.id}
            className="flex min-h-13 items-center gap-3 rounded-[16px] border border-(--pv-line) bg-(--pv-surface) px-3 py-2"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-(--pv-soft)">
              <Icon name={link.icon} size={17} />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-small leading-tight font-semibold">
                {link.label}
              </span>
              {link.subtitle && (
                <span className="text-caption leading-snug text-(--pv-muted)">
                  {link.subtitle}
                </span>
              )}
            </span>
            <Icon
              name="arrow"
              size={15}
              className="shrink-0 text-(--pv-muted)"
            />
          </span>
        ))}
      </div>
    </div>
  );
}
