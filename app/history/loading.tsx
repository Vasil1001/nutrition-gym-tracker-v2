export default function HistoryLoading() {
  return (
    <div className="pb-10 pt-0">
      {/* 4-block architectural KPI row skeleton (flush under navbar) */}
      <div
        aria-hidden="true"
        className="border-b border-black/10 bg-background dark:border-white/[0.09]">
        <div className="grid grid-cols-2 xl:grid-cols-4">
          <div className="border-b border-r border-black/10 py-4 pr-4 dark:border-white/[0.09] sm:pr-5 xl:border-b-0">
            <div className="h-3 w-24 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
            <div className="mt-2.5 h-8 w-28 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
            <div className="mt-3 h-1 w-full animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.06]" />
          </div>
          <div className="border-b border-black/10 py-4 pl-4 dark:border-white/[0.09] sm:px-5 xl:border-b-0 xl:border-r">
            <div className="h-3 w-28 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
            <div className="mt-2.5 h-8 w-24 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
            <div className="mt-3 h-1 w-full animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.06]" />
          </div>
          <div className="border-r border-black/10 py-4 pr-4 dark:border-white/[0.09] sm:pr-5 xl:px-5">
            <div className="h-3 w-24 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
            <div className="mt-2.5 h-8 w-20 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
            <div className="mt-3 h-1 w-full animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.06]" />
          </div>
          <div className="flex flex-col justify-between py-4 pl-4 sm:pl-5">
            <div className="h-3 w-24 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
            <div className="mt-2.5 flex items-end justify-between gap-2">
              <div className="space-y-1.5">
                <div className="h-6 w-24 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
                <div className="h-2.5 w-20 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.06]" />
              </div>
              <div className="flex gap-1.5">
                <div className="h-8 w-14 animate-pulse rounded-md bg-black/10 dark:bg-white/[0.08]" />
                <div className="h-8 w-16 animate-pulse rounded-md bg-black/10 dark:bg-white/[0.08]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4 pt-4">
        {/* Consistency matrix skeleton */}
        <div className="h-[172px] animate-pulse rounded-xl bg-[#f4f4f5] dark:bg-[#2e3039]" />

        {/* Filter toolbar skeleton */}
        <div className="h-12 animate-pulse rounded-xl bg-[#f4f4f5] dark:bg-[#2e3039]" />

        {/* Card grid skeleton */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div
              key={idx}
              className="h-[176px] animate-pulse rounded-xl bg-[#f4f4f5] dark:bg-[#2e3039]"
            />
          ))}
        </div>
      </div>
    </div>
  )
}
