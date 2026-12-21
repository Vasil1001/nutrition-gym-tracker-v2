'use client'

import { useMemo, useState } from 'react'
import {
  buildAdherenceHeatmap,
  calculateProteinStreak,
  HeatmapCell
} from '@/lib/nutrition-analytics'
import { FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'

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
    return 'bg-amber-500/40 text-foreground hover:bg-amber-500/55'
  }
  return 'bg-black/[0.06] text-muted-foreground hover:bg-black/10 dark:bg-white/[0.06] dark:hover:bg-white/10'
}

export function AdherenceHeatmapCard({
  summaries,
  proteinTarget,
  isLoading = false,
  referenceDate
}: AdherenceHeatmapCardProps) {
  const heatmap = useMemo(
    () => buildAdherenceHeatmap(summaries, proteinTarget, 28, referenceDate),
    [summaries, proteinTarget, referenceDate]
  )
  const streak = useMemo(
    () => calculateProteinStreak(summaries, proteinTarget, referenceDate),
    [summaries, proteinTarget, referenceDate]
  )

  const defaultSelectedKey = useMemo(() => {
    const lastLogged = [...heatmap.cells].reverse().find((cell) => cell.summary !== null)
    return lastLogged?.dateKey ?? heatmap.cells[heatmap.cells.length - 1]?.dateKey ?? null
  }, [heatmap.cells])

  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const activeCell =
    heatmap.cells.find((cell) => cell.dateKey === (selectedKey ?? defaultSelectedKey)) ?? null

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
          {streak.currentStreak >= 2 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-600 dark:text-amber-400">
              <span aria-hidden="true">🔥</span>
              {streak.currentStreak}d
            </span>
          )}
          <span className="rounded-full bg-black/5 px-2 py-0.5 font-medium text-muted-foreground dark:bg-[#19191f]">
            Best {streak.longestStreak}d
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-7 gap-1.5 rounded-xl bg-black/5 p-3 dark:bg-[#19191f]">
          {Array.from({ length: 28 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-square animate-pulse rounded-md bg-black/10 dark:bg-white/[0.08]"
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl bg-white p-3 dark:bg-[#19191f]">
          <div className="grid grid-cols-7 gap-1.5">
            {heatmap.cells.map((cell) => {
              const isSelected = activeCell?.dateKey === cell.dateKey
              const label = cell.summary
                ? `${cell.shortDate}: ${cell.protein}g protein (${cell.proteinPct}% of target)`
                : `${cell.shortDate}: No entry`
              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  aria-label={label}
                  onClick={() => setSelectedKey(cell.dateKey)}
                  onFocus={() => setSelectedKey(cell.dateKey)}
                  className={cn(
                    'flex aspect-square flex-col items-center justify-center rounded-md text-[10px] font-medium tabular-nums transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    getCellClass(cell.status),
                    isSelected && 'ring-2 ring-foreground/80 ring-offset-1 ring-offset-background'
                  )}>
                  <span>{cell.date.getDate()}</span>
                </button>
              )
            })}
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
              <span className="h-2.5 w-2.5 rounded-sm bg-amber-500/40" />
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
