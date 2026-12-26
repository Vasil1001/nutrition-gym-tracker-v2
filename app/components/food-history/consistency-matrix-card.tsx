'use client'

import { useMemo, useRef, useState } from 'react'
import { format, subDays } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  buildConsistencyMatrix,
  calculateProteinStreak,
  ConsistencyMatrixCell
} from '@/lib/nutrition-analytics'
import { FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'
import { PixelFlameIcon } from '@/app/components/pixel-icons'

interface ConsistencyMatrixCardProps {
  summaries: FoodSummary[]
  proteinTarget: number
  isLoading?: boolean
  referenceDate?: Date
  highlightedDateKey?: string | null
  onSelectSummary?: (summary: FoodSummary) => void
}

const DARK_GREEN_LEVELS = ['#1f2128', '#163826', '#1d6439', '#2ea84b', '#84E83B'] as const
const LIGHT_GREEN_LEVELS = ['#e4e4e7', '#bbf7d0', '#86efac', '#22c55e', '#16a34a'] as const

const ROWS = 4
const COLS = 22

export function ConsistencyMatrixCard({
  summaries,
  proteinTarget,
  isLoading = false,
  referenceDate,
  highlightedDateKey = null,
  onSelectSummary
}: ConsistencyMatrixCardProps) {
  const [windowOffset, setWindowOffset] = useState(0)
  const [spotlightStreak, setSpotlightStreak] = useState(false)
  const hasPaginatedRef = useRef(false)
  const effectiveRef = useMemo(
    () => subDays(referenceDate ?? new Date(), windowOffset * ROWS * COLS),
    [referenceDate, windowOffset]
  )

  const matrix = useMemo(
    () => buildConsistencyMatrix(summaries, proteinTarget, ROWS * COLS, effectiveRef),
    [summaries, proteinTarget, effectiveRef]
  )
  const streak = useMemo(
    () => calculateProteinStreak(summaries, proteinTarget, referenceDate),
    [summaries, proteinTarget, referenceDate]
  )

  const windowRangeLabel =
    matrix.cells.length > 0
      ? windowOffset === 0
        ? `LAST ${matrix.totalDays} DAYS`
        : `${format(matrix.cells[0].date, 'MMM d')} – ${format(matrix.cells[matrix.cells.length - 1].date, 'MMM d, yyyy')}`
      : `LAST ${matrix.totalDays} DAYS`

  const activeStreakKeys = useMemo(() => {
    const keys = new Set<string>()
    if (streak.currentStreak <= 0 || windowOffset !== 0) return keys
    const reversed = [...matrix.cells].reverse()
    let started = false
    for (const cell of reversed) {
      if (cell.level === 4) {
        started = true
        keys.add(cell.dateKey)
        if (keys.size >= streak.currentStreak) break
      } else if (started) {
        break
      }
    }
    return keys
  }, [matrix.cells, streak.currentStreak, windowOffset])

  const shouldAnimateSweep = windowOffset === 0 && !hasPaginatedRef.current
  const [hoveredKey, setHoveredKey] = useState<string | null>(null)
  const effectiveActiveKey = highlightedDateKey ?? hoveredKey
  const activeCell: ConsistencyMatrixCell | null = useMemo(() => {
    if (effectiveActiveKey) {
      return matrix.cells.find((c) => c.dateKey === effectiveActiveKey) ?? null
    }
    return [...matrix.cells].reverse().find((c) => c.summary !== null) ?? null
  }, [effectiveActiveKey, matrix.cells])

  // Arrange chronologically column-by-column (like GitHub contributions)
  const columns = useMemo(() => {
    const grouped: ConsistencyMatrixCell[][] = []
    for (let c = 0; c < COLS; c += 1) {
      grouped.push(matrix.cells.slice(c * ROWS, (c + 1) * ROWS))
    }
    return grouped
  }, [matrix.cells])

  const monthMarkers = useMemo(() => {
    let prevMonth = ''
    return columns.map((col, colIdx) => {
      const firstCell = col[0]
      if (!firstCell) return ''
      const month = format(firstCell.date, 'MMM')
      if (colIdx === 0 || month !== prevMonth) {
        prevMonth = month
        return month
      }
      return ''
    })
  }, [columns])

  return (
    <section
      aria-label="Consistency streak matrix"
      className="rounded-xl border border-black/[0.08] bg-[#f4f4f5] p-4 dark:border-white/[0.09] dark:bg-[#2e3039]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold tracking-wider text-muted-foreground">
            CONSISTENCY STREAK
          </span>
          <div className="inline-flex items-center gap-0.5">
            <button
              type="button"
              aria-label="Previous period"
              onClick={() => {
                hasPaginatedRef.current = true
                setWindowOffset((prev) => prev + 1)
              }}
              className="inline-flex h-5 w-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-black/10 hover:text-foreground dark:hover:bg-white/10">
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Next period"
              disabled={windowOffset === 0}
              onClick={() => {
                hasPaginatedRef.current = true
                setWindowOffset((prev) => Math.max(0, prev - 1))
              }}
              className="inline-flex h-5 w-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-black/10 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35 dark:hover:bg-white/10">
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2 tabular-nums">
          <span
            onMouseEnter={() => streak.currentStreak > 0 && windowOffset === 0 && setSpotlightStreak(true)}
            onMouseLeave={() => setSpotlightStreak(false)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded px-1 py-0.5 font-semibold text-amber-600 transition-colors dark:text-[#FFB000]',
              streak.currentStreak > 0 && windowOffset === 0 && 'cursor-default hover:bg-amber-500/10'
            )}>
            <PixelFlameIcon width={11} height={13} className="animate-gram-flame" />
            <span>{streak.currentStreak}D STREAK</span>
          </span>
          <span className="text-muted-foreground/50">·</span>
          <span className="font-semibold text-emerald-600 dark:text-[#84E83B]">
            {matrix.hitRatePct}% HIT RATE
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-lg border border-black/[0.06] bg-white p-4 dark:border-white/[0.07] dark:bg-[#19191f]">
          <div
            className="grid gap-1.5"
            style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}>
            {Array.from({ length: ROWS * COLS }).map((_, idx) => (
              <div
                key={idx}
                className="h-7 animate-pulse rounded-[3px] bg-black/10 dark:bg-white/[0.06]"
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-black/[0.06] bg-white px-4 pb-3 pt-4 dark:border-white/[0.07] dark:bg-[#19191f]">
          <div className="-mx-1.5 overflow-x-auto px-1.5 py-1">
            <div className="min-w-[640px]">
              {/* Chronological month headers across all 22 columns */}
              <div
                className="mb-1.5 grid gap-1.5 font-mono text-[10px] text-muted-foreground"
                style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}>
                {monthMarkers.map((label, idx) => (
                  <span key={idx} className="truncate">
                    {label}
                  </span>
                ))}
              </div>

              {/* 22 chronological columns x 4 rows filling the full panel width */}
              <div
                className="grid gap-1.5"
                style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}>
                {columns.map((col, colIdx) => (
                  <div key={colIdx} className="flex flex-col gap-1.5">
                    {col.map((cell, rowIdx) => {
                      const isActive = activeCell?.dateKey === cell.dateKey
                      const isExternalHighlight = highlightedDateKey === cell.dateKey
                      const isDimmedBySpotlight =
                        spotlightStreak && !activeStreakKeys.has(cell.dateKey)
                      const label = cell.summary
                        ? `${cell.weekdayLabel}, ${cell.shortDate}: ${cell.protein}g protein (${cell.proteinPct}% of target)`
                        : `${cell.weekdayLabel}, ${cell.shortDate}: No entry`
                      return (
                        <button
                          key={cell.dateKey}
                          type="button"
                          aria-label={label}
                          title={label}
                          onMouseEnter={() => setHoveredKey(cell.dateKey)}
                          onFocus={() => setHoveredKey(cell.dateKey)}
                          onClick={() => {
                            setHoveredKey(cell.dateKey)
                            if (cell.summary && onSelectSummary) {
                              onSelectSummary(cell.summary)
                            }
                          }}
                          style={
                            shouldAnimateSweep
                              ? { animationDelay: `${Math.round((colIdx + rowIdx * 1.6) * 22)}ms` }
                              : undefined
                          }
                          className={cn(
                            'relative flex h-7 w-full items-center justify-center rounded-[3px] font-mono text-[10px] tabular-nums leading-none transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                            shouldAnimateSweep && 'animate-gram-matrix-cell-in',
                            cell.summary ? 'cursor-pointer hover:z-20 hover:scale-[1.13]' : 'cursor-default',
                            isDimmedBySpotlight && 'opacity-20',
                            isExternalHighlight
                              ? 'z-20 scale-[1.12] ring-2 ring-primary ring-offset-1 ring-offset-white dark:ring-offset-[#19191f]'
                              : isActive &&
                                  'z-10 ring-1 ring-foreground/80 ring-offset-1 ring-offset-white dark:ring-offset-[#19191f]',
                            cell.level === 4 && 'dark:shadow-[0_0_6px_rgba(132,232,59,0.28)]'
                          )}>
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 rounded-[3px] dark:hidden"
                            style={{ backgroundColor: LIGHT_GREEN_LEVELS[cell.level] }}
                          />
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 hidden rounded-[3px] dark:block"
                            style={{ backgroundColor: DARK_GREEN_LEVELS[cell.level] }}
                          />
                          <span
                            className={cn(
                              'relative z-10',
                              cell.level === 4
                                ? 'font-bold text-white dark:text-[#0f1410]'
                                : cell.level >= 2
                                  ? 'font-medium text-emerald-950 dark:text-zinc-100'
                                  : 'text-zinc-500'
                            )}>
                            {cell.date.getDate()}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-2.5 font-mono text-[10px] tabular-nums text-muted-foreground dark:border-white/10">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>{windowRangeLabel}</span>
              {activeCell?.summary ? (
                <>
                  <span className="text-muted-foreground/50">·</span>
                  <span className="font-semibold text-foreground">
                    {activeCell.weekdayLabel}, {activeCell.shortDate}
                  </span>
                  <span className="text-sky-600 dark:text-[#38BDF8]">
                    {activeCell.protein}g protein ({activeCell.proteinPct}%)
                  </span>
                  <span>{activeCell.calories.toLocaleString()} cal</span>
                </>
              ) : activeCell ? (
                <>
                  <span className="text-muted-foreground/50">·</span>
                  <span>
                    {activeCell.weekdayLabel}, {activeCell.shortDate}: No entry
                  </span>
                </>
              ) : null}
            </div>

            <div className="flex items-center gap-1">
              <span>Less</span>
              {LIGHT_GREEN_LEVELS.map((color, idx) => (
                <span
                  key={`l-${idx}`}
                  className="inline-block h-2.5 w-2.5 rounded-[2px] dark:hidden"
                  style={{ backgroundColor: color }}
                />
              ))}
              {DARK_GREEN_LEVELS.map((color, idx) => (
                <span
                  key={`d-${idx}`}
                  className="hidden h-2.5 w-2.5 rounded-[2px] dark:inline-block"
                  style={{ backgroundColor: color }}
                />
              ))}
              <span>Goal Hit</span>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
