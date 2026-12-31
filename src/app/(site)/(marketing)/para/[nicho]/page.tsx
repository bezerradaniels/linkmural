import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MarketingChrome } from "@/components/marketing/MarketingChrome";
import { NichePhonePreview } from "@/components/marketing/NichePhonePreview";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  AnswerBlock,
  ClosingBand,
  FaqSection,
  H2,
  H3,
  LinkList,
  PageIntro,
  Section,
} from "@/components/site/blocks";
import { buttonClasses } from "@/components/ui";
import { comparisonLabel, getComparisonBySlug } from "@/lib/comparisons";
import { getNicheBySlug, NICHE_SLUGS } from "@/lib/niches";
import { appHref, siteUrl } from "@/lib/redirect";
import {
  buildBreadcrumbSchema,
  buildFaqPageSchema,
  buildSoftwareApplicationSchema,
} from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return NICHE_SLUGS.map((nicho) => ({ nicho }));
}

type Props = { params: Promise<{ nicho: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { nicho } = await params;
  const item = getNicheBySlug(nicho);
  if (!item) return { title: "Nicho não encontrado" };

  const url = `${siteUrl()}/para/${item.slug}`;
  return {
    title: item.metaTitle,
    description: item.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      title: `${item.metaTitle} · linkmural`,
      description: item.metaDescription,
      url,
      siteName: "linkmural",
      type: "website",
    },
  };
}

export default async function NicheDetailPage({ params }: Props) {
  const { nicho } = await params;
  const item = getNicheBySlug(nicho);
  if (!item) notFound();

  const base = siteUrl();
  const pageUrl = `${base}/para/${item.slug}`;
  const relatedNiches = item.relatedSlugs
    .map((slug) => getNicheBySlug(slug))
    .filter((n): n is NonNullable<typeof n> => Boolean(n));
  const comparisons = item.recommendedComparisons
    .map((slug) => getComparisonBySlug(slug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <MarketingChrome>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Início", url: base },
          { name: "Para seu ramo", url: `${base}/para` },
          { name: item.name, url: pageUrl },
        ])}
      />
      <JsonLd data={buildSoftwareApplicationSchema(base)} />
      <JsonLd data={buildFaqPageSchema(item.faqs)} />

      <PageIntro
        crumbs={[
          { href: "/", label: "Início" },
          { href: "/para", label: "Para seu ramo" },
          { label: item.name },
        ]}
        title={item.h1}
        lead={item.subtitle}
        aside={<NichePhonePreview niche={item} />}
      >
        <Link
          href={appHref("/cadastro")}
          className={buttonClasses({ variant: "primary", size: "lg" })}
        >
          Criar minha página grátis
        </Link>
      </PageIntro>

      <Section>
        <AnswerBlock question={item.aeoQuestion}>{item.aeoAnswer}</AnswerBlock>
      </Section>

      <Section divider>
        <h2 className={`${H2} max-w-2xl`}>
          Checklist de links essenciais para {item.name}
        </h2>
        <ol className="grid grid-cols-1 gap-x-12 md:grid-cols-2">
          {item.essentialLinks.map((entry, idx) => (
            <li
              key={entry.title}
              className="flex items-start gap-4 border-t border-line py-6"
            >
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-body font-semibold text-ink tabular-nums"
              >
                {idx + 1}
              </span>
              <div className="flex flex-col gap-1.5">
                <h3 className={H3}>{entry.title}</h3>
                <p className="text-body text-ink-muted">{entry.impact}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="surface" divider>
        <h2 className={`${H2} max-w-2xl`}>
          Por que usar o linkmural para {item.name}
        </h2>
        <ul className="grid grid-cols-1 gap-x-12 md:grid-cols-3">
          {item.technicalHighlights.map((highlight) => (
            <li
              key={highlight.title}
              className="flex flex-col gap-2 border-t border-line py-6"
            >
              <h3 className={H3}>{highlight.title}</h3>
              <p className="text-body text-ink-muted">
                {highlight.description}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <FaqSection
        title={`Perguntas frequentes sobre link na bio para ${item.name}`}
        faqs={item.faqs}
      />

      <Section tone="lilac-soft">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-6">
            <h2 className={H3}>Veja também outros ramos</h2>
            <LinkList
              columns={1}
              items={relatedNiches.map((rel) => ({
                href: `/para/${rel.slug}`,
                label: `Link na bio para ${rel.name}`,
              }))}
            />
          </div>
          <div className="flex flex-col gap-6">
            <h2 className={H3}>Compare antes de escolher</h2>
            <LinkList
              columns={1}
              items={comparisons.map((comp) => ({
                href: `/comparar/${comp.slug}`,
                label: comparisonLabel(comp),
              }))}
            />
          </div>
        </div>
      </Section>

      <ClosingBand
        title={`Coloque sua página de ${item.name} no ar em menos de 3 minutos`}
        text="Comece no plano Grátis, sem cartão de crédito, e ajuste tudo pelo celular."
        source="para"
      />
    </MarketingChrome>
  );
}
