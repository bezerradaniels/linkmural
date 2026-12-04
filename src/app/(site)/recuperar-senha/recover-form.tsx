"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import {
  signInWithEmail,
  signInWithGoogle,
  type EmailState,
} from "@/app/(site)/entrar/actions";
import { GoogleMark, OrDivider } from "@/components/auth/GoogleMark";
import { Button, Icon, Input } from "@/components/ui";
import { trackGaEvent } from "@/lib/gtm";

function SendButton({ disabled }: { disabled: boolean }) {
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
      {pending ? "Enviando link…" : "Enviar novo link de acesso"}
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

export function RecoverForm({ next }: { next: string }) {
  const [state, formAction] = useActionState(signInWithEmail, initial);
  const [email, setEmail] = useState("");
  const [editing, setEditing] = useState(false);

  if (state.status === "sent" && !editing) {
    return (
      <div className="flex flex-col items-center gap-5 rounded-[20px] border border-line bg-surface p-6 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-accent-soft text-ink">
          <Icon name="mail" size={26} />
        </span>
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-title font-semibold tracking-[-0.02em]">
            Link enviado
          </h2>
          <p className="text-body text-ink-muted">
            Mandamos um novo link de entrada para{" "}
            <strong className="text-ink">{state.email}</strong>. Ele vale por 1
            hora e já libera seu painel direto.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button variant="ghost" onClick={() => setEditing(true)}>
            Tentar outro e-mail
          </Button>
          <Link
            href="/entrar"
            className="inline-flex min-h-11 items-center text-body font-semibold text-accent-text underline-offset-4 hover:underline"
          >
            Voltar ao login
          </Link>
        </div>
      </div>
    );
  }

  const trimmedEmail = email.trim();
  const canSubmit = trimmedEmail.includes("@") && trimmedEmail.length >= 5;

  return (
    <div className="flex flex-col gap-5">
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
          label="E-mail da conta"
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

        <SendButton disabled={!canSubmit} />
      </form>

      <OrDivider label="ou recupere em 1 clique" />

      <form
        action={signInWithGoogle}
        onSubmit={() => trackGaEvent("login_iniciado", { metodo: "google" })}
      >
        <input type="hidden" name="next" value={next} />
        <GoogleButton />
      </form>
    </div>
  );
}
