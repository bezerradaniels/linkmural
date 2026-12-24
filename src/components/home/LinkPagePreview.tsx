import type { CSSProperties } from "react";
import { Icon } from "@/components/ui";
import type { IconName } from "@/components/ui/icons";
import type { Palette, TemplateKey } from "@/lib/styles";

/**
 * Illustration of a public page inside a phone frame. Pure markup, so it
 * renders on the server in the hero and inside the client model explorer.
 * Colors come from a style palette (or brand tokens), never from the panel UI.
 */

export type PreviewLink = { id: string; label: string; icon: IconName };

export type PreviewBusiness = {
  name: string;
  initials: string;
  bio: string;
  status: string;
  featured: PreviewLink;
  links: PreviewLink[];
};

export const SAMPLE_BUSINESS: PreviewBusiness = {
  name: "Padaria Doze",
  initials: "PD",
  bio: "Pães de fermentação natural · Salvador",
  status: "Aberto agora · até 19h",
  featured: { id: "whatsapp", label: "Pedir pelo WhatsApp", icon: "chat" },
  links: [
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

type Props = {
  palette: Palette;
  template: TemplateKey;
  business?: PreviewBusiness;
  /** Stagger the links in on load (hero only). */
  animate?: boolean;
  className?: string;
};

function stagger(animate: boolean | undefined): string {
  return animate ? "animate-rise" : "";
}

function delay(animate: boolean | undefined, index: number): CSSProperties {
  return animate ? { animationDelay: `${240 + index * 80}ms` } : {};
}

export function LinkPagePreview({
  palette,
  template,
  business = SAMPLE_BUSINESS,
  animate,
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
        <div className="flex items-center justify-between px-6 pt-3 pb-1 text-small font-semibold tabular-nums">
          <span>9:41</span>
          <span className="h-5 w-20 rounded-pill bg-ink" />
          <span className="w-8" />
        </div>

        {template === "balcao" && (
          <Balcao business={business} animate={animate} />
        )}
        {template === "mosaico" && (
          <Mosaico business={business} animate={animate} />
        )}
        {template === "cartao" && (
          <Cartao business={business} animate={animate} />
        )}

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
          Feito com linkmural
        </div>
      </div>
    </div>
  );
}

function Avatar({
  business,
  size = "size-16",
}: {
  business: PreviewBusiness;
  size?: string;
}) {
  return (
    <span
      className={`grid ${size} shrink-0 place-items-center rounded-full bg-(--pv-soft) text-body font-semibold text-(--pv-ink)`}
    >
      {business.initials}
    </span>
  );
}

function Status({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-small text-(--pv-muted)">
      <span className="size-2 rounded-full bg-positive" />
      {text}
    </span>
  );
}

function Actions() {
  const items: { icon: IconName; label: string }[] = [
    { icon: "contact", label: "Salvar contato" },
    { icon: "share", label: "Compartilhar" },
    { icon: "qr", label: "QR Code" },
  ];
  return (
    <div className="flex justify-center gap-2">
      {items.map((item) => (
        <span
          key={item.icon}
          title={item.label}
          className="grid size-10 place-items-center rounded-full border border-(--pv-line) bg-(--pv-surface)"
        >
          <Icon name={item.icon} size={18} />
        </span>
      ))}
    </div>
  );
}

function Featured({
  link,
  animate,
  className = "",
}: {
  link: PreviewLink;
  animate?: boolean;
  className?: string;
}) {
  return (
    <span
      style={delay(animate, 0)}
      className={`flex min-h-12 items-center gap-2.5 rounded-[16px] bg-(--pv-accent) px-4 text-body font-semibold text-(--pv-on-accent) ${stagger(animate)} ${className}`}
    >
      <Icon name={link.icon} size={18} />
      {link.label}
    </span>
  );
}

function Balcao({
  business,
  animate,
}: {
  business: PreviewBusiness;
  animate?: boolean;
}) {
  return (
    <div className="flex flex-col gap-4 px-5 pt-4">
      <div className="flex flex-col items-center gap-1.5 text-center">
        <Avatar business={business} />
        <span className="mt-1 text-body font-semibold">{business.name}</span>
        <span className="text-small text-(--pv-muted)">{business.bio}</span>
        <Status text={business.status} />
      </div>
      <Actions />
      <div className="flex flex-col gap-2">
        <Featured link={business.featured} animate={animate} />
        {business.links.map((link, i) => (
          <span
            key={link.id}
            style={delay(animate, i + 1)}
            className={`flex min-h-12 items-center gap-2.5 rounded-[16px] border border-(--pv-line) bg-(--pv-surface) px-4 text-body font-medium ${stagger(animate)}`}
          >
            <Icon name={link.icon} size={18} />
            <span className="flex-1">{link.label}</span>
            <Icon name="chevron" size={16} className="text-(--pv-muted)" />
          </span>
        ))}
      </div>
    </div>
  );
}

function Mosaico({
  business,
  animate,
}: {
  business: PreviewBusiness;
  animate?: boolean;
}) {
  return (
    <div className="flex flex-col gap-4 px-5 pt-4">
      <div className="flex items-center gap-3">
        <Avatar business={business} size="size-14" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-body font-semibold">{business.name}</span>
          <Status text={business.status} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Featured
          link={business.featured}
          animate={animate}
          className="col-span-2 min-h-16"
        />
        {business.links.map((link, i) => (
          <span
            key={link.id}
            style={delay(animate, i + 1)}
            className={`flex aspect-[1.15] flex-col justify-between rounded-[16px] border border-(--pv-line) bg-(--pv-surface) p-3.5 text-body leading-tight font-medium ${stagger(animate)}`}
          >
            <span className="grid size-9 place-items-center rounded-full bg-(--pv-soft)">
              <Icon name={link.icon} size={18} />
            </span>
            {link.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function Cartao({
  business,
  animate,
}: {
  business: PreviewBusiness;
  animate?: boolean;
}) {
  return (
    <div className="flex flex-col gap-4 px-4 pt-3">
      <div className="overflow-hidden rounded-[22px] border border-(--pv-line) bg-(--pv-surface)">
        <div className="h-16 bg-(--pv-soft)" />
        <div className="-mt-8 flex flex-col gap-1 px-4 pb-4">
          <span className="self-start rounded-full border-4 border-(--pv-surface)">
            <Avatar business={business} size="size-14" />
          </span>
          <span className="text-body font-semibold">{business.name}</span>
          <span className="text-small text-(--pv-muted)">{business.bio}</span>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Featured
              link={{ ...business.featured, label: "WhatsApp" }}
              animate={animate}
              className="justify-center"
            />
            <span
              style={delay(animate, 1)}
              className={`flex min-h-12 items-center justify-center gap-2 rounded-[16px] border border-(--pv-line) text-body font-semibold ${stagger(animate)}`}
            >
              <Icon name="contact" size={18} />
              Salvar
            </span>
          </div>
        </div>
      </div>
      <div className="flex flex-col divide-y divide-(--pv-line) px-1">
        {business.links.map((link, i) => (
          <span
            key={link.id}
            style={delay(animate, i + 2)}
            className={`flex min-h-11 items-center gap-2.5 text-body font-medium ${stagger(animate)}`}
          >
            <Icon name={link.icon} size={18} className="text-(--pv-muted)" />
            <span className="flex-1">{link.label}</span>
            <Icon name="arrow" size={16} className="text-(--pv-muted)" />
          </span>
        ))}
      </div>
    </div>
  );
}
