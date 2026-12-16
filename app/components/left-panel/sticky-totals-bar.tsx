'use client'

import { useAuth } from '@/app/context/AuthContext'
import { useUserTargets } from '@/hooks/useUserTargets'
import { Button } from '@/components/ui/button'

interface StickyTotalsBarProps {
  totals: {
    calories: number
    protein: number
    carbs: number
  }
  foodCounts: Record<string, number>
  onClear: () => void
  onSaveDay: () => void
  isSaving?: boolean
}

const MACRO_COLORS = {
  calories: '#FF9800',
  protein: '#2196F3',
  carbs: '#4CAF50'
} as const

export default function StickyTotalsBar({
  totals,
  foodCounts,
  onClear,
  onSaveDay,
  isSaving = false
}: StickyTotalsBarProps) {
  const { session } = useAuth()
  const { targets } = useUserTargets(session)

  const totalSelectedCount = Object.values(foodCounts).reduce((sum, count) => sum + count, 0)
  const hasSelection = totalSelectedCount > 0

  const meters = [
    {
      key: 'calories',
      label: 'Calories',
      current: Math.round(totals.calories),
      target: targets.calories.target,
      unit: 'cal',
      color: MACRO_COLORS.calories
    },
    {
      key: 'protein',
      label: 'Protein',
      current: Number(totals.protein.toFixed(1)),
      target: targets.protein.target,
      unit: 'g',
      color: MACRO_COLORS.protein
    },
    {
      key: 'carbs',
      label: 'Carbs',
      current: Math.round(totals.carbs),
      target: targets.carbs.target,
      unit: 'g',
      color: MACRO_COLORS.carbs
    }
  ]

  return (
    <div className="sticky top-2 z-30 my-3 rounded-xl border border-black/10 bg-[#f4f4f5]/95 px-4 py-3 shadow-md backdrop-blur-md dark:border-white/10 dark:bg-[#2e3039]/95">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid min-w-[240px] flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
          {meters.map((meter) => {
            const pct = meter.target > 0 ? Math.min(100, (meter.current / meter.target) * 100) : 0
            return (
              <div key={meter.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="flex items-center gap-1.5 font-medium text-muted-foreground">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: meter.color }}
                    />
                    {meter.label}
                  </span>
                  <span className="font-semibold text-foreground">
                    {meter.current}
                    {meter.unit === 'g' ? 'g' : ''}{' '}
                    <span className="font-normal text-muted-foreground">
                      / {meter.target}
                      {meter.unit === 'g' ? 'g' : ' cal'}
                    </span>
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-black/10 dark:bg-[#19191f]">
                  <div
                    className="h-full rounded-[2px] transition-all duration-300"
                    style={{ width: `${pct.toFixed(1)}%`, backgroundColor: meter.color }}
                  />
                </div>
              </div>
            )
          })}
        </div>

        <div className="flex w-full shrink-0 items-center justify-end gap-2 border-t border-black/10 pt-2 dark:border-white/10 sm:w-auto sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
          <span className="rounded-full bg-black/5 px-2.5 py-1 text-xs font-medium tabular-nums text-foreground dark:bg-[#19191f]">
            {totalSelectedCount} selected
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClear}
            disabled={!hasSelection}
            className="h-8 border-black/10 bg-white px-2.5 text-xs hover:bg-black/5 dark:border-white/10 dark:bg-[#19191f] dark:hover:bg-[#383b46]">
            Clear
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onSaveDay}
            disabled={!hasSelection || isSaving}
            className="h-8 px-3 text-xs font-semibold">
            {isSaving ? 'Saving...' : 'Save Day'}
          </Button>
        </div>
      </div>
    </div>
  )
}
