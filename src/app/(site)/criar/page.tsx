import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SignupLandingShowcase } from "@/components/landing/SignupLandingShowcase";
import { Icon, buttonClasses } from "@/components/ui";
import { appHref, siteUrl } from "@/lib/redirect";

const TITLE = "Crie sua página de links grátis | linkmural";
const DESCRIPTION =
  "Reúna WhatsApp, agenda, cardápio e Pix num endereço simples, acompanhe os cliques de cada botão e compartilhe com QR Code.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${siteUrl()}/criar` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${siteUrl()}/criar`,
    siteName: "linkmural",
    type: "website",
  },
};

const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

function buildSignupHref(
  params: Record<string, string | string[] | undefined>,
): string {
  const qs = new URLSearchParams();
  for (const key of UTM_KEYS) {
    const raw = params[key];
    const value = Array.isArray(raw) ? raw[0] : raw;
    if (value?.trim()) qs.set(key, value.trim());
  }
  const query = qs.toString();
  return appHref(query ? `/cadastro?${query}` : "/cadastro");
}

export default async function CriarLandingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const signupHref = buildSignupHref(params);

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink lg:h-dvh lg:overflow-hidden">
      <header className="shrink-0">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:h-[72px] sm:px-8">
          <Link
            href="/"
            aria-label="linkmural, página inicial"
            className="shrink-0 rounded-md"
          >
            <Image
              src="/brand/linkmural-logo-principal.svg"
              alt="linkmural"
              width={142}
              height={32}
              priority
              className="h-7 w-auto sm:h-8"
            />
          </Link>

          <Link
            href={appHref("/entrar")}
            className="inline-flex min-h-11 items-center rounded-pill px-3 text-body font-semibold text-ink-muted transition-[color] duration-(--duration-fast) ease-out hover:text-ink"
          >
            Entrar
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center gap-6 px-4 pt-2 pb-6 sm:gap-7 sm:px-8 sm:pb-8">
        <section className="flex max-w-3xl flex-col items-center text-center">
          <h1 className="font-display text-[clamp(2rem,4.5vw,3.75rem)] leading-[1.04] font-semibold tracking-[-0.035em] text-balance text-ink">
            Todos os seus links. Num mural só.
          </h1>
          <p className="mt-3 max-w-[50ch] text-body-lg text-ink-muted sm:mt-4">
            Publique WhatsApp, agenda e Pix num endereço simples, acompanhe os
            cliques e compartilhe com QR Code.
          </p>
          <div className="mt-5 sm:mt-6">
            <Link
              href={signupHref}
              className={buttonClasses({ variant: "primary", size: "lg" })}
            >
              Criar minha página grátis
              <Icon name="arrow" size={18} />
            </Link>
          </div>
        </section>

        <section
          aria-label="Prévia das funcionalidades do Linkmural"
          className="w-full"
        >
          <SignupLandingShowcase />
        </section>
      </main>
    </div>
  );
}
