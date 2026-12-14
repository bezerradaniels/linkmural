import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ListingHeader, PostList } from "@/components/blog/PostList";
import { MarketingChrome } from "@/components/marketing/MarketingChrome";
import { JsonLd } from "@/components/seo/JsonLd";
import { ClosingBand } from "@/components/site/blocks";
import { BLOG_CATEGORIES, getVisiblePosts, isBlogCategory } from "@/lib/blog";
import { siteUrl } from "@/lib/redirect";
import { buildBreadcrumbSchema } from "@/lib/seo";

export const revalidate = 3600;

export function generateStaticParams() {
  const posts = getVisiblePosts();
  return Object.keys(BLOG_CATEGORIES)
    .filter((key) => posts.some((post) => post.category === key))
    .map((categoria) => ({ categoria }));
}

type Props = { params: Promise<{ categoria: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { categoria } = await params;
  if (!isBlogCategory(categoria)) return { title: "Categoria não encontrada" };
  const label = BLOG_CATEGORIES[categoria];
  return {
    title: `${label}: artigos do blog`,
    description: `Artigos do blog do linkmural em “${label}”.`,
    alternates: { canonical: `${siteUrl()}/blog/categoria/${categoria}` },
  };
}

export default async function BlogCategoryPage({ params }: Props) {
  const { categoria } = await params;
  if (!isBlogCategory(categoria)) notFound();

  const all = getVisiblePosts();
  const posts = all.filter((post) => post.category === categoria);
  if (posts.length === 0) notFound();

  const base = siteUrl();
  const label = BLOG_CATEGORIES[categoria];

  return (
    <MarketingChrome>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Início", url: base },
          { name: "Blog", url: `${base}/blog` },
          { name: label, url: `${base}/blog/categoria/${categoria}` },
        ])}
      />

      <ListingHeader title={label} posts={all} current={categoria} />

      <div className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-8 sm:pb-24">
        <PostList posts={posts} />
      </div>

      <ClosingBand source="blog" />
    </MarketingChrome>
  );
}
