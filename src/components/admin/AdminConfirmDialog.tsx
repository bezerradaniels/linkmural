"use client";

import { useState, type ReactNode } from "react";
import type { AdminUndo } from "@/components/admin/useAdminAction";
import { Alert, Button, Dialog } from "@/components/ui";
import type { AdminResult } from "@/lib/admin/action-result";

export type AdminConfirmRequest = {
  /** The question, with the name of who is affected. */
  title: string;
  /** What changes for the customer. One item per consequence. */
  consequences: ReactNode[];
  /** Repeats the verb of the title. */
  confirmLabel: string;
  action: () => Promise<AdminResult>;
  successMessage: string;
  /** Offered as "Desfazer" after it works. */
  undo?: AdminUndo;
};

/** Asks before an action that takes a customer's page or link off the air. */
export function AdminConfirmDialog({
  request,
  onClose,
  onSuccess,
}: {
  request: AdminConfirmRequest | null;
  onClose: () => void;
  onSuccess: (
    message: string,
    result: AdminResult & { ok: true },
    undo?: AdminUndo,
  ) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function close() {
    if (busy) return;
    setError(null);
    onClose();
  }

  async function confirm() {
    if (!request) return;
    setBusy(true);
    setError(null);
    try {
      const res = await request.action();
      if (res.ok) {
        onClose();
        onSuccess(request.successMessage, res, request.undo);
      } else {
        setError(res.error);
      }
    } catch {
      setError("Verifique sua conexão e tente de novo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open={request !== null}
      onClose={close}
      title={request?.title ?? ""}
      actions={
        <>
          <Button variant="outline" onClick={close} disabled={busy}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={confirm} loading={busy}>
            {request?.confirmLabel}
          </Button>
        </>
      }
    >
      <ul className="m-0 flex list-disc flex-col gap-1.5 pl-5 text-small text-ink-muted">
        {request?.consequences.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
      {error && (
        <Alert tone="error" title="Não foi possível concluir">
          {error}
        </Alert>
      )}
    </Dialog>
  );
}
