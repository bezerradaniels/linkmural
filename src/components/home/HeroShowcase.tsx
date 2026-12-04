import Image from "next/image";
import { ClicksCard } from "@/components/home/ClicksCard";
import { PublicPageView } from "@/components/public-page/PublicPageView";
import { clinicDemoPage } from "@/lib/demo-page";
import { siteUrl } from "@/lib/redirect";
import { STYLES } from "@/lib/styles";

/** Width the public page is laid out at before being scaled into the phone. */
const PAGE_WIDTH = 390;

/**
 * Hero stage: a real public page (the same templates customers get) for a
 * fictional clinic inside a phone, a slice of its click report, and the
 * official Fofo. Decorative and inert: no tab stops, no clicks, no beacon.
 */
export function HeroShowcase() {
  const page = clinicDemoPage();
  const palette = STYLES[page.style].palette;

  return (
    <div
      aria-hidden="true"
      inert
      className="relative mx-auto mt-10 h-[400px] w-full max-w-6xl select-none sm:mt-12 sm:h-[520px]"
    >
      <div className="absolute top-0 left-1/2 w-[270px] -translate-x-1/2 rounded-[44px] border-[9px] border-ink bg-ink shadow-lg sm:w-[310px]">
        <div
          style={{ background: palette.bg, color: palette.ink }}
          className="relative h-[620px] overflow-hidden rounded-[35px]"
        >
          <div className="flex h-9 items-center justify-between px-6 text-small font-semibold tabular-nums">
            <span>9:41</span>
            <span className="h-5 w-[76px] rounded-pill bg-ink" />
            <span className="w-8" />
          </div>
          <div
            style={{ width: PAGE_WIDTH }}
            className="pointer-events-none h-[960px] origin-top-left scale-[0.6462] sm:scale-[0.7487]"
          >
            <PublicPageView
              page={page}
              pageUrl={`${siteUrl()}/${page.slug}`}
              embedded
            />
          </div>
        </div>
      </div>

      <div className="absolute top-20 right-[calc(50%+200px)] hidden w-[272px] lg:block">
        <ClicksCard />
      </div>

      <Image
        src="/mascote/fofo-base.svg"
        alt=""
        width={210}
        height={216}
        priority
        className="absolute top-[104px] left-[calc(50%+72px)] h-[128px] w-auto animate-float sm:top-6 sm:left-[calc(50%+180px)] sm:h-[290px]"
      />
    </div>
  );
}
