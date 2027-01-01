'use client'

import type { HeatmapCell } from '@/lib/nutrition-analytics'
import { cn } from '@/lib/utils'

export type HeatmapMetric = 'protein' | 'calories' | 'carbs'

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

interface AdherenceHeatmapGridProps {
  cells: HeatmapCell[]
  label: string
  metric: HeatmapMetric
  calorieTarget: number
  carbsTarget: number
  activeDateKey: string | null
  activeStreakKeys: Set<string>
  spotlightStreak: boolean
  shouldAnimateSweep: boolean
  dimmed?: boolean
  onSelectKey: (dateKey: string) => void
}

export function AdherenceHeatmapGrid({
  cells,
  label,
  metric,
  calorieTarget,
  carbsTarget,
  activeDateKey,
  activeStreakKeys,
  spotlightStreak,
  shouldAnimateSweep,
  dimmed = false,
  onSelectKey
}: AdherenceHeatmapGridProps) {
  return (
    <div className="min-w-0 flex-1 space-y-1.5">
      <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground">
        <span>{label}</span>
      </div>
      <div className={cn('grid grid-cols-7 gap-1.5', dimmed && 'opacity-85')}>
        {cells.map((cell, idx) => {
          const isSelected = activeDateKey === cell.dateKey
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
              onClick={() => onSelectKey(cell.dateKey)}
              onFocus={() => onSelectKey(cell.dateKey)}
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
}

export function AdherenceHeatmapLegend({ metric }: { metric: HeatmapMetric }) {
  return (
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
  )
}
