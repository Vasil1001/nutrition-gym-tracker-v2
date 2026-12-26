'use client'

import { type CSSProperties, useMemo, useState } from 'react'
import { format, subDays } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { buildMacroEqualizerDays, MacroEqualizerDay } from '@/lib/nutrition-analytics'
import { FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'

interface MacroEqualizerPanelProps {
  summaries: FoodSummary[]
  targets: {
    calories: number
    protein: number
  }
  isLoading?: boolean
  referenceDate?: Date
  showHeader?: boolean
  className?: string
}

export function MacroEqualizerPanel({
  summaries,
  targets,
  isLoading = false,
  referenceDate,
  showHeader = true,
  className
}: MacroEqualizerPanelProps) {
  const [weekOffset, setWeekOffset] = useState(0)
  const effectiveRef = useMemo(
    () => subDays(referenceDate ?? new Date(), weekOffset * 7),
    [referenceDate, weekOffset]
  )

  const equalizer = useMemo(
    () => buildMacroEqualizerDays(summaries, targets, 7, effectiveRef),
    [summaries, targets, effectiveRef]
  )

  const weekRangeLabel =
    equalizer.days.length > 0
      ? `${format(subDays(effectiveRef, 6), 'MMM d')} – ${format(effectiveRef, 'MMM d')}`
      : null

  const [hoveredKey, setHoveredKey] = useState<string | null>(null)
  const activeDay: MacroEqualizerDay | null = useMemo(() => {
    if (hoveredKey) {
      return equalizer.days.find((d) => d.dateKey === hoveredKey) ?? null
    }
    return [...equalizer.days].reverse().find((d) => d.logged) ?? null
  }, [hoveredKey, equalizer.days])

  return (
    <div className={cn('w-full', className)}>
      {showHeader && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
          <div className="flex items-center gap-2">
            <span className="tracking-wider text-muted-foreground">7-DAY MACRO CADENCE</span>
            <div className="inline-flex items-center gap-0.5">
              <button
                type="button"
                aria-label="Previous week"
                onClick={() => setWeekOffset((prev) => prev + 1)}
                className="inline-flex h-5 w-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-black/10 hover:text-foreground dark:hover:bg-white/10">
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Next week"
                disabled={weekOffset === 0}
                onClick={() => setWeekOffset((prev) => Math.max(0, prev - 1))}
                className="inline-flex h-5 w-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-black/10 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35 dark:hover:bg-white/10">
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
            {!isLoading && (
              <span className="rounded bg-black/5 px-1.5 py-0.5 font-semibold tabular-nums text-emerald-600 dark:bg-[#19191f] dark:text-[#84E83B]">
                {equalizer.hitCount}/7 HIT
              </span>
            )}
            {weekRangeLabel && (
              <span className="hidden text-muted-foreground sm:inline">· {weekRangeLabel}</span>
            )}
          </div>

          <div className="flex items-center gap-3.5 text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 bg-[#FFB000]" />
              Calories
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 bg-[#38BDF8]" />
              Protein
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 bg-emerald-500 dark:bg-[#84E83B]" />
              Goal Hit
            </span>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="h-[212px] animate-pulse rounded-lg border border-black/[0.06] bg-white dark:border-white/[0.07] dark:bg-[#19191f]" />
      ) : (
        <div className="rounded-lg border border-black/[0.06] bg-white px-4 pb-3 pt-4 dark:border-white/[0.07] dark:bg-[#19191f]">
          {!showHeader && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
              <div className="flex items-center gap-2">
                <div className="inline-flex items-center gap-0.5">
                  <button
                    type="button"
                    aria-label="Previous week"
                    onClick={() => setWeekOffset((prev) => prev + 1)}
                    className="inline-flex h-5 w-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-black/10 hover:text-foreground dark:hover:bg-white/10">
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next week"
                    disabled={weekOffset === 0}
                    onClick={() => setWeekOffset((prev) => Math.max(0, prev - 1))}
                    className="inline-flex h-5 w-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-black/10 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35 dark:hover:bg-white/10">
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                {weekRangeLabel && <span className="text-muted-foreground">{weekRangeLabel}</span>}
                <span className="rounded bg-black/5 px-1.5 py-0.5 font-semibold tabular-nums text-emerald-600 dark:bg-white/[0.06] dark:text-[#84E83B]">
                  {equalizer.hitCount}/7 HIT
                </span>
              </div>
              <div className="flex items-center gap-3 text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 bg-[#FFB000]" />
                  Calories
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 bg-[#38BDF8]" />
                  Protein
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 bg-emerald-500 dark:bg-[#84E83B]" />
                  Goal Hit
                </span>
              </div>
            </div>
          )}

          <div className="flex h-[132px] items-end justify-between gap-2 sm:gap-4">
            {equalizer.days.map((day, colIdx) => {
              const isActive = activeDay?.dateKey === day.dateKey
              const ariaLabel = day.logged
                ? `${day.dayLabel} (${day.shortDate}): ${day.protein}g protein, ${day.calories} cal${day.hit ? ' — goal hit' : ''}`
                : `${day.dayLabel} (${day.shortDate}): No entry`

              return (
                <button
                  key={day.dateKey}
                  type="button"
                  aria-label={ariaLabel}
                  onMouseEnter={() => setHoveredKey(day.dateKey)}
                  onFocus={() => setHoveredKey(day.dateKey)}
                  onClick={() => setHoveredKey(day.dateKey)}
                  className={cn(
                    'flex h-full flex-1 flex-col-reverse items-stretch gap-1 rounded-sm transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:gap-1.5',
                    hoveredKey && !isActive && 'opacity-60'
                  )}>
                  {day.segments === 0 ? (
                    <div className="h-1.5 w-full bg-black/10 dark:bg-white/10" />
                  ) : (
                    Array.from({ length: day.segments }).map((_, rowIdx) => {
                      let colorClass = 'bg-[#FFB000]'
                      if (rowIdx === day.segments - 1 && day.hit) {
                        colorClass = 'bg-emerald-500 dark:bg-[#84E83B]'
                      } else if (rowIdx >= Math.floor(day.segments / 2)) {
                        colorClass = 'bg-[#38BDF8]'
                      }
                      const riseDelayMs = 80 + colIdx * 52 + rowIdx * 48
                      const pulseDelayMs = 1100 + colIdx * 240
                      return (
                        <div
                          key={rowIdx}
                          className={cn('animate-gram-eq-vu-rise h-3.5 w-full sm:h-4', colorClass)}
                          style={
                            {
                              '--eq-rise-delay': `${riseDelayMs}ms`,
                              '--eq-pulse-delay': `${pulseDelayMs}ms`
                            } as CSSProperties
                          }
                        />
                      )
                    })
                  )}
                </button>
              )
            })}
          </div>

          <div className="grid grid-cols-7 gap-2 pb-1 pt-2.5 text-center font-mono text-[11px] tabular-nums text-muted-foreground sm:gap-4">
            {equalizer.days.map((day) => (
              <span
                key={day.dateKey}
                className={cn('truncate', day.isToday && 'font-semibold text-foreground')}>
                {day.dayLabel}
                <span className="hidden sm:inline">
                  {day.logged ? ` · ${Math.round(day.protein)}g` : ' · —'}
                </span>
              </span>
            ))}
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-2 font-mono text-[11px] tabular-nums text-muted-foreground dark:border-white/10">
            {activeDay?.logged ? (
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                <span className="font-semibold text-foreground">
                  {activeDay.dayLabel}, {activeDay.shortDate}
                </span>
                <span className="text-[#FFB000]">{activeDay.calories.toLocaleString()} cal</span>
                <span className="text-sky-600 dark:text-[#38BDF8]">
                  {activeDay.protein}g protein
                </span>
                <span>{activeDay.carbs}g carbs</span>
                {activeDay.hit && (
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-[#84E83B]">
                    HIT
                  </span>
                )}
              </div>
            ) : (
              <span>
                {activeDay
                  ? `${activeDay.shortDate}: No entry saved`
                  : 'Hover a day to inspect macros'}
              </span>
            )}
            <span className="text-[10px]">{equalizer.loggedCount}/7 days logged</span>
          </div>
        </div>
      )}
    </div>
  )
}
