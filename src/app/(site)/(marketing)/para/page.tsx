import type { Metadata } from "next";
import { MarketingChrome } from "@/components/marketing/MarketingChrome";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ClosingBand,
  H2,
  LinkList,
  PageIntro,
  Section,
} from "@/components/site/blocks";
import {
  getNichesByVertical,
  VERTICAL_LABELS,
  type NicheVertical,
} from "@/lib/niches";
import { siteUrl } from "@/lib/redirect";
import { buildBreadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Link na bio por nicho e profissão",
  description:
    "Veja modelos prontos de link na bio em Bento Grid para médicos, advogados, dentistas, restaurantes, lojas, criadores, infoprodutores e agências.",
  alternates: { canonical: `${siteUrl()}/para` },
};

const VERTICAL_ORDER: NicheVertical[] = [
  "profissionais",
  "negocios-locais",
  "criadores-b2b",
];

export default function ParaIndexPage() {
  const base = siteUrl();

  return (
    <MarketingChrome>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Início", url: base },
          { name: "Para seu nicho", url: `${base}/para` },
        ])}
      />

      <PageIntro
        crumbs={[{ href: "/", label: "Início" }, { label: "Para seu nicho" }]}
        title="Link na bio pensado para o seu nicho"
        lead="Escolha sua profissão ou tipo de negócio para ver quais links mais convertem, uma prévia da página e recomendações práticas."
        fofo={{ pose: "ola", alt: "Fofo, o mascote do Linkmural, acenando" }}
      />

      {VERTICAL_ORDER.map((vertical, i) => (
        <Section key={vertical} divider={i > 0}>
          <h2 className={H2}>{VERTICAL_LABELS[vertical]}</h2>
          <LinkList
            columns={2}
            items={getNichesByVertical(vertical).map((niche) => ({
              href: `/para/${niche.slug}`,
              label: `Link na bio para ${niche.name}`,
              detail: niche.subtitle,
            }))}
          />
        </Section>
      ))}

      <ClosingBand
        title="Não encontrou seu ramo?"
        text="O linkmural se adapta a qualquer negócio. Comece grátis e ajuste cores, fontes, logo e capa do seu jeito."
        source="para"
      />
    </MarketingChrome>
  );
}
