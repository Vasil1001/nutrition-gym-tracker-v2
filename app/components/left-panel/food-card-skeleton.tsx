import { Card } from '@/components/ui/card'

export default function FoodCardSkeleton() {
  return (
    <div>
      <Card className="relative flex flex-col justify-between overflow-hidden rounded-xl border-0 bg-[#f4f4f5] p-3 ring-1 ring-inset ring-black/5 dark:bg-[#2e3039] dark:ring-transparent">
        <div className="mb-3.5 flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="h-5 w-2/3 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
            <div className="h-4 w-2/5 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className="h-6 w-6 animate-pulse rounded-md bg-black/[0.06] dark:bg-white/[0.05]" />
            <div className="h-5 w-6 animate-pulse rounded-md bg-black/[0.05] dark:bg-white/[0.04]" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="space-y-1">
              <div className="h-4 w-10 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
              <div className="h-3 w-12 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
              <div className="h-1.5 w-full animate-pulse rounded-[2px] bg-black/10 dark:bg-[#19191f]" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
