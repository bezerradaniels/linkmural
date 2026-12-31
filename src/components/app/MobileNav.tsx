"use client";

import Link from "next/link";
import { useState } from "react";
import { cx, Icon } from "@/components/ui";
import type { IconName } from "@/components/ui/icons";

export type NavItem = {
  href: string;
  label: string;
  icon: IconName;
};

const TABS: NavItem[] = [
  { href: "/app", label: "Início", icon: "home" },
  { href: "/app/metricas", label: "Métricas", icon: "chart" },
  { href: "/app/pagina", label: "Links", icon: "link" },
  { href: "/app/aparencia", label: "Aparência", icon: "palette" },
  { href: "/app/mais", label: "Mais", icon: "hamburger" },
];

/** Bottom tab bar on phones. One marker slides to the tab in use. */
export function MobileNav({
  pathname,
  isActive,
}: {
  pathname: string;
  isActive: (pathname: string, href: string) => boolean;
}) {
  // The marker answers the tap at once, before the next screen is ready.
  const [tapped, setTapped] = useState<number | null>(null);
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setTapped(null);
  }

  const activeIndex = TABS.findIndex((tab) => isActive(pathname, tab.href));
  const marked = tapped ?? activeIndex;

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-30 rounded-t-[20px] border-t border-line bg-surface px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-6px_20px_rgba(23,23,26,0.06)] lg:hidden"
    >
      <div className="relative mx-auto grid max-w-lg grid-cols-5">
        <span
          aria-hidden
          className={cx(
            "pointer-events-none absolute top-0 left-0 flex w-1/5 justify-center transition-[translate,opacity] duration-300 ease-out motion-reduce:transition-opacity",
            marked < 0 && "opacity-0",
          )}
          style={{ translate: `${Math.max(marked, 0) * 100}% 0` }}
        >
          <span className="h-8 w-13 rounded-[12px] bg-line" />
        </span>

        {TABS.map((tab, i) => (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={i === activeIndex ? "page" : undefined}
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey) setTapped(i);
            }}
            className={cx(
              "group relative flex min-h-13 flex-col items-center gap-1 rounded-[12px] text-caption leading-4 no-underline transition-colors duration-(--duration-base)",
              i === marked
                ? "font-semibold text-ink"
                : "font-medium text-ink-muted hover:text-ink",
            )}
          >
            <span className="grid h-8 w-13 place-items-center transition-[scale] duration-(--duration-base) ease-out group-active:scale-90 motion-reduce:group-active:scale-100">
              <Icon name={tab.icon} size={22} />
            </span>
            {tab.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
