import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { getPosts } from "@/lib/blog";
import { COMPARISON_SLUGS } from "@/lib/comparisons";
import { NICHE_SLUGS } from "@/lib/niches";
import { siteUrl } from "@/lib/redirect";
import { isPublicPageIndexable } from "@/lib/seo";
import type { Database } from "@/utils/supabase/types";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const staticEntries: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/planos`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/comparar`, changeFrequency: "weekly", priority: 0.8 },
    ...COMPARISON_SLUGS.map((slug) => ({
      url: `${base}/comparar/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${base}/para`, changeFrequency: "weekly", priority: 0.8 },
    ...NICHE_SLUGS.map((slug) => ({
      url: `${base}/para/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${base}/blog`, changeFrequency: "daily", priority: 0.8 },
    ...getPosts().map((post) => ({
      url: `${base}/blog/${post.slug}`,
      lastModified: post.updatedAt ?? post.publishedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${base}/ferramentas`, changeFrequency: "weekly", priority: 0.8 },
    {
      url: `${base}/ferramentas/gerador-de-utm`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    { url: `${base}/termos`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/privacidade`, changeFrequency: "monthly", priority: 0.3 },
  ];

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return staticEntries;

  try {
    const supabase = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: pages } = await supabase
      .from("pages")
      .select(
        "slug, updated_at, allow_indexing, business_name, bio, whatsapp, phone, email, links(id)",
      )
      .eq("published", true)
      .is("blocked_at", null)
      .eq("allow_indexing", true)
      .limit(5000);

    const dynamicEntries: MetadataRoute.Sitemap = (pages ?? [])
      .filter((p) =>
        isPublicPageIndexable({
          allow_indexing: p.allow_indexing,
          business_name: p.business_name,
          bio: p.bio,
          whatsapp: p.whatsapp,
          phone: p.phone,
          email: p.email,
          links: p.links ?? [],
        }),
      )
      .map((p) => ({
        url: `${base}/${p.slug}`,
        lastModified: p.updated_at,
        changeFrequency: "weekly",
        priority: 0.7,
      }));

    return [...staticEntries, ...dynamicEntries];
  } catch {
    return staticEntries;
  }
}
