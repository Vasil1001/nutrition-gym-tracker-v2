export default function TrendsLoading() {
  return (
    <div className="space-y-4 pb-10 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-44 animate-pulse rounded-lg bg-[#f4f4f5] dark:bg-[#2e3039]" />
          <div className="h-5 w-36 animate-pulse rounded-full bg-[#f4f4f5] dark:bg-[#2e3039]" />
        </div>
        <div className="h-9 w-48 animate-pulse rounded-xl bg-[#f4f4f5] dark:bg-[#19191f]" />
      </div>

      {/* Metric Trend Line Chart skeleton */}
      <div className="rounded-xl bg-[#f4f4f5] p-4 dark:bg-[#2e3039] sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="h-5 w-32 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
          <div className="h-8 w-52 animate-pulse rounded-xl bg-black/5 dark:bg-[#19191f]" />
        </div>
        <div className="mb-4 grid grid-cols-3 gap-2.5">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-16 animate-pulse rounded-xl bg-white dark:bg-[#19191f]" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-xl bg-white dark:bg-[#19191f]" />
      </div>

      {/* 7-Day Macro Cadence Equalizer skeleton */}
      <div className="rounded-xl bg-[#f4f4f5] p-4 dark:bg-[#2e3039] sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="h-4 w-44 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
          <div className="h-4 w-40 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.06]" />
        </div>
        <div className="flex h-[168px] items-end gap-4 rounded-xl bg-white px-4 pb-8 pt-6 dark:bg-[#19191f]">
          {[65, 45, 80, 95, 55, 88, 70].map((height, idx) => (
            <div
              key={idx}
              className="flex-1 animate-pulse rounded-sm bg-black/10 dark:bg-white/[0.08]"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </div>

      {/* Side-by-side Protein Consistency & Week Comparison skeletons */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl bg-[#f4f4f5] p-4 dark:bg-[#2e3039]">
          <div className="mb-3 h-5 w-44 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
          <div className="grid gap-4 rounded-xl bg-white p-3.5 dark:bg-[#19191f] sm:grid-cols-2">
            {[0, 1].map((panel) => (
              <div key={panel} className="grid grid-cols-7 gap-1.5">
                {Array.from({ length: 28 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-8 animate-pulse rounded-[4px] bg-black/10 dark:bg-white/[0.06]"
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl bg-[#f4f4f5] p-4 dark:bg-[#2e3039]">
          <div className="mb-3 h-5 w-44 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
          <div className="grid grid-cols-2 gap-2.5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="h-[88px] animate-pulse rounded-xl bg-white dark:bg-[#19191f]" />
            ))}
          </div>
        </div>
      </div>

      {/* Top Foods Breakdown skeleton */}
      <div className="rounded-xl bg-[#f4f4f5] p-4 dark:bg-[#2e3039]">
        <div className="mb-3 h-5 w-52 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
        <div className="space-y-2 rounded-xl bg-white p-3 dark:bg-[#19191f]">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-10 animate-pulse rounded-lg bg-black/5 dark:bg-white/5" />
          ))}
        </div>
      </div>
    </div>
  )
}
