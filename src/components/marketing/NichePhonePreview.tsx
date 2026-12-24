import { Icon, cx } from "@/components/ui";
import type { NicheItem } from "@/lib/niches";

/**
 * Server-rendered phone mockup of a linkmural page for a niche route, in the
 * same frame as the home preview (brand tokens, flat cards, one accent).
 */
export function NichePhonePreview({ niche }: { niche: NicheItem }) {
  const { preview } = niche;
  const initials = preview.displayName
    .replace(/^(Dra?\.|Dr\.)\s+/, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <figure
      aria-label={`Prévia de uma página do linkmural para ${niche.name}`}
      className="w-[300px] rounded-[44px] border-[9px] border-ink bg-ink shadow-lg sm:w-[320px]"
    >
      <div className="flex flex-col overflow-hidden rounded-[35px] bg-paper text-ink">
        <div
          aria-hidden="true"
          className="flex items-center justify-between px-6 pt-3 pb-1 text-small font-semibold tabular-nums"
        >
          <span>9:41</span>
          <span className="h-5 w-20 rounded-pill bg-ink" />
          <span className="w-8" />
        </div>

        <div className="flex flex-col items-center gap-1.5 px-5 pt-4 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-accent-soft text-body font-semibold text-ink">
            {initials}
          </span>
          <p className="pt-1 text-body-lg font-semibold tracking-[-0.01em]">
            {preview.displayName}
          </p>
          <p className="text-small text-ink-muted">{preview.tagline}</p>
          <p className="inline-flex items-center gap-1 text-small text-ink-muted">
            <Icon name="pin" size={14} />
            {preview.city}
          </p>
        </div>

        <ul className="grid grid-cols-2 gap-2 px-4 pt-5">
          {preview.links.map((link) => (
            <li
              key={link.title}
              className={cx(
                "flex flex-col justify-between gap-1 rounded-[16px] p-3",
                link.size === "full" ? "col-span-2" : "col-span-1",
                link.accent
                  ? "bg-action text-on-action"
                  : "border border-line bg-surface text-ink",
              )}
            >
              <span className="flex items-start justify-between gap-2 text-small leading-tight font-semibold">
                {link.title}
                <Icon name="arrow" size={14} className="mt-px shrink-0" />
              </span>
              <span
                className={cx(
                  "text-caption leading-snug",
                  link.accent ? "text-on-accent/75" : "text-ink-muted",
                )}
              >
                {link.subtitle}
              </span>
            </li>
          ))}
        </ul>

        <figcaption className="flex items-center justify-center gap-1.5 pt-5 pb-5 text-small text-ink-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/linkmural-simbolo-principal.svg"
            alt=""
            width={16}
            height={16}
            loading="lazy"
            decoding="async"
          />
          Modelo ilustrativo
        </figcaption>
      </div>
    </figure>
  );
}
