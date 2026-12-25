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

interface AdherenceHeatmapCardProps {
  summaries: FoodSummary[]
  proteinTarget: number
  isLoading?: boolean
  referenceDate?: Date
}

function getCellClass(status: HeatmapCell['status']) {
  if (status === 'hit') {
    return 'bg-[#2196F3] text-white hover:bg-[#1e88e5]'
  }
  if (status === 'close') {
    return 'bg-[#2196F3]/45 text-foreground hover:bg-[#2196F3]/60'
  }
  if (status === 'partial') {
    return 'bg-slate-400/35 text-foreground hover:bg-slate-400/50 dark:bg-slate-500/40 dark:hover:bg-slate-500/55'
  }
  return 'bg-black/[0.06] text-muted-foreground hover:bg-black/10 dark:bg-white/[0.06] dark:hover:bg-white/10'
}

export function AdherenceHeatmapCard({
  summaries,
  proteinTarget,
  isLoading = false,
  referenceDate
}: AdherenceHeatmapCardProps) {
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
    if (streak.currentStreak <= 0 || periodOffset !== 0) return keys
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
  }, [heatmap.cells, streak.currentStreak, periodOffset])

  const shouldAnimateSweep = periodOffset === 0 && !hasPaginatedRef.current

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
            ? `${cell.shortDate}: ${cell.protein}g protein (${cell.proteinPct}% of target)`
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
                'flex h-8 w-full flex-col items-center justify-center rounded-[4px] font-mono text-[10px] font-medium tabular-nums transition-all duration-150 ease-out hover:z-10 hover:scale-[1.10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                shouldAnimateSweep && 'animate-gram-matrix-cell-in',
                getCellClass(cell.status),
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
    <div className="rounded-xl border border-black/5 bg-[#f4f4f5] p-4 dark:border-transparent dark:bg-[#2e3039]">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Protein Consistency (28d)
          </h2>
          <p className="text-xs tabular-nums text-muted-foreground">
            {heatmap.hitCount}/{heatmap.totalDays} days hit · {heatmap.loggedCount} logged
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs tabular-nums">
          <div className="mr-0.5 inline-flex items-center gap-0.5">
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
          {streak.currentStreak >= 2 && (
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
        <div className="grid gap-4 rounded-xl bg-black/5 p-3.5 dark:bg-[#19191f] sm:grid-cols-2">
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
        <div className="rounded-xl bg-white p-3.5 dark:bg-[#19191f]">
          <div className="flex flex-col gap-4 sm:flex-row sm:gap-5">
            {renderGrid(prevHeatmap.cells, prevRangeLabel, true)}
            <div className="hidden w-px shrink-0 bg-black/10 dark:bg-white/10 sm:block" />
            {renderGrid(heatmap.cells, currentRangeLabel)}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-2.5 text-[11px] dark:border-white/10">
            {activeCell?.summary ? (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                <span className="font-semibold text-foreground">
                  {activeCell.weekdayLabel}, {activeCell.shortDate}
                </span>
                <span className="font-medium text-[#2196F3]">{activeCell.protein}g protein</span>
                <span className="text-muted-foreground">{activeCell.calories} calories</span>
                <span className="text-muted-foreground">{activeCell.carbs}g carbs</span>
              </div>
            ) : (
              <span className="text-muted-foreground">
                {activeCell ? `${activeCell.shortDate}: No day saved` : 'Select a day'}
              </span>
            )}

            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <span>Low</span>
              <span className="h-2.5 w-2.5 rounded-sm bg-black/[0.06] dark:bg-white/[0.06]" />
              <span className="h-2.5 w-2.5 rounded-sm bg-slate-400/35 dark:bg-slate-500/40" />
              <span className="h-2.5 w-2.5 rounded-sm bg-[#2196F3]/45" />
              <span className="h-2.5 w-2.5 rounded-sm bg-[#2196F3]" />
              <span>Hit</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
