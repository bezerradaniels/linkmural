import { adminCard } from "@/components/admin/AdminLayout";
import { cx, Skeleton } from "@/components/ui";

/** Shown at once while an admin screen reads its data. */
export default function AdminLoading() {
  return (
    <div role="status" className="flex flex-col gap-5">
      <span className="sr-only">Carregando</span>
      <div className="flex flex-col gap-2">
        <Skeleton variant="title" className="h-8! w-48" />
        <Skeleton className="w-72 max-w-full" />
      </div>
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={cx(adminCard, "min-h-[104px]")}>
            <Skeleton className="w-24 max-w-full" />
            <Skeleton variant="title" className="h-7! w-16" />
          </div>
        ))}
      </div>
      <div className={adminCard}>
        <Skeleton variant="title" className="w-40" />
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} variant="card" />
        ))}
      </div>
    </div>
  );
}
