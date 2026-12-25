'use client'

import { useMemo } from 'react'
import {
  PixelCarbIcon,
  PixelFlameIcon,
  PixelProteinIcon,
  PixelTargetIcon
} from '@/app/components/pixel-icons'
import { TrendRange } from '@/lib/nutrition-analytics'
import { FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'

interface RangeOption {
  value: TrendRange
  label: string
  description: string
}

interface TrendsKpiRowProps {
  summaries: FoodSummary[]
  targets: {
    calories: number
    protein: number
    carbs: number
  }
  streak: {
    currentStreak: number
    longestStreak: number
  }
  range: TrendRange
  rangeOptions: ReadonlyArray<RangeOption>
  onRangeChange: (range: TrendRange) => void
  isLoading?: boolean
}

export function TrendsKpiRow({
  summaries,
  targets,
  streak,
  range,
  rangeOptions,
  onRangeChange,
  isLoading = false
}: TrendsKpiRowProps) {
  const stats = useMemo(() => {
    const count = summaries.length
    if (count === 0) {
      return {
        count: 0,
        avgCalories: 0,
        avgProtein: 0,
        avgCarbs: 0,
        calPct: 0,
        proPct: 0,
        carbPct: 0,
        overCalories: false,
        proHit: false,
        carbHit: false,
        hitDays: 0
      }
    }

    const totalCalories = summaries.reduce((sum, item) => sum + Number(item.totalCalories || 0), 0)
    const totalProtein = summaries.reduce((sum, item) => sum + Number(item.totalProtein || 0), 0)
    const totalCarbs = summaries.reduce((sum, item) => sum + Number(item.totalCarbs || 0), 0)

    const avgCalories = Math.round(totalCalories / count)
    const avgProtein = Math.round(totalProtein / count)
    const avgCarbs = Math.round(totalCarbs / count)

    const calPct = targets.calories > 0 ? Math.round((avgCalories / targets.calories) * 100) : 0
    const proPct = targets.protein > 0 ? Math.round((avgProtein / targets.protein) * 100) : 0
    const carbPct = targets.carbs > 0 ? Math.round((avgCarbs / targets.carbs) * 100) : 0

    const hitDays =
      targets.protein > 0
        ? summaries.filter((item) => Number(item.totalProtein || 0) >= targets.protein).length
        : 0

    return {
      count,
      avgCalories,
      avgProtein,
      avgCarbs,
      calPct,
      proPct,
      carbPct,
      overCalories: targets.calories > 0 && avgCalories > targets.calories,
      proHit: targets.protein > 0 && avgProtein >= targets.protein,
      carbHit: targets.carbs > 0 && avgCarbs >= targets.carbs,
      hitDays
    }
  }, [summaries, targets.calories, targets.protein, targets.carbs])

  const activeRangeLabel =
    rangeOptions.find((item) => item.value === range)?.description ?? 'Last 7 days'
  const rangeTag = range === 'all' ? 'ALL' : range.toUpperCase()

  if (isLoading) {
    return (
      <div
        aria-hidden="true"
        className="border-b border-black/10 bg-background dark:border-white/[0.09]">
        <div className="grid grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className={cn(
                'py-4',
                idx === 0 && 'border-b border-r border-black/10 pr-4 dark:border-white/[0.09] sm:pr-5 xl:border-b-0',
                idx === 1 && 'border-b border-black/10 pl-4 dark:border-white/[0.09] sm:px-5 xl:border-b-0 xl:border-r',
                idx === 2 && 'border-r border-black/10 pr-4 dark:border-white/[0.09] sm:pr-5 xl:px-5',
                idx === 3 && 'pl-4 sm:pl-5'
              )}>
              <div className="h-4 w-24 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
              <div className="mt-2 h-9 w-28 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
              <div className="mt-3 h-1 w-full animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.06]" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="border-b border-black/10 bg-background dark:border-white/[0.09]">
      <h1 className="sr-only">Nutrition Trends</h1>
      <div className="grid grid-cols-2 tabular-nums xl:grid-cols-4">
        {/* 01 / AVG KCAL */}
        <div className="border-b border-r border-black/10 py-4 pr-4 dark:border-white/[0.09] sm:pr-5 xl:border-b-0">
          <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <PixelFlameIcon width={11} height={12} className="animate-gram-flame" />
              <span>01 / AVG KCAL</span>
              <span className="text-xs font-semibold text-foreground/80">· {rangeTag}</span>
            </span>
            <span
              className="font-medium"
              style={{ color: stats.overCalories ? '#FA4B21' : '#FFB000' }}>
              {stats.calPct}%
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-foreground">
              {stats.avgCalories.toLocaleString()}
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              / {targets.calories.toLocaleString()}
            </span>
          </div>
          <div className="mt-3 h-1 w-full bg-black/10 dark:bg-white/10">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${Math.min(100, stats.calPct)}%`,
                backgroundColor: stats.overCalories ? '#FA4B21' : '#FFB000'
              }}
            />
          </div>
        </div>

        {/* 02 / AVG PROTEIN */}
        <div className="border-b border-black/10 p-4 pr-0 dark:border-white/[0.09] sm:px-5 xl:border-b-0 xl:border-r">
          <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <PixelProteinIcon width={12} height={12} className="animate-gram-float" />
              <span>02 / AVG PROTEIN</span>
              <span className="text-xs font-semibold text-foreground/80">· {rangeTag}</span>
            </span>
            <span className="font-medium text-sky-500 dark:text-[#38BDF8]">
              {stats.proPct}%{stats.proHit ? ' · HIT' : ''}
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-foreground">
              {stats.avgProtein}g
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              / {targets.protein}g
            </span>
          </div>
          <div className="mt-3 h-1 w-full bg-black/10 dark:bg-white/10">
            <div
              className="h-full bg-[#38BDF8] transition-all duration-300"
              style={{ width: `${Math.min(100, stats.proPct)}%` }}
            />
          </div>
        </div>

        {/* 03 / AVG CARBS */}
        <div className="border-r border-black/10 py-4 pr-4 dark:border-white/[0.09] sm:pr-5 xl:px-5">
          <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <PixelCarbIcon width={12} height={12} className="animate-gram-sway" />
              <span>03 / AVG CARBS</span>
              <span className="text-xs font-semibold text-foreground/80">· {rangeTag}</span>
            </span>
            <span className="font-medium text-emerald-600 dark:text-[#84E83B]">
              {stats.carbPct}%{stats.carbHit ? ' · HIT' : ''}
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-foreground">
              {stats.avgCarbs}g
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              / {targets.carbs}g
            </span>
          </div>
          <div className="mt-3 h-1 w-full bg-black/10 dark:bg-white/10">
            <div
              className="h-full bg-emerald-500 transition-all duration-300 dark:bg-[#84E83B]"
              style={{ width: `${Math.min(100, stats.carbPct)}%` }}
            />
          </div>
        </div>

        {/* 04 / STREAK + Range Switcher */}
        <div className="flex flex-col justify-between py-4 pl-4 sm:pl-5">
          <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <PixelTargetIcon width={11} height={11} />
              <span>04 / STREAK</span>
            </span>
            <span className="uppercase">{range === 'all' ? 'ALL TIME' : range}</span>
          </div>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-2">
            <div className="min-w-0">
              <div className="whitespace-nowrap text-2xl font-bold leading-none tracking-tight text-emerald-600 dark:text-[#84E83B]">
                {streak.currentStreak >= 1
                  ? `${streak.currentStreak}D STREAK`
                  : `${stats.hitDays}/${stats.count} HIT`}
              </div>
              <div className="mt-1.5 font-mono text-[11px] uppercase text-muted-foreground">
                {streak.longestStreak > 0
                  ? `Best ${streak.longestStreak}d · ${activeRangeLabel}`
                  : activeRangeLabel}
              </div>
            </div>
            <div
              role="group"
              aria-label="Select time range"
              className="inline-flex shrink-0 items-center rounded-md border border-black/10 bg-[#f4f4f5] p-0.5 dark:border-white/10 dark:bg-[#19191f]">
              {rangeOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={range === option.value}
                  onClick={() => onRangeChange(option.value)}
                  className={cn(
                    'rounded-[4px] px-2 py-1 font-mono text-[11px] font-medium transition-colors',
                    range === option.value
                      ? 'bg-white text-foreground shadow-sm dark:bg-[#2e3039]'
                      : 'text-muted-foreground hover:text-foreground'
                  )}>
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
