import { Skeleton } from '@/components/ui/skeleton'
import { KpiRowSkeleton } from '@/app/components/shared/kpi-row-skeleton'

export default function TrendsLoading() {
  return (
    <div className="pb-10 pt-0">
      <KpiRowSkeleton variant="trends" />

      <div className="space-y-4 pt-4">
        {/* Weekly calorie balance skeleton */}
        <Skeleton tone="surface" className="h-28 rounded-xl" />

        {/* Main trend chart (Line | Equalizer) skeleton */}
        <Skeleton tone="surface" className="h-[380px] rounded-xl" />

        {/* Side-by-side Adherence Heatmap + Top Foods skeleton */}
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton tone="surface" className="h-64 rounded-xl" />
          <Skeleton tone="surface" className="h-64 rounded-xl" />
        </div>
      </div>
    </div>
  )
}
