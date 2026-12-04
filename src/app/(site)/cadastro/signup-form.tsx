"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import {
  signInWithEmail,
  signInWithGoogle,
  type EmailState,
} from "@/app/(site)/entrar/actions";
import { EmailSentCard } from "@/components/auth/EmailSentCard";
import { GoogleMark, OrDivider } from "@/components/auth/GoogleMark";
import { Button, Input } from "@/components/ui";
import { trackGaEvent } from "@/lib/gtm";

function ContinueButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant="primary"
      size="lg"
      className="w-full"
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
      className="w-full"
      loading={pending}
    >
      {!pending && <GoogleMark />}
      {pending ? "Abrindo o Google…" : "Continuar com Google"}
    </Button>
  );
}

const initial: EmailState = { status: "idle" };

export function SignupForm({ next }: { next: string }) {
  const [state, formAction] = useActionState(signInWithEmail, initial);
  const [email, setEmail] = useState("");
  // Consent must be an active choice (LGPD): unchecked until the visitor opts in.
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [editing, setEditing] = useState(false);

  if (state.status === "sent" && !editing) {
    return (
      <EmailSentCard
        email={state.email}
        next={next}
        description="Toque no link do e-mail ou digite o código abaixo para escolher o endereço da sua página."
        onChangeEmail={() => setEditing(true)}
        bordered
      />
    );
  }

  const trimmedEmail = email.trim();
  const canContinue = trimmedEmail.includes("@") && trimmedEmail.length >= 5;

  return (
    <div className="flex flex-col gap-5">
      <form
        action={signInWithGoogle}
        onSubmit={() => trackGaEvent("login_iniciado", { metodo: "google" })}
      >
        <input type="hidden" name="next" value={next} />
        <GoogleButton />
      </form>

      <OrDivider label="ou use seu e-mail" />

      <form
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
        />

        <input type="hidden" name="marketing_asked" value="1" />
        <label className="flex cursor-pointer items-start gap-2.5 text-small text-ink-muted">
          <input
            type="checkbox"
            name="marketing_opt_in"
            value="1"
            checked={marketingOptIn}
            onChange={(e) => setMarketingOptIn(e.target.checked)}
            className="mt-px size-4 shrink-0 rounded border-line-strong accent-ink"
          />
          <span>
            Quero receber dicas, novidades e atualizações do linkmural por
            e-mail.
          </span>
        </label>

        <ContinueButton disabled={!canContinue} />

        <p className="text-small text-ink-muted">
          Ao clicar em <strong className="text-ink">Continuar</strong>, você
          concorda com os{" "}
          <Link
            href="/termos"
            className="text-ink underline underline-offset-2"
          >
            Termos de uso
          </Link>{" "}
          e a{" "}
          <Link
            href="/privacidade"
            className="text-ink underline underline-offset-2"
          >
            Política de Privacidade
          </Link>
          .
        </p>
      </form>
    </div>
  );
}
