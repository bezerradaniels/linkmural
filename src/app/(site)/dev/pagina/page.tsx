import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicPageView } from "@/components/public-page/PublicPageView";
import { demoPage } from "@/lib/demo-page";
import { STYLE_KEYS, STYLES, type StyleKey } from "@/lib/styles";

export const metadata: Metadata = {
  title: "Estilos",
  robots: { index: false },
};

/** Public page preview: the 8 styles with demo data. Development only. */
export default async function DevPaginaPage({
  searchParams,
}: {
  searchParams: Promise<{ estilo?: string }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  const params = await searchParams;
  const style = (
    params.estilo && params.estilo in STYLES ? params.estilo : "sport"
  ) as StyleKey;

  return (
    <>
      <nav
        aria-label="Estilos"
        className="sticky top-0 z-20 flex flex-wrap gap-1.5 border-b border-line bg-paper/95 p-2 text-[12px] backdrop-blur"
      >
        {STYLE_KEYS.map((s) => (
          <Link
            key={s}
            href={`?estilo=${s}`}
            className={`rounded-pill px-2.5 py-1 ${s === style ? "bg-ink text-paper" : "bg-surface"}`}
          >
            {STYLES[s].label}
          </Link>
        ))}
      </nav>
      <PublicPageView
        page={demoPage(style)}
        pageUrl="https://linkmural.com/studioforca"
      />
    </>
  );
}
