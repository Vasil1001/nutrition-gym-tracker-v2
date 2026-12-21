export default function HistoryLoading() {
  return (
    <div className="space-y-4 pb-10 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-32 animate-pulse rounded-lg bg-[#f4f4f5] dark:bg-[#2e3039]" />
          <div className="h-5 w-16 animate-pulse rounded-full bg-[#f4f4f5] dark:bg-[#2e3039]" />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-8 w-24 animate-pulse rounded-lg bg-[#f4f4f5] dark:bg-[#2e3039]" />
          <div className="h-8 w-28 animate-pulse rounded-lg bg-[#f4f4f5] dark:bg-[#2e3039]" />
        </div>
      </div>

      {/* 88-day Consistency Streak Matrix skeleton */}
      <div className="rounded-xl bg-[#f4f4f5] p-4 dark:bg-[#2e3039]">
        <div className="mb-3 flex items-center justify-between">
          <div className="h-3.5 w-36 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
          <div className="h-3.5 w-40 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
        </div>
        <div className="rounded-lg bg-white p-4 dark:bg-[#19191f]">
          <div className="grid grid-cols-[repeat(22,minmax(0,1fr))] gap-1.5">
            {Array.from({ length: 88 }).map((_, idx) => (
              <div
                key={idx}
                className="h-7 animate-pulse rounded-[3px] bg-black/10 dark:bg-white/[0.06]"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Filter / Search / View toolbar skeleton */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl bg-[#f4f4f5] p-2 dark:bg-[#2e3039]">
        <div className="flex items-center gap-2">
          <div className="h-8 w-52 animate-pulse rounded-lg bg-black/5 dark:bg-[#19191f]" />
          <div className="h-8 w-56 animate-pulse rounded-lg bg-white dark:bg-[#19191f]" />
        </div>
        <div className="h-8 w-32 animate-pulse rounded-lg bg-black/5 dark:bg-[#19191f]" />
      </div>

      {/* Telemetry history card skeletons */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }).map((_, idx) => (
          <div
            key={idx}
            className="flex flex-col gap-3 rounded-xl bg-[#f4f4f5] p-3.5 dark:bg-[#2e3039]">
            <div className="flex items-center justify-between">
              <div className="h-3.5 w-20 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
              <div className="h-4 w-4 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
            </div>
            <div className="space-y-2.5 rounded-lg bg-white p-2.5 dark:bg-[#19191f]">
              {[75, 90, 62].map((pct, barIdx) => (
                <div key={barIdx} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <div className="h-2.5 w-10 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.06]" />
                    <div className="h-2.5 w-12 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-[2px] bg-black/[0.06] dark:bg-white/[0.06]">
                    <div
                      className="h-full animate-pulse rounded-[2px] bg-black/10 dark:bg-white/10"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between">
              <div className="h-3 w-12 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
              <div className="h-3 w-16 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
