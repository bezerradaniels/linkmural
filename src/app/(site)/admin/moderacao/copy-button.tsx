"use client";

import { Button, Icon, useToast } from "@/components/ui";

/** Copies a reported address, to check it without opening it. */
export function CopyButton({ value, label }: { value: string; label: string }) {
  const toast = useToast();

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      toast("Endereço copiado");
    } catch {
      toast({
        message: "Não foi possível copiar. Selecione o endereço e copie.",
        tone: "error",
      });
    }
  }

  return (
    <Button variant="ghost" iconOnly aria-label={label} onClick={copy}>
      <Icon name="copy" size={18} />
    </Button>
  );
}
