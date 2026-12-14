import Link from "next/link";
import { CoverImage, PhotoCredits } from "@/components/blog/Cover";
import { cx } from "@/components/ui";
import {
  BLOG_CATEGORIES,
  formatPostDate,
  isPublished,
  type BlogCategory,
  type BlogPost,
} from "@/lib/blog";

/** Flags an article that only shows on a review host. */
function ScheduledBadge({ post }: { post: BlogPost }) {
  if (isPublished(post)) return null;
  return (
    <span className="rounded-pill bg-butter px-2 py-0.5 text-caption font-semibold text-ink">
      Agendado para {formatPostDate(post.publishedAt)}
    </span>
  );
}

/** "14 de dezembro de 2026" on the article page. */
export function PostDate({ post }: { post: BlogPost }) {
  return (
    <>
      <time dateTime={post.publishedAt}>
        {formatPostDate(post.publishedAt)}
      </time>
      <ScheduledBadge post={post} />
    </>
  );
}

function PostCard({
  post,
  featured,
  heading: Heading,
}: {
  post: BlogPost;
  featured: boolean;
  heading: "h2" | "h3";
}) {
  return (
    <li className={cx("flex", featured && "sm:col-span-2 lg:col-span-3")}>
      <Link
        href={`/blog/${post.slug}`}
        className={cx(
          "group flex w-full flex-col overflow-hidden rounded-[20px] border border-line bg-surface text-ink transition-colors duration-(--duration-fast) ease-out hover:border-ink",
          featured && "lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]",
        )}
      >
        <span
          className={cx(
            "relative block overflow-hidden",
            featured
              ? "aspect-[16/10] sm:aspect-[21/9] lg:aspect-auto lg:min-h-80"
              : "aspect-[16/10]",
          )}
        >
          <CoverImage
            cover={post.cover}
            alt=""
            priority={featured}
            sizes={
              featured
                ? "(min-width: 1024px) 520px, 100vw"
                : "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
            }
            className="absolute inset-0 size-full transition-transform duration-(--duration-base) ease-out group-hover:scale-[1.03]"
          />
        </span>
        <span
          className={cx(
            "flex flex-1 flex-col gap-3 p-5",
            featured && "justify-center sm:p-8 lg:p-10",
          )}
        >
          <span className="flex flex-wrap items-center gap-2 text-small font-semibold text-ink-muted">
            {BLOG_CATEGORIES[post.category]}
            <ScheduledBadge post={post} />
          </span>
          <Heading
            className={cx(
              "font-display font-semibold tracking-[-0.02em] text-balance",
              featured
                ? "text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.15]"
                : "text-title",
            )}
          >
            {post.title}
          </Heading>
          <span
            className={cx(
              "text-ink-muted",
              featured ? "max-w-[56ch] text-body-lg" : "text-body",
            )}
          >
            {post.description}
          </span>
        </span>
      </Link>
    </li>
  );
}

/** Cards without dates, followed by the photo credits. With `featureFirst`, the first one takes a full row. */
export function PostList({
  posts,
  featureFirst = false,
  heading = "h2",
}: {
  posts: BlogPost[];
  featureFirst?: boolean;
  heading?: "h2" | "h3";
}) {
  return (
    <div className="flex flex-col gap-5">
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post, i) => (
          <PostCard
            key={post.slug}
            post={post}
            featured={featureFirst && i === 0}
            heading={heading}
          />
        ))}
      </ul>
      <PhotoCredits covers={posts.map((post) => post.cover)} />
    </div>
  );
}

/**
 * Compact opening of the listing pages: title and filters only, so the
 * articles are on screen without scrolling.
 */
export function ListingHeader({
  title,
  lead,
  posts,
  current,
}: {
  title: string;
  lead?: string;
  /** All visible articles, to know which categories have something. */
  posts: BlogPost[];
  current?: BlogCategory;
}) {
  return (
    <header className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pt-24 pb-6 sm:px-8 sm:pt-28 sm:pb-8">
      <h1 className="font-display text-[clamp(2rem,4.2vw,2.5rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-balance text-ink">
        {title}
      </h1>
      {lead && (
        <p className="max-w-[64ch] text-body-lg text-ink-muted">{lead}</p>
      )}
      <CategoryNav posts={posts} current={current} />
    </header>
  );
}

/** Category links. Only categories that already have an article are listed. */
function CategoryNav({
  posts,
  current,
}: {
  posts: BlogPost[];
  current?: BlogCategory;
}) {
  const categories = (Object.keys(BLOG_CATEGORIES) as BlogCategory[]).filter(
    (key) => posts.some((post) => post.category === key),
  );
  if (categories.length < 2) return null;

  const items = [
    { href: "/blog", label: "Todos", active: !current },
    ...categories.map((key) => ({
      href: `/blog/categoria/${key}`,
      label: BLOG_CATEGORIES[key],
      active: current === key,
    })),
  ];

  return (
    <nav aria-label="Categorias do blog" className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={cx(
            "inline-flex min-h-11 items-center rounded-pill border px-4 text-body font-medium",
            item.active
              ? "border-ink bg-ink text-paper"
              : "border-line bg-surface text-ink hover:bg-hover",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
