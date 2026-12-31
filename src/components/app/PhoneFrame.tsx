"use client";

import { useEffect, useRef, useState } from "react";
import { PublicPageView } from "@/components/public-page/PublicPageView";
import type { PublicPage } from "@/lib/public-page";

/*
 * iPhone 18 Pro Max, in points. Apple lists a 1320 × 2868 px screen at 460 ppi
 * (440 × 956 pt at 3x) in a 78.0 × 163.4 mm body. The size of the Dynamic
 * Island is not published: 82 pt follows the reported 13.5 mm.
 */
const SCREEN_W = 440;
const SCREEN_H = 956;
const BODY_W = 470;
const BODY_H = 986;
const STATUS_BAR = 62;

/** Buttons on the sides of the body: distance from the top and height. */
const LEFT_BUTTONS = [
  [178, 34],
  [240, 64],
  [320, 64],
] as const;
const RIGHT_BUTTONS = [[270, 104]] as const;

function StatusIcons() {
  return (
    <span className="flex items-center gap-1.5">
      <svg width="19" height="12" viewBox="0 0 19 12" fill="currentColor">
        <rect x="0" y="8" width="3.4" height="4" rx="1" />
        <rect x="5.2" y="5.5" width="3.4" height="6.5" rx="1" />
        <rect x="10.4" y="2.8" width="3.4" height="9.2" rx="1" />
        <rect x="15.6" y="0" width="3.4" height="12" rx="1" />
      </svg>
      <svg
        width="17"
        height="12"
        viewBox="0 0 17 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <path d="M1.2 4.4a10.4 10.4 0 0 1 14.6 0M4 7.3a6.4 6.4 0 0 1 9 0" />
        <path d="M8.5 10.6h.01" strokeWidth="2.6" />
      </svg>
      <svg width="27" height="13" viewBox="0 0 27 13" fill="currentColor">
        <rect
          x="0.5"
          y="0.5"
          width="23"
          height="12"
          rx="3.8"
          fill="none"
          stroke="currentColor"
          opacity="0.4"
        />
        <rect x="2" y="2" width="20" height="9" rx="2.5" />
        <path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2z" opacity="0.45" />
      </svg>
    </span>
  );
}

/**
 * The public page on an iPhone 18 Pro Max. The page is laid out at the real
 * screen size and then scaled down as a whole, so line breaks and spacing match
 * what visitors see.
 */
export function PhoneFrame({
  page,
  pageUrl,
  reservedHeight,
}: {
  page: PublicPage;
  pageUrl: string;
  /** Window height taken by everything around the phone, in px. */
  reservedHeight: number;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.7);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const fit = () => {
      if (!box.clientWidth) return;
      const height = Math.max(window.innerHeight - reservedHeight, 420);
      setScale(Math.min(box.clientWidth / BODY_W, height / BODY_H, 1));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    window.addEventListener("resize", fit);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [reservedHeight]);

  const button = "absolute w-1 bg-ink";

  return (
    <div ref={boxRef} className="w-full">
      <div
        className="relative mx-auto"
        style={{ width: BODY_W * scale, height: BODY_H * scale }}
      >
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{
            width: BODY_W,
            height: BODY_H,
            transform: `scale(${scale})`,
          }}
        >
          {LEFT_BUTTONS.map(([top, height]) => (
            <span
              key={top}
              aria-hidden
              className={`${button} -left-[3px] rounded-l-[3px]`}
              style={{ top, height }}
            />
          ))}
          {RIGHT_BUTTONS.map(([top, height]) => (
            <span
              key={top}
              aria-hidden
              className={`${button} -right-[3px] rounded-r-[3px]`}
              style={{ top, height }}
            />
          ))}

          {/* Metal edge, black border and screen */}
          <div className="absolute inset-0 rounded-[78px] bg-line-strong p-[3px] shadow-lg">
            <div className="size-full rounded-[75px] bg-black p-3">
              <div
                className="relative overflow-hidden rounded-[63px] bg-paper"
                style={{ width: SCREEN_W, height: SCREEN_H }}
              >
                <div
                  aria-hidden
                  className="relative flex items-center justify-between pr-9 pl-12 text-ink"
                  style={{ height: STATUS_BAR }}
                >
                  <span className="text-[17px] font-semibold">9:41</span>
                  <StatusIcons />
                  <span className="absolute top-[14px] left-1/2 h-[37px] w-[82px] -translate-x-1/2 rounded-full bg-black" />
                </div>
                <div
                  tabIndex={0}
                  role="region"
                  aria-label="Página como o visitante vê"
                  className="[scrollbar-width:none] overflow-x-hidden overflow-y-auto overscroll-contain [&::-webkit-scrollbar]:hidden"
                  style={{ height: SCREEN_H - STATUS_BAR }}
                >
                  <div inert className="grid min-h-full select-none">
                    <PublicPageView page={page} pageUrl={pageUrl} embedded />
                  </div>
                </div>
                <span
                  aria-hidden
                  className="absolute bottom-2 left-1/2 z-20 h-[5px] w-[148px] -translate-x-1/2 rounded-full bg-ink"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
