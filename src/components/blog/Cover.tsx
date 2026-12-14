/* eslint-disable @next/next/no-img-element -- covers are hotlinked from Unsplash, which resizes them */
import { cx } from "@/components/ui";
import { coverSrc, coverSrcSet } from "@/lib/blog/cover";
import type { BlogCover } from "@/lib/blog/types";
import { UNSPLASH_HOME_URL, UNSPLASH_UTM } from "@/lib/unsplash";

export function CoverImage({
  cover,
  alt,
  sizes,
  ratio = 16 / 10,
  priority = false,
  className,
}: {
  cover: BlogCover;
  /** Empty where the image only decorates a link that already has the title. */
  alt: string;
  sizes: string;
  ratio?: number;
  /** The image is the largest thing on the first screen. */
  priority?: boolean;
  className?: string;
}) {
  return (
    <img
      src={coverSrc(cover, 960, Math.round(960 / ratio))}
      srcSet={coverSrcSet(cover, [480, 720, 960, 1440, 2048], ratio)}
      sizes={sizes}
      alt={alt}
      width={960}
      height={Math.round(960 / ratio)}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={cx("bg-hover object-cover", className)}
    />
  );
}

function AuthorLink({ cover }: { cover: BlogCover }) {
  return (
    <a
      href={`https://unsplash.com/@${cover.username}?${UNSPLASH_UTM}`}
      target="_blank"
      rel="noreferrer"
      className="underline underline-offset-4"
    >
      {cover.author}
    </a>
  );
}

/** Attribution required by Unsplash, once for every photo on screen. */
export function PhotoCredits({ covers }: { covers: BlogCover[] }) {
  if (covers.length === 0) return null;
  return (
    <p className="text-small text-ink-muted">
      {covers.length === 1 ? "Foto de " : "Fotos de "}
      {covers.map((cover, i) => (
        <span key={cover.url}>
          {i > 0 && (i === covers.length - 1 ? " e " : ", ")}
          <AuthorLink cover={cover} />
        </span>
      ))}{" "}
      no{" "}
      <a
        href={UNSPLASH_HOME_URL}
        target="_blank"
        rel="noreferrer"
        className="underline underline-offset-4"
      >
        Unsplash
      </a>
      .
    </p>
  );
}
