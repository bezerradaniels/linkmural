import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AddressAside } from "@/components/auth/AuthAsides";
import { AUTH_TITLE, AuthLayout } from "@/components/auth/AuthLayout";
import { Alert } from "@/components/ui";
import { safeNext } from "@/lib/redirect";
import { createClient } from "@/utils/supabase/server";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = {
  title: "Cadastre-se grátis",
  description:
    "Crie sua conta grátis no linkmural, sem senha e sem cartão. Depois escolha o endereço e publique a página do seu negócio em 3 minutos.",
};

const ERRORS: Record<string, string> = {
  link: "Esse link expirou ou já foi usado. Peça outro abaixo.",
  google:
    "Não deu para entrar com o Google agora. Tente de novo ou use o e-mail.",
};

export default async function CadastroPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; erro?: string }>;
}) {
  const params = await searchParams;
  const next = safeNext(params.next, "/onboarding/iniciar");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect(next);

  const error = params.erro ? ERRORS[params.erro] : undefined;

  return (
    <AuthLayout
      switchTo={{ prompt: "Já tem conta?", label: "Entrar", href: "/entrar" }}
      statement="Sua página no ar em 3 minutos."
      aside={<AddressAside />}
    >
      <div className="flex flex-col gap-3">
        <h1 className={AUTH_TITLE}>Crie sua página grátis</h1>
        <p className="text-body-lg text-ink-muted">
          Sem senha e sem cartão. Depois você escolhe o endereço e monta a
          página do seu negócio.
        </p>
      </div>

      {error && (
        <Alert tone="error" title="Não foi possível continuar">
          {error}
        </Alert>
      )}

      <SignupForm next={next} />
    </AuthLayout>
  );
}
