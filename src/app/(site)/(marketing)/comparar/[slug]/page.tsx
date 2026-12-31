import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MarketingChrome } from "@/components/marketing/MarketingChrome";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  AnswerBlock,
  ClosingBand,
  DataTable,
  FaqSection,
  H2,
  H3,
  LinkList,
  PageIntro,
  Section,
} from "@/components/site/blocks";
import { SourceNote } from "@/components/site/SourceNote";
import { buttonClasses, cx, Icon } from "@/components/ui";
import {
  COMPARISON_SLUGS,
  comparisonLabel,
  COMPARISONS,
  getComparisonBySlug,
} from "@/lib/comparisons";
import { getNicheBySlug } from "@/lib/niches";
import { appHref, siteUrl } from "@/lib/redirect";
import {
  buildBreadcrumbSchema,
  buildFaqPageSchema,
  buildSoftwareApplicationSchema,
} from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return COMPARISON_SLUGS.map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = getComparisonBySlug(slug);
  if (!item) return { title: "Comparativo não encontrado" };

  const url = `${siteUrl()}/comparar/${item.slug}`;
  return {
    title: item.metaTitle,
    description: item.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      title: `${item.metaTitle} · linkmural`,
      description: item.metaDescription,
      url,
      siteName: "linkmural",
      type: "article",
    },
  };
}

export default async function ComparisonDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = getComparisonBySlug(slug);
  if (!item) notFound();

  const base = siteUrl();
  const pageUrl = `${base}/comparar/${item.slug}`;
  const otherComparisons = COMPARISONS.filter((c) => c.slug !== item.slug);
  const relatedNiches = item.relatedNiches
    .map((nicheSlug) => getNicheBySlug(nicheSlug))
    .filter((n): n is NonNullable<typeof n> => Boolean(n));

  return (
    <MarketingChrome>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Início", url: base },
          { name: "Comparar", url: `${base}/comparar` },
          { name: comparisonLabel(item), url: pageUrl },
        ])}
      />
      <JsonLd data={buildSoftwareApplicationSchema(base)} />
      <JsonLd data={buildFaqPageSchema(item.faqs)} />

      <PageIntro
        tone="accent-soft"
        crumbs={[
          { href: "/", label: "Início" },
          { href: "/comparar", label: "Comparar" },
          { label: comparisonLabel(item) },
        ]}
        title={item.h1}
        lead={item.subtitle}
        fofo={{
          pose: "dica",
          alt: "Fofo, o mascote do Linkmural, dando uma dica",
        }}
      >
        <Link
          href={appHref("/cadastro")}
          className={buttonClasses({ variant: "primary", size: "lg" })}
        >
          Testar linkmural grátis
        </Link>
      </PageIntro>

      <Section>
        <AnswerBlock question={item.aeoQuestion}>{item.aeoAnswer}</AnswerBlock>
      </Section>

      <Section tone="surface" divider>
        <h2 className={cx(H2, "max-w-2xl")}>
          {item.discontinued
            ? "O que você precisa e como fica no linkmural"
            : `Comparativo de recursos: linkmural vs ${item.competitor}`}
        </h2>
        <DataTable
          caption={
            item.discontinued
              ? `Recursos do linkmural para quem usava o ${item.competitor}`
              : `Recursos do linkmural comparados aos do ${item.competitor}`
          }
          head={
            item.discontinued
              ? ["O que você precisa", "linkmural"]
              : ["Critério", "linkmural", item.competitor]
          }
          rows={item.table.map((row) =>
            item.discontinued
              ? [row.feature, row.linkmural]
              : [row.feature, row.linkmural, row.competitor ?? ""],
          )}
          minWidth={item.discontinued ? 320 : 560}
        />
        {item.checked && <SourceNote {...item.checked} />}
      </Section>

      <Section divider>
        <h2 className={cx(H2, "max-w-2xl")}>O que muda no dia a dia</h2>
        <ul className="grid grid-cols-1 gap-x-12 md:grid-cols-3">
          {item.differentiators.map((diff) => (
            <li
              key={diff.title}
              className="flex flex-col gap-2 border-t border-line py-6"
            >
              <h3 className={H3}>{diff.title}</h3>
              <p className="text-body text-ink-muted">{diff.description}</p>
            </li>
          ))}
        </ul>

        <div
          className={cx(
            "grid grid-cols-1 gap-4",
            item.whenToChooseCompetitor.length > 0 && "md:grid-cols-2",
          )}
        >
          {[
            {
              title: "Quando escolher o linkmural",
              points: item.whenToChooseLinkmural,
              ours: true,
            },
            {
              title: `Quando escolher o ${item.shortName}`,
              points: item.whenToChooseCompetitor,
              ours: false,
            },
          ]
            .filter((col) => col.points.length > 0)
            .map((col) => (
              <div
                key={col.title}
                className={cx(
                  "flex flex-col gap-5 rounded-[28px] border p-7 sm:p-8",
                  col.ours
                    ? "border-ink bg-surface shadow-[0_0_0_1px_var(--ink)]"
                    : "border-line bg-surface",
                )}
              >
                <h3 className={H3}>{col.title}</h3>
                <ul className="flex flex-col gap-3">
                  {col.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-3 text-body-lg text-ink"
                    >
                      <Icon
                        name={col.ours ? "check" : "arrow"}
                        size={20}
                        className={cx(
                          "mt-[3px] shrink-0",
                          col.ours ? "text-ink" : "text-ink-muted",
                        )}
                      />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      </Section>

      <FaqSection
        title={
          item.discontinued
            ? `Perguntas frequentes sobre o ${item.shortName}`
            : `Perguntas frequentes sobre linkmural vs ${item.shortName}`
        }
        faqs={item.faqs}
      />

      <Section tone="lilac-soft">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-6">
            <h2 className={H3}>Outros comparativos</h2>
            <LinkList
              columns={1}
              items={otherComparisons.map((other) => ({
                href: `/comparar/${other.slug}`,
                label: comparisonLabel(other),
              }))}
            />
          </div>
          <div className="flex flex-col gap-6">
            <h2 className={H3}>Exemplos por ramo</h2>
            <LinkList
              columns={1}
              items={relatedNiches.map((niche) => ({
                href: `/para/${niche.slug}`,
                label: `Link na bio para ${niche.name}`,
              }))}
            />
          </div>
        </div>
      </Section>

      <ClosingBand
        title={`Teste o linkmural no lugar do ${item.shortName}`}
        text="Crie sua página grátis em 3 minutos, sem cartão de crédito."
        source="comparar"
      />
    </MarketingChrome>
  );
}
