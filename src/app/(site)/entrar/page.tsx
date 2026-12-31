import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AUTH_TEXT_LINK,
  AUTH_TITLE,
  AuthLayout,
} from "@/components/auth/AuthLayout";
import { ClicksCard } from "@/components/home/ClicksCard";
import { Alert } from "@/components/ui";
import { safeNext, siteHref } from "@/lib/redirect";
import { createClient } from "@/utils/supabase/server";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Entre no linkmural com Google ou com um link no seu e-mail.",
};

const ERRORS: Record<string, string> = {
  link: "Esse link expirou ou já foi usado. Peça outro abaixo.",
  google:
    "Não deu para entrar com o Google agora. Tente de novo ou use o e-mail.",
};

export default async function EntrarPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; erro?: string }>;
}) {
  const params = await searchParams;
  const next = safeNext(params.next);

  const supabase = await createClient();
  // Verify the session against Auth server (not just local JWT claims) so a
  // deleted or revoked account never gets stuck redirecting away from /entrar.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect(next);

  const error = params.erro ? ERRORS[params.erro] : undefined;
  // Coming from "Assinar o Pro" on the price page.
  const wantsPlan = next === "/app/plano" || next.startsWith("/app/plano?");

  return (
    <AuthLayout
      switchTo={{
        prompt: "Ainda não tem conta?",
        label: "Criar conta",
        href: "/cadastro",
      }}
      statement="Seus links e cliques esperando por você."
      aside={<ClicksCard />}
    >
      <div className="flex flex-col gap-3">
        <h1 className={AUTH_TITLE}>Que bom te ver de novo</h1>
        <p className="text-body-lg text-ink-muted">
          Entre com o Google ou receba um link de acesso no seu e-mail. Aqui não
          tem senha.
        </p>
      </div>

      {wantsPlan && (
        <Alert tone="info" title="Para assinar seu plano">
          Entre ou crie a sua conta. Quem ainda não tem página monta a primeira
          em poucos passos e depois assina em “Plano”.
        </Alert>
      )}

      {error && (
        <Alert tone="error" title="Não foi possível entrar">
          {error}
        </Alert>
      )}

      <LoginForm next={next} />

      <div className="flex flex-col gap-3 border-t border-line pt-6">
        <p className="text-body text-ink-muted">
          Não recebeu o link?{" "}
          <Link href="/recuperar-senha" className={AUTH_TEXT_LINK}>
            Recuperar acesso
          </Link>
        </p>
        <p className="text-small text-ink-muted">
          Ao continuar, você concorda com os{" "}
          <Link
            href={siteHref("/termos")}
            className="text-ink underline underline-offset-2"
          >
            Termos de uso
          </Link>{" "}
          e a{" "}
          <Link
            href={siteHref("/privacidade")}
            className="text-ink underline underline-offset-2"
          >
            Política de Privacidade
          </Link>
          .
        </p>
      </div>
    </AuthLayout>
  );
}
