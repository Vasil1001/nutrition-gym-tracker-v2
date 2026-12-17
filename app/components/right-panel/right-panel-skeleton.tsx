import { Card, CardContent } from '@/components/ui/card'

export default function RightPanelSkeleton() {
  return (
    <div className="relative order-1 max-h-[calc(100vh-11rem)] overflow-y-auto md:order-2 lg:border-l">
      <div className="space-y-4 pb-4 lg:pl-3">
        {/* Compact Daily Goals skeleton */}
        <Card className="overflow-hidden">
          <div className="px-3.5 py-3">
            <div className="flex items-center justify-between">
              <div className="h-4 w-24 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
              <div className="h-7 w-20 animate-pulse rounded-md bg-black/10 dark:bg-white/[0.08]" />
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-1.5 xl:grid-cols-3">
              <div className="h-6 animate-pulse rounded-md bg-black/5 dark:bg-[#19191f]" />
              <div className="h-6 animate-pulse rounded-md bg-black/5 dark:bg-[#19191f]" />
              <div className="col-span-2 h-6 animate-pulse rounded-md bg-black/5 dark:bg-[#19191f] xl:col-span-1" />
            </div>
          </div>
        </Card>

        {/* Progress Metrics skeleton (Option C1 semi-circle arches) */}
        <Card className="overflow-hidden">
          <CardContent className="px-3 py-4">
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex flex-col items-center">
                  <div className="mb-1.5 h-3 w-14 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
                  <div className="relative flex h-12 w-24 items-end justify-center pb-1">
                    <div className="absolute inset-0 animate-pulse rounded-t-full border-x-[7px] border-t-[7px] border-black/10 dark:border-white/[0.1]" />
                    <div className="h-3.5 w-14 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Selected Food List skeleton (matching #2e3039 bezel + #19191f inner table) */}
        <div className="mx-2 mb-2 mt-6 flex flex-col overflow-hidden rounded-xl bg-[#f4f4f5] outline outline-8 outline-[#f4f4f5] dark:bg-[#2e3039] dark:outline-[#2e3039]">
          <div className="rounded-t-lg bg-black/5 dark:bg-[#19191f]">
            {/* Table Header */}
            <div className="grid grid-cols-[2rem_1fr_3.5rem_4rem] items-center gap-2 border-b border-black/[0.06] px-3 py-2.5 dark:border-white/[0.06]">
              <div className="h-3 w-3 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
              <div className="h-3 w-12 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
              <div className="ml-auto h-3 w-10 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
              <div className="ml-auto h-3 w-12 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
            </div>
            {/* 3 Food Rows */}
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="grid grid-cols-[2rem_1fr_3.5rem_4rem] items-center gap-2 border-b border-black/[0.05] p-3 dark:border-white/[0.05]">
                <div className="h-3 w-5 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
                <div className="h-3.5 w-24 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
                <div className="ml-auto h-3.5 w-8 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
                <div className="ml-auto h-3.5 w-11 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
              </div>
            ))}
          </div>
          {/* Totals Footer */}
          <div className="grid grid-cols-[2rem_1fr_3.5rem_4rem] items-center gap-2 p-3">
            <div className="h-3 w-3 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
            <div className="h-3.5 w-12 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
            <div className="ml-auto h-3.5 w-9 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
            <div className="ml-auto h-3.5 w-12 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
          </div>
        </div>
      </div>
    </div>
  )
}
