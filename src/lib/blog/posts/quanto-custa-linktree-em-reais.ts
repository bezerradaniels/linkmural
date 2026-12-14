import { formatBrl, PLANS } from "@/lib/plans";
import type { BlogPost } from "../types";

// Linkmural prices come from PLANS; Linktree prices were read on their page on
// the date quoted in the text. Check them again before changing `updatedAt`.
const pro = PLANS.pro;
const proPrice = `${formatBrl(pro.price.monthly)} por mês ou ${formatBrl(pro.price.yearly)} por ano`;
const proList = `${formatBrl(pro.listPrice?.monthly ?? pro.price.monthly)} por mês ou ${formatBrl(pro.listPrice?.yearly ?? pro.price.yearly)} por ano`;
const studio = PLANS.business;
const studioPrice = `${formatBrl(studio.price.monthly)} por mês ou ${formatBrl(studio.price.yearly)} por ano`;

export const quantoCustaLinktreeEmReais: BlogPost = {
  slug: "quanto-custa-o-linktree-em-reais",
  title: "Quanto custa o Linktree em reais e quais são as alternativas",
  description:
    "Os preços do Linktree em reais consultados em dezembro de 2026, o que o plano grátis inclui e quando outra opção faz mais sentido.",
  category: "vender-melhor",
  cover: {
    url: "https://images.unsplash.com/photo-1781268034959-8706486c22a4",
    ixid: "M3wxMTQxNjA3fDB8MXxzZWFyY2h8M3x8Y2FsY3VsYXRvciUyMHBob25lJTIwZGVza3xlbnwxfDB8fHwxNzk3MjcxOTQ4fDA",
    alt: "Mulher conferindo papéis e o computador em uma mesa de escritório",
    author: "cornerstone accounting Services",
    username: "cornerstoneaccounting",
  },
  publishedAt: "2026-12-14",
  aeoQuestion: "Quanto custa o Linktree em reais?",
  aeoAnswer:
    "Em 14 de dezembro de 2026, o Linktree tinha um plano grátis e três pagos: Starter por R$ 17,50 ao mês, Pro por R$ 36 e Premium por R$ 94, todos na cobrança anual. No mensal, R$ 24,75, R$ 48 e R$ 123.",
  body: [
    {
      type: "p",
      text: "Os valores abaixo foram lidos na [página oficial de preços do Linktree](https://linktr.ee/s/pricing) em 14 de dezembro de 2026, acessada do Brasil. Preço muda: confira antes de assinar.",
    },
    { type: "h2", text: "Os planos do Linktree" },
    {
      type: "ul",
      items: [
        "**Grátis:** links simples sem limite e coleta de e-mail e telefone.",
        "**Starter:** R$ 17,50 por mês no plano anual, ou R$ 24,75 no mensal.",
        "**Pro:** R$ 36 por mês no anual, ou R$ 48 no mensal. É o primeiro que remove a marca do Linktree.",
        "**Premium:** R$ 94 por mês no anual, ou R$ 123 no mensal, com análises de todo o período e exportação de dados.",
      ],
    },
    { type: "h2", text: "Alternativas, conforme o que você precisa" },
    {
      type: "steps",
      items: [
        {
          title: "Só dois ou três links",
          text: "O próprio Instagram aceita até 5 links no perfil. Não precisa de outra ferramenta.",
        },
        {
          title: "Uma página com vários links, sem pagar",
          text: "O plano grátis do Linktree não limita a quantidade. O do Linkmural aceita até 5 links e já traz WhatsApp, salvar contato e QR Code.",
        },
        {
          title: "Página sem a marca da ferramenta, gastando pouco",
          text: `O Pro do Linkmural custa ${proPrice} no primeiro ano, com links ilimitados. Depois vale o preço normal, de ${proList}.`,
        },
        {
          title: "Catálogo, vídeo e domínio próprio",
          text: `No Linkmural, são recursos do plano Studio, por ${studioPrice} no primeiro ano.`,
        },
      ],
    },
    {
      type: "p",
      text: "O Linkmural é o nosso produto, então leve isso em conta e compare com a sua rotina. Se você vende cursos ou depende das integrações do Linktree, ficar onde está pode ser a melhor escolha.",
    },
    {
      type: "card",
      href: "/planos",
      title: "Compare os planos do Linkmural",
      text: "O que entra no Grátis, no Pro e no Studio.",
    },
    { type: "h2", text: "O que olhar antes de escolher" },
    {
      type: "ul",
      items: [
        "Quantos links você usa de verdade.",
        "Se o seu cliente fala com você pelo WhatsApp.",
        "Se o desconto é só no começo e quanto passa a custar depois.",
        "Se dá para ver os cliques no plano que você vai assinar.",
      ],
    },
  ],
  faqs: [
    {
      q: "O Linktree é cobrado em reais?",
      a: "Na consulta de 14 de dezembro de 2026, feita do Brasil, a página de preços mostrava os valores em reais. Confira a moeda na tela de pagamento.",
    },
    {
      q: "O plano grátis do Linktree tem limite de links?",
      a: "Na mesma consulta, o plano grátis informava links simples sem limite.",
    },
    {
      q: "Se eu trocar de ferramenta, perco alguma coisa?",
      a: "Os cliques antigos ficam na ferramenta anterior. Copie os endereços dos seus links, monte a página nova e só então troque o link da bio.",
    },
  ],
  relatedNiches: ["criadores-de-conteudo", "restaurantes"],
  relatedComparisons: ["linkmural-vs-linktree"],
};
