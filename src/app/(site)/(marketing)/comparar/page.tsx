import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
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
import { buttonClasses, Icon } from "@/components/ui";
import { comparisonLabel, COMPARISONS } from "@/lib/comparisons";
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
    title: "Centralizar links",
    description:
      "Reúna site, redes sociais, catálogos e contatos em uma única URL para a bio (linkmural.com/seunome) sem poluir a navegação.",
  },
  {
    title: "Direcionar tráfego",
    description:
      "Leve seguidores do Instagram e TikTok para sua loja virtual, site institucional, WhatsApp ou página de agendamento em poucos toques.",
  },
  {
    title: "Aumentar conversões",
    description:
      "Destaque ofertas, cards de serviços com preço e duração, galeria de fotos em carrossel e vídeos do YouTube para acelerar a decisão.",
  },
  {
    title: "Capturar contatos e leads",
    description:
      "Facilite o contato direto pela bio com botão nativo de WhatsApp, cartão de contato vCard (.vcf) e QR Code automático.",
  },
  {
    title: "Monetizar a audiência",
    description:
      "Direcione para vendas diretas e links de afiliados, apresente serviços e disponibilize cópia rápida de chave Pix no mesmo fluxo.",
  },
  {
    title: "Analisar desempenho",
    description:
      "Meça visitas e cliques por link, origem com parâmetros UTM, país e dispositivo com privacidade alinhada à LGPD.",
  },
  {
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
      "Há planos grátis. No Linktree e no Bio Sites, sem limite de quantidade de links.",
  },
  {
    criterion: "Preço e moeda",
    linkmural: `Cobrança 100% em reais (BRL): Pro a partir de ${proYearlyEq}/mês no anual (${proMonthly}/mês no mensal) e Studio a partir de ${studioYearlyEq}/mês no anual.`,
    traditional:
      "Varia: o Linktree mostra preços em reais (Starter a R$ 17,50/mês no anual), o Beacons cobra em dólar (a partir de US$ 10/mês) e o Bio Sites é gratuito.",
  },
  {
    criterion: "Personalização visual (grade e marca)",
    linkmural:
      "Bento Grid com cards 2×1, 1×1 e 2×2, 3 modelos × 8 estilos visuais, efeitos Glass/Glossy e busca integrada no Unsplash.",
    traditional:
      "Varia: de lista de botões a editor de arrastar e soltar com templates.",
  },
  {
    criterion: "Captura de contatos na bio",
    linkmural:
      "Botões nativos para WhatsApp, salvamento de contato em vCard (.vcf) e QR Code automático para material impresso.",
    traditional:
      "O plano grátis do Linktree já coleta e-mail e telefone; o Bio Sites também captura contatos.",
  },
  {
    criterion: "Monetização (vendas, afiliados e Pix)",
    linkmural:
      "Cards de serviços com preço e duração, cópia de chave Pix em um toque e links para loja, checkout ou afiliados.",
    traditional:
      "Há lojas próprias. A taxa sobre vendas varia: 9% nos planos Grátis e Creator do Beacons; 0% no Linktree Pro, fora taxas de processamento.",
  },
  {
    criterion: "Medição de cliques por link e LGPD",
    linkmural:
      "Métricas por link, origem/UTM, país e tipo de aparelho sem cookies invasivos, IP ou user-agent completo (LGPD).",
    traditional:
      "Varia: o Bio Sites inclui análises no grátis; no Linktree, o histórico completo fica no Premium.",
  },
] as const;

const OVERVIEW_SOURCES = {
  on: "14 de dezembro de 2026",
  sources: [
    { label: "preços do Linktree", url: "https://linktr.ee/s/pricing" },
    { label: "preços do Beacons", url: "https://beacons.ai/i/pricing" },
    { label: "página do Bio Sites", url: "https://biosites.com/" },
  ],
} as const;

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
    "Compare o linkmural com Linktree, Beacons.ai, Bio.site e Canva em preço, visual, WhatsApp e domínio próprio. E veja uma alternativa ao Bento.me.",
  alternates: { canonical: `${siteUrl()}/comparar` },
  openGraph: {
    title: "Comparar ferramentas de link na bio · linkmural",
    description:
      "Compare o linkmural com Linktree, Beacons.ai, Bio.site e Canva em preço, visual, velocidade no celular e domínio próprio.",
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

      <PageIntro
        tone="accent-soft"
        crumbs={[{ href: "/", label: "Início" }, { label: "Comparar" }]}
        title="Compare o linkmural com outras ferramentas de link na bio"
        lead="Uma página com a cara do seu negócio, cobrada em reais, com WhatsApp, Pix e cliques por link, em vez de uma lista simples de botões."
        fofo={{
          pose: "dica",
          alt: "Fofo, o mascote do Linkmural, dando uma dica",
        }}
      >
        <Link
          href="/cadastro"
          className={buttonClasses({ variant: "primary", size: "lg" })}
        >
          Criar minha página grátis
        </Link>
      </PageIntro>

      <Section>
        <AnswerBlock question="Qual a melhor alternativa gratuita e mais bonita ao Linktree?">
          Uma boa alternativa ao Linktree reúne centralização de links,
          direcionamento para site, loja e WhatsApp, facilidade de contato e
          monetização (vendas, afiliados e Pix) com métricas claras de cliques.
          O linkmural entrega tudo isso em uma vitrine mobile-first em Bento
          Grid com a identidade da sua marca, início grátis (R$ 0) e planos em
          reais.
        </AnswerBlock>

        <figure className="overflow-hidden rounded-[28px] border border-line bg-surface">
          <Image
            src="/images/comparativo-lista-simples-vs-vitrine-linkmural.png"
            alt="Infográfico comparando uma lista simples de links na bio com a vitrine em Bento Grid do Linkmural, destacando centralização de links em uma URL, WhatsApp, loja, chave Pix, serviços e métricas de cliques com início grátis em reais."
            width={1200}
            height={628}
            sizes="(min-width: 1280px) 1216px, 100vw"
            className="h-auto w-full"
          />
          <figcaption className="border-t border-line px-6 py-5 text-small text-ink-muted">
            Comparação entre uma lista simples na bio e a vitrine do linkmural:
            em vez de botões empilhados sem hierarquia, você centraliza site,
            loja e WhatsApp em uma única URL, facilita contatos e vendas com
            chave Pix e serviços, e acompanha cliques por link com início grátis
            em reais.
          </figcaption>
        </figure>
      </Section>

      <Section divider>
        <div className="flex max-w-2xl flex-col gap-5">
          <h2 className={H2}>O que você resolve em uma única página na bio</h2>
          <p className="text-body-lg text-ink-muted">
            Cada bloco do linkmural foi desenhado para transformar visitas das
            redes sociais em contatos, agendamentos e vendas.
          </p>
        </div>
        <ul className="grid grid-cols-1 gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((pillar) => (
            <li
              key={pillar.title}
              className="flex flex-col gap-2 border-t border-line py-6"
            >
              <h3 className={H3}>{pillar.title}</h3>
              <p className="text-body text-ink-muted">{pillar.description}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="surface" divider>
        <div className="flex max-w-2xl flex-col gap-5">
          <h2 className={H2}>
            O que muda entre o linkmural e outras ferramentas
          </h2>
          <p className="text-body-lg text-ink-muted">
            Critérios que pesam no custo, na conversão e na experiência no
            celular no Brasil.
          </p>
        </div>
        <DataTable
          caption="linkmural comparado a outras ferramentas de link na bio"
          head={["Critério", "linkmural", "Outras ferramentas"]}
          rows={OVERVIEW_TABLE.map((row) => [
            row.criterion,
            row.linkmural,
            row.traditional,
          ])}
        />
        <SourceNote {...OVERVIEW_SOURCES} />
      </Section>

      <Section divider>
        <div className="flex max-w-2xl flex-col gap-5">
          <h2 className={H2}>Comparativos detalhados por concorrente</h2>
          <p className="text-body-lg text-ink-muted">
            Análise ponto a ponto, com prós, contras e quando escolher cada
            ferramenta.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {COMPARISONS.map((item) => (
            <Link
              key={item.slug}
              href={`/comparar/${item.slug}`}
              className="group flex flex-col justify-between gap-6 rounded-[28px] border border-line bg-surface p-7 transition-[border-color] duration-(--duration-base) ease-out hover:border-ink sm:p-8"
            >
              <div className="flex flex-col gap-2">
                <h3 className={H3}>{comparisonLabel(item, item.competitor)}</h3>
                <p className="text-body text-ink-muted">{item.subtitle}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-body font-semibold text-accent-text">
                Ver comparativo completo
                <Icon
                  name="arrow"
                  size={18}
                  className="transition-transform duration-(--duration-base) ease-out group-hover:translate-x-0.5"
                />
              </span>
            </Link>
          ))}
        </div>
      </Section>

      <Section tone="lilac-soft">
        <div className="flex max-w-2xl flex-col gap-5">
          <h2 className={H2}>Transparência em reais e respeito à LGPD</h2>
          <p className="text-body-lg text-ink-muted">
            Preços públicos em reais (BRL) e métricas sem guardar dados pessoais
            de quem visita.
          </p>
        </div>
        <ul className="grid grid-cols-1 gap-x-12 md:grid-cols-3">
          {TRUST_SIGNALS.map((signal) => (
            <li
              key={signal.label}
              className="flex flex-col gap-2 border-t border-ink/10 py-6"
            >
              <p className="text-body text-ink-muted">{signal.label}</p>
              <p className="font-display text-title font-semibold tracking-[-0.02em] text-ink">
                {signal.value}
              </p>
              <p className="text-body text-ink-muted">{signal.detail}</p>
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-6 pt-4">
          <h3 className={H3}>Na prática, por ramo</h3>
          <LinkList
            columns={3}
            items={[
              ...featuredNiches.map((niche) => ({
                href: `/para/${niche.slug}`,
                label: niche.name,
              })),
            ]}
          />
          <Link
            href="/para"
            className="inline-flex min-h-11 w-fit items-center gap-1.5 text-body-lg font-semibold text-accent-text underline-offset-4 hover:underline"
          >
            Ver todos os ramos
            <Icon name="arrow" size={18} />
          </Link>
        </div>
      </Section>

      <FaqSection
        title="Perguntas frequentes sobre alternativas ao Linktree"
        faqs={COMPARAR_FAQS}
        divider={false}
      />

      <ClosingBand
        title="Prefere testar na prática?"
        text="Crie sua página grátis em 3 minutos, sem cartão de crédito."
        source="comparar"
      />
    </MarketingChrome>
  );
}
