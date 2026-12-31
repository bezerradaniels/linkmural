"use client";

import { useState } from "react";
import { UtmBuilderModal } from "@/components/app/UtmBuilderModal";
import { Button, Icon } from "@/components/ui";

/** Opens the builder of page links that carry a UTM source. */
export function UtmLinkButton({ pageUrl }: { pageUrl: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => setOpen(true)}
      >
        <Icon name="link" size={16} />
        Gerar link com UTM
      </Button>
      <UtmBuilderModal
        open={open}
        onClose={() => setOpen(false)}
        mode="page"
        initialUrl={pageUrl}
      />
    </>
  );
}
