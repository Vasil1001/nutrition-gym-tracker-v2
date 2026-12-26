'use client'

import { useMemo, useState } from 'react'
import { buildMacroEqualizerDays } from '@/lib/nutrition-analytics'
import { FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'

interface WeeklyDailyTilesStripProps {
  summaries: FoodSummary[]
  calorieTarget: number
  proteinTarget: number
  carbsTarget: number
  referenceDate?: Date
}

export function WeeklyDailyTilesStrip({
  summaries,
  calorieTarget,
  proteinTarget,
  carbsTarget,
  referenceDate
}: WeeklyDailyTilesStripProps) {
  const [hoveredDateKey, setHoveredDateKey] = useState<string | null>(null)

  const dailyTiles = useMemo(
    () =>
      buildMacroEqualizerDays(
        summaries,
        { calories: calorieTarget, protein: proteinTarget },
        7,
        referenceDate ?? new Date()
      ).days,
    [summaries, calorieTarget, proteinTarget, referenceDate]
  )

  const hoveredDay = useMemo(
    () => dailyTiles.find((d) => d.dateKey === hoveredDateKey) ?? null,
    [dailyTiles, hoveredDateKey]
  )

  return (
    <div>
      <div className="border-b border-black/[0.06] px-3.5 py-2 dark:border-white/[0.07]">
        <div className="flex min-h-[16px] flex-wrap items-center justify-between gap-2 font-mono text-[10px] tabular-nums text-muted-foreground">
          {hoveredDay ? (
            hoveredDay.calories > 0 ? (
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px]">
                <span className="font-semibold text-foreground">
                  {hoveredDay.dayLabel}, {hoveredDay.shortDate}
                </span>
                <span className="text-sky-600 dark:text-[#38BDF8]">
                  {hoveredDay.protein}g protein
                  {proteinTarget > 0
                    ? ` (${Math.round((hoveredDay.protein / proteinTarget) * 100)}%)`
                    : ''}
                </span>
                <span className="text-emerald-600 dark:text-[#84E83B]">
                  {hoveredDay.carbs}g carbs
                  {carbsTarget > 0
                    ? ` (${Math.round((hoveredDay.carbs / carbsTarget) * 100)}%)`
                    : ''}
                </span>
                <span className="text-amber-600 dark:text-[#FBBF24]">
                  {hoveredDay.calories.toLocaleString()} cal
                  {calorieTarget > 0
                    ? ` (${Math.round((hoveredDay.calories / calorieTarget) * 100)}%)`
                    : ''}
                </span>
              </div>
            ) : (
              <span className="text-[11px]">
                {hoveredDay.dayLabel}, {hoveredDay.shortDate} · No entry logged
              </span>
            )
          ) : (
            <>
              <span className="uppercase tracking-wider">Last 7 Days · Hover for macros</span>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-2.5 rounded-[1px] bg-[#38BDF8]" />
                  Protein
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-2.5 rounded-[1px] bg-[#84E83B]" />
                  Carbs
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-2.5 rounded-[1px] bg-[#FFB000]" />
                  Calories
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 divide-x divide-y divide-black/10 dark:divide-white/[0.07] sm:grid-cols-7 sm:divide-y-0">
        {dailyTiles.map((day) => {
          const hasLog = day.calories > 0
          const calPct = calorieTarget > 0 ? Math.round((day.calories / calorieTarget) * 100) : 0
          const proPct = proteinTarget > 0 ? Math.round((day.protein / proteinTarget) * 100) : 0
          const carbPct = carbsTarget > 0 ? Math.round((day.carbs / carbsTarget) * 100) : 0
          const calOver = calorieTarget > 0 && day.calories > calorieTarget * 1.1
          const isHovered = hoveredDateKey === day.dateKey

          return (
            <div
              key={day.dateKey}
              onMouseEnter={() => setHoveredDateKey(day.dateKey)}
              onMouseLeave={() => setHoveredDateKey(null)}
              className={cn(
                'flex cursor-default flex-col justify-between gap-1.5 px-3 py-2.5 transition-colors',
                isHovered && 'bg-black/[0.03] dark:bg-white/[0.03]'
              )}>
              <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground">
                <span className={cn(day.isToday && 'font-semibold text-foreground')}>
                  {day.dayLabel}
                </span>
                <span className="tabular-nums">{hasLog ? `${calPct}%` : '—'}</span>
              </div>
              <div className="font-mono text-xs font-bold tabular-nums text-foreground">
                {hasLog ? (
                  <>
                    {day.calories.toLocaleString()}
                    <span className="ml-0.5 text-[10px] font-medium text-muted-foreground">
                      cal
                    </span>
                  </>
                ) : (
                  '—'
                )}
              </div>
              <div className="grid grid-cols-3 gap-1">
                <div className="h-1.5 overflow-hidden rounded-[1px] bg-black/10 dark:bg-white/[0.08]">
                  {hasLog && (
                    <div
                      className="h-full bg-[#38BDF8]"
                      style={{ width: `${Math.min(100, Math.max(12, proPct))}%` }}
                    />
                  )}
                </div>
                <div className="h-1.5 overflow-hidden rounded-[1px] bg-black/10 dark:bg-white/[0.08]">
                  {hasLog && (
                    <div
                      className="h-full bg-[#84E83B]"
                      style={{ width: `${Math.min(100, Math.max(12, carbPct))}%` }}
                    />
                  )}
                </div>
                <div className="h-1.5 overflow-hidden rounded-[1px] bg-black/10 dark:bg-white/[0.08]">
                  {hasLog && (
                    <div
                      className={cn('h-full', calOver ? 'bg-[#FA4B21]' : 'bg-[#FFB000]')}
                      style={{ width: `${Math.min(100, Math.max(12, calPct))}%` }}
                    />
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
