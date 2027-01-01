import { Skeleton } from '@/components/ui/skeleton'

export default function RightPanelSkeleton() {
  return (
    <div className="relative order-1 flex min-h-0 flex-col pt-3.5 md:order-2 md:h-full md:border-l md:border-hairline md:pl-4">
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-black/5 bg-surface dark:border-transparent">
          {/* Unified Today · BMI · Guide · Edit header skeleton */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-hairline px-2.5 py-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton tone="inset" className="h-4 w-14 rounded-full" />
            </div>
            <div className="flex items-center gap-1.5">
              <Skeleton tone="inset" className="h-7 w-16 rounded-md" />
              <Skeleton tone="inset" className="h-7 w-14 rounded-md" />
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col p-2">
            {/* 7D Pace micro-strip skeleton */}
            <div className="mb-2 shrink-0 rounded-lg bg-surface-inset px-2.5 py-2">
              <div className="flex items-center justify-between">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-3.5 w-24" />
              </div>
              <Skeleton className="mt-2 h-1 w-full rounded-full" />
            </div>

            {/* Framed table + recessed Totals footer skeleton */}
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg bg-surface-inset">
              <div className="flex-1 px-1.5 pb-1.5">
                <div className="grid grid-cols-[2.25rem_1fr_4rem_3.5rem] items-center gap-2 border-b border-hairline px-2 py-2.5">
                  <Skeleton tone="subtle" className="h-3 w-3" />
                  <Skeleton tone="subtle" className="h-3 w-12" />
                  <Skeleton tone="subtle" className="ml-auto h-3 w-10" />
                  <Skeleton tone="subtle" className="ml-auto h-3 w-10" />
                </div>
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-[2.25rem_1fr_4rem_3.5rem] items-center gap-2 border-b border-black/[0.05] px-2 py-3 dark:border-white/[0.06]">
                    <Skeleton className="h-3 w-5" />
                    <Skeleton className="h-3.5 w-24" />
                    <Skeleton className="ml-auto h-3.5 w-10" />
                    <Skeleton className="ml-auto h-3.5 w-8" />
                  </div>
                ))}
              </div>
              <div className="shrink-0 bg-surface-inset p-1.5 pb-[7px]">
                <Skeleton tone="surface" className="h-8 rounded-md" />
              </div>
            </div>

            {/* Inline coach rail skeleton */}
            <Skeleton tone="inset" className="mt-2 h-10 shrink-0 rounded-lg" />

            {/* Action row skeleton (Save Meal + Save Day + Date Picker) */}
            <div className="flex shrink-0 items-stretch gap-1.5 pt-2">
              <Skeleton tone="inset" className="h-10 flex-1 rounded-lg" />
              <Skeleton tone="inset" className="h-10 flex-1 rounded-lg" />
              <Skeleton tone="inset" className="h-10 w-10 shrink-0 rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
