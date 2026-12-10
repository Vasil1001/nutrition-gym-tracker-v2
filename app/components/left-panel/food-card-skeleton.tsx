import { Card } from '@/components/ui/card'

export default function FoodCardSkeleton() {
  return (
    <div>
      <Card className="relative flex h-full flex-col justify-between overflow-hidden rounded-xl border border-transparent bg-[#f4f4f5]/60 p-3.5 dark:bg-[#2e3039]/60">
        <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent" />
        <div className="mb-3.5 space-y-1.5">
          <div className="h-4 w-32 animate-pulse rounded bg-muted/60" />
          <div className="h-3 w-20 animate-pulse rounded bg-muted/60" />
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="h-4 w-10 animate-pulse rounded bg-muted/60" />
              <div className="h-3 w-12 animate-pulse rounded bg-muted/60" />
              <div className="h-1.5 w-full animate-pulse rounded-[2px] bg-muted/60" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
