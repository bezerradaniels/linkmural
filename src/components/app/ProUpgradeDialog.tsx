"use client";

import Link from "next/link";
import { Button, Dialog, Icon, buttonClasses } from "@/components/ui";

const PRO_HIGHLIGHTS = [
  "Links ilimitados na sua página",
  "Ilustrações, fotos de fundo e estilos exclusivos",
  "Remoção da assinatura “Feito com linkmural”",
  "Métricas completas por link e período",
];

/** Modal shown when the user clicks a Pro-only feature inside the editor. */
export function ProUpgradeDialog({
  open,
  feature,
  onClose,
}: {
  open: boolean;
  feature?: string | null;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={feature ? `${feature} é do plano Pro` : "Recurso do plano Pro"}
      description="Desbloqueie personalização completa e acompanhe o desempenho de cada link."
      actions={
        <>
          <Button type="button" variant="ghost" onClick={onClose}>
            Agora não
          </Button>
          <Link
            href="/app/plano"
            onClick={onClose}
            className={buttonClasses({ variant: "primary" })}
          >
            Conhecer o Pro
          </Link>
        </>
      }
    >
      <ul className="mt-1 flex flex-col gap-2 text-small text-ink-soft">
        {PRO_HIGHLIGHTS.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <span className="mt-0.5 text-positive">
              <Icon name="check" size={16} />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
