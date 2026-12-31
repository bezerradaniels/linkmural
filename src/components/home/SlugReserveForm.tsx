"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon, Spinner, cx } from "@/components/ui";
import { trackGaEvent } from "@/lib/gtm";
import {
  finalizeSlug,
  isValidSlug,
  normalizeSlugInput,
  type SlugStatus,
} from "@/lib/slug";
import { appHref } from "@/lib/redirect";

type Check =
  | { phase: "idle" }
  | { phase: "checking"; slug: string }
  | { phase: "done"; slug: string; status: SlugStatus; suggestions: string[] }
  | { phase: "error" };

const STATUS_TEXT: Record<Exclude<SlugStatus, "livre">, string> = {
  invalido: "Use de 3 a 30 letras minúsculas, números ou hífen.",
  reservado: "Esse endereço é reservado. Use o nome do seu negócio.",
  ocupado: "Esse endereço já tem dono. Tente uma das sugestões.",
};

const WELL_FORMED = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/;

/**
 * Address field of the home page: checks the slug while the person types
 * (GET /api/slug/check), holds it for 30 minutes on submit (POST) and moves
 * on to sign up, the same flow as the onboarding.
 */
export function SlugReserveForm({
  referralSlug,
  tone = "light",
  align = "start",
  source = "home-v2",
  className,
}: {
  referralSlug?: string;
  /** Where the form lives, sent as hero_variant with the reservation event. */
  source?: string;
  tone?: "light" | "butter";
  /** Alignment of the status line and suggestions on wide screens. */
  align?: "start" | "center";
  className?: string;
}) {
  const router = useRouter();
  const statusId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [strippedHint, setStrippedHint] = useState(false);
  const [check, setCheck] = useState<Check>({ phase: "idle" });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const slug = finalizeSlug(value);
  const validFormat = slug.length > 0 && isValidSlug(slug);
  // Well formed but refused (system route, brand or blocked word).
  const localStatus: SlugStatus =
    WELL_FORMED.test(slug) && !slug.includes("--") ? "reservado" : "invalido";

  useEffect(() => {
    abortRef.current?.abort();
    if (!validFormat) return;

    const timer = setTimeout(async () => {
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const res = await fetch(
          `/api/slug/check?slug=${encodeURIComponent(slug)}`,
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error("check_failed");
        const data = (await res.json()) as {
          status: SlugStatus;
          slug: string;
          suggestions?: string[];
        };
        setCheck({
          phase: "done",
          slug: data.slug,
          status: data.status,
          suggestions: data.suggestions ?? [],
        });
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        setCheck({ phase: "error" });
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      abortRef.current?.abort();
    };
  }, [slug, validFormat]);

  const current: Check = !slug
    ? { phase: "idle" }
    : !validFormat
      ? { phase: "done", slug, status: localStatus, suggestions: [] }
      : check.phase === "done" && check.slug === slug
        ? check
        : check.phase === "error"
          ? check
          : { phase: "checking", slug };

  const taken = current.phase === "done" && current.status !== "livre";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    if (!slug) {
      router.push(appHref("/cadastro"));
      return;
    }
    if (!validFormat || taken) {
      inputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/slug/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          ...(referralSlug ? { ref: referralSlug } : {}),
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        status?: SlugStatus;
        slug?: string;
        suggestions?: string[];
        error?: string;
      } | null;

      if (!res.ok || !data?.ok) {
        if (data?.status && data.status !== "livre") {
          setCheck({
            phase: "done",
            slug: data.slug ?? slug,
            status: data.status,
            suggestions: data.suggestions ?? [],
          });
        } else {
          setSubmitError(
            data?.error ?? "Não foi possível reservar esse endereço agora.",
          );
        }
        setSubmitting(false);
        return;
      }

      trackGaEvent("endereco_reservado", {
        origem: "landing",
        com_indicacao: referralSlug ? "sim" : "nao",
        hero_variant: source,
      });
      router.push(appHref("/onboarding/2"));
    } catch {
      setSubmitError("Sem conexão no momento. Tente de novo em instantes.");
      setSubmitting(false);
    }
  }

  let message: React.ReactNode = "Grátis e sem cartão de crédito.";
  let messageTone = "text-ink-muted";
  if (submitError) {
    message = (
      <>
        <span>{submitError}</span>{" "}
        <Link
          href={appHref("/cadastro")}
          className="font-semibold text-ink underline underline-offset-2"
        >
          Continuar para o cadastro
        </Link>
      </>
    );
    messageTone = "text-negative";
  } else if (current.phase === "checking") {
    message = (
      <>
        <Spinner className="size-3.5" /> Conferindo linkmural.com/{current.slug}
      </>
    );
  } else if (current.phase === "error") {
    message = "Não deu para conferir agora. Você ainda pode continuar.";
  } else if (current.phase === "done" && current.status === "livre") {
    message = (
      <>
        <Icon name="check" size={16} className="text-positive" />
        <span>
          <strong className="font-semibold text-ink">
            linkmural.com/{current.slug}
          </strong>{" "}
          está livre. Reserva grátis por 30 min.
        </span>
      </>
    );
    messageTone = "text-ink";
  } else if (current.phase === "done") {
    message = STATUS_TEXT[current.status as Exclude<SlugStatus, "livre">];
    messageTone = "text-negative";
  } else if (strippedHint) {
    message = "Use apenas letras minúsculas, números e hífen (até 30 caracteres).";
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={cx("flex w-full max-w-xl flex-col gap-3", className)}
    >
      <div
        className={cx(
          "flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-1 sm:rounded-pill sm:border sm:bg-surface sm:p-1.5",
          "transition-[border-color,box-shadow] duration-(--duration-base) ease-out",
          "sm:focus-within:border-ink sm:focus-within:shadow-[0_0_0_3px_var(--accent-soft)]",
          taken ? "sm:border-negative" : "sm:border-line-strong",
        )}
      >
        <label
          className={cx(
            "flex min-h-13 flex-1 cursor-text items-center rounded-pill border bg-surface pr-2 pl-5 text-body-lg sm:min-h-12 sm:border-0 sm:bg-transparent sm:pr-1 sm:pl-4",
            "transition-[border-color,box-shadow] duration-(--duration-base) ease-out",
            "focus-within:border-ink focus-within:shadow-[0_0_0_3px_var(--accent-soft)] sm:focus-within:shadow-none",
            taken ? "border-negative" : "border-line-strong",
            tone === "butter" && "shadow-sm sm:shadow-none",
          )}
        >
          <span className="shrink-0 text-ink-muted select-none">
            linkmural.com/
          </span>
          <input
            ref={inputRef}
            type="text"
            name="slug"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={value}
            onChange={(e) => {
              const raw = e.target.value;
              const next = normalizeSlugInput(raw);
              setStrippedHint(next !== raw.toLowerCase());
              setValue(next);
              setSubmitError(null);
            }}
            placeholder="seunegocio"
            aria-label="Endereço da sua página"
            aria-describedby={statusId}
            aria-invalid={taken || Boolean(submitError) || undefined}
            className="w-full min-w-0 bg-transparent font-medium text-ink placeholder:text-ink-muted focus:outline-none"
          />
          {value.length > 0 && (
            <button
              type="button"
              aria-label="Limpar endereço"
              onClick={() => {
                setValue("");
                setStrippedHint(false);
                setSubmitError(null);
                setCheck({ phase: "idle" });
                inputRef.current?.focus();
              }}
              className="inline-grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-ink-muted transition-colors duration-(--duration-fast) ease-out hover:bg-hover hover:text-ink"
            >
              <Icon name="close" size={16} />
            </button>
          )}
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-13 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-pill bg-action px-6 text-body-lg font-semibold text-on-action transition-[background-color,transform] duration-(--duration-fast) ease-out hover:bg-action-strong active:scale-[0.98] disabled:cursor-wait disabled:opacity-70 sm:min-h-12"
        >
          {submitting ? <Spinner /> : null}
          {taken
            ? "Escolha outro nome"
            : slug
              ? "Reservar endereço"
              : "Criar página grátis"}
          {!submitting && !taken && <Icon name="arrow" size={18} />}
        </button>
      </div>

      <p
        id={statusId}
        aria-live="polite"
        className={cx(
          "flex min-h-5 items-center justify-center gap-1.5 text-small",
          align === "start" && "sm:justify-start sm:pl-5",
          messageTone,
        )}
      >
        {message}
      </p>

      {current.phase === "done" && current.suggestions.length > 0 && (
        <div
          className={cx(
            "flex flex-wrap items-center justify-center gap-2",
            align === "start" && "sm:justify-start sm:pl-4",
          )}
        >
          <span className="text-small text-ink-muted">Livres:</span>
          {current.suggestions.slice(0, 3).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setValue(s);
                setStrippedHint(false);
                setSubmitError(null);
                setCheck({
                  phase: "done",
                  slug: s,
                  status: "livre",
                  suggestions: [],
                });
              }}
              className="min-h-11 cursor-pointer rounded-pill border border-line-strong bg-surface px-4 text-small font-medium text-ink transition-[border-color] duration-(--duration-fast) ease-out hover:border-ink"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </form>
  );
}
