"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import {
  signInWithEmail,
  verifyEmailOtp,
  type VerifyOtpState,
} from "@/app/(site)/entrar/actions";
import { Button, Icon, Input } from "@/components/ui";

function VerifyCodeButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      size="lg"
      radius="md"
      className="w-full"
      disabled={disabled || pending}
      loading={pending}
    >
      {pending ? "Verificando…" : "Entrar com código"}
    </Button>
  );
}

const initialOtpState: VerifyOtpState = { status: "idle" };
const RESEND_COOLDOWN_SECONDS = 60;

export function EmailSentCard({
  email,
  next,
  description,
  onChangeEmail,
  bordered = false,
  hideHeader = false,
}: {
  email: string;
  next: string;
  description: string;
  onChangeEmail: () => void;
  bordered?: boolean;
  hideHeader?: boolean;
}) {
  const [otpState, otpAction] = useActionState(verifyEmailOtp, initialOtpState);
  const [token, setToken] = useState("");
  const [hideOtpError, setHideOtpError] = useState(false);
  const [resending, startResend] = useTransition();
  const [cooldown, setCooldown] = useState(0);
  const [resendFeedback, setResendFeedback] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const digits = token.replace(/\D/g, "").slice(0, 8);
  const otpError =
    !hideOtpError && otpState.status === "error" ? otpState.message : undefined;

  function handleResend() {
    if (resending || cooldown > 0) return;
    setResendFeedback(null);
    const fd = new FormData();
    fd.set("email", email);
    fd.set("next", next);

    startResend(async () => {
      try {
        const res = await signInWithEmail({ status: "idle" }, fd);
        if (res.status === "sent") {
          setToken("");
          setHideOtpError(true);
          setCooldown(RESEND_COOLDOWN_SECONDS);
          setResendFeedback({
            tone: "ok",
            text: "Novo link e código enviados. Use sempre o e-mail mais recente.",
          });
        } else if (res.status === "error") {
          setResendFeedback({ tone: "error", text: res.message });
        }
      } catch {
        setResendFeedback({
          tone: "error",
          text: "Não conseguimos reenviar agora. Tente de novo em instantes.",
        });
      }
    });
  }

  return (
    <div
      className={
        bordered
          ? "flex flex-col items-center gap-5 rounded-[12px] border border-line bg-surface p-6 text-center"
          : "flex flex-col items-center gap-5 text-center"
      }
    >
      <span className="grid size-14 place-items-center rounded-full bg-accent-soft text-ink">
        <Icon name="mail" size={26} />
      </span>

      {!hideHeader && (
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-title font-semibold tracking-[-0.02em]">
            Confira seu e-mail
          </h2>
          <p className="text-body text-ink-muted">
            Enviamos um link e um código para{" "}
            <strong className="text-ink">{email}</strong>. {description}
          </p>
        </div>
      )}

      <form
        action={(fd) => {
          setHideOtpError(false);
          setResendFeedback(null);
          otpAction(fd);
        }}
        className="flex w-full flex-col gap-3 text-left"
        noValidate
      >
        <input type="hidden" name="email" value={email} />
        <input type="hidden" name="next" value={next} />

        <Input
          label="Código de acesso"
          name="token"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={8}
          placeholder="00000000"
          value={digits}
          onChange={(e) => {
            setToken(e.target.value);
            if (!hideOtpError) setHideOtpError(true);
          }}
          className="text-center"
          inputClassName="text-center text-title font-semibold tracking-[0.08em]"
          error={otpError}
        />

        <VerifyCodeButton disabled={digits.length < 6} />
      </form>

      {resendFeedback && (
        <p
          role="status"
          className={`flex items-center justify-center gap-1.5 text-small ${
            resendFeedback.tone === "ok" ? "text-positive" : "text-negative"
          }`}
        >
          <Icon
            name={resendFeedback.tone === "ok" ? "check" : "warning"}
            size={15}
            className="shrink-0"
          />
          <span>{resendFeedback.text}</span>
        </p>
      )}

      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-small">
        <button
          type="button"
          disabled={resending || cooldown > 0}
          onClick={handleResend}
          className="cursor-pointer font-semibold text-accent-text underline-offset-4 transition-colors hover:underline disabled:cursor-not-allowed disabled:text-ink-muted disabled:no-underline"
        >
          {resending
            ? "Reenviando…"
            : cooldown > 0
              ? `Reenviar em ${cooldown}s`
              : "Pedir novo link"}
        </button>

        <span aria-hidden="true" className="text-line-strong">
          ·
        </span>

        <button
          type="button"
          onClick={onChangeEmail}
          className="cursor-pointer font-medium text-ink-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
        >
          Usar outro e-mail
        </button>
      </div>
    </div>
  );
}
