import type { Metadata } from "next";
import { ListingHeader, PostList } from "@/components/blog/PostList";
import { MarketingChrome } from "@/components/marketing/MarketingChrome";
import { JsonLd } from "@/components/seo/JsonLd";
import { ClosingBand } from "@/components/site/blocks";
import { getVisiblePosts } from "@/lib/blog";
import { siteUrl } from "@/lib/redirect";
import { buildBreadcrumbSchema } from "@/lib/seo";

// Scheduled articles appear on their day without a new deploy.
export const revalidate = 3600;

const DESCRIPTION =
  "Guias práticos para quem atende pelo WhatsApp e divulga pelo celular: link na bio, QR Code, cardápio, agenda e cliques.";

export const metadata: Metadata = {
  title: "Blog: guias para divulgar e vender pelo celular",
  description: DESCRIPTION,
  alternates: { canonical: `${siteUrl()}/blog` },
};

export default function BlogIndexPage() {
  const base = siteUrl();
  const posts = getVisiblePosts();

  return (
    <MarketingChrome>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Início", url: base },
          { name: "Blog", url: `${base}/blog` },
        ])}
      />

      <ListingHeader
        title="Blog do linkmural"
        lead="Guias práticos para quem atende pelo WhatsApp e divulga pelo celular."
        posts={posts}
      />

      <div className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-8 sm:pb-24">
        <PostList posts={posts} featureFirst />
      </div>

      <ClosingBand source="blog" />
    </MarketingChrome>
  );
}
