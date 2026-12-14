import { isUnsplashCdnUrl } from "@/lib/unsplash";
import { describe, expect, it } from "vitest";
import {
  ALL_POSTS,
  formatPostDate,
  getPosts,
  getRelatedPosts,
  readingMinutes,
  todayInSaoPaulo,
  type BlogPost,
} from "./blog";
import { getComparisonBySlug } from "./comparisons";
import { detectLink } from "./link-detect";
import { getNicheBySlug } from "./niches";

const sample = (slug: string, publishedAt: string): BlogPost => ({
  ...ALL_POSTS[0],
  slug,
  publishedAt,
});

describe("blog scheduling", () => {
  it("turns the day at midnight in São Paulo, not in UTC", () => {
    expect(todayInSaoPaulo(new Date("2026-12-16T02:59:00Z"))).toBe(
      "2026-12-15",
    );
    expect(todayInSaoPaulo(new Date("2026-12-16T03:00:00Z"))).toBe(
      "2026-12-16",
    );
  });

  it("hides scheduled articles until their day and sorts newest first", () => {
    const posts = [sample("a", "2026-12-14"), sample("b", "2026-12-16")];
    const now = new Date("2026-12-15T12:00:00Z");
    expect(getPosts({ posts, now }).map((p) => p.slug)).toEqual(["a"]);
    expect(
      getPosts({ posts, now, includeScheduled: true }).map((p) => p.slug),
    ).toEqual(["b", "a"]);
  });

  it("never suggests the article itself as related", () => {
    const posts = [sample("a", "2026-12-14"), sample("b", "2026-12-16")];
    expect(getRelatedPosts(posts[0], posts).map((p) => p.slug)).toEqual(["b"]);
  });

  it("formats dates in Portuguese without shifting the day", () => {
    expect(formatPostDate("2026-12-14")).toBe("14 de dezembro de 2026");
  });
});

describe("blog content", () => {
  it("has unique slugs, valid dates, answers, FAQs and cross-links", () => {
    expect(new Set(ALL_POSTS.map((p) => p.slug)).size).toBe(ALL_POSTS.length);
    for (const post of ALL_POSTS) {
      expect(post.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(post.publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(post.description.length).toBeLessThanOrEqual(160);
      expect(post.aeoAnswer.length).toBeGreaterThan(80);
      expect(post.faqs.length).toBeGreaterThanOrEqual(3);
      // Links to other articles must point to one that is already out by then.
      for (const href of JSON.stringify(post.body).match(
        /\/blog\/[a-z0-9-]+/g,
      ) ?? []) {
        const target = ALL_POSTS.find((p) => `/blog/${p.slug}` === href);
        expect(target).toBeDefined();
        expect(target!.publishedAt <= post.publishedAt).toBe(true);
      }
      expect(readingMinutes(post)).toBeGreaterThanOrEqual(1);
      expect(isUnsplashCdnUrl(post.cover.url)).toBe(true);
      expect(post.cover.alt).not.toBe("");
      expect(post.cover.author).not.toBe("");
      expect(post.cover.username).not.toBe("");
      for (const s of post.relatedNiches)
        expect(getNicheBySlug(s)).toBeDefined();
      for (const s of post.relatedComparisons)
        expect(getComparisonBySlug(s)).toBeDefined();
    }
  });

  it("does not repeat a cover photo", () => {
    expect(new Set(ALL_POSTS.map((p) => p.cover.url)).size).toBe(
      ALL_POSTS.length,
    );
  });

  it("only offers WhatsApp links that the app accepts with the message", () => {
    const snippets = ALL_POSTS.flatMap((p) => p.body).flatMap((b) =>
      b.type === "snippet" && b.text.startsWith("https://wa.me/") ? [b] : [],
    );
    expect(snippets.length).toBeGreaterThan(0);
    for (const snippet of snippets) {
      const detected = detectLink(snippet.text);
      expect(detected?.kind).toBe("whatsapp");
      expect(detected?.url).toBe(snippet.text);
      // The quoted sentence in the label is what the link really writes.
      const quoted = /“(.+)”/.exec(snippet.label)?.[1];
      expect(new URL(snippet.text).searchParams.get("text")).toBe(quoted);
    }
  });
});
