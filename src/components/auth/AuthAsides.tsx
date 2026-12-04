import { Icon } from "@/components/ui";

const CARD =
  "flex flex-col gap-4 rounded-[20px] border border-line bg-surface p-5 text-left text-ink";

/** Sign-up panel: the address field the visitor is about to claim. */
export function AddressAside() {
  return (
    <div className={CARD}>
      <div className="flex h-12 items-center rounded-pill border border-line bg-paper px-4 text-body">
        <span className="text-ink-muted">linkmural.com/</span>
        <span className="font-semibold">seunegocio</span>
        <span className="ml-0.5 h-5 w-0.5 rounded-full bg-action" />
      </div>
      <ul className="flex flex-col divide-y divide-line">
        {[
          "Grátis e sem cartão de crédito",
          "Sem senha: Google ou link no e-mail",
          "WhatsApp, agenda, Pix e redes juntos",
        ].map((item) => (
          <li key={item} className="flex items-center gap-3 py-3 text-body">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent-soft">
              <Icon name="check" size={14} strokeWidth={2.2} />
            </span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Recovery panel: the three real steps of a magic-link sign-in. */
export function StepsAside() {
  return (
    <ol className={CARD}>
      {[
        ["Digite o e-mail da conta", "O mesmo que você usou no cadastro."],
        ["Abra o link que chega", "Ou digite o código que vem junto."],
        ["Volte para o painel", "Sua página continua do jeito que estava."],
      ].map(([title, text], i) => (
        <li key={title} className="flex items-start gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-action text-small font-semibold text-on-action tabular-nums">
            {i + 1}
          </span>
          <span className="flex flex-col">
            <span className="text-body font-semibold">{title}</span>
            <span className="text-small text-ink-muted">{text}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
