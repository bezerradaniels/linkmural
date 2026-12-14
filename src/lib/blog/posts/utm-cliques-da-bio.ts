import type { BlogPost } from "../types";

export const utmCliquesDaBio: BlogPost = {
  slug: "como-medir-cliques-da-bio-com-utm",
  title: "De onde vêm os cliques da sua bio: guia prático de UTM",
  description:
    "O que é UTM, como marcar o link de cada canal sem complicação e onde ver qual deles traz mais gente.",
  category: "vender-melhor",
  cover: {
    url: "https://images.unsplash.com/photo-1599658880436-c61792e70672",
    ixid: "M3wxMTQxNjA3fDB8MXxzZWFyY2h8NXx8bGFwdG9wJTIwYW5hbHl0aWNzJTIwY2hhcnRzJTIwZGVza3xlbnwxfDB8fHwxNzk3MjcxOTQ4fDA",
    alt: "Notebook mostrando gráficos de visitas ao lado de uma caneca",
    author: "Myriam Jessier",
    username: "mjessier",
  },
  publishedAt: "2026-12-14",
  aeoQuestion: "Como saber de qual rede vem o cliente que abre o meu link?",
  aeoAnswer:
    "Use um endereço diferente em cada canal, acrescentando um marcador chamado utm_source. Por exemplo, ?utm_source=instagram na bio e ?utm_source=whatsapp nas mensagens. A página é a mesma, e as visitas aparecem separadas.",
  body: [
    {
      type: "p",
      text: "Se todo mundo chega pelo mesmo endereço, você não sabe se o movimento veio do Instagram, do grupo do bairro ou do QR Code no balcão. UTM é um pedaço de texto no fim do link que responde a isso.",
    },
    { type: "h2", text: "Como o endereço fica" },
    {
      type: "snippet",
      label: "Na bio do Instagram",
      text: "https://linkmural.com/seunegocio?utm_source=instagram",
    },
    {
      type: "snippet",
      label: "No QR Code do balcão",
      text: "https://linkmural.com/seunegocio?utm_source=balcao",
    },
    {
      type: "p",
      text: "O cliente vê a mesma página. O que muda é o nome que aparece no seu relatório.",
    },
    { type: "h2", text: "Três regras para não bagunçar" },
    {
      type: "ul",
      items: [
        "Sempre em minúsculas. “Instagram” e “instagram” podem contar separados.",
        "Sem espaço e sem acento: use balcao, grupo-do-bairro.",
        "Um nome por canal, sempre o mesmo. Anote numa lista.",
      ],
    },
    {
      type: "p",
      text: "Há outros marcadores, como utm_medium e utm_campaign, úteis em anúncios. Para começar, utm_source resolve.",
    },
    {
      type: "card",
      href: "/ferramentas/gerador-de-utm",
      title: "Gere os links sem digitar os códigos",
      text: "Ferramenta grátis, sem cadastro, com QR Code para cada endereço.",
    },
    { type: "h2", text: "Onde ver o resultado" },
    {
      type: "steps",
      items: [
        {
          title: "Espere uns dias",
          text: "Uma semana já mostra para onde a balança pende.",
        },
        {
          title: "Abra as métricas",
          text: "No Linkmural, em Métricas, o quadro Origem das visitas (UTM) lista os canais e quantas visitas cada um trouxe.",
        },
        {
          title: "Aja sobre o número",
          text: "Se o balcão traz gente, deixe o código mais visível. Se um canal não traz ninguém, revise o convite que vai junto.",
        },
      ],
    },
    {
      type: "p",
      text: "A contagem não guarda o endereço IP de quem visita. Você vê o canal, não a pessoa.",
    },
  ],
  faqs: [
    {
      q: "Funciona em link de WhatsApp, wa.me?",
      a: "Não para este fim. Para saber de onde a conversa veio, use a mensagem pronta, como “vim pelo Instagram”.",
    },
    {
      q: "UTM deixa o link feio?",
      a: "Na bio e no QR Code quase ninguém vê o endereço inteiro. Numa mensagem, apresente o link com uma frase antes.",
    },
    {
      q: "Preciso do Google Analytics?",
      a: "Não para ver as origens no Linkmural. O Analytics é útil se você também tem um site próprio com muito tráfego.",
    },
  ],
  relatedNiches: [
    "criadores-de-conteudo",
    "infoprodutores",
    "agencias-e-freelancers",
  ],
  relatedComparisons: [],
};
