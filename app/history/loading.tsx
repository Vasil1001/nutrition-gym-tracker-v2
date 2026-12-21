export default function HistoryLoading() {
  return (
    <div className="space-y-4 pb-10 pt-4">
      <div className="flex items-center justify-between">
        <div className="h-6 w-36 animate-pulse rounded-lg bg-[#f4f4f5] dark:bg-[#2e3039]" />
        <div className="h-8 w-44 animate-pulse rounded-lg bg-[#f4f4f5] dark:bg-[#2e3039]" />
      </div>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-44 animate-pulse rounded-xl bg-[#f4f4f5] dark:bg-[#2e3039]"
          />
        ))}
      </div>
    </div>
  )
}
