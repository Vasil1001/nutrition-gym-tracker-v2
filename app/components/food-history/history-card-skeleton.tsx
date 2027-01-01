import { Skeleton } from '@/components/ui/skeleton'

const BAR_WIDTHS = [78, 92, 65] as const

export function HistoryCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-3 rounded-xl border border-hairline bg-surface p-3.5">
      <div className="flex items-center justify-between">
        <Skeleton className="h-3.5 w-20" />
        <Skeleton tone="subtle" className="h-4 w-4" />
      </div>
      <div className="space-y-2.5 rounded-lg bg-surface-inset p-2.5">
        {BAR_WIDTHS.map((pct, barIdx) => (
          <div key={barIdx} className="space-y-1">
            <div className="flex items-center justify-between">
              <Skeleton tone="subtle" className="h-2.5 w-10" />
              <Skeleton className="h-2.5 w-12" />
            </div>
            <div className="h-1 w-full overflow-hidden rounded-[2px] bg-skeleton-subtle">
              <Skeleton className="h-full rounded-[2px]" style={{ width: `${pct}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <Skeleton tone="subtle" className="h-3 w-12" />
        <Skeleton tone="subtle" className="h-3 w-16" />
      </div>
    </div>
  )
}

export function HistoryCardGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: count }).map((_, index) => (
        <HistoryCardSkeleton key={index} />
      ))}
    </div>
  )
}
