"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { MobileHeader } from "@/components/app/MobileHeader";
import { MobileNav, type NavItem } from "@/components/app/MobileNav";
import { SignOutForm } from "@/components/app/SignOutForm";
import {
  Alert,
  Button,
  Icon,
  ToastProvider,
  buttonClasses,
} from "@/components/ui";
import type { Plan } from "@/lib/plans";

const DESKTOP_NAV: (NavItem & { color: string })[] = [
  { href: "/app", label: "Início", icon: "home", color: "text-[#38bdf8]" },
  { href: "/app/pagina", label: "Links", icon: "link", color: "text-[#fb923c]" },
  {
    href: "/app/aparencia",
    label: "Aparência",
    icon: "palette",
    color: "text-[#a78bfa]",
  },
  {
    href: "/app/informacoes",
    label: "Informações",
    icon: "edit",
    color: "text-[#4ade80]",
  },
  {
    href: "/app/metricas",
    label: "Métricas",
    icon: "chart",
    color: "text-[#38bdf8]",
  },
  {
    href: "/app/plano",
    label: "Plano",
    icon: "payment",
    color: "text-[#fb923c]",
  },
  {
    href: "/app/conta",
    label: "Conta",
    icon: "contact",
    color: "text-[#a78bfa]",
  },
  { href: "/app/ajuda", label: "Ajuda", icon: "info", color: "text-[#4ade80]" },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/app") return pathname === "/app";
  if (href === "/app/mais") {
    return (
      pathname === "/app/mais" ||
      pathname === "/app/informacoes" ||
      pathname === "/app/plano" ||
      pathname === "/app/conta" ||
      pathname === "/app/ajuda"
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({
  businessName,
  slug,
  avatarUrl,
  published,
  plan,
  email,
  suspended = false,
  isAdmin = false,
  children,
}: {
  businessName: string;
  slug: string;
  avatarUrl: string | null;
  published: boolean;
  plan: Plan;
  email: string | null;
  suspended?: boolean;
  isAdmin?: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isFullPreview = pathname === "/app/previa";

  if (isFullPreview) {
    return <ToastProvider>{children}</ToastProvider>;
  }

  return (
    <div className="[--toast-offset:88px] has-data-preview-button:max-xl:[--toast-offset:88px] has-data-preview-button:max-lg:[--toast-offset:152px] lg:[--toast-offset:24px]">
      <ToastProvider>
        <div className="flex min-h-dvh bg-white text-ink dark:bg-paper">
          {/* Desktop Sidebar (sticky 100vh) */}
          <aside className="hidden w-60 shrink-0 flex-col justify-between border-r border-line/70 bg-[#fafafa] px-3 py-5 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:overflow-y-auto dark:bg-surface">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between px-2">
                <Link
                  href="/app"
                  className="inline-flex items-center"
                  aria-label="linkmural, início do painel"
                >
                  <Image
                    src="/brand/linkmural-logo.svg"
                    alt="Linkmural"
                    width={126}
                    height={28}
                    priority
                  />
                </Link>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-pill px-2 py-0.5 text-caption font-semibold ${
                    published
                      ? "bg-positive-soft text-positive"
                      : "bg-warning-soft text-warning"
                  }`}
                >
                  <span
                    className={`size-1.5 rounded-full ${
                      published ? "bg-positive" : "bg-warning"
                    }`}
                  />
                  {published ? "No ar" : "Rascunho"}
                </span>
              </div>

              <nav aria-label="Menu do painel" className="flex flex-col">
                {DESKTOP_NAV.map((item) => {
                  const active = isActivePath(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-11 items-center justify-between gap-2 rounded-[12px] px-3 text-body transition-colors ${
                        active
                          ? "bg-line font-semibold text-ink"
                          : "font-medium text-ink-muted hover:bg-hover hover:text-ink"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className={item.color}>
                          <Icon name={item.icon} size={22} />
                        </span>
                        <span>{item.label}</span>
                      </span>
                      {active && (
                        <svg
                          viewBox="0 0 24 24"
                          width={14}
                          height={14}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2.2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="m9 6 6 6-6 6" />
                        </svg>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="flex flex-col gap-2 pt-3">
              {isAdmin && (
                <Link
                  href="/admin"
                  className={buttonClasses({ variant: "outline" })}
                >
                  <Icon name="lock" size={16} />
                  <span>Admin</span>
                </Link>
              )}

              {plan === "free" && (
                <Link
                  href="/app/plano"
                  className="group flex flex-col gap-2 rounded-[16px] border border-line bg-surface p-3.5 transition-colors duration-150"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-pill bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-text">
                      <Icon name="sparkle" size={12} />
                      Pro
                    </span>
                    <span className="text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-ink">
                      <Icon name="chevron" size={14} />
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-display text-small font-semibold text-ink">
                      Conhecer o Pro
                    </span>
                    <span className="text-caption leading-snug text-ink-muted">
                      Links ilimitados, métricas e mais.
                    </span>
                  </div>
                </Link>
              )}

              <div className="flex items-center justify-between gap-2 border-t border-line pt-2">
                <span className="truncate text-caption text-ink-muted">
                  {email ?? "Conta"}
                </span>
                <SignOutForm>
                  <Button type="submit" variant="ghost" size="sm">
                    Sair
                  </Button>
                </SignOutForm>
              </div>
            </div>
          </aside>

          {/* Main Column */}
          <div className="flex min-w-0 flex-1 flex-col">
            <MobileHeader
              name={businessName || slug}
              slug={slug}
              avatarUrl={avatarUrl}
              live={published && !suspended}
              statusLabel={
                suspended ? "Suspensa" : published ? "No ar" : "Rascunho"
              }
              showOpen={pathname !== "/app" && pathname !== "/app/mais"}
            />

            <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-5 pb-[calc(7rem+env(safe-area-inset-bottom))] has-data-preview-button:max-xl:pb-24 has-data-preview-button:max-lg:pb-[calc(10.5rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-8 lg:py-8">
              {suspended && (
                <div className="mb-5">
                  <Alert tone="error" title="Conta suspensa">
                    Página retirada do ar pela moderação.{" "}
                    <Link href="/app/ajuda" className="font-semibold underline">
                      Falar com suporte
                    </Link>
                    .
                  </Alert>
                </div>
              )}
              {children}
            </main>
          </div>

          <MobileNav pathname={pathname} isActive={isActivePath} />
        </div>
      </ToastProvider>
    </div>
  );
}
