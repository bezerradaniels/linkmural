import { Icon } from "@/components/ui/Icon";
import { linkHref } from "@/lib/public-actions";
import { QrButton, ShareButton } from "./client";
import {
  LinkCard,
  CoverBanner,
  Footer,
  Logo,
  Pin,
  QuickIcon,
  SectionHeader,
  Status,
  type PageLayoutProps,
} from "./parts";

const LOGO_PX = 76;
const roundBtn =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-0";
const pill =
  "inline-flex h-[34px] items-center gap-2 rounded-full px-3 text-[13px] font-medium";

/** The public page: main action first, contact buttons, then the links. */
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
  const quick = [
    model.whatsapp && {
      label: "WhatsApp",
      href: model.whatsapp.href,
      icon: "whatsapp" as const,
    },
    model.call && {
      label: "Ligar",
      href: model.call.href,
      icon: "phone" as const,
    },
    model.directions && {
      label: "Como chegar",
      href: model.directions.href,
      icon: "pin" as const,
    },
  ].filter(Boolean) as {
    label: string;
    href: string;
    icon: "whatsapp" | "phone" | "pin";
  }[];

  return (
    <>
      <CoverBanner
        page={page}
        model={model}
        theme={theme}
        className="flex items-start justify-between px-5 pt-5 text-(--on-accent)"
      >
        <Status
          page={page}
          model={model}
          className={`${pill} relative z-1 bg-(--chip-on-accent) font-semibold backdrop-blur-sm`}
        />
        <div className="relative z-1 ml-auto flex gap-2">
          <ShareButton
            url={pageUrl}
            title={model.name}
            className={`${roundBtn} bg-(--chip-on-accent) text-(--on-accent) backdrop-blur-sm`}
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
        </header>

        {model.place && (
          <div
            className={`flex flex-wrap gap-2 ${centered ? "justify-center" : ""}`}
          >
            <span className={`${pill} bg-(--soft)`}>
              <Icon name="pin" size={15} />
              {model.place}
            </span>
          </div>
        )}

        {page.bio && (
          <p
            className={`m-0 text-[15px] leading-normal text-(--muted) ${centered ? "text-center" : ""}`}
          >
            {page.bio}
          </p>
        )}

        {model.featured && (
          <a
            href={linkHref(model.featured)}
            rel="nofollow noopener"
            className="relative flex items-center gap-3.5 rounded-(--r-big) bg-(--accent) p-[18px] text-(--on-accent) no-underline transition-transform duration-200 ease-out hover:-translate-y-0.5 active:scale-[0.99]"
          >
            <Pin />
            <span className="flex flex-1 flex-col gap-0.5">
              <span className="text-[20px] leading-tight font-bold">
                {model.featured.title}
              </span>
              {model.featured.subtitle && (
                <span className="text-[13px] opacity-90">
                  {model.featured.subtitle}
                </span>
              )}
            </span>
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-(--on-accent) text-(--accent)">
              <Icon name="arrow" size={20} strokeWidth={2} />
            </span>
          </a>
        )}

        {quick.length > 0 && (
          <div
            className="grid gap-2.5"
            style={{
              gridTemplateColumns: `repeat(${quick.length}, minmax(0, 1fr))`,
            }}
          >
            {quick.map((q) =>
              quick.length === 1 ? (
                <a
                  key={q.label}
                  href={q.href}
                  rel="nofollow noopener"
                  className="flex items-center gap-3 rounded-(--r) border border-(--card-border) bg-(--card-bg) px-4 py-3.5 text-(--card-ink) no-underline transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-(--card-icon-r) bg-(--card-icon-bg) text-(--card-icon-ink) ring-1 ring-black/[0.06]">
                    <QuickIcon name={q.icon} size={20} />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-left text-[16px] leading-tight font-semibold">
                    {q.label}
                  </span>
                  <Icon
                    name="arrow"
                    size={18}
                    strokeWidth={2}
                    className="shrink-0 opacity-70"
                  />
                </a>
              ) : (
                <a
                  key={q.label}
                  href={q.href}
                  rel="nofollow noopener"
                  className="flex h-[76px] flex-col items-center justify-center gap-1.5 rounded-(--r) border border-(--card-border) bg-(--card-bg) text-(--card-ink) no-underline transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <QuickIcon name={q.icon} size={22} />
                  <span className="text-[13px] font-semibold">{q.label}</span>
                </a>
              ),
            )}
          </div>
        )}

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

      <Footer page={page} extraBottom={!preview} />

      {!preview && (
        <div className="fixed inset-x-0 bottom-[max(16px,env(safe-area-inset-bottom))] z-10 mx-auto w-full max-w-[460px] px-6">
          <div className="flex gap-1.5 rounded-full bg-(--ink) p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.25)]">
            {model.contactHref ? (
              <a
                href={model.contactHref}
                className="flex h-[52px] flex-1 items-center justify-center gap-2 rounded-full bg-(--accent) text-[15px] font-bold text-(--on-accent) no-underline"
              >
                <Icon name="contact" size={18} />
                Salvar contato
              </a>
            ) : (
              <ShareButton
                url={pageUrl}
                title={model.name}
                className="flex h-[52px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-(--accent) text-[15px] font-bold text-(--on-accent)"
              />
            )}
            <QrButton
              slug={page.slug}
              pageId={page.id}
              pageUrl={pageUrl}
              className="grid size-[52px] shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-(--bg) text-(--ink)"
            />
          </div>
        </div>
      )}
    </>
  );
}
