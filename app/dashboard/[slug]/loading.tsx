import { StatCardSkeleton, RowSkeleton } from "./components/Skeleton";

export default function Loading() {
  return (
    <div className="min-h-screen bg-[#070711] text-zinc-100">
      <div className="px-4 sm:px-8 py-10 max-w-7xl mx-auto space-y-8">
        <div className="space-y-3">
          <div className="h-3 w-32 rounded bg-white/[0.05] animate-pulse" />
          <div className="h-7 w-56 rounded bg-white/[0.06] animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
        <div className="grid xl:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-white/[0.05] bg-zinc-950/60 backdrop-blur-2xl divide-y divide-white/[0.04]">
            <RowSkeleton />
            <RowSkeleton />
            <RowSkeleton />
          </div>
          <div className="rounded-2xl border border-white/[0.05] bg-zinc-950/60 backdrop-blur-2xl divide-y divide-white/[0.04]">
            <RowSkeleton />
            <RowSkeleton />
            <RowSkeleton />
          </div>
        </div>
      </div>
    </div>
  );
}
