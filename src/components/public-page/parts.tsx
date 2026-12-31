/* eslint-disable @next/next/no-img-element -- avatars come from Supabase Storage */
import type { CSSProperties, ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { brandColor, resolveIcon } from "@/lib/icons";
import { linkHref, type PageModel } from "@/lib/public-actions";
import type { PublicLink, PublicPage } from "@/lib/public-page";
import { publicFont } from "@/lib/public-fonts";
import { socialNetwork } from "@/lib/socials";
import {
  parseGalleryData,
  parseServiceData,
  parseYoutubeVideoId,
} from "@/lib/rich-blocks";
import type { ResolvedTheme } from "@/lib/theme";
import {
  GalleryCarousel,
  PixCopyButton,
  ReportButton,
  StatusPill,
  VisitBeacon,
} from "./client";

export type PageLayoutProps = {
  page: PublicPage;
  model: PageModel;
  theme: ResolvedTheme;
  pageUrl: string;
  /** Rendered in the onboarding or the panel: nothing is counted. */
  preview?: boolean;
  /** Shown inside another page (home hero): no <main> or <h1> of its own. */
  embedded?: boolean;
};

export function DoodleOverlay({
  doodle,
  preview,
  className = "opacity-[0.075]",
}: {
  doodle: ResolvedTheme["bgDoodle"];
  preview: boolean;
  className?: string;
}) {
  const patternId = `lm-doodle-${doodle}`;
  return (
    <svg
      aria-hidden
      className={`pointer-events-none inset-0 size-full text-(--ink) ${className} ${preview ? "absolute" : "fixed"}`}
    >
      <defs>
        {doodle === "dots" && (
          <pattern
            id={patternId}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="4" cy="4" r="1.6" fill="currentColor" />
            <circle cx="16" cy="16" r="1.6" fill="currentColor" />
          </pattern>
        )}
        {doodle === "grid" && (
          <pattern
            id={patternId}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
          </pattern>
        )}
        {doodle === "waves" && (
          <pattern
            id={patternId}
            width="48"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 0 12 Q 12 2 24 12 T 48 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            />
          </pattern>
        )}
        {doodle === "organic" && (
          <pattern
            id={patternId}
            width="68"
            height="56"
            patternUnits="userSpaceOnUse"
          >
            {/* Heart, spark, wave and smile */}
            <g
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16 24c-6-4-8.5-7-8.5-10.5a4.3 4.3 0 0 1 8.5-1.5a4.3 4.3 0 0 1 8.5 1.5c0 3.5-2.5 6.5-8.5 10.5z" />
              <path d="M50 6c1 6 3 8 9 9c-6 1-8 3-9 9c-1-6-3-8-9-9c6-1 8-3 9-9z" />
              <path d="M6 42q3.3-6 6.6 0t6.6 0t6.6 0" />
              <circle cx="50" cy="42" r="8" />
              <path d="M46.5 44q3.5 3.5 7 0M47.3 39.8h.01M52.700 39.8h.01" />
            </g>
          </pattern>
        )}
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}

/** Root: style variables, the style's font and the page background. */
export function PageShell({
  page,
  theme,
  preview = false,
  children,
}: {
  page: PublicPage;
  theme: ResolvedTheme;
  preview?: boolean;
  children: ReactNode;
}) {
  const font = publicFont(theme.font);
  return (
    <div
      className={`${font.className} relative ${preview ? "min-h-full" : "min-h-dvh"} overflow-x-hidden text-(--ink) antialiased`}
      style={{
        ...(theme.vars as CSSProperties),
        fontFamily: font.family,
        background: theme.bgCss,
      }}
    >
      {theme.bgType === "doodles" && (
        <DoodleOverlay doodle={theme.bgDoodle} preview={preview} />
      )}
      {!preview && <VisitBeacon pageId={page.id} />}
      <div className="relative z-1 mx-auto w-full max-w-[460px]">
        {children}
      </div>
    </div>
  );
}

/** Cover image (or styled accent fallback). */
export function CoverBanner({
  page,
  model,
  theme,
  fadeTarget = "bg",
  className = "",
  children,
}: {
  page: PublicPage;
  model: PageModel;
  theme: ResolvedTheme;
  fadeTarget?: "bg" | "surface";
  className?: string;
  children?: ReactNode;
}) {
  const fadeVar = fadeTarget === "surface" ? "var(--surface)" : "var(--bg)";
  const baseBg = page.coverUrl
    ? fadeTarget === "surface"
      ? "bg-(--surface)"
      : "bg-(--bg)"
    : "bg-(--accent)";
  // The photo itself fades out, so it blends with any page background and
  // leaves no hairline at the bottom edge.
  const fadePhoto = Boolean(page.coverUrl) && theme.coverStyle === "fade";
  return (
    <div
      className={`relative overflow-hidden ${fadePhoto ? "" : baseBg} h-48 ${className}`}
      style={{
        backgroundImage: page.coverUrl
          ? undefined
          : "radial-gradient(circle at 85% 20%, rgba(255,255,255,0.22), transparent 55%), linear-gradient(135deg, rgba(0,0,0,0.06), rgba(0,0,0,0.22))",
      }}
    >
      {page.coverUrl && (
        <img
          src={page.coverUrl}
          alt={`Capa de ${model.name}`}
          className="absolute inset-0 size-full object-cover"
          style={
            fadePhoto
              ? {
                  maskImage:
                    "linear-gradient(to top, transparent 0%, rgba(0,0,0,0.08) 14%, rgba(0,0,0,0.28) 32%, rgba(0,0,0,0.62) 56%, rgba(0,0,0,0.88) 78%, #000 95%)",
                  WebkitMaskImage:
                    "linear-gradient(to top, transparent 0%, rgba(0,0,0,0.08) 14%, rgba(0,0,0,0.28) 32%, rgba(0,0,0,0.62) 56%, rgba(0,0,0,0.88) 78%, #000 95%)",
                }
              : undefined
          }
        />
      )}
      {theme.coverStyle === "tint" && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-(--accent) opacity-40 mix-blend-multiply"
        />
      )}
      {theme.coverStyle === "fade" && !page.coverUrl && (
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-x-px -bottom-px h-32"
          style={{
            background: `linear-gradient(to top, ${fadeVar} 0%, color-mix(in srgb, ${fadeVar} 72%, transparent) 28%, color-mix(in srgb, ${fadeVar} 28%, transparent) 62%, transparent 100%)`,
          }}
        />
      )}
      {children}
    </div>
  );
}

export function Logo({
  page,
  model,
  size,
  className = "",
  style,
}: {
  page: PublicPage;
  model: PageModel;
  size: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={`grid shrink-0 place-items-center overflow-hidden rounded-(--r-logo) font-bold ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.34),
        ...style,
      }}
    >
      {page.avatarUrl ? (
        <img
          src={page.avatarUrl}
          alt={`Logo de ${model.name}`}
          width={size}
          height={size}
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden>{model.initials}</span>
      )}
    </div>
  );
}

/** Status ("Aberto agora · até 22h") pill; recomputed in the browser. */
export function Status({
  page,
  model,
  className,
}: {
  page: PublicPage;
  model: PageModel;
  className: string;
}) {
  if (!model.status) return null;
  return page.hours ? (
    <StatusPill
      hours={page.hours}
      initial={model.status}
      className={className}
    />
  ) : (
    <span className={className}>
      <span aria-hidden className="size-2 shrink-0 rounded-full bg-[#22C55E]" />
      {model.status.label}
    </span>
  );
}

export function LinkIcon({
  link,
  theme,
  size = 20,
}: {
  link: PublicLink;
  theme: ResolvedTheme;
  size?: number;
}) {
  if (link.icon?.startsWith("img:")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={link.icon.slice(4)}
        alt=""
        className="size-full object-cover"
      />
    );
  }
  const icon = resolveIcon(link.icon);
  if (icon.type === "brand") {
    return (
      <svg
        viewBox="0 0 24 24"
        aria-hidden
        focusable="false"
        style={{
          width: size,
          height: size,
          fill: brandColor(icon, theme.iconColor),
        }}
      >
        <path d={icon.path} />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ width: size, height: size }}
    >
      <path d={icon.path} />
    </svg>
  );
}

const cardBase =
  "flex items-center gap-3 rounded-(--r) border border-(--card-border) [background:var(--card-bg)] [box-shadow:var(--card-shadow)] px-4 py-3.5 text-(--card-ink) no-underline " +
  "transition-[transform,box-shadow] duration-200 ease-out active:scale-[0.99]";

const iconBox =
  "grid size-11 shrink-0 place-items-center overflow-hidden rounded-(--card-icon-r) bg-(--card-icon-bg) text-(--card-icon-ink) shadow-[0_1px_3px_rgba(0,0,0,0.08)] ring-1 ring-black/[0.06]";

function CardText({
  link,
  centered = false,
}: {
  link: PublicLink;
  centered?: boolean;
}) {
  return (
    <span
      className={`flex min-w-0 flex-1 flex-col gap-0.5 ${centered ? "text-center" : "text-left"}`}
    >
      <span className="truncate text-[16px] leading-tight font-semibold">
        {link.title}
      </span>
      {link.subtitle && (
        <span className="truncate text-[13px] leading-snug text-(--card-muted)">
          {link.subtitle}
        </span>
      )}
    </span>
  );
}

/** One link of the page: a full-width bar, or a rich block (gallery, video, service). */
export function LinkCard({
  link,
  page,
  theme,
}: {
  link: PublicLink;
  page: PublicPage;
  theme: ResolvedTheme;
}) {
  if (link.kind === "gallery") {
    const gallery = parseGalleryData(link.data);
    return (
      <GalleryCarousel
        images={gallery.images}
        title={link.title}
        subtitle={link.subtitle}
        pageId={page.id}
        linkId={link.id}
        className="flex flex-col overflow-hidden rounded-(--r-big) border border-(--card-border) bg-(--card-bg) text-(--card-ink)"
      />
    );
  }

  if (link.kind === "youtube") {
    const videoId = parseYoutubeVideoId(link.data, link.url);
    if (videoId) {
      return (
        <div className="flex flex-col overflow-hidden rounded-(--r-big) border border-(--card-border) bg-(--card-bg) text-(--card-ink)">
          <div className="relative aspect-video w-full bg-black">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0`}
              title={link.title}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 size-full border-0"
            />
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <CardText link={link} />
            <a
              href={linkHref(link)}
              rel="nofollow noopener"
              data-lm-link-title={link.title}
              data-lm-link-kind="youtube"
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-(--soft) px-3 text-[12px] font-semibold text-(--ink) no-underline"
            >
              YouTube
              <Icon name="arrow" size={13} strokeWidth={2} />
            </a>
          </div>
        </div>
      );
    }
  }

  if (link.kind === "service") {
    const svc = parseServiceData(link.data);
    return (
      <a
        href={linkHref(link)}
        rel="nofollow noopener"
        data-lm-link-title={link.title}
        data-lm-link-kind="service"
        className="flex flex-col justify-between gap-3.5 rounded-(--r-big) border border-(--card-border) bg-(--card-bg) p-4 text-(--card-ink) no-underline transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,0,0,0.12)] active:scale-[0.99]"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={iconBox}>
              <LinkIcon link={link} theme={theme} />
            </span>
            {svc.badge && (
              <span className="rounded-full bg-(--accent) px-2.5 py-0.5 text-[11px] font-bold text-(--on-accent)">
                {svc.badge}
              </span>
            )}
          </div>
          {(svc.price || svc.duration) && (
            <div className="flex flex-col items-end text-right">
              {svc.price && (
                <span className="rounded-md bg-(--soft) px-2.5 py-1 text-[14px] leading-none font-bold">
                  {svc.price}
                </span>
              )}
              {svc.duration && (
                <span className="mt-1 text-[11px] text-(--card-muted)">
                  {svc.duration}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1 text-left">
          <span className="text-[16px] leading-tight font-bold">
            {link.title}
          </span>
          {link.subtitle && (
            <span className="line-clamp-2 text-[13px] leading-snug text-(--card-muted)">
              {link.subtitle}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between rounded-full bg-(--accent) px-3.5 py-2 text-[13px] font-bold text-(--on-accent)">
          <span className="truncate">{svc.ctaLabel || "Solicitar"}</span>
          <Icon name="arrow" size={15} strokeWidth={2} />
        </div>
      </a>
    );
  }

  const isCentered =
    theme.cardStyle === "glass" || theme.cardStyle === "brutal";
  const styleModifier =
    theme.cardStyle === "glass"
      ? "backdrop-blur-md hover:-translate-y-0.5"
      : theme.cardStyle === "brutal"
        ? "border-2 hover:translate-x-[2px] hover:translate-y-[2px] hover:[box-shadow:2px_2px_0_var(--card-border)]"
        : "hover:-translate-y-0.5";

  const inner = (
    <>
      <span
        className={`${iconBox} ${
          theme.cardStyle === "glow" ? "shadow-[0_2px_8px_rgba(0,0,0,0.08)]" : ""
        }`}
      >
        <LinkIcon link={link} theme={theme} />
      </span>
      <CardText link={link} centered={isCentered} />
    </>
  );
  if (link.kind === "pix") {
    return (
      <PixCopyButton
        pixKey={link.url}
        linkId={link.id}
        pageId={page.id}
        className={`${cardBase} ${styleModifier} w-full cursor-pointer`}
      >
        {inner}
      </PixCopyButton>
    );
  }
  return (
    <a
      href={linkHref(link)}
      rel="nofollow noopener"
      data-lm-link-title={link.title}
      data-lm-link-kind={link.kind}
      className={`${cardBase} ${styleModifier} group`}
    >
      {inner}
      {theme.cardStyle === "tint" ? (
        <span
          aria-hidden
          className="grid size-9 shrink-0 place-items-center rounded-full bg-(--surface) text-(--ink) shadow-xs transition-transform duration-200 group-hover:translate-x-0.5"
        >
          <Icon name="arrow" size={16} strokeWidth={2} />
        </span>
      ) : (
        <span
          aria-hidden
          className={`grid shrink-0 place-items-center ${isCentered ? "size-11" : ""}`}
        >
          <Icon
            name="arrow"
            size={18}
            strokeWidth={2}
            className="opacity-65 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </span>
      )}
    </a>
  );
}

export function SectionHeader({ count: _count }: { count?: number }) {
  return (
    <div className="flex items-baseline">
      <h2 className="m-0 text-[13px] font-semibold tracking-[0.1em] text-(--muted) uppercase">
        Links
      </h2>
    </div>
  );
}

/** A brand logo or line icon in the current text color. */
export function Glyph({ icon, size = 20 }: { icon: string; size?: number }) {
  const resolved = resolveIcon(icon);
  const line = resolved.type === "line";
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      focusable="false"
      width={size}
      height={size}
      fill={line ? "none" : "currentColor"}
      stroke={line ? "currentColor" : undefined}
      strokeWidth={line ? 1.8 : undefined}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={resolved.path} />
    </svg>
  );
}

const iconLink =
  "grid size-12 place-items-center rounded-full text-(--ink) no-underline transition-transform duration-200 ease-out hover:-translate-y-0.5 active:scale-95";

/** Social profiles, call and directions, as one row of icons under the bio. */
export function IconRow({
  model,
  centered,
}: {
  model: PageModel;
  centered: boolean;
}) {
  if (!model.socials.length && !model.call && !model.directions) return null;
  return (
    <ul
      aria-label="Redes e contato"
      className={`m-0 flex list-none flex-wrap p-0 ${centered ? "justify-center" : "-ml-3"}`}
    >
      {model.socials.map(({ network, url }) => {
        const { label, icon } = socialNetwork(network);
        return (
          <li key={network}>
            <a
              href={url}
              rel="nofollow noopener me"
              aria-label={label}
              data-lm-social={label}
              className={iconLink}
            >
              <Glyph icon={icon} size={25} />
            </a>
          </li>
        );
      })}
      {model.call && (
        <li>
          <a href={model.call.href} aria-label="Ligar" className={iconLink}>
            <Icon name="phone" size={25} />
          </a>
        </li>
      )}
      {model.directions && (
        <li>
          <a
            href={model.directions.href}
            rel="nofollow noopener"
            aria-label="Como chegar"
            className={iconLink}
          >
            <Icon name="pin" size={25} />
          </a>
        </li>
      )}
    </ul>
  );
}

export function Footer({ page }: { page: PublicPage }) {
  return (
    <footer className="flex flex-col items-center gap-2 px-6 pt-8 pb-10 text-[13px] text-(--muted)">
      {page.show_branding && (
        <a
          href={`https://linkmural.com/?ref=${encodeURIComponent(page.slug)}`}
          className="inline-flex min-h-11 items-center gap-1.5 font-medium text-(--muted) no-underline hover:text-(--ink)"
        >
          Feito com <span className="font-bold text-(--ink)">linkmural</span>
        </a>
      )}
      <ReportButton
        pageId={page.id}
        className="min-h-11 cursor-pointer text-[12px] text-(--muted) underline underline-offset-2"
      />
    </footer>
  );
}
