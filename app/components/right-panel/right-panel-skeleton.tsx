import { Card, CardContent, CardHeader } from '@/components/ui/card'

export default function RightPanelSkeleton() {
  return (
    <div className="relative order-1 max-h-[calc(100vh-11rem)] overflow-y-auto md:order-2 lg:border-l">
      <div className="space-y-4 pb-4 pt-4 lg:pl-4">
        {/* Daily Goals (collapsed header only) */}
        <Card className="relative overflow-hidden bg-card/50">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-muted/10 to-transparent" />
            <CardHeader className="flex flex-row items-center justify-between p-3 align-middle">
              <div className="h-5 w-20 animate-pulse rounded bg-muted/60" />
              <div className="h-8 w-24 animate-pulse rounded-md bg-muted/60" />
            </CardHeader>
        </Card>

        {/* Progress Metrics (3 rings + labels, matching ProgressCircle) */}
        <Card className="relative overflow-hidden bg-card/50">
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-muted/10 to-transparent" />
          <CardContent>
            <div className="mt-4 grid grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="rounded-lg p-3 md:p-0">
                    <div className="flex flex-col items-center gap-2">
                      <div className="h-20 w-20 animate-pulse rounded-full border-[6px] border-muted/60 md:h-14 md:w-14 lg:h-20 lg:w-20" />
                      <div className="h-5 w-14 animate-pulse rounded bg-muted/60 md:h-4 lg:h-5" />
                    </div>
                  </div>
              ))}
                </div>
          </CardContent>
        </Card>

        {/* Selected Food List (square bottom, outline-[#2e3039], matching empty state) */}
        <div className="mt-4">
          <div className="relative mx-2 mt-6 flex flex-1 flex-col overflow-hidden rounded-xl rounded-b-none bg-card/50 outline outline-8 outline-[#2e3039]">
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-muted/10 to-transparent" />
            <div className="flex h-[200px] items-center justify-center">
              <div className="h-4 w-32 animate-pulse rounded bg-muted/60" />
            </div>
            <div className="h-10 w-full bg-[#2e3039]" />
          </div>
        </div>
      </div>
    </div>
  )
}
