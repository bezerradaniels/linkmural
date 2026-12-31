"use client";

import { brandColor, resolveIcon } from "@/lib/icons";

const LINE_BRAND_COLORS: Record<string, string> = {
  "lm:linkedin": "#0A66C2",
  "lm:kwai": "#FF4906",
};

/** Renders a link icon ("si:<slug>" or "lm:<name>") inside the dashboard UI. */
export function LinkIconGlyph({
  iconRef,
  size = 18,
  monochrome = false,
}: {
  iconRef: string | null | undefined;
  size?: number;
  monochrome?: boolean;
}) {
  if (iconRef?.startsWith("img:")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={iconRef.slice(4)}
        alt=""
        className="size-full rounded-[inherit] object-cover"
      />
    );
  }
  const icon = resolveIcon(iconRef);
  if (icon.type === "brand") {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        aria-hidden
        focusable="false"
        style={{
          fill: monochrome ? "currentColor" : brandColor(icon, "brand"),
        }}
      >
        <path d={icon.path} />
      </svg>
    );
  }
  const lineBrand =
    !monochrome && iconRef ? LINE_BRAND_COLORS[iconRef] : undefined;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden
      focusable="false"
      fill="none"
      stroke={lineBrand ?? "currentColor"}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icon.path} />
    </svg>
  );
}
