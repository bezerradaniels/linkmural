import Link from "next/link";

/** The one invitation to the Pro plan inside the panel. */
export function ProLink() {
  return (
    <Link
      href="/app/plano"
      className="inline-flex min-h-11 items-center gap-1.5 self-start text-small font-semibold text-accent-text underline-offset-4 hover:underline"
    >
      Conhecer o Pro
    </Link>
  );
}
