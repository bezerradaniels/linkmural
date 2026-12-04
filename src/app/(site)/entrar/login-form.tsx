"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { EmailSentCard } from "@/components/auth/EmailSentCard";
import { GoogleMark, OrDivider } from "@/components/auth/GoogleMark";
import { Button, Input } from "@/components/ui";
import { trackGaEvent } from "@/lib/gtm";
import { signInWithEmail, signInWithGoogle, type EmailState } from "./actions";

function GoogleButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant="outline"
      size="lg"
      radius="md"
      className="w-full"
      loading={pending}
    >
      {!pending && <GoogleMark />}
      {pending ? "Abrindo o Google…" : "Continuar com Google"}
    </Button>
  );
}

function EmailButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      size="lg"
      radius="md"
      className="w-full"
      loading={pending}
    >
      {pending ? "Enviando…" : "Enviar link de acesso"}
    </Button>
  );
}

const initial: EmailState = { status: "idle" };

export function LoginForm({ next }: { next: string }) {
  const [state, formAction] = useActionState(signInWithEmail, initial);
  const [editing, setEditing] = useState(false);

  if (state.status === "sent" && !editing) {
    return (
      <EmailSentCard
        email={state.email}
        next={next}
        description="Você pode clicar no link do e-mail ou digitar o código abaixo."
        onChangeEmail={() => setEditing(true)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <form
        action={signInWithGoogle}
        onSubmit={() => trackGaEvent("login_iniciado", { metodo: "google" })}
      >
        <input type="hidden" name="next" value={next} />
        <GoogleButton />
      </form>

      <OrDivider />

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
          defaultValue={
            state.status === "error"
              ? state.email
              : state.status === "sent"
                ? state.email
                : undefined
          }
          error={state.status === "error" ? state.message : undefined}
        />
        <EmailButton />
      </form>
    </div>
  );
}
