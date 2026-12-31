import Link from "next/link";
import { buttonClasses } from "@/components/ui";
import { ADMIN_PAGE_SIZE, pageBounds } from "@/lib/admin/paging";

/** "51 a 100 de 230" with links to the pages around. Hidden on a single page. */
export function AdminPager({
  label,
  page,
  total,
  hrefFor,
}: {
  /** Names the list for screen readers. */
  label: string;
  page: number;
  total: number;
  hrefFor: (page: number) => string;
}) {
  if (page === 1 && total <= ADMIN_PAGE_SIZE) return null;
  const [from, to] = pageBounds(page);
  const last = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  const link = buttonClasses({ variant: "outline" });

  return (
    <nav
      aria-label={`Páginas de ${label}`}
      className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4"
    >
      <p className="text-small text-ink-muted tabular-nums">
        {from < total
          ? `${from + 1} a ${Math.min(to + 1, total)} de ${total.toLocaleString("pt-BR")}`
          : "Não há mais registros aqui."}
      </p>
      <div className="flex gap-2">
        {page > 1 && (
          <Link href={hrefFor(Math.min(page - 1, last))} className={link}>
            Anteriores
          </Link>
        )}
        {page < last && (
          <Link href={hrefFor(page + 1)} className={link}>
            Próximos
          </Link>
        )}
      </div>
    </nav>
  );
}
