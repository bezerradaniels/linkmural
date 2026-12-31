import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "@/app/auth/actions";
import { Badge, buttonClasses, Icon } from "@/components/ui";
import { getPanelContext } from "@/lib/panel-data";
import { PLANS } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Mais",
};

export default async function MaisPage() {
  const { profile, email, plan } = await getPanelContext();

  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-display text-display-md tracking-[-0.03em]">Mais</h1>

      {/* Negócio & Plano */}
      <div className="flex flex-col divide-y divide-line overflow-hidden rounded-[16px] border border-line/70 bg-[#fafafa] shadow-sm dark:bg-surface">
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
                  ? "Conhecer o Pro: links ilimitados e mais estilos"
                  : "Assinatura e cobrança"}
              </span>
            </span>
          </span>
          <span className="flex items-center gap-2">
            <Badge variant={plan === "free" ? "neutral" : "pro"}>
              {PLANS[plan].label}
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
      <div className="flex flex-col divide-y divide-line overflow-hidden rounded-[16px] border border-line/70 bg-[#fafafa] shadow-sm dark:bg-surface">
        <Link
          href="/app/conta"
          className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 text-small font-semibold text-ink transition-colors hover:bg-hover"
        >
          <span className="flex items-center gap-3">
            <span className="inline-grid size-9 shrink-0 place-items-center rounded-[10px] bg-paper text-ink">
              <Icon name="contact" size={18} />
            </span>
            <span className="flex min-w-0 flex-col">
              <span>Minha conta</span>
              <span className="truncate text-caption font-normal text-ink-muted">
                {email}
              </span>
            </span>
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
              <span>Admin</span>
            </span>
            <Icon name="chevron" size={16} className="text-ink-muted" />
          </Link>
        )}
      </div>

      <form action={signOut}>
        <button
          type="submit"
          className={buttonClasses({ variant: "danger", className: "w-full" })}
        >
          <Icon name="logout" size={16} />
          <span>Sair da conta</span>
        </button>
      </form>
    </div>
  );
}
