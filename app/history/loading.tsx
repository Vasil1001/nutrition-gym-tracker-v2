import { Skeleton } from '@/components/ui/skeleton'
import { KpiRowSkeleton } from '@/app/components/shared/kpi-row-skeleton'
import { HistoryCardGridSkeleton } from '@/app/components/food-history/history-card-skeleton'

export default function HistoryLoading() {
  return (
    <div className="pb-10 pt-0">
      <KpiRowSkeleton variant="history" />

      <div className="space-y-4 pt-4">
        {/* Consistency matrix skeleton */}
        <Skeleton tone="surface" className="h-[172px] rounded-xl" />

        {/* Filter toolbar skeleton */}
        <Skeleton tone="surface" className="h-12 rounded-xl" />

        {/* Card grid skeleton (matches in-page loading state) */}
        <HistoryCardGridSkeleton />
      </div>
    </div>
  )
}
