"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { useToast } from "@/components/ui";
import type { AdminResult } from "@/lib/admin/action-result";

export type AdminUndo = {
  action: (done: AdminResult & { ok: true }) => Promise<AdminResult>;
  successMessage: string;
};

/** Long enough to read the message and decide. */
const UNDO_MS = 10_000;

/** Runs an admin action, tells how it went and offers to undo it. */
export function useAdminAction() {
  const toast = useToast();
  const router = useRouter();
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const call = useCallback(
    async (fn: () => Promise<AdminResult>): Promise<AdminResult> => {
      try {
        return await fn();
      } catch {
        return { ok: false, error: "Verifique sua conexão e tente de novo." };
      }
    },
    [],
  );

  /** Message of an action that worked, with "Desfazer" when there is a way back. */
  const succeed = useCallback(
    (message: string, res: AdminResult & { ok: true }, undo?: AdminUndo) => {
      toast({
        message: res.warning ? `${message}. ${res.warning}` : message,
        duration: undo || res.warning ? UNDO_MS : undefined,
        action: undo && {
          label: "Desfazer",
          onClick: async () => {
            const back = await call(() => undo.action(res));
            if (back.ok) {
              toast(
                back.warning
                  ? `${undo.successMessage}. ${back.warning}`
                  : undo.successMessage,
              );
            } else {
              toast({
                message: `Não foi possível desfazer. ${back.error}`,
                tone: "error",
              });
            }
            router.refresh();
          },
        },
      });
      router.refresh();
    },
    [call, router, toast],
  );

  async function run(
    key: string,
    fn: () => Promise<AdminResult>,
    successMessage: string,
    undo?: AdminUndo,
  ) {
    setBusyKey(key);
    const res = await call(fn);
    setBusyKey(null);
    if (res.ok) succeed(successMessage, res, undo);
    else toast({ message: res.error, tone: "error" });
  }

  return { run, succeed, busyKey };
}
