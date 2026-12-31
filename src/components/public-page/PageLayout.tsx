import { Icon } from "@/components/ui/Icon";
import { BrandInvite, ShareSheet } from "./client";
import {
  LinkCard,
  CoverBanner,
  Footer,
  Glyph,
  IconRow,
  Logo,
  SectionHeader,
  Status,
  type PageLayoutProps,
} from "./parts";

const LOGO_PX = 76;
/** Buttons over the cover: page colors, so they stay readable on any photo. */
const topBtn =
  "flex h-11 cursor-pointer items-center justify-center rounded-full border-0 bg-[color-mix(in_srgb,var(--bg)_88%,transparent)] text-(--ink) no-underline shadow-[0_1px_4px_rgba(0,0,0,0.14)] backdrop-blur-sm transition-transform duration-200 ease-out active:scale-95";
const pill =
  "inline-flex h-[34px] items-center gap-2 rounded-full bg-(--soft) px-3 text-[13px] font-medium";

/** The public page: who it is, social profiles, then the links. */
export function PageLayout({
  page,
  model,
  theme,
  pageUrl,
  preview = false,
  embedded = false,
}: PageLayoutProps) {
  const Main = embedded ? "div" : "main";
  const Title = embedded ? "p" : "h1";
  const centered = theme.headerAlign === "center";

  return (
    <>
      <CoverBanner
        page={page}
        model={model}
        theme={theme}
        className="flex items-start gap-2 px-4 pt-4"
      >
        {page.plan === "free" && (
          <BrandInvite
            slug={page.slug}
            className={`${topBtn} relative z-1 w-11`}
          />
        )}
        <div className="relative z-1 ml-auto flex gap-2">
          {model.whatsapp && (
            <a
              href={model.whatsapp.href}
              rel="nofollow noopener"
              className={`${topBtn} gap-2 px-4 text-[14px] font-semibold`}
            >
              <Glyph icon="si:whatsapp" size={18} />
              WhatsApp
            </a>
          )}
          <ShareSheet
            slug={page.slug}
            pageId={page.id}
            url={pageUrl}
            title={model.name}
            contactHref={model.contactHref}
            icons={{
              whatsapp: <Glyph icon="si:whatsapp" />,
              facebook: <Glyph icon="si:facebook" />,
              x: <Glyph icon="si:x" size={18} />,
            }}
            track={!preview}
            className={`${topBtn} w-11`}
          />
        </div>
      </CoverBanner>

      <Main className="flex flex-col gap-4 px-6 pb-4">
        <header
          className={`flex flex-col gap-2 ${centered ? "items-center text-center" : "items-start text-left"}`}
        >
          <Logo
            page={page}
            model={model}
            size={LOGO_PX}
            style={{ marginTop: -LOGO_PX / 2 }}
            className="relative z-1 border-4 border-(--bg) bg-(--surface) text-(--ink) shadow-sm"
          />
          <div className="flex min-w-0 flex-col gap-0.5">
            <Title className="m-0 text-[24px] leading-tight font-bold tracking-[-0.02em]">
              {model.name}
            </Title>
            {page.kind && (
              <span className="text-[14px] text-(--muted)">{page.kind}</span>
            )}
          </div>
          {(model.status || model.place) && (
            <div
              className={`mt-1 flex flex-wrap gap-2 ${centered ? "justify-center" : ""}`}
            >
              <Status page={page} model={model} className={pill} />
              {model.place && (
                <span className={pill}>
                  <Icon name="pin" size={15} />
                  {model.place}
                </span>
              )}
            </div>
          )}
        </header>

        {page.bio && (
          <p
            className={`m-0 text-[15px] leading-normal text-(--muted) ${centered ? "text-center" : ""}`}
          >
            {page.bio}
          </p>
        )}

        <IconRow model={model} centered={centered} />

        {model.links.length > 0 && (
          <>
            <SectionHeader count={model.links.length} />
            <div className="flex flex-col gap-2.5">
              {model.links.map((link) => (
                <LinkCard key={link.id} link={link} page={page} theme={theme} />
              ))}
            </div>
          </>
        )}
      </Main>

      <Footer page={page} />
    </>
  );
}
