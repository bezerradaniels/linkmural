"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Icon, cx } from "@/components/ui";
import type { IconName } from "@/components/ui/icons";

type SceneId = "page" | "clicks" | "share";

const SCENE_DURATION_MS = 4800;

const SCENES: {
  id: SceneId;
  label: string;
  backdrop: string;
}[] = [
  { id: "page", label: "Sua página", backdrop: "bg-accent-soft" },
  { id: "clicks", label: "Cliques", backdrop: "bg-butter" },
  { id: "share", label: "Compartilhar", backdrop: "bg-lilac-soft" },
];

const WEEK_BARS = [
  { day: "Seg", pct: 45 },
  { day: "Ter", pct: 54 },
  { day: "Qua", pct: 42 },
  { day: "Qui", pct: 64 },
  { day: "Sex", pct: 82 },
  { day: "Sáb", pct: 100, peak: true },
  { day: "Dom", pct: 61 },
] as const;

const TOP_LINKS: {
  label: string;
  clicks: number;
  pct: number;
  color: string;
}[] = [
  { label: "Agendar consulta", clicks: 412, pct: 100, color: "bg-action" },
  { label: "WhatsApp", clicks: 268, pct: 65, color: "bg-lilac" },
  { label: "Como chegar", clicks: 131, pct: 32, color: "bg-peach" },
];

const SHARE_CHANNELS: { icon: IconName; label: string; tint: string }[] = [
  { icon: "smartphone", label: "Bio do Instagram", tint: "bg-accent-soft" },
  { icon: "link", label: "Link no TikTok", tint: "bg-peach-soft" },
  { icon: "qr", label: "QR Code no balcão", tint: "bg-butter" },
];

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

/** Scene 1: published page, with a link dragged to another position. */
function PublishedPageScene({ running }: { running: boolean }) {
  return (
    <div
      className={cx(
        "flex h-full flex-col justify-between",
        running && "lp-stage-enter",
      )}
    >
      <div className="flex items-center gap-3 border-b border-line pb-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-small font-semibold text-ink">
          CA
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-body font-semibold text-ink">
            Clínica Aurora
          </p>
          <p className="truncate text-small text-ink-muted">
            linkmural.com/aurora
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-small font-medium text-positive">
          <span className="size-2 rounded-full bg-positive" />
          Aberto
        </span>
      </div>

      <div className="relative my-2.5 h-[124px] w-full">
        {/* This link is dragged from the bottom slot to the top one */}
        <div
          className={cx(
            "absolute inset-x-0 top-0 z-10 flex h-9 items-center gap-2.5 rounded-[12px] border border-line bg-surface px-3.5 text-ink",
            running && "lp-link-promote",
          )}
        >
          <Icon name="calendar" size={16} />
          <span className="flex-1 truncate text-small font-semibold">
            Agendar consulta
          </span>
          <span className="relative grid size-5 place-items-center">
            {running && (
              <span className="lp-tap-ripple pointer-events-none absolute inset-0 rounded-full bg-ink/25" />
            )}
            <Icon name="arrow" size={14} />
          </span>
        </div>

        {/* Middle link shifts cleanly down one slot */}
        <div
          className={cx(
            "absolute top-[44px] left-0 flex h-9 w-full items-center gap-2.5 rounded-[12px] border border-line bg-surface px-3.5 text-ink",
            running && "lp-link-shift-1",
          )}
        >
          <Icon name="chat" size={16} />
          <span className="truncate text-small font-semibold">
            Falar no WhatsApp
          </span>
        </div>

        {/* Bottom link shifts cleanly down one slot */}
        <div
          className={cx(
            "absolute top-[88px] left-0 flex h-9 w-full items-center gap-2.5 rounded-[12px] border border-line bg-surface px-3.5 text-ink",
            running && "lp-link-shift-2",
          )}
        >
          <Icon name="payment" size={16} />
          <span className="truncate text-small font-semibold">
            Pix e endereço
          </span>
        </div>
      </div>

      <p className="text-small text-ink-muted">
        Arraste para deixar os links na ordem que quiser.
      </p>
    </div>
  );
}

/** Scene 2: animated weekly clicks chart and top link breakdown. */
function ClicksAnalyticsScene({ running }: { running: boolean }) {
  return (
    <div
      className={cx(
        "flex h-full flex-col justify-between",
        running && "lp-stage-enter",
      )}
    >
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-small text-ink-muted">
            Cliques nos últimos 7 dias
          </p>
          <p className="font-display text-display-md font-bold text-ink tabular-nums">
            1.284
          </p>
        </div>
        <span className="text-small text-ink-muted">No Pro, por link</span>
      </div>

      <div
        className="my-2 grid h-[78px] grid-cols-7 items-end gap-2"
        aria-hidden="true"
      >
        {WEEK_BARS.map((bar, i) => (
          <div
            key={bar.day}
            className="flex h-full flex-col items-center justify-end gap-1.5"
          >
            <div className="flex w-full flex-1 items-end">
              <span
                style={{
                  height: `${bar.pct}%`,
                  animationDelay: running ? `${i * 55}ms` : undefined,
                }}
                className={cx(
                  "block w-full origin-bottom rounded-t-[6px] rounded-b-[3px]",
                  "peak" in bar && bar.peak ? "bg-action" : "bg-accent",
                  running && "lp-bar-grow",
                )}
              />
            </div>
            <span className="text-small text-ink-muted">{bar.day}</span>
          </div>
        ))}
      </div>

      <ul className="flex flex-col divide-y divide-line border-t border-line pt-1">
        {TOP_LINKS.map((item, i) => (
          <li
            key={item.label}
            className="flex items-center gap-3 py-1.5 text-small"
          >
            <span className="w-[122px] shrink-0 truncate font-medium text-ink">
              {item.label}
            </span>
            <span className="h-2 flex-1 overflow-hidden rounded-pill bg-paper">
              <span
                style={{
                  width: `${item.pct}%`,
                  animationDelay: running ? `${240 + i * 90}ms` : undefined,
                }}
                className={cx(
                  "block h-full origin-left rounded-pill",
                  item.color,
                  running && "lp-meter-fill",
                )}
              />
            </span>
            <span className="w-8 text-right font-semibold text-ink tabular-nums">
              {item.clicks}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Scene 3: animated shareable link, scanning QR Code, and destination channels. */
function ShareScene({ running }: { running: boolean }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => setCopied(true), 1350);
    return () => {
      window.clearTimeout(t);
      setCopied(false);
    };
  }, [running]);

  const showCopied = !running || copied;

  return (
    <div
      className={cx(
        "flex h-full flex-col justify-between",
        running && "lp-stage-enter",
      )}
    >
      <div className="flex items-center justify-between gap-2 rounded-pill border border-line bg-paper py-2 pr-2 pl-4">
        <span className="truncate text-small font-medium text-ink">
          linkmural.com/aurora
        </span>
        <span
          className={cx(
            "inline-flex shrink-0 items-center gap-1.5 rounded-pill px-3 py-1 text-small font-semibold transition-[background-color,color] duration-(--duration-base) ease-out",
            showCopied
              ? "bg-positive-soft text-positive"
              : "bg-surface text-ink",
          )}
        >
          <Icon name={showCopied ? "check" : "copy"} size={14} />
          {showCopied ? "Copiado" : "Copiar"}
        </span>
      </div>

      <div className="my-2 flex items-center gap-4 sm:gap-5">
        <div className="relative grid size-[108px] shrink-0 place-items-center overflow-hidden rounded-[20px] border border-line bg-paper">
          <span className="pointer-events-none absolute top-2.5 left-2.5 size-3 rounded-tl-[4px] border-t-2 border-l-2 border-action/60" />
          <span className="pointer-events-none absolute top-2.5 right-2.5 size-3 rounded-tr-[4px] border-t-2 border-r-2 border-action/60" />
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 size-3 rounded-bl-[4px] border-b-2 border-l-2 border-action/60" />
          <span className="pointer-events-none absolute right-2.5 bottom-2.5 size-3 rounded-br-[4px] border-r-2 border-b-2 border-action/60" />

          <Icon name="qr" size={56} className="text-ink" />

          <span
            className={cx(
              "pointer-events-none absolute inset-x-3 top-2.5 h-5 opacity-0",
              running && "lp-qr-sweep",
            )}
          >
            <span className="block h-[2px] w-full rounded-pill bg-action" />
            <span className="block h-4 w-full bg-linear-to-b from-accent/35 to-transparent" />
          </span>
        </div>

        <ul className="flex min-w-0 flex-1 flex-col gap-2">
          {SHARE_CHANNELS.map((ch, i) => (
            <li
              key={ch.label}
              style={{
                animationDelay: running ? `${160 + i * 130}ms` : undefined,
              }}
              className={cx(
                "flex items-center gap-2.5 text-small font-medium text-ink",
                running && "lp-channel-in",
              )}
            >
              <span
                className={cx(
                  "grid size-8 shrink-0 place-items-center rounded-full text-ink",
                  ch.tint,
                )}
              >
                <Icon name={ch.icon} size={16} />
              </span>
              <span className="truncate">{ch.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-small text-ink-muted">
          Um endereço para redes, WhatsApp e balcão.
        </p>
        <span className="relative grid size-8 shrink-0 place-items-center rounded-full bg-accent-soft text-ink">
          {running && (
            <span className="lp-share-ring pointer-events-none absolute inset-0 rounded-full border-2 border-action/50" />
          )}
          <Icon name="share" size={16} />
        </span>
      </div>
    </div>
  );
}

/**
 * Unified 3-in-1 animated showcase for the 100dvh signup landing page.
 * Cycles smoothly across Published Page -> Clicks Analytics -> Sharing,
 * with a connected segmented selector and WCAG 2.2.2 pause/play control.
 */
export function SignupLandingShowcase() {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);

  const running = !reducedMotion && !userPaused;

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % SCENES.length);
    }, SCENE_DURATION_MS);
    return () => window.clearTimeout(id);
  }, [running, activeIndex]);

  const activeScene = SCENES[activeIndex];

  return (
    <div className="mx-auto flex w-full max-w-[680px] flex-col items-center gap-3 sm:gap-4">
      {/* Chromatic stage inspired by the MIV v2 reference */}
      <div
        className={cx(
          "relative flex w-full flex-col items-center justify-center rounded-[28px] px-4 py-5 sm:px-8 sm:py-7",
          "transition-[background-color] duration-(--duration-slow) ease-out",
          activeScene.backdrop,
        )}
      >
        <div
          aria-live="off"
          className="h-[268px] w-full max-w-[440px] overflow-hidden rounded-[22px] border border-line bg-surface p-5 shadow-md sm:h-[276px] sm:p-6"
        >
          {activeScene.id === "page" && (
            <PublishedPageScene key={`page-${activeIndex}`} running={running} />
          )}
          {activeScene.id === "clicks" && (
            <ClicksAnalyticsScene
              key={`clicks-${activeIndex}`}
              running={running}
            />
          )}
          {activeScene.id === "share" && (
            <ShareScene key={`share-${activeIndex}`} running={running} />
          )}
        </div>
      </div>

      {/* Connected segmented scene switcher + pause toggle */}
      <div className="flex w-full max-w-[440px] items-center justify-center gap-2">
        <div
          role="tablist"
          aria-label="Funcionalidades do Linkmural"
          className="grid flex-1 grid-cols-[1fr_0.78fr_1.12fr] rounded-pill border border-line bg-surface p-1"
        >
          {SCENES.map((scene, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={scene.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveIndex(idx)}
                className={cx(
                  "relative flex min-h-9 cursor-pointer items-center justify-center overflow-hidden rounded-pill px-2 text-small font-medium whitespace-nowrap sm:px-3",
                  "transition-[background-color,color] duration-(--duration-fast) ease-out",
                  isActive
                    ? "bg-paper font-semibold text-ink"
                    : "text-ink-muted hover:text-ink",
                )}
              >
                <span className="relative z-10 truncate">{scene.label}</span>
                {isActive && running && (
                  <span
                    key={`progress-${activeIndex}`}
                    style={
                      {
                        "--lp-scene-duration": `${SCENE_DURATION_MS}ms`,
                      } as React.CSSProperties
                    }
                    className="lp-progress-fill pointer-events-none absolute inset-x-3 bottom-0.5 h-[2px] origin-left rounded-pill bg-action"
                  />
                )}
              </button>
            );
          })}
        </div>

        {!reducedMotion && (
          <button
            type="button"
            onClick={() => setUserPaused((p) => !p)}
            aria-label={userPaused ? "Reproduzir animação" : "Pausar animação"}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-line bg-surface text-ink-muted transition-[color,border-color] duration-(--duration-fast) ease-out hover:border-line-strong hover:text-ink"
          >
            {userPaused ? (
              <svg
                viewBox="0 0 16 16"
                aria-hidden="true"
                className="size-3.5 fill-current"
              >
                <path d="M4.5 3.25a.75.75 0 0 1 1.13-.65l7 4.25a.75.75 0 0 1 0 1.3l-7 4.25A.75.75 0 0 1 4.5 11.75v-8.5Z" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 16 16"
                aria-hidden="true"
                className="size-3.5 fill-current"
              >
                <rect x="3.5" y="3" width="3" height="10" rx="1" />
                <rect x="9.5" y="3" width="3" height="10" rx="1" />
              </svg>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
