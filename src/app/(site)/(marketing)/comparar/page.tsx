import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MarketingChrome } from "@/components/marketing/MarketingChrome";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge, buttonClasses, Icon } from "@/components/ui";
import { COMPARISONS } from "@/lib/comparisons";
import { NICHES } from "@/lib/niches";
import { formatBrl, monthlyEquivalent, PLANS } from "@/lib/plans";
import { siteUrl } from "@/lib/redirect";
import {
  buildBreadcrumbSchema,
  buildFaqPageSchema,
  buildSoftwareApplicationSchema,
} from "@/lib/seo";

const proMonthly = formatBrl(PLANS.pro.price.monthly);
const proYearlyEq = formatBrl(monthlyEquivalent(PLANS.pro.price.yearly));
const studioYearlyEq = formatBrl(
  monthlyEquivalent(PLANS.business.price.yearly),
);

const PILLARS = [
  {
    number: "01",
    title: "Centralizar links",
    description:
      "Reúna site, redes sociais, catálogos e contatos em uma única URL para a bio (linkmural.com/seunome) sem poluir a navegação.",
  },
  {
    number: "02",
    title: "Direcionar tráfego",
    description:
      "Leve seguidores do Instagram e TikTok para sua loja virtual, site institucional, WhatsApp ou página de agendamento em poucos toques.",
  },
  {
    number: "03",
    title: "Aumentar conversões",
    description:
      "Destaque ofertas, cards de serviços com preço e duração, galeria de fotos em carrossel e vídeos do YouTube para acelerar a decisão.",
  },
  {
    number: "04",
    title: "Capturar contatos e leads",
    description:
      "Facilite o contato direto pela bio com botão nativo de WhatsApp, cartão de contato vCard (.vcf) e QR Code automático.",
  },
  {
    number: "05",
    title: "Monetizar a audiência",
    description:
      "Direcione para vendas diretas e links de afiliados, apresente serviços e disponibilize cópia rápida de chave Pix no mesmo fluxo.",
  },
  {
    number: "06",
    title: "Analisar desempenho",
    description:
      "Meça visitas e cliques por link, origem com parâmetros UTM, país e dispositivo com privacidade alinhada à LGPD.",
  },
  {
    number: "07",
    title: "Reforçar a marca",
    description:
      "Monte uma vitrine mobile-first em Bento Grid com logo, capa, paleta de cores, tipografia e domínio próprio no plano Studio.",
  },
] as const;

const OVERVIEW_TABLE = [
  {
    criterion: "Início gratuito",
    linkmural:
      "Grátis para sempre (R$ 0): 1 página, até 5 links, 3 modelos com logo e capa e métricas de 7 ou 30 dias.",
    traditional:
      "Plano gratuito limitado a lista simples de botões e pouca liberdade visual.",
  },
  {
    criterion: "Moeda de cobrança (Real vs. Dólar)",
    linkmural: `Cobrança 100% em reais (BRL): Pro a partir de ${proYearlyEq}/mês no anual (${proMonthly}/mês no mensal) e Studio a partir de ${studioYearlyEq}/mês no anual.`,
    traditional:
      "Linktree, Beacons, Bento e Bio.site cobram em dólar (USD), sujeitos a variação cambial e IOF.",
  },
  {
    criterion: "Personalização visual (grade e marca)",
    linkmural:
      "Bento Grid com cards 2×1, 1×1 e 2×2, 3 modelos × 8 estilos visuais, efeitos Glass/Glossy e busca integrada no Unsplash.",
    traditional:
      "Predominantemente lista vertical de botões com personalização restrita nos planos de entrada.",
  },
  {
    criterion: "Captura de contatos na bio",
    linkmural:
      "Botões nativos para WhatsApp, salvamento de contato em vCard (.vcf) e QR Code automático para material impresso.",
    traditional:
      "Depende de links externos ou recursos pagos em planos avançados.",
  },
  {
    criterion: "Monetização (vendas, afiliados e Pix)",
    linkmural:
      "Cards de serviços com preço e duração, cópia de chave Pix em um toque e links para loja, checkout ou afiliados.",
    traditional:
      "Recursos comerciais geralmente atrelados a taxas sobre vendas ou planos em dólar.",
  },
  {
    criterion: "Medição de cliques por link e LGPD",
    linkmural:
      "Métricas por link, origem/UTM, país e tipo de aparelho sem cookies invasivos, IP ou user-agent completo (LGPD).",
    traditional:
      "Métricas detalhadas restritas a planos pagos e baseadas em rastreadores de terceiros.",
  },
] as const;

const TRUST_SIGNALS = [
  {
    label: "Estrutura visual",
    value: "3 modelos × 8 estilos",
    detail:
      "Bento Grid com cards 2×1, 1×1 e 2×2 em páginas renderizadas no servidor para abertura rápida no 4G/5G.",
  },
  {
    label: "Transparência em BRL",
    value: `R$ 0 a ${studioYearlyEq}/mês`,
    detail:
      "Comece grátis sem cartão de crédito e evolua com cobrança previsível em reais, sem IOF.",
  },
  {
    label: "Métricas e privacidade",
    value: "Cliques por link + UTM",
    detail:
      "Acompanhe o desempenho de cada botão e campanha sem armazenar IP nem user-agent completo (LGPD).",
  },
] as const;

const COMPARAR_FAQS = [
  {
    q: "Vale a pena migrar de uma lista simples de links para um mural interativo?",
    a: "Sim. Enquanto uma lista vertical trata todos os botões com o mesmo peso, um mural em Bento Grid permite destacar o link principal (como WhatsApp, loja ou agendamento) em cards maiores, exibir serviços com preço e incluir galeria ou vídeo sem perder a velocidade no celular.",
  },
  {
    q: "Como gerar contatos, vendas ou cliques de afiliados direto pela bio?",
    a: "No linkmural você combina botões diretos para WhatsApp e salvamento de contato (vCard) com cards de serviços, cópia rápida de chave Pix e links rastreáveis para sua loja, página de vendas ou programas de afiliados.",
  },
  {
    q: "Quais métricas ajudam a entender o que gera mais cliques na bio?",
    a: "O painel mostra visitas totais e cliques por link (nos planos Pro e Studio), além de origem do tráfego via parâmetros UTM, país e tipo de dispositivo. Assim você identifica quais botões, campanhas e redes sociais convertem melhor.",
  },
  {
    q: "O linkmural tem plano gratuito e cobrança em reais?",
    a: `Sim. O plano Grátis custa R$ 0 para sempre, sem necessidade de cartão de crédito. Quando precisar de links ilimitados, Bento Grid completo ou domínio próprio, os planos Pro (${proYearlyEq}/mês no anual) e Studio (${studioYearlyEq}/mês no anual) são cobrados em reais (BRL).`,
  },
] as const;

export const metadata: Metadata = {
  title: "Comparar ferramentas de link na bio (alternativas ao Linktree)",
  description:
    "Compare o linkmural com Linktree, Bento.me, Beacons.ai, Bio.site e Canva em preço em reais (BRL), Bento Grid, WhatsApp, Pix, métricas por link e domínio próprio.",
  alternates: { canonical: `${siteUrl()}/comparar` },
  openGraph: {
    title: "Comparar ferramentas de link na bio · linkmural",
    description:
      "Compare o linkmural com Linktree, Bento.me, Beacons.ai, Bio.site e Canva em preço em reais (BRL), Bento Grid, velocidade mobile e domínio próprio.",
    url: `${siteUrl()}/comparar`,
    siteName: "linkmural",
    type: "website",
    images: [
      {
        url: `${siteUrl()}/images/comparativo-lista-simples-vs-vitrine-linkmural.png`,
        width: 1200,
        height: 628,
        alt: "Comparativo visual entre lista simples na bio e vitrine em Bento Grid do Linkmural",
      },
    ],
  },
};

export default function CompararIndexPage() {
  const base = siteUrl();
  const featuredNiches = NICHES.slice(0, 6);

  return (
    <MarketingChrome>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Início", url: base },
          { name: "Comparar", url: `${base}/comparar` },
        ])}
      />
      <JsonLd data={buildSoftwareApplicationSchema(base)} />
      <JsonLd data={buildFaqPageSchema(COMPARAR_FAQS)} />

      {/* Hero */}
      <section className="flex flex-col items-start gap-4">
        <Badge variant="neutral" dot="positive">
          Comparativos objetivos em BRL
        </Badge>
        <h1 className="max-w-3xl font-display text-display-md tracking-[-0.03em] sm:text-display-lg">
          Compare o linkmural com outras ferramentas de link na bio
        </h1>
        <p className="max-w-2xl text-body text-ink-muted">
          Veja por que negócios locais, profissionais e criadores escolhem uma
          vitrine em Bento Grid com cobrança em reais, WhatsApp, Pix e métricas
          por link em vez de listas simples em dólar.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            href="/cadastro"
            className={buttonClasses({ variant: "primary", size: "lg" })}
          >
            Criar minha página grátis
          </Link>
          <Link
            href="/planos"
            className={buttonClasses({ variant: "secondary", size: "lg" })}
          >
            Ver planos em reais
          </Link>
        </div>
      </section>

      {/* Bloco 1: Resposta Direta (GEO / AEO) */}
      <section className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
        <h2 className="font-display text-title tracking-[-0.02em]">
          Qual a melhor alternativa gratuita e mais bonita ao Linktree?
        </h2>
        <p className="mt-2.5 text-body leading-relaxed text-ink-muted">
          Uma boa alternativa ao Linktree reúne centralização de links,
          direcionamento para site, loja e WhatsApp, facilidade de contato e
          monetização (vendas, afiliados e Pix) com métricas claras de cliques.
          O linkmural entrega tudo isso em uma vitrine mobile-first em Bento
          Grid com a identidade da sua marca, início grátis (R$ 0) e planos em
          reais.
        </p>
      </section>

      {/* Infográfico Comparativo (GEO / AI Overviews) */}
      <figure className="overflow-hidden rounded-2xl border border-line bg-surface">
        <Image
          src="/images/comparativo-lista-simples-vs-vitrine-linkmural.png"
          alt="Infográfico comparando uma lista simples de links na bio com a vitrine em Bento Grid do Linkmural, destacando centralização de links em uma URL, WhatsApp, loja, chave Pix, serviços e métricas de cliques com início grátis em reais."
          width={1200}
          height={628}
          className="h-auto w-full object-cover"
          priority
        />
        <figcaption className="border-t border-line px-5 py-3.5 text-small text-ink-muted">
          Comparação entre uma lista simples na bio e a vitrine do linkmural:
          em vez de botões empilhados sem hierarquia, você centraliza site,
          loja e WhatsApp em uma única URL, facilita contatos e vendas com
          chave Pix e serviços, e acompanha cliques por link com início grátis
          em reais.
        </figcaption>
      </figure>

      {/* Bloco 2: 7 Pilares de Comunicação */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <h2 className="font-display text-title tracking-[-0.02em]">
            O que você resolve em uma única página na bio
          </h2>
          <p className="max-w-2xl text-small text-ink-muted">
            Cada bloco do linkmural foi desenhado para transformar visitas das
            redes sociais em contatos, agendamentos e vendas.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((pillar) => (
            <article
              key={pillar.number}
              className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-5"
            >
              <span className="text-caption font-semibold text-ink-muted">
                {pillar.number}
              </span>
              <h3 className="font-display text-body font-bold tracking-[-0.01em] text-ink">
                {pillar.title}
              </h3>
              <p className="text-small leading-relaxed text-ink-muted">
                {pillar.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Bloco 3: Tabela Comparativa Objetiva */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <h2 className="font-display text-title tracking-[-0.02em]">
            Lista tradicional na bio vs. Vitrine linkmural
          </h2>
          <p className="max-w-2xl text-small text-ink-muted">
            Comparação prática de critérios que impactam custo, conversão e
            experiência mobile no Brasil.
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full min-w-[600px] border-collapse text-left text-small">
            <thead>
              <tr className="border-b border-line bg-paper/70">
                <th scope="col" className="px-5 py-3.5 font-semibold text-ink">
                  Critério
                </th>
                <th scope="col" className="px-5 py-3.5 font-semibold text-ink">
                  linkmural
                </th>
                <th
                  scope="col"
                  className="px-5 py-3.5 font-semibold text-ink-muted"
                >
                  Ferramentas tradicionais (Linktree e similares)
                </th>
              </tr>
            </thead>
            <tbody>
              {OVERVIEW_TABLE.map((row) => (
                <tr
                  key={row.criterion}
                  className="border-b border-line last:border-b-0"
                >
                  <th
                    scope="row"
                    className="px-5 py-4 align-top font-semibold text-ink"
                  >
                    {row.criterion}
                  </th>
                  <td className="px-5 py-4 align-top text-ink">
                    {row.linkmural}
                  </td>
                  <td className="px-5 py-4 align-top text-ink-muted">
                    {row.traditional}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Comparativos individuais */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <h2 className="font-display text-title tracking-[-0.02em]">
            Comparativos detalhados por concorrente
          </h2>
          <p className="max-w-2xl text-small text-ink-muted">
            Acesse a análise ponto a ponto com prós, contras e quando escolher
            cada ferramenta.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {COMPARISONS.map((item) => (
            <Link
              key={item.slug}
              href={`/comparar/${item.slug}`}
              className="group flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-6 no-underline transition-colors hover:border-ink"
            >
              <div className="flex flex-col gap-2">
                <span className="text-caption font-semibold text-ink-muted">
                  linkmural vs {item.competitor}
                </span>
                <h3 className="font-display text-title tracking-[-0.02em] text-ink">
                  {item.h1}
                </h3>
                <p className="text-small text-ink-muted">{item.subtitle}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-small font-semibold text-ink">
                Ver comparativo completo
                <Icon
                  name="arrow"
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Sinais de Confiança */}
      <section className="flex flex-col gap-5 rounded-2xl border border-line bg-surface p-6 sm:p-7">
        <div className="flex flex-col gap-1.5">
          <h2 className="font-display text-title tracking-[-0.02em]">
            Dados do produto, segmentos atendidos e transparência
          </h2>
          <p className="text-small text-ink-muted">
            Informações mantidas pela equipe de produto e crescimento do
            linkmural, com preços públicos em reais (BRL) e conformidade com a
            LGPD.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {TRUST_SIGNALS.map((signal) => (
            <div
              key={signal.label}
              className="flex flex-col gap-1.5 rounded-xl border border-line bg-paper/60 p-4"
            >
              <span className="text-caption font-semibold text-ink-muted">
                {signal.label}
              </span>
              <span className="font-display text-title tracking-[-0.02em] text-ink">
                {signal.value}
              </span>
              <p className="text-small text-ink-muted">{signal.detail}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2.5 border-t border-line pt-4">
          <span className="text-caption font-semibold text-ink-muted">
            Aplicação prática por segmento
          </span>
          <div className="flex flex-wrap gap-2">
            {featuredNiches.map((niche) => (
              <Link
                key={niche.slug}
                href={`/para/${niche.slug}`}
                className="inline-flex min-h-10 items-center rounded-pill border border-line bg-paper px-3.5 text-small text-ink no-underline hover:border-ink"
              >
                {niche.name}
              </Link>
            ))}
            <Link
              href="/para"
              className="inline-flex min-h-10 items-center gap-1 rounded-pill border border-line bg-surface px-3.5 text-small font-semibold text-ink no-underline hover:border-ink"
            >
              Ver todos os nichos
              <Icon name="arrow" size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Bloco 4: Perguntas Frequentes (FAQ) */}
      <section className="flex flex-col gap-3">
        <h2 className="font-display text-title tracking-[-0.02em]">
          Perguntas frequentes sobre alternativas ao Linktree
        </h2>
        <div className="flex flex-col gap-2.5">
          {COMPARAR_FAQS.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-xl border border-line bg-surface px-4 py-3.5 open:border-ink/30"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-small font-semibold text-ink [&::-webkit-details-marker]:hidden">
                <span>{faq.q}</span>
                <Icon
                  name="plus"
                  size={16}
                  className="shrink-0 text-ink-muted transition-transform duration-200 group-open:rotate-45"
                />
              </summary>
              <p className="mt-2 text-small leading-relaxed text-ink-muted">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA Final */}
      <section className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-ink bg-[#0E1015] p-7 text-white sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1.5">
          <h2 className="font-display text-title text-white">
            Prefere testar na prática em 3 minutos?
          </h2>
          <p className="text-small text-white/75">
            Crie sua página em Bento Grid grátis, sem cartão de crédito.
          </p>
        </div>
        <Link
          href="/cadastro"
          className={buttonClasses({
            variant: "primary",
            size: "lg",
            className: "shrink-0 font-bold",
          })}
        >
          Criar minha página grátis
        </Link>
      </section>
    </MarketingChrome>
  );
}
