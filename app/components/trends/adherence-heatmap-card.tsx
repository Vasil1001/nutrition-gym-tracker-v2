'use client'

import { useMemo, useRef, useState } from 'react'
import { format, subDays } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { buildAdherenceHeatmap, calculateProteinStreak } from '@/lib/nutrition-analytics'
import { FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { PixelFlameIcon, PixelTrophyIcon } from '@/app/components/pixel-icons'
import {
  AdherenceHeatmapGrid,
  AdherenceHeatmapLegend,
  type HeatmapMetric
} from './adherence-heatmap-grid'

interface AdherenceHeatmapCardProps {
  summaries: FoodSummary[]
  proteinTarget: number
  calorieTarget?: number
  carbsTarget?: number
  isLoading?: boolean
  referenceDate?: Date
}

export function AdherenceHeatmapCard({
  summaries,
  proteinTarget,
  calorieTarget = 0,
  carbsTarget = 0,
  isLoading = false,
  referenceDate
}: AdherenceHeatmapCardProps) {
  const [metric, setMetric] = useState<HeatmapMetric>('protein')
  const [periodOffset, setPeriodOffset] = useState(0)
  const [spotlightStreak, setSpotlightStreak] = useState(false)
  const hasPaginatedRef = useRef(false)
  const effectiveRef = useMemo(
    () => subDays(referenceDate ?? new Date(), periodOffset * 28),
    [referenceDate, periodOffset]
  )
  const prevRef = useMemo(() => subDays(effectiveRef, 28), [effectiveRef])

  const prevHeatmap = useMemo(
    () => buildAdherenceHeatmap(summaries, proteinTarget, 28, prevRef),
    [summaries, proteinTarget, prevRef]
  )
  const heatmap = useMemo(
    () => buildAdherenceHeatmap(summaries, proteinTarget, 28, effectiveRef),
    [summaries, proteinTarget, effectiveRef]
  )
  const streak = useMemo(
    () => calculateProteinStreak(summaries, proteinTarget, referenceDate),
    [summaries, proteinTarget, referenceDate]
  )

  const allCells = useMemo(
    () => [...prevHeatmap.cells, ...heatmap.cells],
    [prevHeatmap.cells, heatmap.cells]
  )

  const defaultSelectedKey = useMemo(() => {
    const lastLogged = [...heatmap.cells].reverse().find((cell) => cell.summary !== null)
    return lastLogged?.dateKey ?? heatmap.cells[heatmap.cells.length - 1]?.dateKey ?? null
  }, [heatmap.cells])

  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const activeCell =
    allCells.find((cell) => cell.dateKey === (selectedKey ?? defaultSelectedKey)) ?? null

  const prevRangeLabel =
    prevHeatmap.cells.length > 0
      ? `${format(prevHeatmap.cells[0].date, 'MMM d')} – ${format(prevHeatmap.cells[prevHeatmap.cells.length - 1].date, 'MMM d')}`
      : 'Previous 28d'
  const currentRangeLabel =
    heatmap.cells.length > 0
      ? `${format(heatmap.cells[0].date, 'MMM d')} – ${format(heatmap.cells[heatmap.cells.length - 1].date, 'MMM d')}`
      : 'Last 28d'

  const activeStreakKeys = useMemo(() => {
    const keys = new Set<string>()
    if (metric !== 'protein' || streak.currentStreak <= 0 || periodOffset !== 0) return keys
    const reversed = [...heatmap.cells].reverse()
    let started = false
    for (const cell of reversed) {
      if (cell.status === 'hit') {
        started = true
        keys.add(cell.dateKey)
        if (keys.size >= streak.currentStreak) break
      } else if (started) {
        break
      }
    }
    return keys
  }, [metric, heatmap.cells, streak.currentStreak, periodOffset])

  const shouldAnimateSweep = periodOffset === 0 && !hasPaginatedRef.current

  const hitCountForMetric = useMemo(() => {
    if (metric === 'calories') {
      if (calorieTarget <= 0) return 0
      return heatmap.cells.filter(
        (c) =>
          c.summary !== null &&
          c.calories >= calorieTarget * 0.85 &&
          c.calories <= calorieTarget * 1.15
      ).length
    }
    if (metric === 'carbs') {
      if (carbsTarget <= 0) return 0
      return heatmap.cells.filter((c) => c.summary !== null && c.carbs >= carbsTarget).length
    }
    return heatmap.hitCount
  }, [metric, heatmap.cells, heatmap.hitCount, calorieTarget, carbsTarget])

  const metricLabel =
    metric === 'calories' ? 'Calorie' : metric === 'carbs' ? 'Carb' : 'Protein'

  return (
    <div className="rounded-xl border border-hairline bg-surface p-4">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {metricLabel} Consistency (28d)
          </h2>
          <p className="mt-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
            {hitCountForMetric}/{heatmap.totalDays} days hit · {heatmap.loggedCount} logged
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs tabular-nums">
          <div
            role="group"
            aria-label="Select consistency metric"
            className="inline-flex items-center rounded-md border border-hairline bg-surface p-0.5 dark:bg-surface-inset">
            {(
              [
                { key: 'protein', label: 'Protein' },
                { key: 'calories', label: 'Calories' },
                { key: 'carbs', label: 'Carbs' }
              ] as const
            ).map((option) => (
              <button
                key={option.key}
                type="button"
                aria-pressed={metric === option.key}
                onClick={() => setMetric(option.key)}
                className={cn(
                  'rounded-[4px] px-2 py-0.5 font-mono text-[10px] font-medium transition-colors',
                  metric === option.key
                    ? 'bg-white text-foreground shadow-sm dark:bg-surface'
                    : 'text-muted-foreground hover:text-foreground'
                )}>
                {option.label}
              </button>
            ))}
          </div>
          <div className="inline-flex items-center gap-0.5">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => {
                hasPaginatedRef.current = true
                setPeriodOffset((prev) => prev + 1)
              }}
              className="inline-flex h-5 w-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-black/10 hover:text-foreground dark:hover:bg-white/10">
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Next month"
              disabled={periodOffset === 0}
              onClick={() => {
                hasPaginatedRef.current = true
                setPeriodOffset((prev) => Math.max(0, prev - 1))
              }}
              className="inline-flex h-5 w-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-black/10 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35 dark:hover:bg-white/10">
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {metric === 'protein' && streak.currentStreak >= 2 && (
            <span
              onMouseEnter={() => periodOffset === 0 && setSpotlightStreak(true)}
              onMouseLeave={() => setSpotlightStreak(false)}
              className="inline-flex cursor-default items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-600 transition-colors hover:bg-amber-500/25 dark:text-amber-400">
              <PixelFlameIcon width={10} height={11} className="animate-gram-flame" />
              {streak.currentStreak}d
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-full bg-black/5 px-2 py-0.5 font-medium text-muted-foreground dark:bg-surface-inset">
            <PixelTrophyIcon width={11} height={11} />
            Best {streak.longestStreak}d
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 rounded-lg border border-black/[0.06] bg-surface-inset p-3.5 dark:border-white/[0.07] sm:grid-cols-2">
          {[0, 1].map((panel) => (
            <div key={panel} className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: 28 }).map((_, idx) => (
                <Skeleton key={idx} className="h-8 w-full rounded-[4px]" />
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-black/[0.06] bg-surface-inset p-3.5 dark:border-white/[0.07]">
          <div className="flex flex-col gap-4 sm:flex-row sm:gap-5">
            <AdherenceHeatmapGrid
              cells={prevHeatmap.cells}
              label={prevRangeLabel}
              metric={metric}
              calorieTarget={calorieTarget}
              carbsTarget={carbsTarget}
              activeDateKey={activeCell?.dateKey ?? null}
              activeStreakKeys={activeStreakKeys}
              spotlightStreak={spotlightStreak}
              shouldAnimateSweep={shouldAnimateSweep}
              dimmed
              onSelectKey={setSelectedKey}
            />
            <div className="hidden w-px shrink-0 bg-black/10 dark:bg-white/10 sm:block" />
            <AdherenceHeatmapGrid
              cells={heatmap.cells}
              label={currentRangeLabel}
              metric={metric}
              calorieTarget={calorieTarget}
              carbsTarget={carbsTarget}
              activeDateKey={activeCell?.dateKey ?? null}
              activeStreakKeys={activeStreakKeys}
              spotlightStreak={spotlightStreak}
              shouldAnimateSweep={shouldAnimateSweep}
              onSelectKey={setSelectedKey}
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-2.5 text-[11px] dark:border-white/10">
            {activeCell?.summary ? (
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 tabular-nums">
                <span className="font-semibold text-foreground">
                  {activeCell.weekdayLabel}, {activeCell.shortDate}
                </span>
                <span
                  className={cn(
                    'text-sky-600 dark:text-[#38BDF8]',
                    metric === 'protein' ? 'font-bold' : 'font-medium opacity-85'
                  )}>
                  {activeCell.protein}g protein
                </span>
                <span
                  className={cn(
                    'text-amber-600 dark:text-[#FBBF24]',
                    metric === 'calories' ? 'font-bold' : 'font-medium opacity-85'
                  )}>
                  {activeCell.calories.toLocaleString()} cal
                </span>
                <span
                  className={cn(
                    'text-emerald-600 dark:text-brand-lime',
                    metric === 'carbs' ? 'font-bold' : 'font-medium opacity-85'
                  )}>
                  {activeCell.carbs}g carbs
                </span>
              </div>
            ) : (
              <span className="text-muted-foreground">
                {activeCell ? `${activeCell.shortDate}: No day saved` : 'Select a day'}
              </span>
            )}

            <AdherenceHeatmapLegend metric={metric} />
          </div>
        </div>
      )}
    </div>
  )
}
