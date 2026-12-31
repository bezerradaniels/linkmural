import { PLANS, type Plan } from "@/lib/plans";

/**
 * Marketing copy of each plan, shared by the home, /planos and the panel so
 * they all say the same thing. Must match the limits in plans.ts and the
 * server guards (appearance.ts, links.ts, info.ts).
 */
export const PLAN_COPY: Record<Plan, { summary: string; features: string[] }> =
  {
    free: {
      summary: "Sua página pronta para começar hoje.",
      features: [
        `1 página com até ${PLANS.free.maxLinks} links`,
        "Logo, capa, fonte, cores e fundo liso ou degradê",
        "Link de WhatsApp, Pix com botão de copiar e QR Code",
        "Visitas e cliques da página nos últimos 30 dias",
      ],
    },
    pro: {
      summary: "Para quem vende pela página todo dia.",
      features: [
        "Links ilimitados",
        "Galeria de fotos, vídeo do YouTube e cards de serviço",
        "Botões de WhatsApp, salvar contato e como chegar",
        "Horário de funcionamento com “Aberto agora”",
        "Fundo com foto ou desenhos e 5 estilos de card",
        "Cliques de cada link, por período",
        "Sem o selo “Feito com linkmural” no rodapé",
      ],
    },
  };
