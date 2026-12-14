import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { BLOG_CATEGORIES, getVisiblePost } from "@/lib/blog";

export const alt = "Artigo do blog do linkmural";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 3600;

// Brand v2 palette (design/tokens.json). Satori only reads inline styles.
const SURFACE = "#FFFFFF";
const INK = "#17171A";
const INK_MUTED = "#5F5F66";
const ACCENT_SOFT = "#E0F4FE";

export default async function BlogPostOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getVisiblePost(slug);
  const logo = await readFile(
    join(process.cwd(), "design/assets/logos/v2/linkmural-logo-principal.png"),
  );

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        padding: 72,
        background: SURFACE,
        color: INK,
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          right: "-160px",
          top: "-220px",
          width: "560px",
          height: "560px",
          borderRadius: "999px",
          background: ACCENT_SOFT,
        }}
      />
      <img
        src={`data:image/png;base64,${logo.toString("base64")}`}
        alt=""
        width={252}
        height={56}
      />
      <div
        style={{
          display: "flex",
          fontSize: 60,
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.035em",
          maxWidth: 1000,
        }}
      >
        {post?.title ?? "Blog do linkmural"}
      </div>
      <div style={{ display: "flex", fontSize: 28, color: INK_MUTED }}>
        {post
          ? `Blog · ${BLOG_CATEGORIES[post.category]}`
          : "linkmural.com/blog"}
      </div>
    </div>,
    { ...size },
  );
}
