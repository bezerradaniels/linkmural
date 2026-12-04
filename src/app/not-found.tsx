import Image from "next/image";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { onest } from "@/lib/fonts";

export default function NotFound() {
  return (
    <main
      className={`${onest.variable} flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center font-sans`}
    >
      <Link href="/" aria-label="linkmural, página inicial">
        <Image src="/brand/linkmural-logo.svg" alt="" width={176} height={39} />
      </Link>
      <Image
        src="/mascote/fofo-ops.svg"
        alt=""
        width={168}
        height={173}
        priority
      />
      <div className="flex max-w-sm flex-col gap-2">
        <h1 className="font-display text-display-md tracking-[-0.03em]">
          Página não encontrada
        </h1>
        <p className="text-ink-muted">
          Esta página não existe ou está indisponível. Confira o endereço ou
          crie a sua.
        </p>
      </div>
      <Link href="/" className={buttonClasses()}>
        Criar minha página
      </Link>
    </main>
  );
}
