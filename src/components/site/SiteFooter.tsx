import Image from "next/image";
import Link from "next/link";
import { CookiePreferencesButton } from "./CookieNotice";
import { appHref } from "@/lib/redirect";

const COLUMNS = [
  {
    title: "Produto",
    links: [
      ["/#recursos", "Recursos"],
      ["/#estilos", "Estilos"],
      ["/planos", "Planos"],
      ["/comparar", "Comparar"],
    ],
  },
  {
    title: "Para negócios",
    links: [
      ["/para", "Todos os ramos"],
      ["/para/restaurantes", "Restaurantes"],
      ["/para/clinicas-de-estetica", "Clínicas de estética"],
      ["/ferramentas", "Ferramentas grátis"],
      ["/blog", "Blog"],
    ],
  },
  {
    title: "Linkmural",
    links: [
      [appHref("/entrar"), "Entrar"],
      [appHref("/cadastro"), "Criar conta"],
      ["/termos", "Termos"],
      ["/privacidade", "Privacidade"],
    ],
  },
] as const;

/** Ink footer shared by the home and the marketing pages. */
export function SiteFooter() {
  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-4 py-14 sm:px-8 sm:py-16">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="col-span-2 flex flex-col gap-4 md:col-span-1">
            <Image
              src="/brand/linkmural-logo-negativo.svg"
              alt="linkmural"
              width={144}
              height={32}
              className="h-8 w-auto self-start dark:hidden"
            />
            <Image
              src="/brand/linkmural-logo-principal.svg"
              alt="linkmural"
              width={144}
              height={32}
              className="hidden h-8 w-auto self-start dark:block"
            />
            <p className="max-w-[30ch] text-small text-paper/70">
              A página de links para empresas e profissionais.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <nav
              key={col.title}
              aria-label={col.title}
              className="flex flex-col"
            >
              <h2 className="mb-2 text-small font-semibold text-paper">
                {col.title}
              </h2>
              {col.links.map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  className="flex min-h-11 items-center text-small text-paper/70 transition-colors duration-(--duration-fast) ease-out hover:text-paper"
                >
                  {label}
                </Link>
              ))}
              {col.title === "Linkmural" && (
                <CookiePreferencesButton className="flex min-h-11 items-center text-small text-paper/70 transition-colors duration-(--duration-fast) ease-out hover:text-paper" />
              )}
            </nav>
          ))}
        </div>

        <div className="flex flex-col gap-2 border-t border-paper/15 pt-6 text-small text-paper/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Linkmural</p>
          <a
            href="mailto:oi@linkmural.com"
            className="w-fit transition-colors duration-(--duration-fast) ease-out hover:text-paper"
          >
            oi@linkmural.com
          </a>
        </div>
      </div>
    </footer>
  );
}
