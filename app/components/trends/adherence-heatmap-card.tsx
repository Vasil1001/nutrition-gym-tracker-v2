'use client'

import { useMemo, useRef, useState } from 'react'
import { format, subDays } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  buildAdherenceHeatmap,
  calculateProteinStreak,
  HeatmapCell
} from '@/lib/nutrition-analytics'
import { FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'
import { PixelFlameIcon, PixelTrophyIcon } from '@/app/components/pixel-icons'

type HeatmapMetric = 'protein' | 'calories' | 'carbs'

interface AdherenceHeatmapCardProps {
  summaries: FoodSummary[]
  proteinTarget: number
  calorieTarget?: number
  carbsTarget?: number
  isLoading?: boolean
  referenceDate?: Date
}

function getMetricCellClass(
  metric: HeatmapMetric,
  cell: HeatmapCell,
  calorieTarget: number,
  carbsTarget: number
) {
  if (!cell.summary) {
    return 'bg-black/[0.06] text-muted-foreground hover:bg-black/10 dark:bg-white/[0.06] dark:hover:bg-white/10'
  }

  if (metric === 'calories') {
    if (calorieTarget <= 0) {
      return 'bg-[#FBBF24]/45 text-foreground hover:bg-[#FBBF24]/60'
    }
    const ratio = cell.calories / calorieTarget
    if (ratio > 1.15) return 'bg-[#F97316] text-white hover:bg-[#ea580c]'
    if (ratio >= 0.85) return 'bg-[#FBBF24] text-[#0f0f12] hover:bg-[#f59e0b]'
    if (ratio >= 0.5) return 'bg-[#FCD34D]/45 text-foreground hover:bg-[#FCD34D]/60'
    return 'bg-[#FDE68A]/20 text-foreground hover:bg-[#FDE68A]/35'
  }

  if (metric === 'carbs') {
    if (carbsTarget <= 0) {
      return 'bg-[#84E83B]/45 text-foreground hover:bg-[#84E83B]/60'
    }
    const ratio = cell.carbs / carbsTarget
    if (ratio >= 1) return 'bg-[#84E83B] text-[#0f1410] hover:bg-[#77d830]'
    if (ratio >= 0.75) return 'bg-[#84E83B]/45 text-foreground hover:bg-[#84E83B]/60'
    return 'bg-slate-400/35 text-foreground hover:bg-slate-400/50 dark:bg-slate-500/40 dark:hover:bg-slate-500/55'
  }

  if (cell.status === 'hit') return 'bg-[#38BDF8] text-[#0b1926] hover:bg-[#22aef0]'
  if (cell.status === 'close') return 'bg-[#38BDF8]/45 text-foreground hover:bg-[#38BDF8]/60'
  return 'bg-slate-400/35 text-foreground hover:bg-slate-400/50 dark:bg-slate-500/40 dark:hover:bg-slate-500/55'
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

  const renderGrid = (cells: HeatmapCell[], label: string, dimmed = false) => (
    <div className="min-w-0 flex-1 space-y-1.5">
      <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground">
        <span>{label}</span>
      </div>
      <div className={cn('grid grid-cols-7 gap-1.5', dimmed && 'opacity-85')}>
        {cells.map((cell, idx) => {
          const isSelected = activeCell?.dateKey === cell.dateKey
          const isDimmedBySpotlight = spotlightStreak && !activeStreakKeys.has(cell.dateKey)
          const colIdx = idx % 7
          const rowIdx = Math.floor(idx / 7)
          const cellLabel = cell.summary
            ? `${cell.shortDate}: ${cell.protein}g protein, ${cell.calories} cal, ${cell.carbs}g carbs`
            : `${cell.shortDate}: No entry`
          return (
            <button
              key={cell.dateKey}
              type="button"
              aria-label={cellLabel}
              title={cellLabel}
              onClick={() => setSelectedKey(cell.dateKey)}
              onFocus={() => setSelectedKey(cell.dateKey)}
              style={
                shouldAnimateSweep
                  ? { animationDelay: `${Math.round((colIdx + rowIdx * 1.4) * 20)}ms` }
                  : undefined
              }
              className={cn(
                'flex h-8 w-full flex-col items-center justify-center rounded-[4px] font-mono text-[10px] font-semibold tabular-nums transition-all duration-150 ease-out hover:z-10 hover:scale-[1.10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                shouldAnimateSweep && 'animate-gram-matrix-cell-in',
                getMetricCellClass(metric, cell, calorieTarget, carbsTarget),
                isDimmedBySpotlight && 'opacity-25',
                isSelected && 'ring-2 ring-foreground/80 ring-offset-1 ring-offset-background'
              )}>
              <span>{cell.date.getDate()}</span>
            </button>
          )
        })}
      </div>
    </div>
  )

  return (
    <div className="rounded-xl border border-black/[0.08] bg-[#f4f4f5] p-4 dark:border-white/[0.09] dark:bg-[#2e3039]">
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
            className="inline-flex items-center rounded-md border border-black/10 bg-[#f4f4f5] p-0.5 dark:border-white/10 dark:bg-[#19191f]">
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
                    ? 'bg-white text-foreground shadow-sm dark:bg-[#2e3039]'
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
          <span className="inline-flex items-center gap-1 rounded-full bg-black/5 px-2 py-0.5 font-medium text-muted-foreground dark:bg-[#19191f]">
            <PixelTrophyIcon width={11} height={11} />
            Best {streak.longestStreak}d
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 rounded-lg border border-black/[0.06] bg-white p-3.5 dark:border-white/[0.07] dark:bg-[#19191f] sm:grid-cols-2">
          {[0, 1].map((panel) => (
            <div key={panel} className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: 28 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-8 w-full animate-pulse rounded-[4px] bg-black/10 dark:bg-white/[0.08]"
                />
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-black/[0.06] bg-white p-3.5 dark:border-white/[0.07] dark:bg-[#19191f]">
          <div className="flex flex-col gap-4 sm:flex-row sm:gap-5">
            {renderGrid(prevHeatmap.cells, prevRangeLabel, true)}
            <div className="hidden w-px shrink-0 bg-black/10 dark:bg-white/10 sm:block" />
            {renderGrid(heatmap.cells, currentRangeLabel)}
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
                    'text-emerald-600 dark:text-[#84E83B]',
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

            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              {metric === 'calories' ? (
                <>
                  <span>Low</span>
                  <span className="h-2.5 w-2.5 rounded-sm bg-black/[0.06] dark:bg-white/[0.06]" />
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#FDE68A]/20" />
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#FCD34D]/45" />
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#FBBF24]" />
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#F97316]" />
                  <span>Over</span>
                </>
              ) : metric === 'carbs' ? (
                <>
                  <span>Low</span>
                  <span className="h-2.5 w-2.5 rounded-sm bg-black/[0.06] dark:bg-white/[0.06]" />
                  <span className="h-2.5 w-2.5 rounded-sm bg-slate-400/35 dark:bg-slate-500/40" />
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#84E83B]/45" />
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#84E83B]" />
                  <span>Hit</span>
                </>
              ) : (
                <>
                  <span>Low</span>
                  <span className="h-2.5 w-2.5 rounded-sm bg-black/[0.06] dark:bg-white/[0.06]" />
                  <span className="h-2.5 w-2.5 rounded-sm bg-slate-400/35 dark:bg-slate-500/40" />
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#38BDF8]/45" />
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#38BDF8]" />
                  <span>Hit</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
