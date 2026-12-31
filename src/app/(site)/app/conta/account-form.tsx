"use client";

import { useState, useTransition } from "react";
import { CookiePreferencesButton } from "@/components/site/CookieNotice";
import { signOut } from "@/app/auth/actions";
import {
  deleteAccountAction,
  updateProfileNameAction,
} from "@/app/(site)/app/actions/account";
import { Alert, Button, Dialog, Input, useToast } from "@/components/ui";
import { finalizeSlug } from "@/lib/slug";

export function AccountForm({
  initialName,
  email,
  slug,
}: {
  initialName: string;
  email: string;
  slug: string;
}) {
  const toast = useToast();
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmSlug, setConfirmSlug] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, startDeleting] = useTransition();

  function handleSaveName(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startSaving(async () => {
      const res = await updateProfileNameAction(name);
      if (res.ok) {
        toast("Salvo");
      } else {
        setError(res.error);
      }
    });
  }

  function handleDelete() {
    setDeleteError(null);
    startDeleting(async () => {
      const res = await deleteAccountAction(confirmSlug);
      if (!res.ok) {
        setDeleteError(res.error);
      }
    });
  }

  const slugMatches = finalizeSlug(confirmSlug) === slug;

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <h1 className="font-display text-display-md tracking-[-0.03em]">
        Minha conta
      </h1>

      <form
        onSubmit={handleSaveName}
        className="flex flex-col gap-4 rounded-[16px] border border-line/70 bg-[#fafafa] p-5 shadow-sm dark:bg-surface"
      >
        {error && (
          <Alert tone="error" title="Não foi possível salvar">
            {error}
          </Alert>
        )}

        <Input
          label="Seu nome"
          value={name}
          maxLength={100}
          onChange={(e) => setName(e.target.value)}
          placeholder="Como prefere ser chamado"
        />

        <Input
          label="E-mail de acesso"
          value={email}
          disabled
          help="Usado para entrar com o Google ou com o link que enviamos."
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Button type="submit" variant="success" size="md" loading={saving}>
            {saving ? "Salvando…" : "Salvar nome"}
          </Button>
        </div>
      </form>

      <section className="flex items-center justify-between gap-4 rounded-[16px] border border-line/70 bg-[#fafafa] p-5 shadow-sm dark:bg-surface">
        <div>
          <h2 className="font-display text-body font-semibold tracking-[-0.01em] text-ink">
            Encerrar sessão
          </h2>
          <p className="text-caption text-ink-muted">
            Sai da sua conta neste navegador.
          </p>
        </div>
        <form action={signOut}>
          <Button type="submit" variant="outline" size="md">
            Sair
          </Button>
        </form>
      </section>

      <section className="flex flex-col gap-3 rounded-[16px] border border-negative/40 bg-negative-soft/30 p-5">
        <h2 className="font-display text-body font-semibold tracking-[-0.01em] text-negative">
          Excluir minha conta
        </h2>
        <p className="text-small text-ink-muted">
          Esta ação é permanente: apaga seu perfil, sua página{" "}
          <strong className="text-ink">linkmural.com/{slug}</strong>, seus
          links, métricas e imagens enviadas.
        </p>
        <Button
          type="button"
          variant="danger"
          size="md"
          className="self-start"
          onClick={() => {
            setConfirmSlug("");
            setDeleteError(null);
            setDeleteOpen(true);
          }}
        >
          Excluir conta
        </Button>
      </section>

      <CookiePreferencesButton className="inline-flex min-h-11 items-center self-start text-body font-medium text-accent-text underline-offset-4 hover:underline" />

      <Dialog
        open={deleteOpen}
        onClose={() => !deleting && setDeleteOpen(false)}
        title="Excluir conta permanentemente?"
        description={
          <>
            Para confirmar, digite o endereço da sua página:{" "}
            <strong className="text-ink">{slug}</strong>
          </>
        }
        actions={
          <>
            <Button
              variant="ghost"
              onClick={() => setDeleteOpen(false)}
              disabled={deleting}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              disabled={!slugMatches || deleting}
              loading={deleting}
              onClick={handleDelete}
            >
              {deleting ? "Excluindo…" : "Excluir conta permanentemente"}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          {deleteError && (
            <Alert tone="error" title="Erro">
              {deleteError}
            </Alert>
          )}
          <Input
            label={`Digite "${slug}" para confirmar`}
            value={confirmSlug}
            onChange={(e) => setConfirmSlug(e.target.value)}
            placeholder={slug}
            autoCapitalize="none"
            autoComplete="off"
          />
        </div>
      </Dialog>
    </div>
  );
}
