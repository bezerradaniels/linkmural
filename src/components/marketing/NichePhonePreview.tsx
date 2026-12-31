import {
  BRAND_PALETTE,
  LinkPagePreview,
} from "@/components/home/LinkPagePreview";
import type { IconName } from "@/components/ui/icons";
import type { NicheItem } from "@/lib/niches";

/** First match wins, so the more specific words come first. */
const ICONS: [RegExp, IconName][] = [
  [/avaliaç(ão|ões).*google|depoimento|resultados|5★/i, "reviews"],
  [/whatsapp|falar com/i, "chat"],
  [/como chegar|localização|endereço|maps|mesa/i, "pin"],
  [/agendar|reunião|ingressos/i, "calendar"],
  [/cardápio|menu|tabela|tratamentos|serviços|áreas/i, "menu"],
  [/pedir|comprar|catálogo|achadinhos/i, "bag"],
  [/simular|orçamento|convênios/i, "payment"],
  [/portfólio|pinterest|imóve(l|is)/i, "image"],
  [/youtube|spotify|music|aulas/i, "play"],
  [/newsletter|publis/i, "mail"],
  [/guia|artigos|materiais/i, "pdf"],
];

function iconFor(title: string): IconName {
  return ICONS.find(([words]) => words.test(title))?.[1] ?? "link";
}

/** Example page for a niche, in the same phone as the home preview. */
export function NichePhonePreview({ niche }: { niche: NicheItem }) {
  const { preview } = niche;
  const initials = preview.displayName
    .replace(/^(Dra?\.|Dr\.)\s+/, "")
    .split(/\s+/)
    .filter((w) => /^\p{L}/u.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <figure className="w-[300px] sm:w-[320px]">
      <figcaption className="sr-only">
        Exemplo de página do linkmural para {niche.name}:{" "}
        {preview.links.map((l) => l.title).join(", ")}
      </figcaption>
      <LinkPagePreview
        palette={BRAND_PALETTE}
        footer="Modelo ilustrativo"
        business={{
          name: preview.displayName,
          initials,
          bio: preview.tagline,
          place: preview.city,
          links: preview.links.map((link) => ({
            id: link.title,
            label: link.title,
            subtitle: link.subtitle,
            icon: iconFor(link.title),
          })),
        }}
      />
    </figure>
  );
}
