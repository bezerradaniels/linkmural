import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { StepsAside } from "@/components/auth/AuthAsides";
import {
  AUTH_TEXT_LINK,
  AUTH_TITLE,
  AuthLayout,
} from "@/components/auth/AuthLayout";
import { safeNext } from "@/lib/redirect";
import { createClient } from "@/utils/supabase/server";
import { RecoverForm } from "./recover-form";

export const metadata: Metadata = {
  title: "Recuperar acesso",
  description:
    "Perdeu o acesso ao linkmural? Receba um novo link de entrada no seu e-mail ou entre direto com o Google.",
};

export default async function RecuperarSenhaPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const next = safeNext(params.next);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect(next);

  return (
    <AuthLayout
      switchTo={{
        prompt: "Lembrou como entra?",
        label: "Entrar",
        href: "/entrar",
      }}
      statement="Sem senha para lembrar. Só o seu e-mail."
      aside={<StepsAside />}
    >
      <div className="flex flex-col gap-3">
        <h1 className={AUTH_TITLE}>Recupere seu acesso</h1>
        <p className="text-body-lg text-ink-muted">
          Digite o e-mail da sua conta e mandamos um novo link de entrada na
          hora.
        </p>
      </div>

      <RecoverForm next={next} />

      <div className="flex flex-col gap-3 border-t border-line pt-6">
        <p className="text-body text-ink-muted">
          Criou a conta com o Google? Use o botão{" "}
          <strong className="font-semibold text-ink">
            Continuar com Google
          </strong>{" "}
          acima.
        </p>
        <p className="text-body text-ink-muted">
          Ainda não tem conta?{" "}
          <Link href="/cadastro" className={AUTH_TEXT_LINK}>
            Criar conta grátis
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
