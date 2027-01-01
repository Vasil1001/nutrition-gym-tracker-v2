export default function RightPanelSkeleton() {
  return (
    <div className="relative order-1 flex min-h-0 flex-col pt-3.5 md:order-2 md:h-full md:border-l md:border-black/10 md:pl-4 md:dark:border-white/[0.09]">
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-black/5 bg-[#f4f4f5] dark:border-transparent dark:bg-[#2e3039]">
          {/* Unified Today · BMI · Guide · Edit header skeleton */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-black/10 px-2.5 py-2 dark:border-white/[0.08]">
            <div className="flex items-center gap-2">
              <div className="h-4 w-20 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
              <div className="h-4 w-14 animate-pulse rounded-full bg-black/5 dark:bg-[#19191f]" />
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-7 w-16 animate-pulse rounded-md bg-white/80 dark:bg-[#19191f]" />
              <div className="h-7 w-14 animate-pulse rounded-md bg-white/80 dark:bg-[#19191f]" />
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-2 p-2">
            {/* 7D Pace micro-strip skeleton */}
            <div className="shrink-0 rounded-lg bg-white px-2.5 py-2 dark:bg-[#19191f]">
              <div className="flex items-center justify-between">
                <div className="h-3.5 w-28 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
                <div className="h-3.5 w-24 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
              </div>
              <div className="mt-2 h-1 w-full animate-pulse rounded-full bg-black/10 dark:bg-white/10" />
            </div>

            {/* Framed table + recessed Totals footer skeleton */}
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg bg-white dark:bg-[#19191f]">
              <div className="flex-1 px-1.5 pb-1.5">
                <div className="grid grid-cols-[2.25rem_1fr_4rem_3.5rem] items-center gap-2 border-b border-black/[0.06] px-2 py-2.5 dark:border-white/[0.08]">
                  <div className="h-3 w-3 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
                  <div className="h-3 w-12 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
                  <div className="ml-auto h-3 w-10 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
                  <div className="ml-auto h-3 w-10 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
                </div>
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-[2.25rem_1fr_4rem_3.5rem] items-center gap-2 border-b border-black/[0.05] px-2 py-3 dark:border-white/[0.06]">
                    <div className="h-3 w-5 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
                    <div className="h-3.5 w-24 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
                    <div className="ml-auto h-3.5 w-10 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
                    <div className="ml-auto h-3.5 w-8 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
                  </div>
                ))}
              </div>
              <div className="shrink-0 p-1">
                <div className="h-8 animate-pulse rounded-md bg-[#f4f4f5] dark:bg-[#2e3039]" />
              </div>
            </div>

            {/* Inline coach rail skeleton */}
            <div className="h-10 shrink-0 animate-pulse rounded-lg bg-white dark:bg-[#19191f]" />
          </div>
        </div>
      </div>
    </div>
  )
}
