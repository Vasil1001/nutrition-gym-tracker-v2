import { Skeleton } from '@/components/ui/skeleton'

interface KpiRowSkeletonProps {
  /** Optional 4th-cell action shape to match the route's live KPI header. */
  variant?: 'default' | 'trends' | 'history'
}

export function KpiRowSkeleton({ variant = 'default' }: KpiRowSkeletonProps) {
  return (
    <div aria-hidden="true" className="border-b border-hairline bg-background">
      <div className="grid grid-cols-2 xl:grid-cols-4">
        <div className="border-b border-r border-hairline py-4 pr-4 sm:pr-5 xl:border-b-0">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-2 h-9 w-28" />
          <Skeleton tone="subtle" className="mt-3 h-1 w-full" />
        </div>
        <div className="border-b border-hairline py-4 pl-4 sm:px-5 xl:border-b-0 xl:border-r">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="mt-2 h-9 w-24" />
          <Skeleton tone="subtle" className="mt-3 h-1 w-full" />
        </div>
        <div className="border-r border-hairline py-4 pr-4 sm:pr-5 xl:px-5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-2 h-9 w-20" />
          <Skeleton tone="subtle" className="mt-3 h-1 w-full" />
        </div>
        <div className="flex flex-col justify-between py-4 pl-4 sm:pl-5">
          <Skeleton className="h-4 w-20" />
          {variant === 'trends' ? (
            <div className="mt-2 flex items-end justify-between gap-2">
              <div className="space-y-1.5">
                <Skeleton className="h-6 w-24" />
                <Skeleton tone="subtle" className="h-3 w-24" />
              </div>
              <Skeleton className="h-8 w-36 rounded-md" />
            </div>
          ) : variant === 'history' ? (
            <div className="mt-2 space-y-1.5">
              <Skeleton className="h-6 w-28" />
              <Skeleton tone="subtle" className="h-3 w-32" />
            </div>
          ) : (
            <>
              <Skeleton className="mt-2 h-9 w-24" />
              <Skeleton tone="subtle" className="mt-3 h-1 w-full" />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
