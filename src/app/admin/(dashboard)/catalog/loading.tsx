import { Skeleton } from "@/components/Skeleton";

export default function AdminCatalogLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-3">
        <Skeleton className="h-8 w-64 max-w-full rounded-lg" />
        <Skeleton className="h-4 w-96 max-w-full rounded-lg" />
      </div>

      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-10 w-28 rounded-lg" />
        ))}
      </div>

      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <Skeleton className="h-5 w-40 rounded-lg" />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-24 rounded-xl sm:col-span-2" />
            <Skeleton className="h-24 rounded-xl sm:col-span-2" />
            <Skeleton className="h-11 w-40 rounded-lg" />
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="grid grid-cols-4 gap-2 border-b border-slate-100 bg-slate-50 px-3 py-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-3 rounded" />
            ))}
          </div>
          {Array.from({ length: 6 }).map((_, r) => (
            <div
              key={r}
              className="grid grid-cols-4 items-center gap-2 border-b border-slate-100 px-3 py-3 last:border-0"
            >
              <Skeleton className="h-4 rounded" />
              <Skeleton className="h-4 rounded" />
              <Skeleton className="h-4 rounded" />
              <div className="flex justify-end gap-2">
                <Skeleton className="h-9 w-24 rounded-lg" />
                <Skeleton className="h-9 w-24 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
