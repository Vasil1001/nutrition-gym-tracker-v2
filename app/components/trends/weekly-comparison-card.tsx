'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { format, subDays } from 'date-fns'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { buildWeeklyComparison } from '@/lib/nutrition-analytics'
import { FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'
import {
  PixelCarbIcon,
  PixelFlameIcon,
  PixelProteinIcon,
  PixelTargetIcon
} from '@/app/components/pixel-icons'

interface WeeklyComparisonCardProps {
  summaries: FoodSummary[]
  proteinTarget: number
  isLoading?: boolean
  referenceDate?: Date
}

function DeltaPill({ value, suffix = '%' }: { value: number | null; suffix?: string }) {
  if (value === null) {
    return (
      <span className="rounded bg-black/5 px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground dark:bg-white/[0.06]">
        No prior
      </span>
    )
  }
  return (
    <span
      className={cn(
        'rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums',
        value > 0
          ? 'bg-emerald-500/15 text-emerald-600 dark:text-[#84E83B]'
          : value < 0
            ? 'bg-amber-500/15 text-amber-600 dark:text-[#FFB000]'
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
  const [weekOffset, setWeekOffset] = useState(0)
  const effectiveRef = useMemo(
    () => subDays(referenceDate ?? new Date(), weekOffset * 7),
    [referenceDate, weekOffset]
  )
  const comparison = useMemo(
    () => buildWeeklyComparison(summaries, proteinTarget, effectiveRef),
    [summaries, proteinTarget, effectiveRef]
  )

  const { currentWeek, previousWeek } = comparison
  const subtitleRange =
    weekOffset === 0
      ? `${currentWeek.loggedDays}d logged vs ${previousWeek.loggedDays}d prior`
      : `${format(subDays(effectiveRef, 6), 'MMM d')} – ${format(effectiveRef, 'MMM d')} · ${currentWeek.loggedDays}d vs ${previousWeek.loggedDays}d prior`

  const tiles = [
    {
      key: 'protein' as const,
      label: 'Avg Protein',
      current: `${currentWeek.avgProtein}g`,
      previous: previousWeek.loggedDays > 0 ? `${previousWeek.avgProtein}g` : '—',
      delta: comparison.proteinDeltaPct,
      suffix: '%'
    },
    {
      key: 'calories' as const,
      label: 'Avg Calories',
      current: `${currentWeek.avgCalories.toLocaleString()} cal`,
      previous:
        previousWeek.loggedDays > 0 ? `${previousWeek.avgCalories.toLocaleString()} cal` : '—',
      delta: comparison.caloriesDeltaPct,
      suffix: '%'
    },
    {
      key: 'carbs' as const,
      label: 'Avg Carbs',
      current: `${currentWeek.avgCarbs}g`,
      previous: previousWeek.loggedDays > 0 ? `${previousWeek.avgCarbs}g` : '—',
      delta: comparison.carbsDeltaPct,
      suffix: '%'
    },
    {
      key: 'hitRate' as const,
      label: 'Protein Hit Rate',
      current: `${currentWeek.hitRatePct}%`,
      previous: previousWeek.loggedDays > 0 ? `${previousWeek.hitRatePct}%` : '—',
      delta: comparison.hitRateDeltaPct,
      suffix: ' pts'
    }
  ]

  return (
    <section className="flex flex-col rounded-xl border border-black/[0.08] bg-[#f4f4f5] p-4 dark:border-white/[0.09] dark:bg-[#2e3039]">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {weekOffset === 0 ? 'This Week vs Prior Week' : 'Week Comparison'}
          </h2>
          <p className="mt-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
            {subtitleRange}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-0.5">
            <button
              type="button"
              aria-label="Previous week comparison"
              onClick={() => setWeekOffset((prev) => prev + 1)}
              className="inline-flex h-5 w-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-black/10 hover:text-foreground dark:hover:bg-white/10">
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Next week comparison"
              disabled={weekOffset === 0}
              onClick={() => setWeekOffset((prev) => Math.max(0, prev - 1))}
              className="inline-flex h-5 w-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-black/10 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35 dark:hover:bg-white/10">
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <Link
            href="/history"
            className="inline-flex items-center gap-1 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground">
            <span>88d matrix</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-2.5">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-[88px] animate-pulse rounded-lg border border-black/[0.06] bg-white dark:border-white/[0.07] dark:bg-[#19191f]"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          {tiles.map((tile) => (
            <div
              key={tile.label}
              className="flex flex-col justify-between rounded-lg border border-black/[0.06] bg-white p-3 dark:border-white/[0.07] dark:bg-[#19191f]">
              <div className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                {tile.key === 'protein' ? (
                  <PixelProteinIcon width={11} height={11} className="animate-gram-float" />
                ) : tile.key === 'calories' ? (
                  <PixelFlameIcon width={10} height={11} className="animate-gram-flame" />
                ) : tile.key === 'carbs' ? (
                  <PixelCarbIcon width={11} height={11} className="animate-gram-sway" />
                ) : (
                  <PixelTargetIcon width={11} height={11} />
                )}
                <span>{tile.label}</span>
              </div>
              <p className="mt-1.5 text-lg font-bold tabular-nums text-foreground">
                {currentWeek.loggedDays > 0 ? tile.current : '—'}
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
                <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                  Prior {tile.previous}
                </span>
                <DeltaPill value={tile.delta} suffix={tile.suffix} />
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && previousWeek.loggedDays === 0 && (
        <p className="mt-2.5 font-mono text-[11px] text-muted-foreground">
          Keep logging into next week to unlock week-over-week comparison deltas.
        </p>
      )}
    </section>
  )
}
