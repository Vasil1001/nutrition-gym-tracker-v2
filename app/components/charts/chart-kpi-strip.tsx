'use client'

import { format } from 'date-fns'
import { FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'

export type ChartMetric = 'protein' | 'calories' | 'carbs'

interface ChartKpiStripProps {
  activeMetric: ChartMetric
  color: string
  activeTarget: number
  latestSummary?: FoodSummary
  latestValue: number
  roundedLatestVsPrevPct?: number
  displayData: Array<{ date: string; value: number }>
  windowAverage: number
  roundedAvgVsTargetPct?: number
  isAvgOnTarget: boolean
  hitDays: number
  isGoalHit: (value: number) => boolean
  isLoading: boolean
  formatMetricValue: (value: number, metric: ChartMetric) => string
}

export function ChartKpiStrip({
  activeMetric,
  color,
  activeTarget,
  latestSummary,
  latestValue,
  roundedLatestVsPrevPct,
  displayData,
  windowAverage,
  roundedAvgVsTargetPct,
  isAvgOnTarget,
  hitDays,
  isGoalHit,
  isLoading,
  formatMetricValue
}: ChartKpiStripProps) {
  if (isLoading) {
    return (
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="rounded-xl bg-black/5 p-3 dark:bg-[#19191f]">
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
              <div className="h-3 w-12 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <div className="h-6 w-16 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
              <div className="h-3 w-14 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
            </div>
            <div className="mt-2.5 h-1.5 w-full animate-pulse rounded-full bg-black/10 dark:bg-[#2e3039]" />
          </div>
        ))}
      </div>
    )
  }

  if (displayData.length === 0) return null

  const latestProgressPct =
    activeTarget > 0 ? Math.min(100, Math.max(0, (latestValue / activeTarget) * 100)) : 0
  const avgProgressPct =
    activeTarget > 0 ? Math.min(100, Math.max(0, (windowAverage / activeTarget) * 100)) : 0

  return (
    <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="rounded-xl bg-black/5 p-3 dark:bg-[#19191f]">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Latest Logged Day</span>
          {latestSummary && (
            <span className="tabular-nums">{format(new Date(latestSummary.date), 'MMM dd')}</span>
          )}
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <span className="text-xl font-bold tabular-nums text-foreground">
            {formatMetricValue(latestValue, activeMetric)}
          </span>
          {roundedLatestVsPrevPct !== undefined && (
            <span
              className={cn(
                'text-xs font-medium tabular-nums',
                roundedLatestVsPrevPct > 0
                  ? 'text-emerald-500'
                  : roundedLatestVsPrevPct < 0
                    ? 'text-red-500'
                    : 'text-muted-foreground'
              )}>
              vs prev {roundedLatestVsPrevPct > 0 ? '+' : ''}
              {roundedLatestVsPrevPct}%
            </span>
          )}
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-[#2e3039]">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${latestProgressPct}%`, backgroundColor: color }}
          />
        </div>
      </div>

      <div className="rounded-xl bg-black/5 p-3 dark:bg-[#19191f]">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{displayData.length}-Day Logged Avg</span>
          <span className="tabular-nums">
            {activeTarget > 0
              ? `Target ${formatMetricValue(activeTarget, activeMetric)}`
              : 'No target set'}
          </span>
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <span className="text-xl font-bold tabular-nums text-foreground">
            {formatMetricValue(windowAverage, activeMetric)}
          </span>
          {roundedAvgVsTargetPct !== undefined && (
            <span
              className={cn(
                'text-xs font-medium tabular-nums',
                isAvgOnTarget ? 'text-emerald-500' : 'text-amber-500'
              )}>
              {roundedAvgVsTargetPct > 0 ? '+' : ''}
              {roundedAvgVsTargetPct}% vs target
            </span>
          )}
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-[#2e3039]">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${avgProgressPct}%`, backgroundColor: color }}
          />
        </div>
      </div>

      <div className="rounded-xl bg-black/5 p-3 dark:bg-[#19191f]">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Goal Consistency</span>
          <span>{activeMetric === 'calories' ? 'Within ±15%' : 'On or above'}</span>
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-2">
          <span className="text-xl font-bold tabular-nums text-foreground">
            {hitDays} / {displayData.length} days
          </span>
          <span className="text-xs font-medium tabular-nums text-muted-foreground">
            {Math.round((hitDays / displayData.length) * 100)}%
          </span>
        </div>
        <div className="mt-2 flex items-center gap-1">
          {displayData.slice(-28).map((entry, idx) => {
            const hit = isGoalHit(entry.value)
            return (
              <span
                key={`${entry.date}-${idx}`}
                title={`${entry.date}: ${formatMetricValue(entry.value, activeMetric)}`}
                className={cn(
                  'h-2 flex-1 rounded-full transition-colors',
                  !hit && 'bg-black/10 dark:bg-[#2e3039]'
                )}
                style={hit ? { backgroundColor: color } : undefined}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}
