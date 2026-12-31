"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { H2 } from "@/components/site/blocks";
import { Icon, buttonClasses, cx } from "@/components/ui";
import { appHref } from "@/lib/redirect";

const STEPS = [
  {
    title: "Escolha o endereço",
    text: "Digite o nome do seu negócio e reserve linkmural.com/seunegocio.",
  },
  {
    title: "Adicione seus links",
    text: "WhatsApp, agenda, cardápio, Pix e redes. O mais importante vai para o topo.",
  },
  {
    title: "Compartilhe",
    text: "Coloque na bio do Instagram e no TikTok, ou imprima o QR Code.",
  },
] as const;

const DEMO_SLUGS = ["padariadoze", "clinicaaurora", "studioforca"] as const;

/** Step 1: live URL typing + availability confirmation pill on butter. */
function AddressStepVisual({ running }: { running: boolean }) {
  const [slugIndex, setSlugIndex] = useState(0);
  const [typedCount, setTypedCount] = useState<number>(DEMO_SLUGS[0].length);
  const [phase, setPhase] = useState<"confirmed" | "typing" | "clearing">(
    "confirmed",
  );

  useEffect(() => {
    if (!running) return;

    const currentSlug = DEMO_SLUGS[slugIndex];
    let timeoutId: number;

    if (phase === "confirmed") {
      timeoutId = window.setTimeout(() => {
        setPhase("clearing");
      }, 2400);
    } else if (phase === "clearing") {
      if (typedCount > 0) {
        timeoutId = window.setTimeout(() => {
          setTypedCount((c) => c - 1);
        }, 42);
      } else {
        timeoutId = window.setTimeout(() => {
          setSlugIndex((i) => (i + 1) % DEMO_SLUGS.length);
          setPhase("typing");
        }, 240);
      }
    } else {
      if (typedCount < currentSlug.length) {
        timeoutId = window.setTimeout(() => {
          setTypedCount((c) => c + 1);
        }, 85);
      } else {
        timeoutId = window.setTimeout(() => {
          setPhase("confirmed");
        }, 220);
      }
    }

    return () => window.clearTimeout(timeoutId);
  }, [running, slugIndex, typedCount, phase]);

  const currentSlug = DEMO_SLUGS[slugIndex];
  const visibleSlug = running ? currentSlug.slice(0, typedCount) : DEMO_SLUGS[0];
  const isConfirmed = !running || phase === "confirmed";

  return (
    <div className="relative flex w-full max-w-[264px] flex-col items-center gap-2.5">
      <div
        className={cx(
          "flex min-h-12 w-full items-center gap-2 rounded-pill border bg-surface px-4 text-small font-medium shadow-sm",
          "transition-[border-color,box-shadow] duration-(--duration-base) ease-out",
          isConfirmed
            ? "border-positive/40 shadow-[0_6px_18px_rgba(23,23,26,0.06)]"
            : "border-ink shadow-[0_0_0_3px_var(--accent-soft)]",
        )}
      >
        <span className="flex min-w-0 flex-1 items-center">
          <span className="shrink-0 text-ink-muted">linkmural.com/</span>
          <span className="truncate text-ink">{visibleSlug}</span>
          {!isConfirmed && (
            <span
              className="step-caret ml-px inline-block h-3.5 w-[2px] shrink-0 rounded-pill bg-action"
              aria-hidden="true"
            />
          )}
        </span>

        <span className="relative grid size-6 shrink-0 place-items-center">
          {running && isConfirmed && (
            <span
              key={`ring-${slugIndex}`}
              className="step-check-ring absolute inset-0 rounded-full bg-positive/25"
            />
          )}
          <span
            key={isConfirmed ? `ok-${slugIndex}` : "pending"}
            className={cx(
              "relative grid size-5 place-items-center rounded-full",
              "transition-[opacity,transform,background-color] duration-(--duration-base) ease-out",
              isConfirmed
                ? "step-check-pop scale-100 bg-positive-soft text-positive opacity-100"
                : "scale-75 bg-transparent text-transparent opacity-0",
            )}
          >
            <Icon name="check" size={13} strokeWidth={2.6} />
          </span>
        </span>
      </div>

      <span
        className={cx(
          "flex items-center gap-1.5 text-caption font-medium text-positive",
          "transition-[opacity,transform] duration-(--duration-base) ease-out",
          isConfirmed
            ? "translate-y-0 opacity-100"
            : "translate-y-1 opacity-0",
        )}
      >
        <span className="size-1.5 rounded-full bg-positive" />
        Endereço disponível
      </span>
    </div>
  );
}

/** Step 2: link bars cascade in and the primary link glides to the top slot. */
function LinksStepVisual({ running }: { running: boolean }) {
  return (
    <div className="relative w-full max-w-[228px] rounded-[18px] border border-line bg-surface p-3.5 shadow-sm">
      <div className="relative h-[82px] w-full">
        {/* Top slot at rest: primary link (accent) glides up from slot 2 to slot 0 */}
        <div
          className={cx(
            "absolute inset-x-0 top-0 z-10 flex h-[22px] items-center gap-2 rounded-pill bg-accent px-2.5 shadow-sm",
            running && "step-link-promote",
          )}
        >
          <span className="size-2.5 shrink-0 rounded-full bg-surface/90" />
          <span className="h-1.5 w-20 rounded-pill bg-surface/90" />
          <span className="ml-auto h-1.5 w-3 rounded-pill bg-surface/65" />
        </div>

        {/* Middle slot at rest: lilac link shifts cleanly from slot 0 to slot 1 */}
        <div
          className={cx(
            "absolute top-[30px] left-0 flex h-[22px] w-[82%] items-center gap-2 rounded-pill bg-lilac px-2.5",
            running && "step-link-shift-mid",
          )}
        >
          <span className="size-2.5 shrink-0 rounded-full bg-surface/85" />
          <span className="h-1.5 w-16 rounded-pill bg-surface/85" />
        </div>

        {/* Bottom slot at rest: peach link shifts cleanly from slot 1 to slot 2 */}
        <div
          className={cx(
            "absolute top-[60px] left-0 flex h-[22px] w-[62%] items-center gap-2 rounded-pill bg-peach px-2.5",
            running && "step-link-shift-bot",
          )}
        >
          <span className="size-2.5 shrink-0 rounded-full bg-surface/85" />
          <span className="h-1.5 w-11 rounded-pill bg-surface/85" />
        </div>
      </div>
    </div>
  );
}

/** Step 3: QR code with viewfinder scan sweep + share button pulse ripple. */
function ShareStepVisual({ running }: { running: boolean }) {
  return (
    <div className="flex items-center gap-5">
      <div className="relative grid size-22 place-items-center overflow-hidden rounded-[18px] border border-line bg-surface shadow-sm">
        {/* Viewfinder corner brackets */}
        <span className="pointer-events-none absolute top-2 left-2 size-2.5 rounded-tl-[4px] border-t-2 border-l-2 border-action/55" />
        <span className="pointer-events-none absolute top-2 right-2 size-2.5 rounded-tr-[4px] border-t-2 border-r-2 border-action/55" />
        <span className="pointer-events-none absolute bottom-2 left-2 size-2.5 rounded-bl-[4px] border-b-2 border-l-2 border-action/55" />
        <span className="pointer-events-none absolute right-2 bottom-2 size-2.5 rounded-br-[4px] border-r-2 border-b-2 border-action/55" />

        <Icon
          name="qr"
          size={44}
          className={cx("text-ink", running && "step-qr-focus")}
        />

        {/* Soft scanning laser sweeping across the QR tile */}
        <span
          className={cx(
            "pointer-events-none absolute inset-x-2.5 top-2.5 h-4 opacity-0",
            running && "step-qr-scan",
          )}
        >
          <span className="block h-[2px] w-full rounded-pill bg-action shadow-[0_0_8px_var(--accent)]" />
          <span className="block h-3.5 w-full bg-linear-to-b from-accent/30 to-transparent" />
        </span>
      </div>

      <div className="relative grid size-13 place-items-center">
        {running && (
          <>
            <span className="step-share-ripple pointer-events-none absolute inset-0 rounded-full border-2 border-action/45" />
            <span className="step-share-ripple-delayed pointer-events-none absolute inset-0 rounded-full border border-lilac" />
          </>
        )}
        <span
          className={cx(
            "relative grid size-13 place-items-center rounded-full border border-line bg-surface text-ink shadow-sm",
            running && "step-share-btn",
          )}
        >
          <Icon name="share" size={22} />
        </span>

        {/* Small floating confirmation badge on share beat */}
        <span
          className={cx(
            "pointer-events-none absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-action text-on-action shadow-sm opacity-0",
            running && "step-share-spark",
          )}
        >
          <Icon name="check" size={13} strokeWidth={2.6} />
        </span>
      </div>
    </div>
  );
}

function subscribeReducedMotion(onStoreChange: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

/**
 * Three-step showcase placed directly below the home hero.
 * Plays calm, compositor-friendly micro-demos while visible in the viewport,
 * honors prefers-reduced-motion, and exposes a pause/play control (WCAG 2.2.2).
 */
export function StepsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(true);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const [userPaused, setUserPaused] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.15 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const running = inView && !reducedMotion && !userPaused;

  return (
    <section ref={sectionRef} className="bg-paper">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-20 sm:px-8 sm:py-28">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <h2 className={`${H2} max-w-xl`}>
            Sua página no ar em menos de 3 minutos
          </h2>
          <Link
            href={appHref("/cadastro")}
            className={buttonClasses({ variant: "primary", size: "lg" })}
          >
            Começar agora
            <Icon name="arrow" size={18} />
          </Link>
        </div>

        <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className="group flex flex-col gap-6 rounded-[28px] border border-line bg-surface p-6 transition-[border-color,box-shadow,transform] duration-(--duration-base) ease-out hover:-translate-y-0.5 hover:border-line-strong/40 hover:shadow-sm sm:p-7"
            >
              <div
                aria-hidden="true"
                className={cx(
                  "grid h-44 place-items-center overflow-hidden rounded-[20px] px-5",
                  ["bg-butter", "bg-accent-soft", "bg-lilac-soft"][i],
                )}
              >
                {i === 0 && <AddressStepVisual running={running} />}
                {i === 1 && <LinksStepVisual running={running} />}
                {i === 2 && <ShareStepVisual running={running} />}
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="flex items-center gap-3 text-body-lg font-semibold text-ink">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-small font-semibold text-paper tabular-nums">
                    {i + 1}
                  </span>
                  {step.title}
                </h3>
                <p className="text-body-lg text-ink-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        {!reducedMotion && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-pill px-3 text-small font-medium text-ink-muted transition-[color,background-color] duration-(--duration-fast) ease-out hover:bg-hover hover:text-ink"
            >
              <span
                aria-hidden="true"
                className="grid size-4 place-items-center"
              >
                {userPaused ? (
                  <svg viewBox="0 0 16 16" className="size-3.5 fill-current">
                    <path d="M4.5 3.25a.75.75 0 0 1 1.13-.65l7 4.25a.75.75 0 0 1 0 1.3l-7 4.25A.75.75 0 0 1 4.5 11.75v-8.5Z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 16 16" className="size-3.5 fill-current">
                    <rect x="3.5" y="3" width="3" height="10" rx="1" />
                    <rect x="9.5" y="3" width="3" height="10" rx="1" />
                  </svg>
                )}
              </span>
              {userPaused ? "Reproduzir animações" : "Pausar animações"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
