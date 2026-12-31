"use client";

/*
 * The only client JavaScript on the public page (docs/HANDOFF.md §7.1):
 * visit beacon, live open status, share, QR, Pix copy and report.
 * No UI libraries; dialogs use the native <dialog>.
 */

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { openStatus, type OpenStatus } from "@/lib/hours";

function beacon(body: Record<string, unknown>) {
  const blob = new Blob([JSON.stringify(body)], { type: "application/json" });
  if (!navigator.sendBeacon?.("/api/v", blob)) {
    void fetch("/api/v", { method: "POST", body: blob, keepalive: true }).catch(
      () => {},
    );
  }
}

/** Counts one visit per browser session; no cookies, no personal data. */
export function VisitBeacon({ pageId }: { pageId: string }) {
  useEffect(() => {
    const key = `lm:v:${pageId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // Storage blocked: still count, at most once per page load.
    }
    const utm = new URLSearchParams(window.location.search).get("utm_source");
    beacon({ pageId, event: "view", ref: document.referrer || null, utm });
  }, [pageId]);

  // Social profiles are not links of the page: count the click here. Links
  // are counted by /l/[linkId].
  useEffect(() => {
    function handleClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("a[data-lm-social]")) {
        beacon({ pageId, event: "click" });
      }
    }
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [pageId]);

  return null;
}

/** Re-computes "Aberto agora" in the browser, since the HTML may be cached. */
export function StatusPill({
  hours,
  initial,
  className,
}: {
  hours: unknown;
  initial: OpenStatus;
  className?: string;
}) {
  const [status, setStatus] = useState(initial);
  useEffect(() => {
    const update = () => setStatus(openStatus(hours) ?? initial);
    update();
    const timer = setInterval(update, 60_000);
    return () => clearInterval(timer);
  }, [hours, initial]);

  return (
    <span className={className}>
      <span
        aria-hidden
        className="size-2 shrink-0 rounded-full"
        style={{
          background: status.open ? "#22C55E" : "currentColor",
          opacity: status.open ? 1 : 0.5,
        }}
      />
      {status.label}
    </span>
  );
}

function useDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  return {
    ref,
    open: () => ref.current?.showModal(),
    close: () => ref.current?.close(),
  };
}

function Sheet({
  dialogRef,
  title,
  onClose,
  children,
}: {
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-0 mt-auto w-full max-w-none bg-transparent p-0 text-(--ink) backdrop:bg-black/50 open:animate-rise sm:m-auto sm:max-w-[380px]"
    >
      <div className="flex flex-col gap-4 rounded-t-[24px] bg-(--surface) p-6 pb-[calc(24px+env(safe-area-inset-bottom))] sm:rounded-[28px] sm:pb-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="m-0 text-[18px] font-bold">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="grid size-11 cursor-pointer place-items-center rounded-full bg-(--soft)"
          >
            <Icon name="close" size={18} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

/**
 * Copies text without the prompt dialog (blocked in some in-app browsers):
 * Clipboard API first, then the older execCommand path.
 */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

/** Text the person can select and copy by hand when copying is blocked. */
function ManualCopy({ value, hint }: { value: string; hint: string }) {
  return (
    <span className="flex flex-col gap-1 text-left">
      <span className="text-[13px] opacity-80">{hint}</span>
      <code className="rounded-lg bg-(--soft) px-3 py-2 text-[14px] break-all text-(--ink) select-all">
        {value}
      </code>
    </span>
  );
}

/** One round button of the share sheet, with its label below. */
const shareItem =
  "flex w-[72px] shrink-0 cursor-pointer flex-col items-center gap-1.5 border-0 bg-transparent p-0 text-[12px] font-medium text-(--ink) no-underline";
const shareDot =
  "grid size-12 place-items-center rounded-full bg-(--soft) text-(--ink)";
const sheetRow =
  "flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-2xl border border-(--line) bg-transparent px-4 text-left text-[15px] font-semibold text-(--ink) no-underline";

/**
 * Share button of the page. Its sheet holds everything about passing the page
 * on: copy, social networks, QR code and "Salvar contato".
 */
export function ShareSheet({
  slug,
  pageId,
  url,
  title,
  contactHref,
  icons,
  track,
  className,
}: {
  slug: string;
  pageId: string;
  url: string;
  title: string;
  /** vCard address; null hides "Salvar contato". */
  contactHref: string | null;
  /** Brand logos, drawn on the server to keep them out of this bundle. */
  icons: { whatsapp: ReactNode; facebook: ReactNode; x: ReactNode };
  /** False in previews: nothing is counted. */
  track: boolean;
  className?: string;
}) {
  const dialog = useDialog();
  const [copy, setCopy] = useState<"idle" | "copied" | "manual">("idle");
  const [canShare, setCanShare] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const text = encodeURIComponent(`${title}: ${url}`);
  const link = encodeURIComponent(url);
  const networks = [
    {
      key: "whatsapp" as const,
      label: "WhatsApp",
      href: `https://wa.me/?text=${text}`,
    },
    {
      key: "facebook" as const,
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${link}`,
    },
    {
      key: "x" as const,
      label: "X",
      href: `https://x.com/intent/tweet?text=${encodeURIComponent(title)}&url=${link}`,
    },
  ];

  return (
    <>
      <button
        type="button"
        aria-label="Compartilhar página"
        aria-haspopup="dialog"
        className={className}
        onClick={() => {
          setCanShare(typeof navigator.share === "function");
          dialog.open();
        }}
      >
        <Icon name="share" size={20} />
      </button>
      <Sheet dialogRef={dialog.ref} title="Compartilhar" onClose={dialog.close}>
        <div className="flex flex-col gap-0.5 rounded-2xl bg-(--soft) px-4 py-3 text-center">
          <span className="text-[17px] font-bold">{title}</span>
          <span className="text-[13px] break-all opacity-80">
            {url.replace(/^https?:\/\//, "")}
          </span>
        </div>

        <div className="-mx-2 flex flex-wrap justify-center gap-y-3">
          <button
            type="button"
            className={shareItem}
            onClick={async () => {
              if (await copyText(url)) {
                setCopy("copied");
                setTimeout(() => setCopy("idle"), 2000);
              } else {
                setCopy("manual");
              }
            }}
          >
            <span className={shareDot}>
              <Icon name={copy === "copied" ? "check" : "link"} size={20} />
            </span>
            <span aria-live="polite">
              {copy === "copied" ? "Copiado!" : "Copiar link"}
            </span>
          </button>
          {networks.map((n) => (
            <a
              key={n.key}
              href={n.href}
              target="_blank"
              rel="noopener noreferrer"
              className={shareItem}
            >
              <span className={shareDot}>{icons[n.key]}</span>
              {n.label}
            </a>
          ))}
          {canShare && (
            <button
              type="button"
              className={shareItem}
              onClick={async () => {
                try {
                  await navigator.share({ title, url });
                } catch {
                  // Closed by the person, or refused by the browser.
                }
              }}
            >
              <span className={shareDot}>
                <Icon name="share" size={20} />
              </span>
              Mais
            </button>
          )}
        </div>
        {copy === "manual" && (
          <ManualCopy value={url} hint="Toque e segure o link para copiar:" />
        )}

        <div className="flex flex-col gap-2">
          {contactHref && (
            <a href={contactHref} className={sheetRow}>
              <Icon name="contact" size={20} />
              Salvar contato
            </a>
          )}
          <button
            type="button"
            aria-expanded={qrOpen}
            className={sheetRow}
            onClick={() => {
              if (!qrOpen && track) beacon({ pageId, event: "qr" });
              setQrOpen(!qrOpen);
            }}
          >
            <Icon name="qr" size={20} />
            {qrOpen ? "Esconder QR Code" : "Mostrar QR Code"}
          </button>
        </div>

        {qrOpen && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- generated on demand */}
            <img
              src={`/${slug}/qr?format=svg`}
              alt={`QR Code para ${url}`}
              width={200}
              height={200}
              decoding="async"
              className="mx-auto size-50 rounded-2xl bg-white p-3"
            />
            <div className="grid grid-cols-2 gap-2">
              {(["png", "svg"] as const).map((format) => (
                <a
                  key={format}
                  href={`/${slug}/qr?format=${format}&download=1`}
                  className="flex h-12 items-center justify-center rounded-full border border-(--line) font-semibold text-(--ink) no-underline"
                >
                  Baixar {format.toUpperCase()}
                </a>
              ))}
            </div>
          </>
        )}
      </Sheet>
    </>
  );
}

// Loaded only when the invitation opens, so visitors do not pay for it.
const SlugReserveForm = dynamic(() =>
  import("@/components/home/SlugReserveForm").then((m) => m.SlugReserveForm),
);

/** Linkmural mark on Free pages. Opens an invitation to create a page. */
export function BrandInvite({
  slug,
  className,
}: {
  slug: string;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label="Feito com linkmural. Criar minha página"
        aria-haspopup="dialog"
        className={className}
        onClick={() => {
          setOpen(true);
          ref.current?.showModal();
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG */}
        <img
          src="/brand/linkmural-simbolo.svg"
          alt=""
          width={26}
          height={26}
          decoding="async"
        />
      </button>
      <dialog
        ref={ref}
        aria-label="Crie sua página no linkmural"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close();
        }}
        className="brand-colors m-0 mt-auto w-full max-w-none bg-transparent p-0 text-ink backdrop:bg-black/50 open:animate-rise sm:m-auto sm:max-w-[440px]"
      >
        <div className="flex flex-col gap-4 rounded-t-[24px] bg-surface p-6 pb-[calc(24px+env(safe-area-inset-bottom))] sm:rounded-[24px] sm:pb-6">
          <div className="flex items-center justify-between">
            {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG */}
            <img
              src="/brand/linkmural-simbolo.svg"
              alt=""
              width={44}
              height={44}
              loading="lazy"
            />
            <button
              type="button"
              onClick={() => ref.current?.close()}
              aria-label="Fechar"
              className="grid size-11 cursor-pointer place-items-center rounded-full border-0 bg-hover text-ink"
            >
              <Icon name="close" size={18} />
            </button>
          </div>
          <div className="flex flex-col gap-1.5">
            <h2 className="m-0 font-display text-[28px] leading-[1.1] font-semibold tracking-[-0.03em]">
              Todos os seus links. Num mural só.
            </h2>
            <p className="m-0 text-[15px] leading-normal text-ink-muted">
              Crie a sua página grátis, com WhatsApp, Pix e QR Code.
            </p>
          </div>
          <div className="min-h-[136px]">
            {open && (
              <SlugReserveForm referralSlug={slug} source="pagina_publica" />
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}

/** Copies a Pix key and counts it as a click on that link. */
export function PixCopyButton({
  pixKey,
  linkId,
  pageId,
  wrapperClassName,
  className,
  children,
}: {
  pixKey: string;
  linkId: string;
  pageId: string;
  wrapperClassName?: string;
  className?: string;
  children: ReactNode;
}) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  return (
    <span className={`flex flex-col gap-2 ${wrapperClassName ?? ""}`}>
      <button
        type="button"
        className={className}
        aria-live="polite"
        onClick={async () => {
          beacon({ pageId, event: "click", linkId });
          if (await copyText(pixKey)) {
            setState("copied");
            setTimeout(() => setState("idle"), 2500);
          } else {
            setState("manual");
          }
        }}
      >
        {children}
        <span className="shrink-0 rounded-full bg-(--card-icon-bg) px-3 py-1.5 text-[13px] font-semibold">
          {state === "copied" ? "Copiado!" : "Copiar"}
        </span>
      </button>
      {state === "manual" && (
        <ManualCopy
          value={pixKey}
          hint="Toque e segure a chave Pix para copiar:"
        />
      )}
    </span>
  );
}

/** Interactive photo carousel for the Pro gallery block. */
export function GalleryCarousel({
  images,
  title,
  subtitle,
  pageId,
  linkId,
  className = "",
}: {
  images: { url: string; caption?: string }[];
  title: string;
  subtitle?: string | null;
  pageId: string;
  linkId: string;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const trackedRef = useRef(false);
  const safeImages = images.length > 0 ? images : [];
  const current = safeImages[index] ?? safeImages[0];

  function recordInteraction() {
    if (trackedRef.current) return;
    trackedRef.current = true;
    beacon({ pageId, event: "click", linkId });
  }

  function goTo(nextIdx: number) {
    if (safeImages.length === 0) return;
    recordInteraction();
    setIndex((nextIdx + safeImages.length) % safeImages.length);
  }

  return (
    <div className={className}>
      <div className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-2">
        <div className="min-w-0 flex-1">
          <p className="m-0 truncate text-(length:--card-title) leading-tight font-semibold">
            {title}
          </p>
          {subtitle && (
            <p className="m-0 truncate text-(length:--card-sub) text-(--card-muted)">
              {subtitle}
            </p>
          )}
        </div>
        {safeImages.length > 1 && (
          <span className="shrink-0 rounded-full bg-(--soft) px-2.5 py-0.5 text-[11px] font-semibold">
            {index + 1}/{safeImages.length}
          </span>
        )}
      </div>

      {current ? (
        <div className="relative mx-3 mb-3 overflow-hidden rounded-[calc(var(--r)-4px)] bg-(--soft)">
          <div className="relative aspect-[16/10] w-full">
            {/* eslint-disable-next-line @next/next/no-img-element -- dynamic gallery photos */}
            <img
              src={current.url}
              alt={current.caption || `${title} — foto ${index + 1}`}
              loading="lazy"
              decoding="async"
              className="size-full object-cover transition-opacity duration-200"
            />
            {current.caption && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-3.5 pt-6 pb-2.5 text-[12px] font-medium text-white">
                {current.caption}
              </div>
            )}
          </div>

          {safeImages.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Foto anterior"
                onClick={() => goTo(index - 1)}
                className="absolute top-1/2 left-2.5 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-0 bg-black/55 text-white backdrop-blur-xs transition-transform active:scale-95 sm:size-9"
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Próxima foto"
                onClick={() => goTo(index + 1)}
                className="absolute top-1/2 right-2.5 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-0 bg-black/55 text-white backdrop-blur-xs transition-transform active:scale-95 sm:size-9"
              >
                ›
              </button>
              <div className="absolute inset-x-0 bottom-1 flex justify-center gap-0.5">
                {safeImages.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Ver foto ${i + 1}`}
                    onClick={() => goTo(i)}
                    className="flex min-h-6 min-w-6 cursor-pointer items-center justify-center border-0 bg-transparent p-1"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all ${
                        i === index ? "w-4 bg-white" : "w-1.5 bg-white/55"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="mx-3 mb-3 grid h-36 place-items-center rounded-lg bg-(--soft) text-[13px] text-(--card-muted)">
          Galeria sem fotos
        </div>
      )}
    </div>
  );
}

const REASONS = [
  { value: "golpe", label: "Golpe ou fraude" },
  { value: "spam", label: "Spam" },
  { value: "conteudo_improprio", label: "Conteúdo impróprio" },
  { value: "marca", label: "Uso indevido de marca ou nome" },
  { value: "outro", label: "Outro motivo" },
];

/** Discreet report link in the footer. */
export function ReportButton({
  pageId,
  className,
}: {
  pageId: string;
  className?: string;
}) {
  const dialog = useDialog();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );

  return (
    <>
      <button type="button" className={className} onClick={() => dialog.open()}>
        Denunciar
      </button>
      <Sheet
        dialogRef={dialog.ref}
        title="Denunciar esta página"
        onClose={dialog.close}
      >
        {state === "sent" ? (
          <p className="m-0 text-[15px]">
            Obrigado. Nossa equipe vai analisar a denúncia.
          </p>
        ) : (
          <form
            className="flex flex-col gap-3"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              setState("sending");
              const reason = String(form.get("reason") ?? "outro");
              const res = await fetch("/api/report", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  pageId,
                  reason,
                  details: form.get("details") || undefined,
                }),
              }).catch(() => null);
              setState(res?.ok ? "sent" : "error");
            }}
          >
            <fieldset className="m-0 flex flex-col border-0 p-0">
              <legend className="mb-1 text-[14px] opacity-80">
                O que há de errado?
              </legend>
              {REASONS.map((r, i) => (
                <label
                  key={r.value}
                  className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]"
                >
                  <input
                    type="radio"
                    name="reason"
                    value={r.value}
                    required
                    defaultChecked={i === 0}
                    className="size-5 accent-(--accent)"
                  />
                  {r.label}
                </label>
              ))}
            </fieldset>
            <label className="flex flex-col gap-1.5 text-[14px]">
              Detalhes (opcional)
              <textarea
                name="details"
                maxLength={1000}
                rows={3}
                className="rounded-xl border border-(--line) bg-(--bg) p-3 text-[15px] text-(--ink)"
              />
            </label>
            {state === "error" && (
              <p role="alert" className="m-0 text-[14px]">
                Não deu para enviar agora. Tente de novo em instantes.
              </p>
            )}
            <button
              type="submit"
              disabled={state === "sending"}
              className="h-12 cursor-pointer rounded-full bg-(--ink) font-semibold text-(--bg) disabled:opacity-60"
            >
              {state === "sending" ? "Enviando…" : "Enviar denúncia"}
            </button>
          </form>
        )}
      </Sheet>
    </>
  );
}
