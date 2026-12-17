'use client'

import { useAuth } from '@/app/context/AuthContext'
import { useUserTargets } from '@/hooks/useUserTargets'
import { Button } from '@/components/ui/button'
import { MacroKey, MacroTooltip } from '@/app/components/macro-tooltip'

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

  const meters: {
    key: MacroKey
    label: string
    current: number
    compactValue: string
    target: number
    unit: 'cal' | 'g'
    color: string
  }[] = [
    {
      key: 'calories',
      label: 'Calories',
      current: Math.round(totals.calories),
      compactValue: `${Math.round(totals.calories)}`,
      target: targets.calories.target,
      unit: 'cal',
      color: MACRO_COLORS.calories
    },
    {
      key: 'protein',
      label: 'Protein',
      current: Number(totals.protein.toFixed(1)),
      compactValue: `${Math.round(totals.protein)}g`,
      target: targets.protein.target,
      unit: 'g',
      color: MACRO_COLORS.protein
    },
    {
      key: 'carbs',
      label: 'Carbs',
      current: Math.round(totals.carbs),
      compactValue: `${Math.round(totals.carbs)}g`,
      target: targets.carbs.target,
      unit: 'g',
      color: MACRO_COLORS.carbs
    }
  ]

  return (
    <div className="sticky top-2 z-30 my-3 rounded-xl border border-black/15 bg-[#f4f4f5]/95 shadow-[0_8px_28px_rgba(0,0,0,0.16)] ring-1 ring-black/5 backdrop-blur-md dark:border-white/20 dark:bg-[#262831]/95 dark:shadow-[0_10px_32px_rgba(0,0,0,0.6)] dark:ring-white/10">
      {/* Compact mobile bar (< sm) */}
      <div className="px-3 py-2 sm:hidden">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5 text-xs font-semibold tabular-nums text-foreground">
            {meters.map((meter) => (
              <span key={meter.key} className="inline-flex items-center gap-1 whitespace-nowrap">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: meter.color }}
                />
                {meter.compactValue}
              </span>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {hasSelection && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onClear}
                className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground">
                Clear
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={onSaveDay}
              disabled={!hasSelection || isSaving}
              className="h-7 px-2.5 text-xs font-semibold">
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>

        <div className="mt-1.5 grid grid-cols-3 gap-1.5">
          {meters.map((meter) => {
            const pct = meter.target > 0 ? Math.min(100, (meter.current / meter.target) * 100) : 0
            return (
              <div
                key={meter.key}
                className="h-1 w-full overflow-hidden rounded-full bg-black/10 dark:bg-[#19191f]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${pct.toFixed(1)}%`, backgroundColor: meter.color }}
                />
              </div>
            )
          })}
        </div>
      </div>

      {/* Single-row split-screen & desktop bar (>= sm) */}
      <div className="hidden items-center justify-between gap-3 px-4 py-2.5 sm:flex">
        <div className="grid min-w-0 flex-1 grid-cols-3 gap-2.5 lg:gap-3">
          {meters.map((meter) => {
            const pct = meter.target > 0 ? Math.min(100, (meter.current / meter.target) * 100) : 0
            return (
              <div key={meter.key} className="min-w-0 space-y-1">
                <div className="flex flex-col gap-0.5 text-xs tabular-nums xl:flex-row xl:items-center xl:justify-between">
                  <MacroTooltip macro={meter.key} showIcon>
                    <span className="flex items-center gap-1.5 whitespace-nowrap font-medium text-muted-foreground">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: meter.color }}
                      />
                      {meter.label}
                    </span>
                  </MacroTooltip>
                  <span className="whitespace-nowrap font-semibold text-foreground">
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

        <div className="flex shrink-0 items-center gap-2 border-l border-black/10 pl-3 dark:border-white/10">
          <span className="hidden rounded-full bg-black/5 px-2.5 py-1 text-xs font-medium tabular-nums text-foreground dark:bg-[#19191f] xl:inline-flex">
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
