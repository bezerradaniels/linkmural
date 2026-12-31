"use client";

import { useActionState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { OnboardingShell } from "@/components/onboarding/OnboardingShell";
import { Alert, Button, Icon } from "@/components/ui";
import { trackGaEvent } from "@/lib/gtm";
import { publishPageAction, type StepActionState } from "../actions";

function PublishButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      form="onboarding-publish-form"
      size="lg"
      radius="md"
      className="w-full"
      loading={pending}
    >
      {pending ? "Publicando…" : "Publicar minha página"}
    </Button>
  );
}

const initialState: StepActionState = {};

export function PublishStep({
  slug,
  businessName,
  preview,
}: {
  slug: string;
  businessName: string;
  preview: ReactNode;
}) {
  const [state, formAction] = useActionState(publishPageAction, initialState);

  return (
    <OnboardingShell
      step={7}
      title="Tudo pronto para publicar"
      subtitle={
        <>
          Confira a prévia de{" "}
          <strong className="text-ink">{businessName}</strong> e publique em{" "}
          <strong className="text-ink">linkmural.com/{slug}</strong>.
        </>
      }
      backHref="/onboarding/6"
      slug={slug}
      footer={<PublishButton />}
    >
      {state.error && (
        <Alert tone="error" title="Não foi possível publicar">
          {state.error}
        </Alert>
      )}

      <form
        id="onboarding-publish-form"
        action={formAction}
        onSubmit={() =>
          trackGaEvent("pagina_publicada", { origem: "onboarding", slug })
        }
      />

      <div className="mx-auto flex w-full max-w-[330px] flex-col overflow-hidden rounded-[44px] border-[9px] border-ink bg-surface shadow-lg">
        <div
          aria-hidden="true"
          className="flex h-9 shrink-0 items-center justify-between bg-surface px-6 pt-1 text-caption font-semibold text-ink tabular-nums"
        >
          <span>9:41</span>
          <span className="h-4.5 w-[72px] rounded-full bg-ink" />
          <span className="text-caption tracking-tight text-ink-muted">
            5G · 100%
          </span>
        </div>

        {/* Instagram in-app browser bar */}
        <div
          aria-hidden="true"
          className="flex shrink-0 items-center justify-between gap-2 border-b border-line bg-surface px-3.5 py-2 text-ink"
        >
          <Icon name="close" size={16} className="shrink-0 text-ink" />
          <div className="flex min-w-0 flex-1 flex-col items-center text-center leading-tight">
            <span className="flex max-w-full items-center gap-1 truncate text-caption font-semibold text-ink">
              <Icon name="lock" size={11} className="shrink-0 text-ink-muted" />
              <span className="truncate">linkmural.com/{slug}</span>
            </span>
            <span className="text-caption text-ink-muted">
              Navegador do Instagram
            </span>
          </div>
          <span className="flex shrink-0 items-center gap-0.5 text-ink-muted">
            <span className="size-1 rounded-full bg-current" />
            <span className="size-1 rounded-full bg-current" />
            <span className="size-1 rounded-full bg-current" />
          </span>
        </div>

        <div
          aria-label="Prévia da página pública no navegador do Instagram"
          className="h-[540px] overflow-x-hidden overflow-y-auto overscroll-contain bg-surface"
        >
          <div className="pointer-events-none mx-auto w-[390px] origin-top-left scale-[0.8] select-none">
            {preview}
          </div>
        </div>

        <div
          aria-hidden="true"
          className="flex shrink-0 justify-center bg-surface py-2"
        >
          <span className="h-1 w-24 rounded-full bg-ink/20" />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-small text-ink-muted">
        <Link
          href="/onboarding/3"
          className="inline-flex min-h-11 items-center underline underline-offset-2 hover:text-ink"
        >
          Editar dados
        </Link>
        <Link
          href="/onboarding/4"
          className="inline-flex min-h-11 items-center underline underline-offset-2 hover:text-ink"
        >
          Editar links
        </Link>
        <Link
          href="/onboarding/6"
          className="inline-flex min-h-11 items-center underline underline-offset-2 hover:text-ink"
        >
          Trocar estilo
        </Link>
      </div>
    </OnboardingShell>
  );
}
