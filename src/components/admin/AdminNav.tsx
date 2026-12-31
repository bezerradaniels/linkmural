"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type ReactNode,
} from "react";
import { AdminSearchContext } from "@/components/admin/AdminSearch";
import { AdminDateRangePicker } from "@/components/admin/AdminDateRangePicker";
import { SignOutForm } from "@/components/app/SignOutForm";
import {
  Avatar,
  Button,
  buttonClasses,
  cx,
  fieldClasses,
  Icon,
  ToastProvider,
} from "@/components/ui";

type NavItem = {
  href: string;
  label: string;
  icon: ReactNode;
  color: string;
  badge?: number;
};

type NavGroup = {
  title: string;
  items: NavItem[];
};

function firstNameFrom(fullName: string | null, email: string | null): string {
  if (fullName?.trim()) {
    return fullName.trim().split(/\s+/).slice(0, 2).join(" ");
  }
  if (email) {
    const local = email.split("@")[0] ?? "Admin";
    return local.charAt(0).toUpperCase() + local.slice(1);
  }
  return "Admin";
}

function SidebarIcon({ path }: { path: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={22}
      height={22}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d={path} />
    </svg>
  );
}

function ExportCsvButton() {
  const searchParams = useSearchParams();
  const qs = searchParams.toString();
  const href = qs ? `/api/admin/export?${qs}` : "/api/admin/export";
  return (
    <a href={href} className={buttonClasses({ variant: "outline" })}>
      <Icon name="download" size={18} />
      <span>Exportar CSV</span>
    </a>
  );
}

export function AdminShell({
  email,
  fullName = null,
  openReportsCount = 0,
  todayIso = "2026-11-24",
  children,
}: {
  email: string | null;
  fullName?: string | null;
  openReportsCount?: number;
  greeting?: string;
  todayIso?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loadingPeriod, startPeriod] = useTransition();
  // The overview keeps its period while the person visits other screens.
  const [period, setPeriod] = useState("");
  const currentPeriod =
    pathname === "/admin" ? searchParams.toString() : period;
  if (currentPeriod !== period) setPeriod(currentPeriod);
  const overviewHref = currentPeriod ? `/admin?${currentPeriod}` : "/admin";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const drawerRef = useRef<HTMLDialogElement>(null);

  // Native modal: keeps focus inside, Esc closes, focus returns to the button.
  useEffect(() => {
    const el = drawerRef.current;
    if (!el) return;
    if (!mobileMenuOpen) {
      if (el.open) el.close();
      return;
    }
    if (!el.open) el.showModal();
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    // The sidebar takes over from lg up, so the drawer cannot stay open.
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onDesktop = () => desktop.matches && setMobileMenuOpen(false);
    desktop.addEventListener("change", onDesktop);
    return () => {
      root.style.overflow = previousOverflow;
      desktop.removeEventListener("change", onDesktop);
    };
  }, [mobileMenuOpen]);

  const search = useMemo(
    () => ({ query: searchQuery, setQuery: setSearchQuery }),
    [searchQuery],
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    if (pathname !== "/admin/empresas") router.push("/admin/empresas");
  }

  const displayName = firstNameFrom(fullName, email);

  const navGroups: NavGroup[] = [
    {
      title: "Resumo",
      items: [
        {
          href: "/admin",
          label: "Visão geral",
          color: "text-accent",
          icon: (
            <SidebarIcon path="M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v4H4zM14 15h6v4h-6z" />
          ),
        },
      ],
    },
    {
      title: "Operacional",
      items: [
        {
          href: "/admin/empresas",
          label: "Empresas",
          color: "text-nav-orange",
          icon: (
            <SidebarIcon path="M4 21V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v14M14 11h4a2 2 0 0 1 2 2v8M8 9h2M8 13h2M8 17h2" />
          ),
        },
        {
          href: "/admin/atividades",
          label: "Atividades",
          color: "text-nav-violet",
          icon: <SidebarIcon path="M4 12h3.5l2.5-6 4 12 2.5-6H20" />,
        },
      ],
    },
    {
      title: "Financeiro",
      items: [
        {
          href: "/admin/faturamento",
          label: "Faturamento",
          color: "text-nav-green",
          icon: (
            <SidebarIcon path="M3 7h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7zM3 10.5h18M7 15h4" />
          ),
        },
      ],
    },
    {
      title: "Suporte",
      items: [
        {
          href: "/admin/moderacao",
          label: "Moderação",
          color: "text-accent",
          badge: openReportsCount > 0 ? openReportsCount : undefined,
          icon: (
            <SidebarIcon path="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3zM12 8.5v4M12 15.5h.01" />
          ),
        },
        {
          href: "/admin/feedback",
          label: "Feedback",
          color: "text-nav-orange",
          icon: (
            <SidebarIcon path="M21 11.5a8.4 8.4 0 0 1-12.5 7.3L3 20.5l1.6-5.1A8.4 8.4 0 1 1 21 11.5z" />
          ),
        },
      ],
    },
  ];

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const sidebarBody = (
    <>
      <div className="flex flex-col gap-4">
        {/* Brand */}
        <div className="flex items-center justify-between px-2">
          <Link
            href="/admin"
            aria-label="Admin linkmural"
            className="flex items-center gap-2"
          >
            <Image
              src="/brand/linkmural-logo.svg"
              alt="Linkmural"
              width={126}
              height={28}
              priority
            />
          </Link>
        </div>

        {/* Grouped Navigation */}
        <nav aria-label="Navegação do admin" className="flex flex-col gap-4">
          {navGroups.map((group) => (
            <div key={group.title} className="flex flex-col gap-1">
              <p className="px-3 text-caption font-semibold text-ink-muted">
                {group.title}
              </p>
              {group.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href === "/admin" ? overviewHref : item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-11 items-center justify-between gap-2 rounded-[12px] px-3 text-body transition-colors ${
                      active
                        ? "bg-line font-semibold text-ink"
                        : "font-medium text-ink-muted hover:bg-hover hover:text-ink"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className={item.color}>{item.icon}</span>
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-negative-soft px-1.5 py-0.5 text-caption font-semibold text-negative">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom user profile + quick links */}
      <div className="flex flex-col gap-2 pt-3">
        <Link href="/app" className={buttonClasses({ variant: "outline" })}>
          Voltar ao painel
        </Link>
        <div className="flex items-center gap-2.5 border-t border-line pt-2 pl-1">
          <Avatar name={displayName} size={32} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-caption font-semibold text-ink">
              {displayName}
            </p>
            <p className="text-caption text-ink-muted">Admin</p>
          </div>
          <SignOutForm>
            <Button type="submit" variant="ghost" size="sm">
              Sair
            </Button>
          </SignOutForm>
        </div>
      </div>
    </>
  );

  return (
    <ToastProvider>
      <a
        href="#admin-conteudo"
        className="sr-only rounded-[12px] bg-ink px-4 text-small font-semibold text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:flex focus:min-h-11 focus:items-center focus:px-4"
      >
        Pular para o conteúdo
      </a>
      <div className="flex min-h-dvh bg-white text-ink dark:bg-paper">
        {/* Desktop Sidebar */}
        <aside className="hidden shrink-0 flex-col justify-between overflow-y-auto border-r border-line/70 bg-card px-3 py-5 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60">
          {sidebarBody}
        </aside>

        {/* Mobile Drawer */}
        <dialog
          ref={drawerRef}
          aria-label="Menu do admin"
          onClose={() => setMobileMenuOpen(false)}
          onClick={(e) => {
            // Click on the backdrop (the dialog element itself) closes.
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
          className="m-0 h-dvh max-h-none w-64 max-w-none bg-transparent p-0 text-ink backdrop:bg-overlay lg:hidden"
        >
          {mobileMenuOpen && (
            <div className="flex min-h-full flex-col justify-between border-r border-line/70 bg-card px-3 py-5 shadow-lg">
              <Button
                variant="ghost"
                iconOnly
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fechar menu"
                className="absolute top-3 right-3"
              >
                <Icon name="close" />
              </Button>
              {sidebarBody}
            </div>
          )}
        </dialog>

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Bar */}
          {/* On phones only the search row sticks; the period scrolls away */}
          <header className="z-20 border-line/70 bg-white/95 max-sm:contents sm:sticky sm:top-0 sm:flex sm:items-center sm:justify-between sm:gap-2.5 sm:border-b sm:px-6 sm:py-3 sm:backdrop-blur-sm lg:px-8 dark:bg-paper/95">
            <div className="flex flex-1 items-center gap-2.5 border-line/70 max-sm:sticky max-sm:top-0 max-sm:z-20 max-sm:flex-none max-sm:border-b max-sm:bg-white/95 max-sm:px-4 max-sm:py-3 max-sm:backdrop-blur-sm max-sm:dark:bg-paper/95">
              <Button
                variant="outline"
                iconOnly
                onClick={() => setMobileMenuOpen(true)}
                aria-haspopup="dialog"
                aria-expanded={mobileMenuOpen}
                aria-label="Abrir menu do admin"
                className="lg:hidden"
              >
                <Icon name="hamburger" />
              </Button>

              <form
                onSubmit={handleSearchSubmit}
                className="relative w-full lg:max-w-sm"
              >
                <Icon
                  name="search"
                  size={18}
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar empresa, @slug ou e-mail..."
                  aria-label="Buscar empresa, slug ou e-mail"
                  className={cx(
                    fieldClasses,
                    "h-11 border! border-line pl-10 lg:pr-13",
                  )}
                />
                <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-[6px] border border-line bg-surface px-1.5 py-0.5 font-sans text-caption font-medium text-ink-muted lg:block">
                  ⌘K
                </kbd>
              </form>
            </div>

            {/* Period and export belong to the overview only */}
            {pathname === "/admin" && (
              <div className="flex items-center gap-2 max-sm:px-4 max-sm:pt-4">
                <Suspense fallback={null}>
                  <AdminDateRangePicker
                    todayIso={todayIso}
                    pending={loadingPeriod}
                    onChange={(query) =>
                      startPeriod(() =>
                        router.push(query ? `/admin?${query}` : "/admin", {
                          scroll: false,
                        }),
                      )
                    }
                  />
                </Suspense>
                <Suspense fallback={null}>
                  <ExportCsvButton />
                </Suspense>
              </div>
            )}
          </header>

          {/* Content */}
          <main
            id="admin-conteudo"
            tabIndex={-1}
            aria-busy={loadingPeriod}
            className={cx(
              "mx-auto w-full max-w-[1440px] flex-1 scroll-mt-20 px-4 pt-5 pb-10 transition-opacity outline-none sm:px-6 lg:px-8 lg:py-8",
              loadingPeriod && "opacity-50",
            )}
          >
            {loadingPeriod && (
              <p role="status" className="sr-only">
                Carregando o novo período
              </p>
            )}
            <AdminSearchContext.Provider value={search}>
              {children}
            </AdminSearchContext.Provider>
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
