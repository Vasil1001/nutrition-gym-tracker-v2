export default function TrendsLoading() {
  return (
    <div className="space-y-4 pb-10 pt-4">
      <div className="flex items-center justify-between">
        <div className="h-6 w-40 animate-pulse rounded-lg bg-[#f4f4f5] dark:bg-[#2e3039]" />
        <div className="h-8 w-52 animate-pulse rounded-lg bg-[#f4f4f5] dark:bg-[#2e3039]" />
      </div>
      <div className="h-72 animate-pulse rounded-xl bg-[#f4f4f5] dark:bg-[#2e3039]" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="h-56 animate-pulse rounded-xl bg-[#f4f4f5] dark:bg-[#2e3039]" />
        <div className="h-56 animate-pulse rounded-xl bg-[#f4f4f5] dark:bg-[#2e3039]" />
      </div>
    </div>
  )
}
