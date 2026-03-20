import { Skeleton } from "@/components/Skeleton";

export default function AdminDashboardLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-3">
        <Skeleton className="h-8 w-56 max-w-full rounded-lg" />
        <Skeleton className="h-4 w-80 max-w-full rounded-lg" />
      </div>

      <div className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-11 w-[5.5rem] rounded-lg sm:w-24" />
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="grid grid-cols-[minmax(7rem,1fr)_minmax(6rem,0.8fr)_minmax(8rem,1.1fr)_minmax(10rem,1.4fr)_minmax(8rem,1fr)_minmax(7rem,0.9fr)_minmax(4rem,auto)] gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3 max-md:min-w-[900px]">
          {[35, 28, 28, 32, 28, 24, 12].map((w, i) => (
            <Skeleton
              key={i}
              className="h-4 rounded"
              style={{ width: `${w}%` }}
            />
          ))}
        </div>
        <div className="divide-y divide-slate-100 max-md:min-w-[900px]">
          {Array.from({ length: 8 }).map((_, r) => (
            <div
              key={r}
              className="grid grid-cols-[minmax(7rem,1fr)_minmax(6rem,0.8fr)_minmax(8rem,1.1fr)_minmax(10rem,1.4fr)_minmax(8rem,1fr)_minmax(7rem,0.9fr)_minmax(4rem,auto)] gap-3 px-4 py-4"
            >
              <Skeleton className="h-4 w-[85%] rounded" />
              <Skeleton className="h-4 w-[70%] rounded" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-full rounded" />
                <Skeleton className="h-3 w-2/3 rounded" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-full rounded" />
                <Skeleton className="h-3 w-1/2 rounded" />
              </div>
              <Skeleton className="h-10 w-full rounded-lg" />
              <Skeleton className="h-10 w-28 rounded-lg" />
              <Skeleton className="h-10 w-10 justify-self-end rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
