import { Onest } from "next/font/google";

/**
 * Marca v2: Onest em todo o painel e no site de marketing.
 * Substitui Inter + Stack Sans Headline em src/lib/fonts.ts.
 * As páginas públicas (/[slug]) continuam com a fonte do estilo.
 */
export const onest = Onest({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-onest",
  display: "swap",
});
