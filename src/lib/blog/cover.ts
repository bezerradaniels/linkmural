import type { BlogCover } from "./types";

/**
 * Sized version of a cover, served by Unsplash itself (their API guidelines ask
 * for hotlinking, and `ixid` is how views are counted for the photographer).
 */
export function coverSrc(cover: BlogCover, width: number, height: number) {
  const params = new URLSearchParams({
    ixid: cover.ixid,
    auto: "format",
    fit: "crop",
    w: String(width),
    h: String(height),
    q: "70",
  });
  return `${cover.url}?${params}`;
}

/** `srcset` keeping the same proportion at every width. */
export function coverSrcSet(cover: BlogCover, widths: number[], ratio: number) {
  return widths
    .map((w) => `${coverSrc(cover, w, Math.round(w / ratio))} ${w}w`)
    .join(", ");
}
