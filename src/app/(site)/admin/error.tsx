"use client";

import { useTransition } from "react";
import { Alert, Button } from "@/components/ui";

/** Shown inside the admin shell when a screen could not load its data. */
export default function AdminError({ retry }: { retry: () => void }) {
  const [pending, startTransition] = useTransition();

  return (
    <Alert
      tone="error"
      title="Não foi possível carregar esta tela"
      action={
        <Button
          variant="outline"
          loading={pending}
          onClick={() => startTransition(() => retry())}
        >
          Tentar de novo
        </Button>
      }
    >
      Os dados não chegaram do banco. Isso não quer dizer que a lista está
      vazia.
    </Alert>
  );
}
