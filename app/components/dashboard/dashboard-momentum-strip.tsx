'use client'

import { memo, useMemo } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { calculateProteinStreak } from '@/lib/nutrition-analytics'
import { FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'

interface DashboardMomentumStripProps {
  summaries: FoodSummary[]
  proteinTarget: number
  isLoading?: boolean
  referenceDate?: Date
}

export const DashboardMomentumStrip = memo(function DashboardMomentumStrip({
  summaries,
  proteinTarget,
  isLoading = false,
  referenceDate
}: DashboardMomentumStripProps) {
  const {
    recent,
    latest,
    avgProtein,
    roundedAvgVsTargetPct,
    roundedVsPrevPct,
    dayHits,
    hitDays,
    streak
  } = useMemo(() => {
    const sorted = [...summaries].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    )
    const recentEntries = sorted.slice(-7)
    const latestVal = Number(recentEntries[recentEntries.length - 1]?.totalProtein || 0)
    const prevVal =
      recentEntries.length >= 2
        ? Number(recentEntries[recentEntries.length - 2]?.totalProtein || 0)
        : undefined
    const rawVsPrev =
      prevVal !== undefined && prevVal > 0 ? ((latestVal - prevVal) / prevVal) * 100 : undefined

    const avg =
      recentEntries.length > 0
        ? recentEntries.reduce((sum, item) => sum + Number(item.totalProtein || 0), 0) /
          recentEntries.length
        : 0
    const rawAvgVsTarget =
      proteinTarget > 0 && recentEntries.length > 0
        ? ((avg - proteinTarget) / proteinTarget) * 100
        : undefined

    const hits = recentEntries.map((item) =>
      proteinTarget > 0 ? Number(item.totalProtein || 0) >= proteinTarget : false
    )

    return {
      recent: recentEntries,
      latest: latestVal,
      avgProtein: avg,
      roundedAvgVsTargetPct:
        rawAvgVsTarget !== undefined ? Math.round(rawAvgVsTarget) || 0 : undefined,
      roundedVsPrevPct: rawVsPrev !== undefined ? Math.round(rawVsPrev) || 0 : undefined,
      dayHits: hits,
      hitDays: hits.filter(Boolean).length,
      streak: calculateProteinStreak(summaries, proteinTarget, referenceDate)
    }
  }, [summaries, proteinTarget, referenceDate])

  if (isLoading) {
    return (
      <div
        aria-hidden="true"
        className="mb-2.5 flex items-center justify-between rounded-xl bg-[#f4f4f5] px-4 py-2.5 dark:bg-[#2e3039]">
        <div className="flex flex-wrap items-center gap-3">
          <div className="h-3 w-24 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
          <div className="h-3 w-28 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
          <div className="h-3 w-24 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
        </div>
        <div className="h-3 w-20 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
      </div>
    )
  }

  if (recent.length === 0) {
    return null
  }

  return (
    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 rounded-xl bg-[#f4f4f5] px-4 py-2 text-xs tabular-nums dark:bg-[#2e3039]">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        {streak.currentStreak >= 2 && (
          <>
            <Link
              href="/trends"
              aria-label={`Protein streak: ${streak.currentStreak} days`}
              title={
                streak.atRisk
                  ? `Hit ${proteinTarget}g protein today to keep your ${streak.currentStreak}-day streak alive!`
                  : `${streak.currentStreak}-day protein streak · Best: ${streak.longestStreak}d`
              }
              className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-600 transition-colors hover:bg-amber-500/25 dark:text-amber-400">
              <span aria-hidden="true">🔥</span>
              <span>{streak.currentStreak}d</span>
            </Link>
            <span className="hidden h-3 w-px bg-black/10 dark:bg-white/10 sm:block" />
          </>
        )}

        {/* 7-day average */}
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#2196F3]" />
          <span className="text-muted-foreground">{recent.length}d avg</span>
          <span className="font-semibold text-foreground">{avgProtein.toFixed(1)}g</span>
          {roundedAvgVsTargetPct !== undefined && (
            <span
              className={cn(
                'font-medium',
                roundedAvgVsTargetPct >= 0 ? 'text-emerald-500' : 'text-amber-500'
              )}>
              {roundedAvgVsTargetPct > 0 ? '+' : ''}
              {roundedAvgVsTargetPct}%
            </span>
          )}
        </div>

        <span className="hidden h-3 w-px bg-black/10 dark:bg-white/10 sm:block" />

        {/* Latest day vs previous */}
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">Last</span>
          <span className="font-semibold text-foreground">{latest.toFixed(1)}g</span>
          {roundedVsPrevPct !== undefined && (
            <span
              className={cn(
                'font-medium',
                roundedVsPrevPct > 0
                  ? 'text-emerald-500'
                  : roundedVsPrevPct < 0
                    ? 'text-red-500'
                    : 'text-muted-foreground'
              )}>
              vs prev {roundedVsPrevPct > 0 ? '+' : ''}
              {roundedVsPrevPct}%
            </span>
          )}
        </div>

        {proteinTarget > 0 && (
          <>
            <span className="hidden h-3 w-px bg-black/10 dark:bg-white/10 sm:block" />

            {/* Goal consistency + compact mini bars */}
            <div className="flex items-center gap-2">
              <span className="font-medium text-foreground">
                {hitDays}/{recent.length}{' '}
                <span className="font-normal text-muted-foreground">days hit</span>
              </span>
              <div className="flex items-center gap-1" aria-hidden="true">
                {dayHits.map((hit, idx) => (
                  <span
                    key={idx}
                    className={cn(
                      'h-1.5 w-2 rounded-full',
                      hit ? 'bg-[#2196F3]' : 'bg-black/10 dark:bg-white/15'
                    )}
                  />
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="flex items-center gap-3">
        <Link
          href="/history"
          className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
          History
        </Link>
        <Link
          href="/trends"
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
          Trends
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  )
})
