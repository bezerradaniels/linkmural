import type { PublicPage } from "./public-page";
import type { StyleKey } from "./styles";

/*
 * Example business used by /dev/pagina and the studioforca seed.
 * Placeholders in brackets stay visible on purpose: no invented data.
 */

export const DEMO_HOURS = {
  mon: [["06:00", "22:00"]],
  tue: [["06:00", "22:00"]],
  wed: [["06:00", "22:00"]],
  thu: [["06:00", "22:00"]],
  fri: [["06:00", "22:00"]],
  sat: [["08:00", "12:00"]],
};

export const DEMO_LINKS = [
  {
    kind: "link",
    title: "Agendar aula experimental",
    subtitle: "Escolha o dia e o horário",
    url: "https://calendly.com/studioforca",
    icon: "si:calendly",
  },
  {
    kind: "whatsapp",
    title: "WhatsApp",
    subtitle: null,
    url: "https://wa.me/5511999990000",
    icon: "si:whatsapp",
  },
  {
    kind: "link",
    title: "Planos e preços",
    subtitle: "Mensal, trimestral e anual",
    url: "https://studioforca.com.br/planos",
    icon: "lm:coupon",
  },
  {
    kind: "link",
    title: "Instagram",
    subtitle: "@studioforca",
    url: "https://instagram.com/studioforca",
    icon: "si:instagram",
  },
  {
    kind: "pix",
    title: "Pagar com Pix",
    subtitle: "Chave aleatória",
    url: "123e4567-e89b-12d3-a456-426614174000",
    icon: "si:pix",
  },
] as const;

export function demoPage(style: StyleKey = "sport"): PublicPage {
  return {
    id: "00000000-0000-0000-0000-000000000000",
    slug: "studioforca",
    style,
    theme: {},
    plan: "pro",
    business_name: "Studio Força",
    kind: "Academia · Treino funcional",
    bio: "Treinos em grupo e personal. A primeira aula é por nossa conta.",
    city: "[Bairro, Cidade]",
    address: null,
    whatsapp: "11999990000",
    email: "contato@[seudominio].com",
    hours: DEMO_HOURS,
    status_text: null,
    actions: {
      socials: [
        { network: "instagram", url: "https://instagram.com/studioforca" },
        { network: "tiktok", url: "https://tiktok.com/@studioforca" },
        { network: "youtube", url: "https://youtube.com/@studioforca" },
      ],
    },
    show_branding: true,
    avatarUrl: null,
    coverUrl: null,
    links: DEMO_LINKS.map((l, i) => ({ ...l, id: `demo-${i}`, position: i })),
  };
}

/*
 * Fictional clinic shown in the home hero, rendered by the real public page. Links point nowhere real: the hero preview is inert.
 */
const CLINIC_LINKS = [
  {
    kind: "link",
    title: "Agendar consulta",
    subtitle: "Escolha o dia e o horário",
    icon: "lm:calendar",
  },
  { kind: "whatsapp", title: "WhatsApp", subtitle: null, icon: "si:whatsapp" },
  {
    kind: "link",
    title: "Convênios aceitos",
    subtitle: "Confira antes da consulta",
    icon: "lm:payment",
  },
  {
    kind: "link",
    title: "Tratamentos",
    subtitle: "Pele, rosto e corpo",
    icon: "lm:catalog",
  },
  {
    kind: "link",
    title: "Instagram",
    subtitle: "@clinicaaurora",
    icon: "si:instagram",
  },
  {
    kind: "link",
    title: "Avaliações",
    subtitle: "Google",
    icon: "lm:reviews",
  },
] as const;

export function clinicDemoPage(): PublicPage {
  return {
    id: "00000000-0000-0000-0000-00000000c11c",
    slug: "clinicaaurora",
    style: "calm",
    theme: { headerAlign: "left", logoShape: "rounded", coverStyle: "clean" },
    plan: "pro",
    business_name: "Clínica Aurora",
    kind: "Dermatologia e estética",
    bio: "Consultas, tratamentos faciais e cuidados com a pele. Atendemos convênios.",
    city: "Pinheiros, São Paulo",
    address: null,
    whatsapp: "11999990000",
    email: null,
    // A fixed status instead of hours: the hero always shows the clinic open.
    hours: null,
    status_text: "Aberto agora · até 19h",
    show_branding: true,
    avatarUrl: "/images/home/clinica-aurora-logo.svg",
    coverUrl: "/images/home/clinica-aurora-capa.jpg",
    links: CLINIC_LINKS.map((l, i) => ({
      ...l,
      url: "#",
      id: `clinica-${i}`,
      position: i,
    })),
  };
}
