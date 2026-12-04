import type { Metadata } from "next";
import { MarketingChrome } from "@/components/marketing/MarketingChrome";
import { JsonLd } from "@/components/seo/JsonLd";
import { UtmGeneratorTool } from "@/components/tools/UtmGeneratorTool";
import {
  AnswerBlock,
  ClosingBand,
  DataTable,
  FaqSection,
  H2,
  LinkList,
  PageIntro,
  Section,
} from "@/components/site/blocks";
import { siteUrl } from "@/lib/redirect";
import { buildBreadcrumbSchema, buildFaqPageSchema } from "@/lib/seo";

const PAGE_PATH = "/ferramentas/gerador-de-utm";

export const metadata: Metadata = {
  title: "Gerador de UTM grátis com planilha (CSV e Google Sheets)",
  description:
    "Crie vários links com parâmetros UTM sem login: campos guiados, presets de Instagram, WhatsApp, Meta Ads e Google Ads, planilha editável, QR Code e exportação CSV.",
  alternates: { canonical: `${siteUrl()}${PAGE_PATH}` },
  openGraph: {
    title: "Gerador de UTM grátis com planilha · linkmural",
    description:
      "Monte links rastreáveis em lote com presets prontos, planilha editável no navegador, QR Code e exportação para Google Sheets e Excel.",
    url: `${siteUrl()}${PAGE_PATH}`,
    siteName: "linkmural",
    type: "website",
  },
};

const UTM_PARAMS_GUIDE = [
  {
    param: "utm_source",
    required: "Obrigatório",
    meaning: "Identifica de onde veio o visitante (plataforma, site ou canal).",
    examples: "instagram, whatsapp, google, meta_ads, newsletter",
  },
  {
    param: "utm_medium",
    required: "Recomendado",
    meaning: "Indica o formato ou tipo de mídia usado no link.",
    examples: "bio, stories, reels, cpc, email, impresso",
  },
  {
    param: "utm_campaign",
    required: "Recomendado",
    meaning: "Agrupa todos os links de uma mesma ação, oferta ou lançamento.",
    examples: "black_friday, lancamento_maio, dia_das_maes",
  },
  {
    param: "utm_content",
    required: "Opcional",
    meaning:
      "Diferencia botões, criativos ou posições dentro da mesma campanha.",
    examples: "botao_topo, criativo_video_01, banner_lateral",
  },
  {
    param: "utm_term",
    required: "Opcional",
    meaning: "Registra palavras-chave em anúncios pagos de pesquisa.",
    examples: "link_na_bio_profissional, consulta_cardiologia",
  },
];

const FAQS = [
  {
    q: "O que é um link com UTM e para que serve?",
    a: "UTM (Urchin Tracking Module) são pequenos parâmetros adicionados ao final de uma URL (como ?utm_source=instagram&utm_medium=stories) para que o Google Analytics 4 e outras ferramentas de métricas identifiquem exatamente qual rede social, anúncio ou botão trouxe cada visita e venda.",
  },
  {
    q: "Preciso criar conta para usar o gerador de UTM do linkmural?",
    a: "Não. A ferramenta é 100% gratuita e funciona sem login. Os links adicionados à sua planilha ficam salvos automaticamente no seu navegador (localStorage) para você editar, copiar para o Google Sheets ou baixar em CSV.",
  },
  {
    q: "Como usar UTM no link da bio do Instagram?",
    a: "Use utm_source=instagram, utm_medium=bio e uma campanha descritiva (ex.: utm_campaign=perfil_principal). Assim, ao abrir o Google Analytics ou o painel do linkmural, você separa claramente os cliques vindos da bio daqueles vindos de Stories, Reels ou anúncios.",
  },
  {
    q: "Posso usar acentos, espaços ou letras maiúsculas nos parâmetros UTM?",
    a: "Não é recomendado porque ferramentas de analytics diferenciam maiúsculas de minúsculas (Instagram e instagram viram linhas separadas). Nosso gerador normaliza automaticamente tudo para minúsculas, sem acentos e com underscore (_).",
  },
];

export default function GeradorDeUtmPage() {
  const base = siteUrl();
  const pageUrl = `${base}${PAGE_PATH}`;

  const toolSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Gerador de UTM com Planilha (linkmural)",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "pt-BR",
    url: pageUrl,
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0.00",
      priceCurrency: "BRL",
    },
    description:
      "Ferramenta gratuita online para criar links com parâmetros UTM em lote, organizar em planilha editável, gerar QR Code e exportar em CSV ou para Google Sheets.",
  };

  return (
    <MarketingChrome>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Início", url: base },
          { name: "Ferramentas", url: `${base}/ferramentas` },
          { name: "Gerador de UTM", url: pageUrl },
        ])}
      />
      <JsonLd data={toolSchema} />
      <JsonLd data={buildFaqPageSchema(FAQS)} />

      <PageIntro
        tone="accent-soft"
        crumbs={[
          { href: "/", label: "Início" },
          { href: "/ferramentas", label: "Ferramentas" },
          { label: "Gerador de UTM" },
        ]}
        title="Gerador de UTM grátis com planilha"
        lead="Crie vários links rastreáveis para Instagram, WhatsApp, Meta Ads e Google Analytics. Monte a planilha aqui mesmo, gere QR Codes e exporte para CSV ou Google Sheets."
      />

      <Section compact>
        <UtmGeneratorTool />
      </Section>

      <Section divider>
        <AnswerBlock question="Como criar links com UTM corretamente?">
          Para criar um link com UTM corretamente, informe a URL de destino e
          defina ao menos a origem (<code>utm_source</code>), a mídia (
          <code>utm_medium</code>) e a campanha (<code>utm_campaign</code>)
          usando letras minúsculas, sem acentos e separando palavras com
          underscore. Mantenha todos os links padronizados em uma planilha para
          evitar dados duplicados no Google Analytics.
        </AnswerBlock>
      </Section>

      <Section tone="surface" divider>
        <h2 className={`${H2} max-w-2xl`}>Guia rápido dos 5 parâmetros UTM</h2>
        <DataTable
          caption="Parâmetros UTM, uso e exemplos"
          head={["Parâmetro", "Uso", "Para que serve", "Exemplos"]}
          highlight={-1}
          minWidth={680}
          rows={UTM_PARAMS_GUIDE.map((item) => [
            <code key="p" className="font-mono">
              {item.param}
            </code>,
            item.required,
            item.meaning,
            <code key="e" className="font-mono text-ink">
              {item.examples}
            </code>,
          ])}
        />
      </Section>

      <FaqSection title="Perguntas frequentes sobre UTMs" faqs={FAQS} />

      <Section tone="lilac-soft">
        <div className="flex max-w-2xl flex-col gap-5">
          <h2 className={H2}>Use suas UTMs numa página rápida na bio</h2>
          <p className="text-body-lg text-ink-muted">
            Veja os planos em reais, exemplos por profissão ou compare com
            outras plataformas.
          </p>
        </div>
        <LinkList
          columns={3}
          items={[
            { href: "/planos", label: "Planos em reais" },
            { href: "/para", label: "Exemplos por nicho" },
            { href: "/comparar", label: "Comparar ferramentas" },
          ]}
        />
      </Section>

      <ClosingBand
        title="Rastreie os cliques da sua bio sem montar UTM toda semana"
        text="No linkmural você cria sua página grátis, com links rastreáveis e cliques por canal, sem guardar dados pessoais de quem visita."
        pose="metricas"
        source="ferramentas"
      />
    </MarketingChrome>
  );
}
