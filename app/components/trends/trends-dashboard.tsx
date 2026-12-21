'use client'

import { useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useAuth } from '@/app/context/AuthContext'
import { useFoodSummaries } from '@/hooks/useFoodSummaries'
import { useUserTargets } from '@/hooks/useUserTargets'
import {
  calculateProteinStreak,
  filterSummariesByRange,
  TrendRange
} from '@/lib/nutrition-analytics'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { PixelFlameIcon, PixelProteinIcon } from '@/app/components/pixel-icons'
import { AdherenceHeatmapCard } from './adherence-heatmap-card'
import { WeeklyComparisonCard } from './weekly-comparison-card'
import { TopFoodsBreakdownCard } from './top-foods-breakdown-card'
import { MacroEqualizerCard } from './macro-equalizer-card'
import { WeeklyCalorieBalanceCard } from './weekly-calorie-balance-card'

const ProteinChart = dynamic(
  () => import('@/app/components/charts/protein-chart').then((mod) => mod.ProteinChart),
  {
    ssr: false,
    loading: () => (
      <div className="h-[340px] animate-pulse rounded-xl bg-black/5 dark:bg-[#19191f]" />
    )
  }
)

const RANGE_OPTIONS: ReadonlyArray<{ value: TrendRange; label: string; description: string }> = [
  { value: '7d', label: '7d', description: 'Last 7 days' },
  { value: '14d', label: '14d', description: 'Last 14 days' },
  { value: '30d', label: '30d', description: 'Last 30 days' },
  { value: 'all', label: 'All', description: 'All time' }
]

export function TrendsDashboard() {
  const { session, loading: authLoading } = useAuth()
  const { summaries, isLoadingSummaries } = useFoodSummaries(session)
  const { targets, isLoading: isLoadingTargets } = useUserTargets(session)
  const [range, setRange] = useState<TrendRange>('7d')

  const isLoading = authLoading || isLoadingSummaries || isLoadingTargets
  const proteinTarget = targets.protein.target

  const streak = useMemo(
    () => calculateProteinStreak(summaries, proteinTarget),
    [summaries, proteinTarget]
  )
  const recentAvg = useMemo(() => {
    if (!summaries.length) return null
    const sorted = [...summaries].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    )
    const recent = sorted.slice(-7)
    const avgProtein =
      recent.reduce((sum, item) => sum + Number(item.totalProtein || 0), 0) / recent.length
    const avgVsTargetPct =
      proteinTarget > 0 ? Math.round(((avgProtein - proteinTarget) / proteinTarget) * 100) || 0 : 0
    return { count: recent.length, avgProtein, avgVsTargetPct }
  }, [summaries, proteinTarget])
  const filteredSummaries = useMemo(
    () => filterSummariesByRange(summaries, range),
    [summaries, range]
  )

  const activeRangeMeta =
    RANGE_OPTIONS.find((item) => item.value === range) ?? RANGE_OPTIONS[0]

  if (!isLoading && summaries.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-semibold tracking-tight md:text-2xl">Nutrition Trends</h1>
        <div className="flex flex-col items-center justify-center rounded-xl bg-[#f4f4f5] px-4 py-14 text-center dark:bg-[#2e3039]">
          <p className="text-sm font-medium text-foreground">No logged days yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Log and save your first day on Today to unlock trends, streaks, and food breakdowns.
          </p>
          <Button asChild size="sm" className="mt-4">
            <Link href="/">Go to Today</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-semibold tracking-tight md:text-2xl">Nutrition Trends</h1>
          {!isLoading && recentAvg && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f4f4f5] px-2.5 py-0.5 font-mono text-xs tabular-nums text-foreground dark:bg-[#2e3039]">
              <PixelProteinIcon width={12} height={12} className="animate-gram-float" />
              <span className="text-muted-foreground">{recentAvg.count}d avg</span>
              <span className="font-semibold">{Math.round(recentAvg.avgProtein)}g protein</span>
              {proteinTarget > 0 && (
                <span
                  className={cn(
                    'font-semibold',
                    recentAvg.avgVsTargetPct >= 0
                      ? 'text-emerald-600 dark:text-[#84E83B]'
                      : 'text-amber-600 dark:text-amber-400'
                  )}>
                  {recentAvg.avgVsTargetPct > 0 ? '+' : ''}
                  {recentAvg.avgVsTargetPct}%
                </span>
              )}
            </span>
          )}
          {!isLoading && streak.currentStreak >= 2 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-amber-600 dark:text-amber-400">
              <PixelFlameIcon width={11} height={12} className="animate-gram-flame" />
              {streak.currentStreak}d streak
            </span>
          )}
        </div>

        <div
          role="group"
          aria-label="Select time range"
          className="inline-flex items-center gap-1 rounded-xl bg-[#f4f4f5] p-1 dark:bg-[#19191f]">
          {RANGE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={range === option.value}
              onClick={() => setRange(option.value)}
              className={cn(
                'rounded-lg px-3 py-1 text-xs font-medium transition-colors',
                range === option.value
                  ? 'bg-white text-foreground shadow-sm dark:bg-[#2e3039]'
                  : 'text-muted-foreground hover:text-foreground'
              )}>
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <WeeklyCalorieBalanceCard
        summaries={summaries}
        calorieTarget={targets.calories.target}
        isLoading={isLoading}
      />

      <section className="rounded-xl border border-black/5 bg-[#f4f4f5] p-4 dark:border-transparent dark:bg-[#2e3039] sm:p-5">
        <ProteinChart data={summaries} range={range} isLoading={isLoading} />
      </section>

      <MacroEqualizerCard
        summaries={summaries}
        targets={{
          calories: targets.calories.target,
          protein: proteinTarget
        }}
        isLoading={isLoading}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <AdherenceHeatmapCard
          summaries={summaries}
          proteinTarget={proteinTarget}
          isLoading={isLoading}
        />
        <WeeklyComparisonCard
          summaries={summaries}
          proteinTarget={proteinTarget}
          isLoading={isLoading}
        />
      </div>

      <TopFoodsBreakdownCard
        summaries={filteredSummaries}
        rangeLabel={activeRangeMeta.description}
        isLoading={isLoading}
      />
    </div>
  )
}
