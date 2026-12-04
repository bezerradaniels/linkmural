import { PLANS, type Plan } from "@/lib/plans";

/**
 * Marketing copy of each plan, shared by the home and /planos so both say
 * the same thing. Must match the limits in plans.ts and the server guards
 * (appearance.ts keeps font, colors and solid/gradient backgrounds on Free).
 */
export const PLAN_COPY: Record<Plan, { summary: string; features: string[] }> =
  {
    free: {
      summary: "Sua página pronta para começar hoje.",
      features: [
        "1 página com até 5 links",
        "Logo, capa, fonte, cores e fundo liso ou degradê",
        "3 modelos, WhatsApp, Pix, QR Code e Salvar contato",
        "Visitas e cliques da página em 7 ou 30 dias",
      ],
    },
    pro: {
      summary: "Para quem vende pela página todo dia.",
      features: [
        "Links ilimitados em blocos de 3 tamanhos",
        "Fundo com foto ou desenhos e cards com efeito vidro",
        "Sem o selo “Feito com linkmural” no rodapé",
        "Cliques de cada link, por período",
      ],
    },
    business: {
      summary: "Para negócios com mais de uma marca ou unidade.",
      features: [
        `Tudo do ${PLANS.pro.label} em até 3 páginas`,
        "Galeria de fotos em carrossel",
        "Vídeo do YouTube e cards de serviços com preço",
        "Domínio próprio e métricas completas com CSV",
      ],
    },
  };
