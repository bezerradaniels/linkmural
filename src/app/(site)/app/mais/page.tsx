import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "@/app/auth/actions";
import { Avatar, Badge, Icon } from "@/components/ui";
import { getPanelContext } from "@/lib/panel-data";
import { PLANS } from "@/lib/plans";
import { mediaUrl } from "@/lib/public-page";
import { siteHref } from "@/lib/redirect";

export const metadata: Metadata = {
  title: "Mais",
};

export default async function MaisPage() {
  const { profile, page, email, plan } = await getPanelContext();
  const avatarUrl = mediaUrl(page.avatar_path);
  const displayName = page.business_name || page.slug;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-baseline justify-between gap-3">
        <h1 className="font-display text-display-md tracking-[-0.03em]">
          Mais
        </h1>
        <span className="text-caption text-ink-muted">
          linkmural.com/{page.slug}
        </span>
      </div>

      {/* Business & Account Identity Card */}
      <section className="relative overflow-hidden rounded-[16px] border border-line/80 bg-surface p-4 shadow-sm">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 size-36 rounded-full bg-accent-soft opacity-50 blur-2xl"
        />
        <div className="relative flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <Avatar src={avatarUrl} name={displayName} size={48} />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate font-display text-body font-semibold text-ink">
                  {displayName}
                </p>
                <Badge variant={plan === "free" ? "neutral" : "pro"}>
                  {PLANS[plan].label}
                </Badge>
              </div>
              <p className="truncate text-caption text-ink-muted">{email}</p>
            </div>
          </div>

          <a
            href={siteHref(`/${page.slug}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-sm border border-line bg-paper px-3 text-caption font-semibold text-ink transition-colors hover:border-line-strong"
          >
            <span>Abrir</span>
            <Icon name="external" size={13} />
          </a>
        </div>
      </section>

      {/* Negócio & Plano */}
      <div className="flex flex-col divide-y divide-line overflow-hidden rounded-[16px] border border-line/80 bg-surface shadow-sm">
        <Link
          href="/app/informacoes"
          className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 text-small font-semibold text-ink transition-colors hover:bg-hover"
        >
          <span className="flex items-center gap-3">
            <span className="inline-grid size-9 shrink-0 place-items-center rounded-[10px] bg-paper text-ink">
              <Icon name="edit" size={18} />
            </span>
            <span>Informações do negócio</span>
          </span>
          <Icon name="chevron" size={16} className="text-ink-muted" />
        </Link>

        <Link
          href="/app/plano"
          className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 text-small font-semibold text-ink transition-colors hover:bg-hover"
        >
          <span className="flex items-center gap-3">
            <span
              className={`inline-grid size-9 shrink-0 place-items-center rounded-[10px] ${
                plan === "free"
                  ? "bg-accent-soft text-accent-text"
                  : "bg-paper text-ink"
              }`}
            >
              <Icon name="payment" size={18} />
            </span>
            <span className="flex flex-col">
              <span>Plano e cobrança</span>
              <span className="text-caption font-normal text-ink-muted">
                {plan === "free"
                  ? "Desbloquear links ilimitados e estilos"
                  : `Plano ${PLANS[plan].label} ativo`}
              </span>
            </span>
          </span>
          <span className="flex items-center gap-2">
            <Badge variant={plan === "free" ? "pro" : "neutral"}>
              {plan === "free" ? "Upgrade" : PLANS[plan].label}
            </Badge>
            <Icon name="chevron" size={16} className="text-ink-muted" />
          </span>
        </Link>

        <Link
          href="/app/previa"
          className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 text-small font-semibold text-ink transition-colors hover:bg-hover"
        >
          <span className="flex items-center gap-3">
            <span className="inline-grid size-9 shrink-0 place-items-center rounded-[10px] bg-paper text-ink">
              <Icon name="smartphone" size={18} />
            </span>
            <span>Ver prévia da página</span>
          </span>
          <Icon name="chevron" size={16} className="text-ink-muted" />
        </Link>
      </div>

      {/* Conta & Suporte */}
      <div className="flex flex-col divide-y divide-line overflow-hidden rounded-[16px] border border-line/80 bg-surface shadow-sm">
        <Link
          href="/app/conta"
          className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 text-small font-semibold text-ink transition-colors hover:bg-hover"
        >
          <span className="flex items-center gap-3">
            <span className="inline-grid size-9 shrink-0 place-items-center rounded-[10px] bg-paper text-ink">
              <Icon name="contact" size={18} />
            </span>
            <span>Minha conta</span>
          </span>
          <Icon name="chevron" size={16} className="text-ink-muted" />
        </Link>

        <Link
          href="/app/ajuda"
          className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 text-small font-semibold text-ink transition-colors hover:bg-hover"
        >
          <span className="flex items-center gap-3">
            <span className="inline-grid size-9 shrink-0 place-items-center rounded-[10px] bg-paper text-ink">
              <Icon name="info" size={18} />
            </span>
            <span>Ajuda e sugestões</span>
          </span>
          <Icon name="chevron" size={16} className="text-ink-muted" />
        </Link>

        {profile.role === "admin" && (
          <Link
            href="/admin"
            className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 text-small font-semibold text-ink transition-colors hover:bg-hover"
          >
            <span className="flex items-center gap-3">
              <span className="inline-grid size-9 shrink-0 place-items-center rounded-[10px] bg-paper text-ink">
                <Icon name="lock" size={18} />
              </span>
              <span>Painel Admin</span>
            </span>
            <Icon name="chevron" size={16} className="text-ink-muted" />
          </Link>
        )}
      </div>

      <form action={signOut}>
        <button
          type="submit"
          className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-line bg-surface px-4 text-small font-semibold text-negative shadow-sm transition-colors hover:bg-negative-soft/60 active:scale-[0.99]"
        >
          <Icon name="logout" size={16} />
          <span>Sair da conta</span>
        </button>
      </form>
    </div>
  );
}
