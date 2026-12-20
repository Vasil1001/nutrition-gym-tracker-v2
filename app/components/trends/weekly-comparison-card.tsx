'use client'

import { useMemo } from 'react'
import { buildWeeklyComparison } from '@/lib/nutrition-analytics'
import { FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'

interface WeeklyComparisonCardProps {
  summaries: FoodSummary[]
  proteinTarget: number
  isLoading?: boolean
  referenceDate?: Date
}

function DeltaPill({ value, suffix = '%' }: { value: number | null; suffix?: string }) {
  if (value === null) {
    return (
      <span className="rounded-full bg-black/5 px-2 py-0.5 text-[10px] font-medium text-muted-foreground dark:bg-white/[0.06]">
        No prior week
      </span>
    )
  }
  return (
    <span
      className={cn(
        'rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums',
        value > 0
          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
          : value < 0
            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
            : 'bg-black/5 text-muted-foreground dark:bg-white/[0.06]'
      )}>
      {value > 0 ? '+' : ''}
      {value}
      {suffix}
    </span>
  )
}

export function WeeklyComparisonCard({
  summaries,
  proteinTarget,
  isLoading = false,
  referenceDate
}: WeeklyComparisonCardProps) {
  const comparison = useMemo(
    () => buildWeeklyComparison(summaries, proteinTarget, referenceDate),
    [summaries, proteinTarget, referenceDate]
  )

  const { currentWeek, previousWeek } = comparison

  const tiles = [
    {
      label: 'Avg Protein',
      current: `${currentWeek.avgProtein}g`,
      previous: previousWeek.loggedDays > 0 ? `${previousWeek.avgProtein}g` : '—',
      delta: comparison.proteinDeltaPct,
      suffix: '%',
      dotColor: '#2196F3'
    },
    {
      label: 'Avg Calories',
      current: `${currentWeek.avgCalories.toLocaleString()} cal`,
      previous:
        previousWeek.loggedDays > 0 ? `${previousWeek.avgCalories.toLocaleString()} cal` : '—',
      delta: comparison.caloriesDeltaPct,
      suffix: '%',
      dotColor: '#FF9800'
    },
    {
      label: 'Avg Carbs',
      current: `${currentWeek.avgCarbs}g`,
      previous: previousWeek.loggedDays > 0 ? `${previousWeek.avgCarbs}g` : '—',
      delta: comparison.carbsDeltaPct,
      suffix: '%',
      dotColor: '#4CAF50'
    },
    {
      label: 'Protein Hit Rate',
      current: `${currentWeek.hitRatePct}%`,
      previous: previousWeek.loggedDays > 0 ? `${previousWeek.hitRatePct}%` : '—',
      delta: comparison.hitRateDeltaPct,
      suffix: ' pts',
      dotColor: '#10b981'
    }
  ]

  return (
    <div className="rounded-xl border border-black/5 bg-[#f4f4f5] p-4 dark:border-transparent dark:bg-[#2e3039]">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            This Week vs Prior Week
          </h2>
          <p className="text-xs tabular-nums text-muted-foreground">
            {currentWeek.loggedDays}d logged vs {previousWeek.loggedDays}d prior
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-2.5">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-[88px] animate-pulse rounded-xl bg-white dark:bg-[#19191f]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          {tiles.map((tile) => (
            <div key={tile.label} className="rounded-xl bg-white p-3 dark:bg-[#19191f]">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: tile.dotColor }}
                />
                <span>{tile.label}</span>
              </div>
              <p className="mt-1.5 text-lg font-bold tabular-nums text-foreground">
                {currentWeek.loggedDays > 0 ? tile.current : '—'}
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
                <span className="text-[11px] tabular-nums text-muted-foreground">
                  Prior {tile.previous}
                </span>
                <DeltaPill value={tile.delta} suffix={tile.suffix} />
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && previousWeek.loggedDays === 0 && (
        <p className="mt-3 text-xs text-muted-foreground">
          Keep logging into next week to unlock week-over-week comparison deltas.
        </p>
      )}
    </div>
  )
}
