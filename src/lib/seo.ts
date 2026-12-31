import { coverSrc } from "@/lib/blog/cover";
import type { BlogPost } from "@/lib/blog/types";
import { COMPARISONS, comparisonLabel } from "@/lib/comparisons";
import { NICHES } from "@/lib/niches";
import { formatBrl, monthlyEquivalent, PLANS, type Plan } from "@/lib/plans";

export const PRODUCTION_HOST = "linkmural.com";

/**
 * Returns true only for the primary production domain (linkmural.com / www.linkmural.com).
 * Used to keep staging/beta (e.g. beta.linkmural.com) and local environments out of search indexes.
 */
export function isProductionHost(
  hostHeader: string | null | undefined,
): boolean {
  if (!hostHeader) return false;
  const hostname = hostHeader.split(":")[0]?.trim().toLowerCase();
  return hostname === PRODUCTION_HOST || hostname === `www.${PRODUCTION_HOST}`;
}

export type PublicPageSeoInput = {
  links: ReadonlyArray<unknown>;
  bio?: string | null;
  whatsapp?: string | null;
  phone?: string | null;
  email?: string | null;
  business_name?: string | null;
  allow_indexing?: boolean | null;
};

/**
 * Identifies thin/empty user profiles (no active links, no bio and no contact info)
 * so they receive `noindex` and do not waste crawl budget.
 */
export function isEmptyPublicPage(page: PublicPageSeoInput): boolean {
  const hasLinks = page.links.length > 0;
  const hasBio = Boolean(page.bio?.trim());
  const hasContact = Boolean(
    page.whatsapp?.trim() || page.phone?.trim() || page.email?.trim(),
  );
  return !hasLinks && !hasBio && !hasContact;
}

/**
 * Single source of truth used by both `sitemap.ts` and `/[slug]` metadata:
 * only explicitly authorized (`allow_indexing`), named, complete profiles
 * (at least 1 active link + bio or contact info) are indexable.
 */
export function isPublicPageIndexable(page: PublicPageSeoInput): boolean {
  if (!page.allow_indexing) return false;
  if (!page.business_name?.trim()) return false;
  if (page.links.length === 0) return false;
  return Boolean(
    page.bio?.trim() ||
    page.whatsapp?.trim() ||
    page.phone?.trim() ||
    page.email?.trim(),
  );
}

/** Safely serializes JSON-LD preventing `</script>` breakout. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildOrganizationSchema(baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "linkmural",
    url: baseUrl,
    logo: `${baseUrl}/brand/linkmural-logo.svg`,
    description:
      "Plataforma brasileira para criação de páginas de links na bio para negócios, profissionais liberais e criadores.",
  };
}

function buildPlanOffers(baseUrl: string) {
  const offers: Array<Record<string, unknown>> = [
    {
      "@type": "Offer",
      name: "Plano Grátis",
      price: "0.00",
      priceCurrency: "BRL",
      url: `${baseUrl}/cadastro`,
      availability: "https://schema.org/InStock",
      description:
        "1 página publicada, até 5 links, 8 estilos com logo e capa, e métricas de 7 ou 30 dias.",
    },
  ];

  const paidPlans: Array<{ key: Exclude<Plan, "free">; desc: string }> = [
    {
      key: "pro",
      desc: "Links ilimitados, galeria de fotos, vídeo do YouTube, cards de serviço, botões de contato, horário de funcionamento, fundo com imagem ou desenhos, 5 estilos de card, remoção da marca linkmural e métricas por link.",
    },
  ];

  for (const { key, desc } of paidPlans) {
    const info = PLANS[key];
    offers.push(
      {
        "@type": "Offer",
        name: `Plano ${info.label} (Mensal)`,
        price: (info.price.monthly / 100).toFixed(2),
        priceCurrency: "BRL",
        url: `${baseUrl}/planos`,
        availability: "https://schema.org/InStock",
        description: desc,
      },
      {
        "@type": "Offer",
        name: `Plano ${info.label} (Anual)`,
        price: (info.price.yearly / 100).toFixed(2),
        priceCurrency: "BRL",
        url: `${baseUrl}/planos`,
        availability: "https://schema.org/InStock",
        description: `${desc} Cobrança anual.`,
      },
    );
  }

  return offers;
}

export function buildSoftwareApplicationSchema(baseUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "linkmural",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "pt-BR",
    url: baseUrl,
    description:
      "Crie sua página de links na bio com logo e capa personalizados, fotos gratuitas do Unsplash, WhatsApp, Pix, galeria em carrossel, vídeo do YouTube, cards de serviço e link rastreável.",
    offers: buildPlanOffers(baseUrl),
  };
}

export function buildFaqPageSchema(
  faqs: ReadonlyArray<{ q: string; a: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

export function buildBreadcrumbSchema(
  items: ReadonlyArray<{ name: string; url: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildBlogPostingSchema(baseUrl: string, post: BlogPost) {
  const url = `${baseUrl}/blog/${post.slug}`;
  const publisher = {
    "@type": "Organization",
    name: "linkmural",
    url: baseUrl,
  };
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    inLanguage: "pt-BR",
    datePublished: post.publishedAt,
    dateModified: post.updatedAt ?? post.publishedAt,
    mainEntityOfPage: url,
    url,
    image: coverSrc(post.cover, 1200, 675),
    author: publisher,
    publisher,
  };
}

/** Markdown list of the published articles, for the llms files. */
function llmsBlogList(baseUrl: string, posts: BlogPost[]): string {
  return posts
    .map((p) => `- [${p.title}](${baseUrl}/blog/${p.slug}): ${p.description}`)
    .join("\n");
}

export function buildLlmsTxt(baseUrl: string): string {
  const proMonthly = formatBrl(PLANS.pro.price.monthly);
  const proYearly = formatBrl(PLANS.pro.price.yearly);
  const proYearlyEq = formatBrl(monthlyEquivalent(PLANS.pro.price.yearly));

  return `# linkmural

> Plataforma brasileira de páginas de links na bio para negócios locais, profissionais liberais e criadores de conteúdo.

linkmural permite criar uma página mobile-first em \`linkmural.com/<endereco>\` em menos de 3 minutos, com 8 estilos visuais, integração com WhatsApp, Pix, Unsplash, YouTube, galeria de fotos, cards de serviços e rastreamento de cliques sem cookies invasivos (LGPD).

## Planos e Preços (BRL)

- **Grátis (R$ 0):** 1 página publicada, até 5 links, 8 estilos com logo e capa, fonte, cores e fundo sólido ou gradiente, métricas de 7 ou 30 dias.
- **Pro (${proMonthly}/mês ou ${proYearly}/ano — ${proYearlyEq}/mês no anual, 50% de desconto de lançamento por 12 meses):** Links ilimitados, galeria de fotos em carrossel, vídeo do YouTube, cards de serviço com preço e duração, botões de WhatsApp, salvar contato e como chegar, horário de funcionamento, fundo com imagem ou desenhos, 5 estilos de card, remoção de "Feito com linkmural" e métricas por link.

## Links Principais

- [Página inicial](${baseUrl}/): Visão geral, estilos, funcionalidades e perguntas frequentes.
- [Planos e preços](${baseUrl}/planos): Comparativo completo dos planos Grátis e Pro.
- [Comparativos](${baseUrl}/comparar): linkmural vs Linktree, Beacons.ai, Bio.site e Canva, e alternativa ao Bento.me (encerrado em 2026).
- [Modelos por nicho](${baseUrl}/para): Páginas de link na bio para médicos, advogados, restaurantes, lojas, criadores e outros segmentos.
- [Blog](${baseUrl}/blog): Guias práticos para divulgar e vender pelo celular.
- [Gerador de UTM grátis](${baseUrl}/ferramentas/gerador-de-utm): Ferramenta gratuita sem login com campos guiados, planilha editável, QR Code e exportação CSV/Google Sheets.
- [Criar conta grátis](${baseUrl}/cadastro): Cadastro rápido sem cartão de crédito.
- [Entrar](${baseUrl}/entrar): Acesso ao painel de edição e métricas.
- [Termos de uso](${baseUrl}/termos): Condições de uso da plataforma.
- [Política de privacidade](${baseUrl}/privacidade): Conformidade com a LGPD.
- [Documentação completa para LLMs](${baseUrl}/llms-full.txt): Especificação detalhada de recursos, limites e diferenciais técnicos.
`;
}

export function buildLlmsFullTxt(
  baseUrl: string,
  posts: BlogPost[] = [],
): string {
  const proMonthly = formatBrl(PLANS.pro.price.monthly);
  const proYearly = formatBrl(PLANS.pro.price.yearly);
  const proListMonthly = PLANS.pro.listPrice
    ? formatBrl(PLANS.pro.listPrice.monthly)
    : proMonthly;
  const proListYearly = PLANS.pro.listPrice
    ? formatBrl(PLANS.pro.listPrice.yearly)
    : proYearly;

  return `# linkmural — Referência Completa para Agentes e LLMs

> URL oficial: ${baseUrl}
> Idioma principal: Português do Brasil (pt-BR)
> Moeda: Real Brasileiro (BRL)

## O que é o linkmural

O linkmural é uma plataforma SaaS brasileira para criação de páginas de link na bio feitas para o celular. Foi projetado para negócios locais, profissionais liberais (médicos, advogados, dentistas, arquitetos, psicólogos), prestadores de serviço e criadores de conteúdo que precisam converter visitantes do Instagram, TikTok e WhatsApp em contatos e vendas.

## Diferenciais Técnicos

- **Arquitetura Mobile-First e Performance:** Páginas públicas renderizadas como Server Components com cache por tag e revalidação instantânea ao salvar, sem JavaScript desnecessário.
- **Privacidade por Padrão (LGPD):** O rastreamento de cliques e visitas não armazena IP nem user-agent completo dos visitantes; registra apenas origem/UTM, país e tipo de aparelho.
- **Identidade Visual:** 8 estilos visuais pré-configurados, além de personalização de tipografia, paleta de cores, logo e capa com busca integrada de imagens gratuitas no Unsplash.
- **Recursos de Conversão:** Link de WhatsApp, cópia de chave Pix, QR Code automático (\`/<slug>/qr\`) e links rastreáveis com parâmetros UTM em todos os planos. No Pro, também vCard para salvar contato (\`/<slug>/contato.vcf\`), galeria de fotos em carrossel, vídeo do YouTube embutido e cards de serviço com preço e duração.

## Tabela Detalhada de Planos (BRL)

### 1. Plano Grátis
- **Preço:** R$ 0 para sempre (sem cartão de crédito)
- **Páginas:** 1 página publicada
- **Links:** Até 5 links
- **Personalização:** 8 estilos, logo e capa, fonte, cores e fundo sólido ou gradiente
- **Métricas:** Visitas e cliques totais (janela de 7 ou 30 dias)
- **Marca d'água:** Exibe "Feito com linkmural" no rodapé

### 2. Plano Pro
- **Preço promocional (50% OFF nos primeiros 12 meses):** ${proMonthly}/mês no plano mensal ou ${proYearly}/ano no plano anual
- **Preço regular após 12 meses:** ${proListMonthly}/mês ou ${proListYearly}/ano
- **Páginas:** 1 página publicada
- **Links:** Ilimitados
- **Blocos exclusivos:** Galeria de fotos em carrossel, vídeo do YouTube e cards de serviço com preço, duração e botão
- **Contato:** Botões de WhatsApp, salvar contato e como chegar, e horário de funcionamento com “Aberto agora”
- **Estilos:** 5 estilos de card e fundo com imagem ou desenhos
- **Métricas:** Cliques por link e por período
- **Marca d'água:** Permite remover "Feito com linkmural" do rodapé

## Rotas Públicas Principais

- \`${baseUrl}/\` — Página inicial com apresentação dos estilos, planos e FAQ.
- \`${baseUrl}/planos\` — Comparativo de planos Grátis e Pro com alternância Anual/Mensal.
- \`${baseUrl}/comparar\` — Hub de comparativos diretos contra concorrentes.
- \`${baseUrl}/para\` — Hub de casos de uso e modelos por nicho.
- \`${baseUrl}/ferramentas/gerador-de-utm\` — Gerador de UTM gratuito com planilha editável, QR Code e exportação CSV/TSV sem login.
- \`${baseUrl}/cadastro\` — Criação de conta gratuita (e-mail com link mágico ou Google).
- \`${baseUrl}/entrar\` — Login no painel do usuário.
- \`${baseUrl}/<endereco>\` — Página pública publicada do usuário/negócio.
- \`${baseUrl}/termos\` — Termos de uso.
- \`${baseUrl}/privacidade\` — Política de privacidade.

## Comparativos Publicados

${COMPARISONS.map((c) => `- [${comparisonLabel(c, c.competitor)}](${baseUrl}/comparar/${c.slug}): ${c.subtitle}`).join("\n")}

## Artigos do Blog

${llmsBlogList(baseUrl, posts)}

## Casos de Uso por Nicho

${NICHES.map((n) => `- [Link na bio para ${n.name}](${baseUrl}/para/${n.slug}): ${n.subtitle}`).join("\n")}
`;
}
