import type { BlogPost } from "../types";

export const qrCodeNoBalcao: BlogPost = {
  slug: "qr-code-no-balcao",
  title:
    "QR Code no balcão: como levar quem visita para o seu WhatsApp e redes",
  description:
    "O que o QR Code do balcão deve abrir, em que tamanho imprimir, o que escrever ao lado e como saber quantas pessoas vieram por ele.",
  category: "como-fazer",
  cover: {
    url: "https://images.unsplash.com/photo-1705544363579-2116d47ddceb",
    ixid: "M3wxMTQxNjA3fDB8MXxzZWFyY2h8M3x8c2Nhbm5pbmclMjBxciUyMGNvZGUlMjB3aXRoJTIwcGhvbmUlMjBjYWZlfGVufDF8MHx8fDE3OTcyNzIwMzF8MA",
    alt: "Mão lendo um QR Code em outro celular dentro de uma cafeteria",
    author: "Marielle Ursua",
    username: "heyimmarielle_03",
  },
  publishedAt: "2026-12-14",
  aeoQuestion: "Como usar QR Code no balcão da loja?",
  aeoAnswer:
    "Aponte o QR Code para uma página com WhatsApp, redes e o que você oferece, imprima com pelo menos 3 cm de lado, escreva ao lado o que a pessoa ganha ao apontar a câmera e teste com outro celular antes de colocar no balcão.",
  body: [
    {
      type: "p",
      text: "Quem está no seu balcão já gostou o bastante para entrar. É a hora mais fácil de guardar contato: a pessoa está com o celular na mão, esperando o pedido ou o troco.",
    },
    { type: "h2", text: "O que o código deve abrir" },
    {
      type: "p",
      text: "Um QR Code abre um endereço só. Se ele apontar apenas para o Instagram, quem não tem a rede fica de fora. Aponte para uma página que reúna WhatsApp, redes, cardápio ou catálogo e o botão de salvar contato.",
    },
    { type: "h2", text: "Escreva o motivo ao lado" },
    {
      type: "p",
      text: "Um quadrado sozinho não convida ninguém. Diga o que acontece ao apontar a câmera:",
    },
    {
      type: "ul",
      items: [
        "“Aponte a câmera e veja o cardápio.”",
        "“Salve nosso WhatsApp para pedir sem vir até aqui.”",
        "“Agende o próximo horário por aqui.”",
      ],
    },
    { type: "h2", text: "Tamanho e lugar" },
    {
      type: "ul",
      items: [
        "Para ler a 30 cm de distância, 3 cm de lado bastam. A regra prática é 10 cm de código para cada metro de distância.",
        "Preto sobre fundo branco, com uma margem branca em volta.",
        "No balcão, na mesa, na sacola e no comprovante. Evite vidro com reflexo.",
      ],
    },
    {
      type: "card",
      href: "/ferramentas/gerador-de-utm",
      title: "Saiba quantas visitas vieram do balcão",
      text: "Gere um endereço marcado como “balcao” e baixe o QR Code dele, de graça.",
    },
    { type: "h2", text: "Como fazer o seu no Linkmural" },
    {
      type: "steps",
      items: [
        {
          title: "Publique a página",
          text: "O QR Code leva para o seu endereço, então ele precisa estar no ar.",
        },
        {
          title: "Baixe o código",
          text: "No painel, na tela Início, toque em QR code e escolha PNG para imprimir em casa ou SVG para a gráfica.",
        },
        {
          title: "Teste e imprima",
          text: "Aponte outro celular para a impressão de teste, no lugar em que ela vai ficar.",
        },
      ],
    },
    {
      type: "p",
      text: "Você pode mudar os links quantas vezes quiser sem reimprimir: o código continua apontando para o mesmo endereço.",
    },
  ],
  faqs: [
    {
      q: "O QR Code expira?",
      a: "O código em si não expira. Ele deixa de funcionar se o endereço para onde aponta sair do ar.",
    },
    {
      q: "Preciso de aplicativo para ler?",
      a: "Na maioria dos celulares atuais, a própria câmera reconhece o código e mostra o link.",
    },
    {
      q: "Posso usar um código diferente em cada lugar?",
      a: "Pode. Crie um endereço com utm_source para cada lugar, como balcao e sacola, e gere o QR Code de cada um. As visitas aparecem separadas nas métricas.",
    },
  ],
  relatedNiches: ["restaurantes", "lojas-de-roupa", "clinicas-de-estetica"],
  relatedComparisons: [],
};
