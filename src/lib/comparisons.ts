import { formatBrl, monthlyEquivalent, PLANS } from "@/lib/plans";

export type ComparisonRow = {
  feature: string;
  linkmural: string;
  /** Left out when the service no longer exists. */
  competitor?: string;
};

export type ComparisonItem = {
  slug: string;
  competitor: string;
  shortName: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  subtitle: string;
  aeoQuestion: string;
  aeoAnswer: string;
  differentiators: Array<{ title: string; description: string }>;
  table: ComparisonRow[];
  whenToChooseLinkmural: string[];
  whenToChooseCompetitor: string[];
  faqs: Array<{ q: string; a: string }>;
  relatedNiches: string[];
  /** The service was shut down: the page reads as "alternativa ao ...". */
  discontinued?: boolean;
  /** Day the facts about the competitor were read, and where. */
  checked?: { on: string; sources: Array<{ label: string; url: string }> };
};

const proMonthly = formatBrl(PLANS.pro.price.monthly);
const proYearlyEq = formatBrl(monthlyEquivalent(PLANS.pro.price.yearly));
const studioMonthly = formatBrl(PLANS.business.price.monthly);
const studioYearlyEq = formatBrl(
  monthlyEquivalent(PLANS.business.price.yearly),
);
const proListMonthly = formatBrl(
  PLANS.pro.listPrice?.monthly ?? PLANS.pro.price.monthly,
);

// Competitor facts change. Read the sources again before editing `checked.on`.
const CHECKED_ON = "14 de dezembro de 2026";
// Canva Pro for one person, billed monthly, as shown in Brazil.
const CANVA_PRO = "R$ 35";

export const COMPARISONS: ComparisonItem[] = [
  {
    slug: "linkmural-vs-linktree",
    competitor: "Linktree",
    shortName: "Linktree",
    metaTitle: "linkmural vs Linktree: comparativo em reais",
    metaDescription:
      "Compare linkmural e Linktree: preços em reais, o que cada plano grátis inclui, domínio próprio, visual em blocos e foco em negócios brasileiros.",
    h1: "linkmural vs Linktree: qual a melhor ferramenta de link na bio?",
    subtitle:
      "Comparativo direto em preço, plano grátis, domínio próprio, visual em blocos e foco em quem atende pelo WhatsApp.",
    aeoQuestion: "O linkmural é uma boa alternativa ao Linktree no Brasil?",
    aeoAnswer:
      "Sim, para quem atende pelo WhatsApp e quer domínio próprio ou uma página em blocos. O Pro do linkmural sai a partir de " +
      proYearlyEq +
      "/mês no anual, no primeiro ano, e já tira a marca da ferramenta. O plano grátis do Linktree, porém, não limita a quantidade de links, e o do linkmural aceita até 5.",
    differentiators: [
      {
        title: "Tirar a marca da ferramenta custa menos",
        description: `No linkmural, o selo sai a partir do Pro (${proYearlyEq}/mês no anual, no primeiro ano). No Linktree, a marca sai no Pro, de R$ 36/mês no anual.`,
      },
      {
        title: "Vitrine em Bento Grid, não só lista de botões",
        description:
          "Combine cards 2×1, 1×1 e 2×2, galeria em carrossel, vídeo do YouTube e cards de serviços com preço e duração.",
      },
      {
        title: "Feito para o mercado brasileiro",
        description:
          "Interface 100% em português, suporte nativo a WhatsApp, cópia de chave Pix, vCard para agenda e rastreamento alinhado à LGPD.",
      },
    ],
    table: [
      {
        feature: "Plano grátis",
        linkmural:
          "R$ 0: até 5 links, 3 modelos, WhatsApp, salvar contato e QR Code",
        competitor:
          "R$ 0: links simples sem limite e coleta de e-mail e telefone",
      },
      {
        feature: "Primeiro plano pago",
        linkmural: `Pro: ${proYearlyEq}/mês no anual ou ${proMonthly} no mensal, no primeiro ano. Depois, preço normal (${proListMonthly} no mensal)`,
        competitor: "Starter: R$ 17,50/mês no anual ou R$ 24,75 no mensal",
      },
      {
        feature: "Página sem a marca da ferramenta",
        linkmural: "A partir do Pro",
        competitor: "A partir do Pro: R$ 36/mês no anual ou R$ 48 no mensal",
      },
      {
        feature: "Domínio próprio",
        linkmural: `Incluso no Studio (${studioYearlyEq}/mês no anual, no primeiro ano)`,
        competitor: "Não oferece",
      },
      {
        feature: "Formato de layout",
        linkmural:
          "Blocos 2×1, 1×1 e 2×2 (os dois últimos no Pro) + 3 modelos × 8 estilos",
        competitor: "Lista de links, com links em destaque a partir do Starter",
      },
      {
        feature: "Exportação dos dados de cliques",
        linkmural: "CSV no Studio",
        competitor: "No Premium: R$ 94/mês no anual",
      },
    ],
    whenToChooseLinkmural: [
      "Você quer tirar a marca da ferramenta pagando menos.",
      "Precisa de domínio próprio na sua página.",
      "Usa WhatsApp, Pix e cards de serviços para converter visitas em agendamentos e vendas.",
      "Quer uma página com blocos de tamanhos diferentes, não só uma lista.",
    ],
    whenToChooseCompetitor: [
      "Você precisa de muitos links sem pagar nada.",
      "Vende cursos ou produtos digitais pela própria página.",
      "Usa as integrações ou o agendamento de posts do Linktree.",
    ],
    faqs: [
      {
        q: "Quanto custa o linkmural em comparação ao Linktree?",
        a: `Os dois têm plano grátis e mostram preços em reais. No linkmural, o Pro custa ${proMonthly}/mês ou ${proYearlyEq}/mês no anual, e o Studio ${studioMonthly}/mês ou ${studioYearlyEq}/mês no anual, valores do primeiro ano. No Linktree, o Starter custa R$ 17,50/mês e o Pro R$ 36/mês no anual, na consulta de ${CHECKED_ON}.`,
      },
      {
        q: "Posso migrar meus links do Linktree para o linkmural?",
        a: "Sim. Basta criar sua conta gratuita, cadastrar os mesmos links no painel do linkmural em menos de 3 minutos e trocar a URL na bio do Instagram, TikTok e WhatsApp.",
      },
      {
        q: "O linkmural permite remover a marca do rodapé?",
        a: "Sim. A partir do plano Pro você pode ocultar o selo 'Feito com linkmural' do rodapé da sua página.",
      },
    ],
    relatedNiches: ["medicos", "restaurantes", "criadores-de-conteudo"],
    checked: {
      on: CHECKED_ON,
      sources: [
        {
          label: "preços do Linktree",
          url: "https://linktr.ee/s/pricing",
        },
        {
          label: "central de ajuda sobre domínio próprio",
          url: "https://linktr.ee/help/en/articles/6571689-can-i-change-the-linktree-url-to-a-custom-domain",
        },
      ],
    },
  },
  {
    slug: "linkmural-vs-bento",
    competitor: "Bento.me",
    shortName: "Bento.me",
    discontinued: true,
    metaTitle: "Bento.me encerrou: alternativa em blocos, em português",
    metaDescription:
      "O Bento.me saiu do ar em 2026. Monte sua página em blocos no linkmural, em português, com métricas, WhatsApp, Pix e domínio próprio.",
    h1: "Bento.me encerrou: como montar sua página em blocos no linkmural",
    subtitle:
      "O serviço saiu do ar em fevereiro de 2026. Veja o que dá para refazer no linkmural e o que muda.",
    aeoQuestion:
      "Qual a melhor alternativa ao Bento.me para negócios e criadores?",
    aeoAnswer:
      "O Bento.me encerrou o serviço em 13 de fevereiro de 2026, e o endereço bento.me hoje leva ao Linktree. Para continuar com uma página em blocos, o linkmural tem Bento Grid em português, com métricas, links com UTM, WhatsApp, chave Pix e domínio próprio no plano Studio.",
    differentiators: [
      {
        title: "Bento Grid com métricas reais de conversão",
        description:
          "Saiba quantas visitas sua página recebeu, quais cards mais recebem cliques e qual rede social traz mais tráfego.",
      },
      {
        title: "Cards prontos para vender serviços",
        description:
          "Além de links e imagens, publique cards de Serviços com preço, duração e botão direto para agendamento.",
      },
      {
        title: "Domínio próprio e até 3 páginas",
        description:
          "No plano Studio você conecta seu domínio customizado e gerencia até 3 páginas no mesmo painel.",
      },
    ],
    table: [
      {
        feature: "Layout em blocos",
        linkmural:
          "Cards 2×1 em todos os planos; 1×1 e 2×2 no Pro. Você arrasta para ordenar.",
      },
      {
        feature: "Métricas de cliques e origem (UTM)",
        linkmural:
          "Visitas e origem em todos os planos; cliques por link no Pro; CSV no Studio",
      },
      {
        feature: "Domínio próprio",
        linkmural: "Incluso no plano Studio",
      },
      {
        feature: "Serviços, WhatsApp e Pix",
        linkmural: "Nativos para profissionais e negócios locais",
      },
      {
        feature: "Imagens",
        linkmural: "Upload e busca gratuita do Unsplash direto no painel",
      },
      {
        feature: "Preço",
        linkmural: `Grátis até 5 links; Pro a partir de ${proYearlyEq}/mês no anual, no primeiro ano`,
      },
    ],
    whenToChooseLinkmural: [
      "Você gostava do visual em blocos e quer continuar com ele.",
      "Atende clientes no Brasil e precisa destacar WhatsApp, chave Pix, endereço, horários e tabela de serviços.",
      "Quer conectar seu próprio domínio sem abrir mão de uma interface simples em português.",
    ],
    whenToChooseCompetitor: [],
    faqs: [
      {
        q: "O Bento.me ainda funciona?",
        a: "Não. O serviço foi encerrado em 13 de fevereiro de 2026, e o endereço bento.me redireciona para o Linktree.",
      },
      {
        q: "Dá para importar minha página do Bento.me?",
        a: "Não há importação automática no linkmural. Cadastre os links no painel, escolha o tamanho de cada bloco e troque o link da bio.",
      },
      {
        q: "O linkmural tem o mesmo estilo visual de blocos do Bento.me?",
        a: "O linkmural oferece Bento Grid com cards em tamanhos Faixa (2×1), Bloco (1×1) e Destaque (2×2), além de 3 modelos estruturais e 8 estilos visuais.",
      },
      {
        q: "Preciso pagar para testar o linkmural?",
        a: "Não. O plano Grátis é gratuito para sempre, sem cartão de crédito, já incluindo Logo, Capa, fontes, cores e fotos gratuitas do Unsplash.",
      },
    ],
    relatedNiches: [
      "arquitetos",
      "agencias-e-freelancers",
      "criadores-de-conteudo",
    ],
    checked: {
      on: CHECKED_ON,
      sources: [
        {
          label: "notícia do encerramento",
          url: "https://alternativeto.net/news/2025/12/bento-to-shut-down-in-2026-as-linktree-takes-over-and-offers-migration-path",
        },
      ],
    },
  },
  {
    slug: "linkmural-vs-beacons",
    competitor: "Beacons.ai",
    shortName: "Beacons.ai",
    metaTitle:
      "linkmural vs Beacons.ai: interface limpa em português e preço em BRL",
    metaDescription:
      "Compare linkmural e Beacons.ai: entenda as diferenças de simplicidade, velocidade mobile, idioma português e preços em reais sem taxas ocultas.",
    h1: "linkmural vs Beacons.ai: simplicidade em português sem excesso de menus",
    subtitle:
      "Compare uma plataforma brasileira enxuta e rápida com uma suíte internacional cheia de módulos e cobrança em dólar.",
    aeoQuestion: "Qual a diferença entre o linkmural e o Beacons.ai?",
    aeoAnswer:
      "O Beacons.ai é uma suíte internacional em inglês com múltiplos módulos e planos em dólar, enquanto o linkmural foca em entregar uma página de link na bio em Bento Grid rápida, 100% em português e com preços transparentes em reais (BRL), sem menus complexos nem taxas sobre vendas no WhatsApp ou Pix.",
    differentiators: [
      {
        title: "Sem curva de aprendizado nem dezenas de abas",
        description:
          "Coloque sua página profissional no ar em menos de 3 minutos, com editor visual direto ao ponto.",
      },
      {
        title: "Preços transparentes em reais",
        description: `Sem cobrança em dólar nem comissões surpresa: Grátis, Pro (${proYearlyEq}/mês no anual) ou Studio (${studioYearlyEq}/mês no anual).`,
      },
      {
        title: "Performance real no celular",
        description:
          "Páginas leves construídas para abrir instantaneamente no navegador interno do Instagram e TikTok.",
      },
    ],
    table: [
      {
        feature: "Idioma da plataforma",
        linkmural: "100% em português do Brasil",
        competitor: "Principalmente em inglês",
      },
      {
        feature: "Moeda de cobrança",
        linkmural: "Reais (BRL) com valores fixos e transparentes",
        competitor: "Dólar americano (USD)",
      },
      {
        feature: "Complexidade do painel",
        linkmural: "Enxuto e focado na página de links, aparência e métricas",
        competitor: "Suíte extensa com múltiplos subprodutos e menus",
      },
      {
        feature: "Domínio próprio",
        linkmural: "Incluso no Studio, com até 3 páginas",
        competitor: "A partir do Creator: US$ 10/mês (US$ 8,33 no anual)",
      },
      {
        feature: "Taxa sobre vendas",
        linkmural: "Não cobra comissão",
        competitor:
          "9% nos planos Grátis e Creator; 0% a partir do Creator Plus",
      },
      {
        feature: "Página sem a marca da ferramenta",
        linkmural: "A partir do Pro",
        competitor: "A partir do Creator Plus: US$ 30/mês (US$ 25 no anual)",
      },
    ],
    whenToChooseLinkmural: [
      "Você quer uma ferramenta em português que não exige horas de configuração para ficar bonita.",
      "Prefere pagar em BRL e converter clientes pelo WhatsApp, Pix, site próprio ou plataformas brasileiras.",
      "Valoriza carregamento rápido no celular para não perder cliques vindos de Reels e Stories.",
    ],
    whenToChooseCompetitor: [
      "Você vende produtos digitais em dólar para audiência internacional e quer usar e-mail marketing e checkout embutidos na mesma suíte em inglês.",
    ],
    faqs: [
      {
        q: "O linkmural cobra comissão sobre meus agendamentos ou vendas?",
        a: "Não. O linkmural não cobra nenhuma taxa ou comissão sobre cliques, agendamentos no WhatsApp ou pagamentos via Pix.",
      },
      {
        q: "O linkmural serve para infoprodutores e criadores?",
        a: "Sim. Você pode organizar páginas de vendas, links rastreáveis por rede social, vídeo do YouTube, galeria e links de afiliados em um Bento Grid de alta conversão.",
      },
      {
        q: "Posso usar meu próprio domínio no linkmural?",
        a: "Sim, o plano Studio inclui suporte a domínio próprio personalizado e até 3 páginas publicadas.",
      },
    ],
    relatedNiches: [
      "infoprodutores",
      "criadores-de-conteudo",
      "musicos-e-artistas",
    ],
    checked: {
      on: CHECKED_ON,
      sources: [
        { label: "preços do Beacons", url: "https://beacons.ai/i/pricing" },
      ],
    },
  },
  {
    slug: "linkmural-vs-biosite",
    competitor: "Bio.site (Squarespace)",
    shortName: "Bio.site",
    metaTitle: "linkmural vs Bio.site (Squarespace): qual escolher",
    metaDescription:
      "Compare linkmural e Bio.site (Bio Sites, da Squarespace): preço, visual, domínio próprio, métricas e recursos para negócios no Brasil.",
    h1: "linkmural vs Bio.site (Squarespace): qual combina com o seu negócio?",
    subtitle:
      "O Bio Sites é gratuito e sem limite de links. Veja quando o foco no Brasil e o domínio próprio do linkmural fazem diferença.",
    aeoQuestion: "Bio.site da Squarespace ou linkmural: qual vale mais a pena?",
    aeoAnswer:
      "O Bio.site (Bio Sites, da Squarespace) é gratuito, sem limite de links, com editor de arrastar e soltar. O linkmural aceita até 5 links no grátis e se diferencia pelo foco no Brasil: interface em português, preços em reais, chave Pix, salvar contato, cards de serviços e domínio próprio no plano Studio.",
    differentiators: [
      {
        title: "Visual em blocos",
        description:
          "Alterne entre 3 modelos, 8 estilos, cores, fontes, efeitos Glass/Glossy e disposição drag-and-drop em Bento Grid.",
      },
      {
        title: "Controle técnico: domínio próprio e UTM",
        description:
          "Use seu domínio próprio no plano Studio e gere links rastreáveis para saber de qual canal vêm seus clientes.",
      },
      {
        title: "Recursos prontos para atendimento local",
        description:
          "Horário de funcionamento, endereço, telefone, WhatsApp, chave Pix e botão de salvar contato (vCard).",
      },
    ],
    table: [
      {
        feature: "Preço",
        linkmural: "Grátis até 5 links; Pro e Studio pagos, em reais",
        competitor: "Gratuito, sem limite de links",
      },
      {
        feature: "Layout e visual",
        linkmural: "Bento Grid com cards 2×1, 1×1 e 2×2 + galeria e vídeo",
        competitor: "Templates com editor de arrastar e soltar, fontes e cores",
      },
      {
        feature: "Domínio próprio",
        linkmural: "Incluso no plano Studio",
        competitor:
          "Endereço bio.site/usuario; dá para encaminhar um domínio comprado na Squarespace",
      },
      {
        feature: "Vendas e pagamentos",
        linkmural: "Cards de serviços e chave Pix com um toque",
        competitor: "Produtos, agendamento e gorjetas, com Stripe ou PayPal",
      },
      {
        feature: "Métricas",
        linkmural: "Visitas e origem; cliques por link no Pro; CSV no Studio",
        competitor: "Análises gratuitas incluídas",
      },
      {
        feature: "Idioma",
        linkmural: "Português do Brasil",
        competitor: "Site em inglês",
      },
    ],
    whenToChooseLinkmural: [
      "Você quer uma página com cara de marca própria, sem ficar preso a templates iguais aos de todo mundo.",
      "Precisa de domínio customizado, cards de serviços e métricas detalhadas por link.",
      "Atende clientes no Brasil e precisa de WhatsApp, Pix e vCard integrados.",
    ],
    whenToChooseCompetitor: [
      "Você quer uma ferramenta gratuita, sem limite de links, e recebe por Stripe ou PayPal.",
      "Já usa a Squarespace e quer manter tudo no mesmo lugar.",
    ],
    faqs: [
      {
        q: "O linkmural funciona para profissionais que precisam de sobriedade visual?",
        a: "Sim. O linkmural conta com estilos minimalistas e sóbrios ideais para médicos, advogados, psicólogos, arquitetos e consultorias.",
      },
      {
        q: "É possível testar o visual antes de publicar?",
        a: "Sim. O painel mostra uma prévia ao vivo em formato de celular enquanto você ajusta cores, fontes, capa e posição dos cards.",
      },
      {
        q: "Preciso ter um site pronto para usar o linkmural?",
        a: "Não. O linkmural funciona como sua vitrine digital principal, centralizando contato, serviços, endereço, redes sociais e portfólio.",
      },
    ],
    relatedNiches: ["advogados", "clinicas-de-estetica", "dentistas"],
    checked: {
      on: CHECKED_ON,
      sources: [
        { label: "página do Bio Sites", url: "https://biosites.com/" },
        {
          label: "ajuda sobre domínio",
          url: "https://help.unfold.com/hc/en-us/articles/18892422415629-Manage-your-Bio-Site",
        },
      ],
    },
  },
  {
    slug: "linkmural-vs-canva",
    competitor: "Canva (Site de Bio)",
    shortName: "Canva",
    metaTitle: "linkmural vs Canva para link na bio: qual escolher",
    metaDescription:
      "Canva ou ferramenta de link na bio? Compare preço, cliques por link, domínio próprio, marca no rodapé e como cada um atualiza a página.",
    h1: "linkmural vs Canva: por que usar uma ferramenta dedicada de link na bio",
    subtitle:
      "No Canva você desenha a página como uma peça; no linkmural ela é montada a partir dos seus dados. Veja o que muda em preço, cliques e atualização.",
    aeoQuestion:
      "Vale a pena fazer link na bio no Canva ou em uma ferramenta própria?",
    aeoAnswer:
      "Depende de como você trabalha. O Canva serve bem a quem quer desenhar a página do zero e já usa o programa. O linkmural compensa quando você muda links e preços com frequência, quer WhatsApp, chave Pix e salvar contato prontos, ou precisa ver cliques por link gastando menos.",
    differentiators: [
      {
        title: "Pronto sem precisar desenhar",
        description:
          "Preencha nome, links e serviços, escolha um modelo e a página já fica ajustada ao celular.",
      },
      {
        title: "Cliques por link gastando menos",
        description: `No linkmural, eles entram no Pro (${proMonthly}/mês no primeiro ano). No Canva, as análises do site pedem o Canva Pro, de ${CANVA_PRO} por mês.`,
      },
      {
        title: "Atualização direta pelo celular",
        description:
          "Troque promoções, links e horários no painel e salve, sem mexer no alinhamento nem publicar um design de novo.",
      },
    ],
    table: [
      {
        feature: "Plano grátis",
        linkmural: "R$ 0: até 5 links, com WhatsApp, salvar contato e QR Code",
        competitor:
          "Até 5 sites no endereço gratuito, com o rodapé “Designed with Canva”",
      },
      {
        feature: "Cliques por link e origem das visitas",
        linkmural: `Visitas e origem em todos os planos; cliques por link no Pro (${proMonthly}/mês no primeiro ano)`,
        competitor: `No Canva Pro (${CANVA_PRO}/mês): visitas, origem, país, aparelho e cliques por link`,
      },
      {
        feature: "Domínio próprio",
        linkmural: `Incluso no Studio (${studioYearlyEq}/mês no anual, no primeiro ano)`,
        competitor:
          "No Canva Pro, em design do tipo site; modelos Link in Bio publicam só em canva.link",
      },
      {
        feature: "Como atualizar",
        linkmural: "Edite no painel e salve",
        competitor: "Edite o design e publique de novo",
      },
      {
        feature: "Ajuste no celular",
        linkmural: "Modelos já feitos para o celular",
        competitor: "Opção de redimensionar no celular e conferência na prévia",
      },
      {
        feature: "Prévia ao compartilhar o link",
        linkmural: "Gerada automaticamente para cada página",
        competitor: "Configurável nas opções do site",
      },
    ],
    whenToChooseLinkmural: [
      "Você quer ver quantas pessoas clicam em cada botão gastando menos.",
      "Atualiza links, cardápios, agenda ou campanhas com frequência pelo celular.",
      "Quer WhatsApp, chave Pix e salvar contato prontos, sem desenhar botões.",
    ],
    whenToChooseCompetitor: [
      "Você quer liberdade para desenhar a página do zero e já usa o Canva.",
      "Já paga o Canva Pro e quer aproveitar o site, as análises e o domínio próprio que vêm com ele.",
    ],
    faqs: [
      {
        q: "O Canva mostra os cliques do link na bio?",
        a: "Sim, no Canva Pro, Teams e Education: o painel de análises mostra visitas, origem, país, aparelho e os links clicados.",
      },
      {
        q: "Consigo manter a identidade visual da minha marca no linkmural?",
        a: "Sim. Você sobe sua logo e capa, escolhe cores, tipografia e estilo visual (incluindo fundo sólido, gradiente, imagem ou efeitos Glass/Glossy) sem precisar mexer em alinhamento manual.",
      },
      {
        q: "O linkmural gera QR Code da minha página automaticamente?",
        a: "Sim. Toda página publicada tem QR Code pronto para imprimir em balcões, cartões de visita, embalagens e cardápios.",
      },
    ],
    relatedNiches: ["lojas-de-roupa", "clinicas-de-estetica", "restaurantes"],
    checked: {
      on: CHECKED_ON,
      sources: [
        {
          label: "preços do Canva",
          url: "https://www.canva.com/pt_br/precos/",
        },
        {
          label: "análises de sites",
          url: "https://www.canva.com/help/canva-website-insights/",
        },
        {
          label: "publicação grátis",
          url: "https://www.canva.com/help/publishing-websites-for-free/",
        },
        {
          label: "domínio próprio",
          url: "https://www.canva.com/help/publishing-websites-own-domains/",
        },
      ],
    },
  },
];

export const COMPARISON_SLUGS = COMPARISONS.map((c) => c.slug);

export function getComparisonBySlug(slug: string): ComparisonItem | undefined {
  return COMPARISONS.find((c) => c.slug === slug);
}

/** How other pages link to a comparison. */
export function comparisonLabel(
  item: ComparisonItem,
  name: string = item.shortName,
) {
  return item.discontinued ? `Alternativa ao ${name}` : `linkmural vs ${name}`;
}
