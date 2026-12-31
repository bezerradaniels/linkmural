"use client";

import { useActionState, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import {
  signInWithEmail,
  signInWithGoogle,
  type EmailState,
} from "@/app/(site)/entrar/actions";
import { AUTH_TITLE } from "@/components/auth/AuthLayout";
import { EmailSentCard } from "@/components/auth/EmailSentCard";
import { GoogleMark, OrDivider } from "@/components/auth/GoogleMark";
import { Button, Input } from "@/components/ui";
import { trackGaEvent } from "@/lib/gtm";
import { siteHref } from "@/lib/redirect";

function ContinueButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant="primary"
      size="lg"
      radius="md"
      className="w-full rounded-[12px]"
      disabled={disabled || pending}
      loading={pending}
    >
      {pending ? "Enviando link…" : "Continuar"}
    </Button>
  );
}

function GoogleButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant="outline"
      size="lg"
      radius="md"
      className="w-full rounded-[12px] border-line"
      loading={pending}
    >
      {!pending && <GoogleMark />}
      {pending ? "Abrindo o Google…" : "Continuar com Google"}
    </Button>
  );
}

const initial: EmailState = { status: "idle" };

export function SignupForm({
  next,
  errorBanner,
}: {
  next: string;
  errorBanner?: ReactNode;
}) {
  const [state, formAction] = useActionState(signInWithEmail, initial);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  // Consent must be an active choice (LGPD): unchecked until the visitor opts in.
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [editing, setEditing] = useState(false);

  if (state.status === "sent" && !editing) {
    return (
      <>
        <div className="flex flex-col gap-3">
          <h1 className={AUTH_TITLE}>Confirme sua identidade</h1>
          <p className="text-body-lg text-ink-muted">
            Enviamos um link e um código para{" "}
            <strong className="text-ink">{state.email}</strong>. Toque no link
            do e-mail ou digite o código abaixo para escolher o endereço da sua
            página.
          </p>
        </div>

        <EmailSentCard
          email={state.email}
          next={next}
          description="Toque no link do e-mail ou digite o código abaixo para escolher o endereço da sua página."
          onChangeEmail={() => setEditing(true)}
          bordered
          hideHeader
        />
      </>
    );
  }

  const trimmedName = fullName.trim();
  const trimmedEmail = email.trim();
  const canContinue =
    trimmedName.length >= 2 &&
    trimmedEmail.includes("@") &&
    trimmedEmail.length >= 5;

  return (
    <>
      <div className="flex flex-col gap-3">
        <h1 className={AUTH_TITLE}>Crie sua página grátis</h1>
        <p className="text-body-lg text-ink-muted">
          Sem senha e sem cartão. Depois você escolhe o endereço e monta a
          página do seu negócio.
        </p>
      </div>

      {errorBanner}

      <div className="flex flex-col gap-5">
        <form
          id="signup-email-form"
          action={(fd) => {
            trackGaEvent("login_iniciado", { metodo: "email" });
            setEditing(false);
            formAction(fd);
          }}
          className="flex flex-col gap-4"
          noValidate
        >
          <input type="hidden" name="next" value={next} />

          <Input
            label="Qual o seu nome"
            name="full_name"
            type="text"
            autoComplete="name"
            maxLength={80}
            required
            placeholder="Ex.: Ana Silva"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            inputClassName="rounded-[12px] border-line"
          />

          <Input
            label="E-mail"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            required
            placeholder="voce@seunegocio.com.br"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={state.status === "error" ? state.message : undefined}
            inputClassName="rounded-[12px] border-line"
          />

          <ContinueButton disabled={!canContinue} />
        </form>

        <OrDivider label="ou continue com" />

        <form
          action={signInWithGoogle}
          onSubmit={() => trackGaEvent("login_iniciado", { metodo: "google" })}
        >
          <input type="hidden" name="next" value={next} />
          <GoogleButton />
        </form>

        <div className="flex flex-col gap-3">
          <p className="text-small text-ink-muted">
            Ao clicar em <strong className="text-ink">Continuar</strong>, você
            concorda com os{" "}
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

          <input
            type="hidden"
            name="marketing_asked"
            value="1"
            form="signup-email-form"
          />
          <label className="flex cursor-pointer items-start gap-2.5 text-small text-ink-muted">
            <input
              type="checkbox"
              name="marketing_opt_in"
              value="1"
              form="signup-email-form"
              checked={marketingOptIn}
              onChange={(e) => setMarketingOptIn(e.target.checked)}
              className="mt-px size-4 shrink-0 rounded border-line-strong accent-ink"
            />
            <span>
              Quero receber dicas, novidades e atualizações do linkmural por
              e-mail.
            </span>
          </label>
        </div>
      </div>
    </>
  );
}
