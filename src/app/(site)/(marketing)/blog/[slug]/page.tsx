import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CoverImage, PhotoCredits } from "@/components/blog/Cover";
import { headingId, PostBody } from "@/components/blog/PostBody";
import { PostDate, PostList } from "@/components/blog/PostList";
import { MarketingChrome } from "@/components/marketing/MarketingChrome";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ClosingBand,
  FaqSection,
  H2,
  LinkList,
  Section,
} from "@/components/site/blocks";
import {
  BLOG_CATEGORIES,
  getRelatedPosts,
  getVisiblePost,
  getVisiblePosts,
  readingMinutes,
} from "@/lib/blog";
import { comparisonLabel, getComparisonBySlug } from "@/lib/comparisons";
import { getNicheBySlug } from "@/lib/niches";
import { siteUrl } from "@/lib/redirect";
import {
  buildBlogPostingSchema,
  buildBreadcrumbSchema,
  buildFaqPageSchema,
} from "@/lib/seo";

// A scheduled article is rendered on the first visit after its day arrives.
export const revalidate = 3600;

export function generateStaticParams() {
  return getVisiblePosts().map((post) => ({ slug: post.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getVisiblePost(slug);
  if (!post) return { title: "Artigo não encontrado" };

  const url = `${siteUrl()}/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.description,
      url,
      siteName: "linkmural",
      locale: "pt_BR",
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt ?? post.publishedAt,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getVisiblePost(slug);
  if (!post) notFound();

  const base = siteUrl();
  const url = `${base}/blog/${post.slug}`;
  const headings = post.body.flatMap((b) => (b.type === "h2" ? [b.text] : []));
  const related = getRelatedPosts(post, getVisiblePosts());
  const siteLinks = [
    ...post.relatedNiches.flatMap((s) => {
      const niche = getNicheBySlug(s);
      return niche
        ? [{ href: `/para/${s}`, label: `Link na bio para ${niche.name}` }]
        : [];
    }),
    ...post.relatedComparisons.flatMap((s) => {
      const item = getComparisonBySlug(s);
      return item
        ? [{ href: `/comparar/${s}`, label: comparisonLabel(item, item.competitor) }]
        : [];
    }),
  ];

  return (
    <MarketingChrome>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Início", url: base },
          { name: "Blog", url: `${base}/blog` },
          { name: post.title, url },
        ])}
      />
      <JsonLd data={buildBlogPostingSchema(base, post)} />
      <JsonLd data={buildFaqPageSchema(post.faqs)} />

      <article>
        <header>
          <div className="mx-auto flex w-full max-w-3xl flex-col items-start gap-4 px-4 pt-24 pb-6 sm:px-8 sm:pt-32 sm:pb-8">
            <nav
              aria-label="Você está em"
              className="flex flex-wrap items-center gap-x-2 text-small text-ink-muted"
            >
              <Link
                href="/blog"
                className="inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:underline"
              >
                Blog
              </Link>
              <span aria-hidden="true">/</span>
              <span>{BLOG_CATEGORIES[post.category]}</span>
            </nav>
            <h1 className="font-display text-[clamp(2rem,4.6vw,3.25rem)] leading-[1.08] font-semibold tracking-[-0.035em] text-balance text-ink">
              {post.title}
            </h1>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-small text-ink-muted">
              <PostDate post={post} />
              <span aria-hidden="true">·</span>
              <span>{readingMinutes(post)} min de leitura</span>
            </p>
          </div>
        </header>

        <figure className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 sm:px-8">
          <CoverImage
            cover={post.cover}
            alt={post.cover.alt}
            ratio={16 / 9}
            priority
            sizes="(min-width: 1024px) 960px, 100vw"
            className="aspect-[16/9] w-full rounded-[20px]"
          />
          <figcaption>
            <PhotoCredits covers={[post.cover]} />
          </figcaption>
        </figure>

        <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10 sm:px-8 sm:py-14">
          <section className="flex flex-col gap-3 rounded-[20px] bg-accent-soft p-5 sm:p-7">
            <h2 className="text-title font-semibold text-ink">
              {post.aeoQuestion}
            </h2>
            <p className="text-body-lg wrap-anywhere text-ink">
              {post.aeoAnswer}
            </p>
          </section>

          {headings.length > 1 && (
            <nav aria-label="Neste artigo" className="flex flex-col">
              <p className="text-small font-semibold text-ink-muted">
                Neste artigo
              </p>
              <ul>
                {headings.map((text) => (
                  <li key={text}>
                    <a
                      href={`#${headingId(text)}`}
                      className="flex min-h-11 items-center text-body text-accent-text underline-offset-4 hover:underline"
                    >
                      {text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <PostBody blocks={post.body} />
        </div>
      </article>

      <FaqSection faqs={post.faqs} />

      {(related.length > 0 || siteLinks.length > 0) && (
        <Section divider>
          {related.length > 0 && (
            <>
              <h2 className={H2}>Continue lendo</h2>
              <PostList posts={related} heading="h3" />
            </>
          )}
          {siteLinks.length > 0 && (
            <>
              <h2 className={H2}>Veja também</h2>
              <LinkList columns={3} items={siteLinks} />
            </>
          )}
        </Section>
      )}

      <ClosingBand source="blog" />
    </MarketingChrome>
  );
}
