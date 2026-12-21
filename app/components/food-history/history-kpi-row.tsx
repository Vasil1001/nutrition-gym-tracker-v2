'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  PixelCarbIcon,
  PixelFlameIcon,
  PixelProteinIcon,
  PixelTargetIcon
} from '@/app/components/pixel-icons'
import { calculateProteinStreak } from '@/lib/nutrition-analytics'
import { FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'

interface HistoryKpiRowProps {
  summaries: FoodSummary[]
  targets: {
    calories: number
    protein: number
    carbs: number
  }
  isLoading?: boolean
}

export function HistoryKpiRow({
  summaries,
  targets,
  isLoading = false
}: HistoryKpiRowProps) {
  const stats = useMemo(() => {
    const count = summaries.length
    if (count === 0) {
      return {
        count: 0,
        avgCalories: 0,
        avgProtein: 0,
        calPct: 0,
        proPct: 0,
        hitDays: 0,
        hitRatePct: 0,
        overCalories: false,
        proHit: false,
        streak: { currentStreak: 0, longestStreak: 0 }
      }
    }

    const totalCalories = summaries.reduce((sum, item) => sum + Number(item.totalCalories || 0), 0)
    const totalProtein = summaries.reduce((sum, item) => sum + Number(item.totalProtein || 0), 0)
    const avgCalories = Math.round(totalCalories / count)
    const avgProtein = Math.round(totalProtein / count)
    const calPct = targets.calories > 0 ? Math.round((avgCalories / targets.calories) * 100) : 0
    const proPct = targets.protein > 0 ? Math.round((avgProtein / targets.protein) * 100) : 0
    const hitDays =
      targets.protein > 0
        ? summaries.filter((item) => Number(item.totalProtein || 0) >= targets.protein).length
        : 0
    const hitRatePct = count > 0 ? Math.round((hitDays / count) * 100) : 0
    const streak = calculateProteinStreak(summaries, targets.protein)

    return {
      count,
      avgCalories,
      avgProtein,
      calPct,
      proPct,
      hitDays,
      hitRatePct,
      overCalories: targets.calories > 0 && avgCalories > targets.calories,
      proHit: targets.protein > 0 && avgProtein >= targets.protein,
      streak
    }
  }, [summaries, targets.calories, targets.protein])

  if (isLoading) {
    return (
      <div
        aria-hidden="true"
        className="border-b border-black/10 bg-background dark:border-white/[0.09]">
        <div className="grid grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className={cn(
                'py-4',
                idx === 0 && 'border-b border-r border-black/10 pr-4 dark:border-white/[0.09] sm:pr-5 lg:border-b-0',
                idx === 1 && 'border-b border-black/10 pl-4 dark:border-white/[0.09] sm:px-5 lg:border-b-0 lg:border-r',
                idx === 2 && 'border-r border-black/10 pr-4 dark:border-white/[0.09] sm:pr-5 lg:px-5',
                idx === 3 && 'pl-4 sm:pl-5'
              )}>
              <div className="h-3 w-24 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
              <div className="mt-2.5 h-8 w-28 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
              <div className="mt-3 h-1 w-full animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.06]" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="border-b border-black/10 bg-background dark:border-white/[0.09]">
      <h1 className="sr-only">Food History</h1>
      <div className="grid grid-cols-2 tabular-nums lg:grid-cols-4">
        {/* 01 / AVG KCAL */}
        <div className="border-b border-r border-black/10 py-4 pr-4 dark:border-white/[0.09] sm:pr-5 lg:border-b-0">
          <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <PixelFlameIcon width={11} height={12} className="animate-gram-flame" />
              <span>01 / AVG KCAL</span>
              <span className="text-[10px] text-muted-foreground/60">· ALL</span>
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
        <div className="border-b border-black/10 p-4 pr-0 dark:border-white/[0.09] sm:px-5 lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <PixelProteinIcon width={12} height={12} className="animate-gram-float" />
              <span>02 / AVG PROTEIN</span>
              <span className="text-[10px] text-muted-foreground/60">· ALL</span>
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

        {/* 03 / HIT RATE */}
        <div className="border-r border-black/10 py-4 pr-4 dark:border-white/[0.09] sm:pr-5 lg:px-5">
          <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <PixelCarbIcon width={12} height={12} className="animate-gram-sway" />
              <span>03 / HIT RATE</span>
              <span className="text-[10px] text-muted-foreground/60">· ALL</span>
            </span>
            <span className="font-medium text-emerald-600 dark:text-[#84E83B]">
              {stats.hitRatePct}%
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-foreground">
              {stats.hitDays}
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              / {stats.count} {stats.count === 1 ? 'day' : 'days'}
            </span>
          </div>
          <div className="mt-3 h-1 w-full bg-black/10 dark:bg-white/10">
            <div
              className="h-full bg-emerald-500 transition-all duration-300 dark:bg-[#84E83B]"
              style={{ width: `${Math.min(100, stats.hitRatePct)}%` }}
            />
          </div>
        </div>

        {/* 04 / ARCHIVE + Quick Navigation */}
        <div className="flex flex-col justify-between py-4 pl-4 sm:pl-5">
          <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <PixelTargetIcon width={11} height={11} />
              <span>04 / ARCHIVE</span>
            </span>
            <span>{stats.count} LOGGED</span>
          </div>
          <div className="mt-2 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate text-2xl font-bold leading-none tracking-tight text-emerald-600 dark:text-[#84E83B]">
                {stats.streak.currentStreak >= 1
                  ? `${stats.streak.currentStreak}D STREAK`
                  : `${stats.count} ${stats.count === 1 ? 'DAY' : 'DAYS'}`}
              </div>
              <div className="mt-1.5 font-mono text-[11px] uppercase text-muted-foreground">
                {stats.streak.longestStreak > 0
                  ? `Best ${stats.streak.longestStreak}d streak`
                  : 'Protein goal log'}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-8 rounded-md border border-black/10 bg-white/80 px-2.5 font-mono text-[11px] font-medium text-foreground transition-colors hover:border-black/25 hover:bg-white dark:border-white/10 dark:bg-[#19191f] dark:hover:border-white/30 dark:hover:bg-[#111116]">
                <Link href="/">Today</Link>
              </Button>
              <Button
                asChild
                size="sm"
                className="h-8 rounded-md px-3 font-mono text-[11px] font-bold">
                <Link href="/trends">Trends</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
