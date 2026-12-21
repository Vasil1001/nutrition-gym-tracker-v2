export default function TrendsLoading() {
  return (
    <div className="pb-10 pt-0">
      {/* 4-block architectural KPI row skeleton (flush under navbar) */}
      <div
        aria-hidden="true"
        className="border-b border-black/10 bg-background dark:border-white/[0.09]">
        <div className="grid grid-cols-2 lg:grid-cols-4">
          <div className="border-b border-r border-black/10 py-4 pr-4 dark:border-white/[0.09] sm:pr-5 lg:border-b-0">
            <div className="h-3 w-24 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
            <div className="mt-2.5 h-8 w-28 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
            <div className="mt-3 h-1 w-full animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.06]" />
          </div>
          <div className="border-b border-black/10 py-4 pl-4 dark:border-white/[0.09] sm:px-5 lg:border-b-0 lg:border-r">
            <div className="h-3 w-28 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
            <div className="mt-2.5 h-8 w-24 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
            <div className="mt-3 h-1 w-full animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.06]" />
          </div>
          <div className="border-r border-black/10 py-4 pr-4 dark:border-white/[0.09] sm:pr-5 lg:px-5">
            <div className="h-3 w-24 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
            <div className="mt-2.5 h-8 w-20 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
            <div className="mt-3 h-1 w-full animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.06]" />
          </div>
          <div className="flex flex-col justify-between py-4 pl-4 sm:pl-5">
            <div className="h-3 w-20 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
            <div className="mt-2.5 flex items-end justify-between gap-2">
              <div className="space-y-1.5">
                <div className="h-6 w-24 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
                <div className="h-2.5 w-24 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.06]" />
              </div>
              <div className="h-8 w-36 animate-pulse rounded-md bg-black/10 dark:bg-white/[0.08]" />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4 pt-4">
        {/* Weekly calorie balance skeleton */}
        <div className="h-28 animate-pulse rounded-xl bg-[#f4f4f5] dark:bg-[#2e3039]" />

        {/* Main trend chart skeleton */}
        <div className="h-[380px] animate-pulse rounded-xl bg-[#f4f4f5] dark:bg-[#2e3039]" />

        {/* Macro equalizer skeleton */}
        <div className="h-[230px] animate-pulse rounded-xl bg-[#f4f4f5] dark:bg-[#2e3039]" />

        {/* Side-by-side cards skeleton */}
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="h-64 animate-pulse rounded-xl bg-[#f4f4f5] dark:bg-[#2e3039]" />
          <div className="h-64 animate-pulse rounded-xl bg-[#f4f4f5] dark:bg-[#2e3039]" />
        </div>

        {/* Top foods breakdown skeleton */}
        <div className="h-56 animate-pulse rounded-xl bg-[#f4f4f5] dark:bg-[#2e3039]" />
      </div>
    </div>
  )
}
