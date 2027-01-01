import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export default function FoodCardSkeleton() {
  return (
    <div>
      <Card className="relative flex flex-col justify-between overflow-hidden rounded-xl border-0 bg-surface p-3 ring-1 ring-inset ring-black/5 dark:ring-transparent">
        <div className="mb-3.5 flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-1.5">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton tone="subtle" className="h-4 w-2/5" />
          </div>
          <div className="flex flex-col items-end gap-1">
            <Skeleton tone="subtle" className="h-6 w-6 rounded-md" />
            <Skeleton tone="subtle" className="h-5 w-6 rounded-md" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="space-y-1">
              <Skeleton className="h-4 w-10" />
              <Skeleton tone="subtle" className="h-3 w-12" />
              <Skeleton tone="inset" className="h-1.5 w-full rounded-[2px]" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
