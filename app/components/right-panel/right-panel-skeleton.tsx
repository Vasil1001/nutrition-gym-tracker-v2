import { Card, CardContent } from '@/components/ui/card'

export default function RightPanelSkeleton() {
  return (
    <div className="relative order-1 max-h-[calc(100vh-11rem)] overflow-y-auto md:order-2 lg:border-l">
      <div className="space-y-4 py-4 lg:pl-4">
        {/* Compact Daily Goals skeleton */}
        <Card className="relative overflow-hidden border-black/10 bg-card/50 dark:border-white/[0.08]">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-muted/10 to-transparent" />
          <div className="flex items-center justify-between px-3.5 py-3">
            <div className="space-y-1.5">
              <div className="h-3.5 w-24 animate-pulse rounded bg-muted/60" />
              <div className="h-3 w-40 animate-pulse rounded bg-muted/40" />
            </div>
            <div className="h-7 w-14 animate-pulse rounded-md bg-muted/60" />
          </div>
        </Card>

        {/* Progress Metrics skeleton */}
        <Card className="relative overflow-hidden border-black/10 bg-card/50 dark:border-white/[0.08]">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-muted/10 to-transparent" />
          <CardContent className="p-4">
            <div className="grid grid-cols-3 gap-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex flex-col items-center gap-2 p-2 md:p-0">
                  <div className="h-20 w-20 animate-pulse rounded-full border-[6px] border-muted/60 md:h-14 md:w-14 lg:h-20 lg:w-20" />
                  <div className="h-4 w-14 animate-pulse rounded bg-muted/60" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Selected Food List skeleton */}
        <div className="relative flex h-[180px] flex-col items-center justify-center overflow-hidden rounded-xl border border-black/10 bg-card/50 dark:border-white/[0.08]">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-muted/10 to-transparent" />
          <div className="h-4 w-36 animate-pulse rounded bg-muted/60" />
        </div>
      </div>
    </div>
  )
}
