import { Card } from '@/components/ui/card'

export default function FoodCardSkeleton() {
  return (
    <div>
      <Card className="relative flex min-h-[122px] flex-col justify-between overflow-hidden rounded-xl border-0 bg-[#f4f4f5] p-3 ring-1 ring-inset ring-black/5 dark:bg-[#2e3039] dark:ring-transparent">
        <div className="space-y-2">
          <div className="h-4 w-2/3 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
          <div className="h-3 w-1/3 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
        </div>
        <div className="h-6 w-full animate-pulse rounded-md bg-black/[0.06] dark:bg-white/[0.05]" />
      </Card>
    </div>
  )
}
