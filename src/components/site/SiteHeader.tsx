"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { buttonClasses, cx } from "@/components/ui";

const HOME_NAV = [
  { href: "#recursos", label: "Recursos" },
  { href: "#modelos", label: "Modelos" },
  { href: "#planos", label: "Planos" },
  { href: "#duvidas", label: "Dúvidas" },
];

const PAGE_NAV = [
  { href: "/#recursos", label: "Recursos" },
  { href: "/planos", label: "Planos" },
  { href: "/para", label: "Para seu ramo" },
  { href: "/comparar", label: "Comparar" },
  // The bar has no room for a fifth item on tablets: it shows from lg up.
  { href: "/blog", label: "Blog", wideOnly: true },
];

/**
 * Fixed site header. On the home it starts borderless over the butter hero
 * and gains paper and a hairline once scrolled; on inner pages it does the
 * same over each page's tinted intro.
 */
export function SiteHeader({
  variant = "page",
}: {
  variant?: "home" | "page";
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const nav = variant === "home" ? HOME_NAV : PAGE_NAV;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cx(
        "fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color] duration-(--duration-base) ease-out",
        scrolled
          ? "border-line bg-paper/92 backdrop-blur-md"
          : "border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-8">
        <Link
          href="/"
          aria-label="linkmural, página inicial"
          className="shrink-0 rounded-md"
        >
          <Image
            src="/brand/linkmural-logo-principal.svg"
            alt="linkmural"
            width={144}
            height={32}
            priority
            className="h-7 w-auto sm:h-8"
          />
        </Link>

        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-1 md:flex"
        >
          {nav.map((item) => {
            const current =
              variant === "page" &&
              !item.href.includes("#") &&
              pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current ? "page" : undefined}
                className={cx(
                  "rounded-pill px-3.5 py-2 text-body font-medium transition-colors duration-(--duration-fast) ease-out hover:text-ink",
                  current ? "text-ink" : "text-ink-muted",
                  "wideOnly" in item && "hidden lg:block",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/entrar"
            className="inline-flex min-h-11 items-center rounded-pill px-3 text-body font-medium text-ink transition-colors duration-(--duration-fast) ease-out hover:bg-hover sm:px-4"
          >
            Entrar
          </Link>
          <Link
            href="/cadastro"
            className={buttonClasses({ variant: "primary", size: "md" })}
          >
            Criar página
          </Link>
        </div>
      </div>
    </header>
  );
}
