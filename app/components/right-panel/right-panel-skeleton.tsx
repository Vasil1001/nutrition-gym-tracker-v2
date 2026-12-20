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

        {/* Progress Metrics skeleton (matches ProgressMetricsCard SVG 1:1) */}
        <Card className="overflow-hidden">
          <CardContent className="px-3 py-4">
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex flex-col items-center">
                  <div className="mb-0.5 flex h-4 items-center gap-1 xl:h-5">
                    <div className="h-3 w-12 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.06]" />
                    <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-black/[0.06] dark:bg-white/[0.05]" />
                  </div>
                  <div className="relative w-full max-w-[120px]">
                    <svg
                      viewBox="0 0 120 64"
                      className="w-full animate-pulse overflow-visible"
                      aria-hidden="true">
                      <path
                        d="M 12 57 A 48 48 0 0 1 108 57"
                        fill="none"
                        className="stroke-black/10 dark:stroke-white/[0.1]"
                        strokeWidth={8}
                        strokeLinecap="round"
                      />
                      <rect
                        x="39"
                        y="34"
                        width="42"
                        height="12"
                        rx="3"
                        className="fill-black/10 dark:fill-white/[0.08]"
                      />
                      <rect
                        x="44"
                        y="51"
                        width="32"
                        height="8"
                        rx="2.5"
                        className="fill-black/[0.06] dark:fill-white/[0.05]"
                      />
                    </svg>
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
