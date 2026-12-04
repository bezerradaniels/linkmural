import type { Metadata } from "next";
import Link from "next/link";
import { MarketingChrome } from "@/components/marketing/MarketingChrome";
import { JsonLd } from "@/components/seo/JsonLd";
import { ClosingBand, PageIntro, Section } from "@/components/site/blocks";
import { Icon } from "@/components/ui";
import { siteUrl } from "@/lib/redirect";
import { buildBreadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Ferramentas gratuitas de marketing e link na bio",
  description:
    "Ferramentas gratuitas do linkmural sem cadastro: gerador de links UTM com planilha editável, exportação CSV/Google Sheets e QR Code.",
  alternates: { canonical: `${siteUrl()}/ferramentas` },
};

const UTM_POINTS = [
  "Campos guiados e presets de Instagram, WhatsApp, Meta Ads e Google Ads",
  "Planilha editável com vários links de uma vez",
  "QR Code para cada link",
  "Exportação para CSV ou Google Sheets",
];

export default function FerramentasIndexPage() {
  const base = siteUrl();

  return (
    <MarketingChrome>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Início", url: base },
          { name: "Ferramentas", url: `${base}/ferramentas` },
        ])}
      />

      <PageIntro
        crumbs={[{ href: "/", label: "Início" }, { label: "Ferramentas" }]}
        title="Ferramentas grátis para rastrear e divulgar seus links"
        lead="Utilitários para negócios, criadores e times de marketing usarem direto no navegador, sem criar conta."
        fofo={{
          pose: "metricas",
          alt: "Fofo, o mascote do Linkmural, mostrando um gráfico",
        }}
      />

      <Section>
        <Link
          href="/ferramentas/gerador-de-utm"
          className="group grid grid-cols-1 gap-8 rounded-[28px] border border-line bg-surface p-7 transition-[border-color] duration-(--duration-base) ease-out hover:border-ink sm:p-10 lg:grid-cols-2 lg:gap-16"
        >
          <div className="flex flex-col items-start gap-5">
            <span className="grid size-12 place-items-center rounded-[12px] bg-accent-soft text-ink">
              <Icon name="chart" size={24} />
            </span>
            <h2 className="font-display text-[clamp(2rem,4.2vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-balance text-ink">
              Gerador de UTM com planilha
            </h2>
            <p className="max-w-[46ch] text-body-lg text-ink-muted">
              Monte vários links rastreáveis de uma vez e descubra qual rede,
              anúncio ou botão trouxe cada visita.
            </p>
            <span className="mt-auto inline-flex min-h-11 items-center gap-1.5 text-body-lg font-semibold text-accent-text">
              Abrir o gerador de UTM
              <Icon
                name="arrow"
                size={18}
                className="transition-transform duration-(--duration-base) ease-out group-hover:translate-x-0.5"
              />
            </span>
          </div>
          <ul className="flex flex-col self-center border-t border-line">
            {UTM_POINTS.map((point) => (
              <li
                key={point}
                className="flex items-start gap-3 border-b border-line py-4 text-body-lg text-ink"
              >
                <Icon
                  name="check"
                  size={20}
                  className="mt-[3px] shrink-0 text-ink"
                />
                {point}
              </li>
            ))}
          </ul>
        </Link>
      </Section>

      <ClosingBand
        title="Junte todos os seus links numa página só"
        text="WhatsApp, Pix, serviços e links rastreáveis numa página rápida, com cliques prontos para ver no painel."
        source="ferramentas"
      />
    </MarketingChrome>
  );
}
