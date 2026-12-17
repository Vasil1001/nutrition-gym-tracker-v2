import { Card, CardContent } from '@/components/ui/card'

export default function RightPanelSkeleton() {
  return (
    <div className="relative order-1 max-h-[calc(100vh-11rem)] overflow-y-auto md:order-2 lg:border-l">
      <div className="space-y-4 py-4 lg:pl-4">
        {/* Compact Daily Goals skeleton */}
        <Card className="relative overflow-hidden bg-card/50">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-muted/10 to-transparent" />
          <div className="px-3.5 py-3">
            <div className="flex items-center justify-between">
              <div className="h-4 w-28 animate-pulse rounded bg-muted/60" />
              <div className="h-7 w-14 animate-pulse rounded-md bg-muted/60" />
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              <div className="h-6 animate-pulse rounded-md bg-muted/40" />
              <div className="h-6 animate-pulse rounded-md bg-muted/40" />
              <div className="h-6 animate-pulse rounded-md bg-muted/40" />
            </div>
          </div>
        </Card>

        {/* Progress Metrics skeleton */}
        <Card className="relative overflow-hidden bg-card/50">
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

        {/* Selected Food List skeleton (matching #2e3039 outline) */}
        <div className="relative mx-2 mb-2 mt-6 flex flex-1 flex-col overflow-hidden rounded-xl bg-[#2e3039] outline outline-8 outline-[#2e3039]">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-muted/10 to-transparent" />
          <div className="flex h-[200px] items-center justify-center rounded-t-xl bg-[#19191f]">
            <div className="h-4 w-32 animate-pulse rounded bg-muted/60" />
          </div>
          <div className="h-11 w-full bg-[#2e3039]" />
        </div>
      </div>
    </div>
  )
}
