export const BLOG_CATEGORIES = {
  "como-fazer": "Como fazer",
  "para-o-seu-negocio": "Para o seu negócio",
  "vender-melhor": "Vender melhor",
} as const;

export type BlogCategory = keyof typeof BLOG_CATEGORIES;

/**
 * Body of an article. Text fields accept two inline marks only:
 * `**bold**` and `[label](href)`.
 */
export type BlogBlock =
  | { type: "h2"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "steps"; items: Array<{ title: string; text: string }> }
  /** Text the reader copies, e.g. a ready-made link. */
  | { type: "snippet"; label: string; text: string }
  /** Contextual link to another page of the site, in the middle of the text. */
  | { type: "card"; href: string; title: string; text: string };

/** Cover photo from Unsplash. */
export type BlogCover = {
  /** images.unsplash.com address, without query string. */
  url: string;
  ixid: string;
  /** What the photo shows, in Portuguese. */
  alt: string;
  author: string;
  /** Photographer handle, for the attribution link. */
  username: string;
};

export type BlogPost = {
  slug: string;
  title: string;
  /** Meta description and listing summary. */
  description: string;
  category: BlogCategory;
  cover: BlogCover;
  /** YYYY-MM-DD, São Paulo time. The article goes live on this day. */
  publishedAt: string;
  updatedAt?: string;
  /** Direct question and short answer, shown first (AEO). */
  aeoQuestion: string;
  aeoAnswer: string;
  body: BlogBlock[];
  faqs: Array<{ q: string; a: string }>;
  relatedNiches: string[];
  relatedComparisons: string[];
};
