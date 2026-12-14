import type { BlogPost } from "../types";

export const listaOuMosaico: BlogPost = {
  slug: "lista-ou-mosaico-como-organizar-links",
  title: "Lista comprida ou mosaico: como o cliente acha o que procura",
  description:
    "Quando uma lista simples funciona, quando cartões de tamanhos diferentes ajudam e como decidir a ordem dos botões.",
  category: "vender-melhor",
  cover: {
    url: "https://images.unsplash.com/photo-1507925921958-8a62f3d1a50d",
    ixid: "M3wxMTQxNjA3fDB8MXxzZWFyY2h8Nnx8c3RpY2t5JTIwbm90ZXMlMjBwbGFubmluZyUyMHdhbGx8ZW58MXwwfHx8MTc5NzI3MTk0OXww",
    alt: "Notas adesivas organizadas em grade em uma parede",
    author: "Kelly Sikkema",
    username: "kellysikkema",
  },
  publishedAt: "2026-12-14",
  aeoQuestion: "É melhor lista de links ou mosaico na bio?",
  aeoAnswer:
    "Com até quatro links, uma lista clara basta. A partir daí, um mosaico com tamanhos diferentes ajuda porque mostra o que é principal: o maior cartão vai para a ação que você mais quer, e os menores para o resto.",
  body: [
    {
      type: "p",
      text: "Numa lista, todos os botões têm o mesmo peso. O cliente lê um por um até achar o que quer, e muita gente para antes do fim.",
    },
    { type: "h2", text: "Quando a lista resolve" },
    {
      type: "p",
      text: "Se você tem WhatsApp, endereço e mais uma ou duas coisas, não complique. Quatro botões cabem na tela do celular sem rolar, com títulos que dizem o que acontece ao tocar.",
    },
    { type: "h2", text: "Quando o mosaico ajuda" },
    {
      type: "ul",
      items: [
        "Há uma ação claramente mais importante, como pedir ou agendar.",
        "Você quer mostrar coisas diferentes juntas: redes, cardápio, mapa.",
        "A lista passou de seis itens e o que vende ficou no fim.",
      ],
    },
    { type: "h2", text: "Como decidir a ordem" },
    {
      type: "steps",
      items: [
        {
          title: "Escolha uma ação principal",
          text: "A que paga as contas: pedido, agendamento ou orçamento. Uma só.",
        },
        {
          title: "Junte o que responde dúvidas",
          text: "Preço, cardápio, horário e endereço vêm logo em seguida.",
        },
        {
          title: "Deixe redes no fim",
          text: "Quem está na sua página já veio de uma delas.",
        },
        {
          title: "Teste no celular de outra pessoa",
          text: "Peça para achar o endereço e conte quantos segundos leva.",
        },
      ],
    },
    {
      type: "card",
      href: "/blog/como-medir-cliques-da-bio-com-utm",
      title: "Depois de organizar, meça",
      text: "Como saber de onde vem quem abre a sua página.",
    },
    { type: "h2", text: "No Linkmural" },
    {
      type: "p",
      text: "Os três modelos, Balcão, Mosaico e Cartão, estão em todos os planos. No Grátis os links aparecem em barras, e você pode destacar um deles. Os cartões em tamanhos diferentes, quadrados e grandes, são do plano Pro.",
    },
  ],
  faqs: [
    {
      q: "Quantos links devo colocar?",
      a: "O suficiente para responder ao que o cliente pergunta. Se um link não recebe toque há semanas, tire ou mude o título.",
    },
    {
      q: "Posso ter mais de um destaque?",
      a: "No Linkmural, um link por vez fica em destaque. É de propósito: se tudo chama atenção, nada chama.",
    },
    {
      q: "O mosaico deixa a página lenta?",
      a: "Os cartões em si não. O que pesa são imagens grandes e vídeos, então use só os que ajudam a decidir.",
    },
  ],
  relatedNiches: ["clinicas-de-estetica", "lojas-de-roupa", "arquitetos"],
  relatedComparisons: [],
};
