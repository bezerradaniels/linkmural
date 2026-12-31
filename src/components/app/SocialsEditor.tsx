"use client";

import { Button, Icon, Input, optionClasses } from "@/components/ui";
import { LinkIconGlyph } from "@/components/app/LinkIconGlyph";
import {
  normalizeSocial,
  SOCIAL_KEYS,
  socialNetwork,
  type Social,
} from "@/lib/socials";

const chip = optionClasses(
  false,
  "inline-flex h-11 items-center gap-2 rounded-[10px] px-3.5 text-small font-semibold",
);

/** Social profiles of the page: add, fill in, reorder and remove. */
export function SocialsEditor({
  value,
  onChange,
  suggestions,
}: {
  /** `url` holds what the person typed; the server turns it into an address. */
  value: Social[];
  onChange: (next: Social[]) => void;
  /** Profiles found among the page's links. */
  suggestions: Social[];
}) {
  const available = SOCIAL_KEYS.filter(
    (key) => !value.some((s) => s.network === key),
  );

  return (
    <section className="flex flex-col gap-4 rounded-[16px] border border-line/70 bg-[#fafafa] p-5 shadow-sm dark:bg-surface">
      <div>
        <h2 className="font-display text-body font-semibold tracking-[-0.01em] text-ink">
          Redes sociais
        </h2>
        <p className="text-caption text-ink-muted">
          Viram uma linha de ícones abaixo da descrição e não contam no limite
          de links.
        </p>
      </div>

      {value.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {value.map((social, index) => {
            const { label, icon, placeholder, base } = socialNetwork(
              social.network,
            );
            const invalid =
              social.url.trim() !== "" &&
              !normalizeSocial(social.network, social.url);
            return (
              <li key={social.network} className="flex items-end gap-1">
                <Input
                  label={label}
                  className="min-w-0 flex-1"
                  value={social.url}
                  maxLength={500}
                  autoCapitalize="none"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={placeholder}
                  error={
                    invalid
                      ? base
                        ? `Use o nome de usuário ou o link do ${label}.`
                        : `Cole o link completo do ${label}.`
                      : undefined
                  }
                  suffix={<LinkIconGlyph iconRef={icon} size={18} />}
                  onChange={(e) =>
                    onChange(
                      value.map((s) =>
                        s.network === social.network
                          ? { ...s, url: e.target.value }
                          : s,
                      ),
                    )
                  }
                />
                {index > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="md"
                    className="w-11 px-0"
                    aria-label={`Mover ${label} para cima`}
                    onClick={() => {
                      const next = [...value];
                      [next[index - 1], next[index]] = [
                        next[index],
                        next[index - 1],
                      ];
                      onChange(next);
                    }}
                  >
                    <Icon name="chevron" size={16} className="-rotate-90" />
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="md"
                  className="w-11 px-0"
                  aria-label={`Remover ${label}`}
                  onClick={() =>
                    onChange(value.filter((s) => s.network !== social.network))
                  }
                >
                  <Icon name="close" size={16} />
                </Button>
              </li>
            );
          })}
        </ul>
      )}

      {value.length === 0 && suggestions.length > 0 && (
        <Button
          type="button"
          variant="outline"
          size="md"
          className="self-start"
          onClick={() => onChange(suggestions)}
        >
          Usar as redes dos meus links
        </Button>
      )}

      {available.length > 0 && (
        <div
          role="group"
          aria-label="Adicionar rede"
          className="flex flex-wrap gap-2"
        >
          {available.map((key) => {
            const { label, icon } = socialNetwork(key);
            return (
              <button
                key={key}
                type="button"
                className={chip}
                onClick={() => onChange([...value, { network: key, url: "" }])}
              >
                <LinkIconGlyph iconRef={icon} size={16} />
                {label}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
