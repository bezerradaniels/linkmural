import { isProductionHost } from "@/lib/seo";
import { siteUrl } from "@/lib/redirect";
import { linkNaBioMedicosDentistas } from "./posts/link-na-bio-medicos-dentistas";
import { linkNaBioRestaurante } from "./posts/link-na-bio-restaurante";
import { listaOuMosaico } from "./posts/lista-ou-mosaico";
import { qrCodeNoBalcao } from "./posts/qr-code-no-balcao";
import { quantoCustaLinktreeEmReais } from "./posts/quanto-custa-linktree-em-reais";
import { utmCliquesDaBio } from "./posts/utm-cliques-da-bio";
import { whatsappMensagemProntaBioInstagram } from "./posts/whatsapp-mensagem-pronta-bio-instagram";
import { BLOG_CATEGORIES, type BlogCategory, type BlogPost } from "./types";

export { BLOG_CATEGORIES, type BlogCategory, type BlogPost };
export type { BlogBlock } from "./types";

/**
 * Every written article, including the ones scheduled for later.
 * Editorial plan: docs/editorial/pauta-blog-dez26-mar27.md
 */
// Among articles of the same day, the order here is the order on the listing.
export const ALL_POSTS: BlogPost[] = [
  whatsappMensagemProntaBioInstagram,
  linkNaBioRestaurante,
  qrCodeNoBalcao,
  linkNaBioMedicosDentistas,
  quantoCustaLinktreeEmReais,
  utmCliquesDaBio,
  listaOuMosaico,
];

/** Today in São Paulo as YYYY-MM-DD, comparable to `publishedAt`. */
export function todayInSaoPaulo(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function isPublished(post: BlogPost, now: Date = new Date()): boolean {
  return post.publishedAt <= todayInSaoPaulo(now);
}

/** Outside production (localhost, beta) scheduled articles are shown for review. */
export function showsScheduledPosts(): boolean {
  return !isProductionHost(new URL(siteUrl()).host);
}

/** Newest first. `includeScheduled` is for review hosts only. */
export function getPosts({
  now = new Date(),
  includeScheduled = false,
  posts = ALL_POSTS,
}: {
  now?: Date;
  includeScheduled?: boolean;
  posts?: BlogPost[];
} = {}): BlogPost[] {
  return posts
    .filter((post) => includeScheduled || isPublished(post, now))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

/** What the blog pages of this deployment list. */
export function getVisiblePosts(): BlogPost[] {
  return getPosts({ includeScheduled: showsScheduledPosts() });
}

export function getVisiblePost(slug: string): BlogPost | undefined {
  return getVisiblePosts().find((post) => post.slug === slug);
}

/** Up to `limit` other articles, same category first. */
export function getRelatedPosts(
  post: BlogPost,
  posts: BlogPost[],
  limit = 3,
): BlogPost[] {
  const others = posts.filter((p) => p.slug !== post.slug);
  return [
    ...others.filter((p) => p.category === post.category),
    ...others.filter((p) => p.category !== post.category),
  ].slice(0, limit);
}

export function isBlogCategory(value: string): value is BlogCategory {
  return Object.hasOwn(BLOG_CATEGORIES, value);
}

/** "2026-12-14" → "14 de dezembro de 2026". */
export function formatPostDate(date: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "UTC",
    dateStyle: "long",
  }).format(new Date(`${date}T12:00:00Z`));
}

/** Rounded reading time at 200 words per minute, at least 1. */
export function readingMinutes(post: BlogPost): number {
  const texts = [post.aeoAnswer];
  for (const block of post.body) {
    if (block.type === "h2" || block.type === "p") texts.push(block.text);
    if (block.type === "ul") texts.push(...block.items);
    if (block.type === "steps")
      texts.push(...block.items.flatMap((i) => [i.title, i.text]));
  }
  for (const faq of post.faqs) texts.push(faq.q, faq.a);
  const words = texts.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
