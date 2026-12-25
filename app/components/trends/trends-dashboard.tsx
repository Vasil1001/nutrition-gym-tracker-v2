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
import { AdherenceHeatmapCard } from './adherence-heatmap-card'
import { WeeklyComparisonCard } from './weekly-comparison-card'
import { TopFoodsBreakdownCard } from './top-foods-breakdown-card'
import { MacroEqualizerCard } from './macro-equalizer-card'
import { WeeklyCalorieBalanceCard } from './weekly-calorie-balance-card'
import { TrendsKpiRow } from './trends-kpi-row'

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

  const userTargets = {
    calories: targets.calories.target,
    protein: proteinTarget,
    carbs: targets.carbs.target
  }

  const streak = useMemo(
    () => calculateProteinStreak(summaries, proteinTarget),
    [summaries, proteinTarget]
  )
  const filteredSummaries = useMemo(
    () => filterSummariesByRange(summaries, range),
    [summaries, range]
  )

  const activeRangeMeta =
    RANGE_OPTIONS.find((item) => item.value === range) ?? RANGE_OPTIONS[0]

  if (!isLoading && summaries.length === 0) {
    return (
      <div>
        <TrendsKpiRow
          summaries={[]}
          targets={userTargets}
          streak={streak}
          range={range}
          rangeOptions={RANGE_OPTIONS}
          onRangeChange={setRange}
        />
        <div className="pt-4">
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
      </div>
    )
  }

  return (
    <div>
      <TrendsKpiRow
        summaries={filteredSummaries}
        targets={userTargets}
        streak={streak}
        range={range}
        rangeOptions={RANGE_OPTIONS}
        onRangeChange={setRange}
        isLoading={isLoading}
      />

      <div className="space-y-3.5 pt-3.5">
        <WeeklyCalorieBalanceCard
          summaries={summaries}
          calorieTarget={targets.calories.target}
          proteinTarget={proteinTarget}
          carbsTarget={targets.carbs.target}
          isLoading={isLoading}
        />

      <section className="rounded-xl border border-black/5 bg-[#f4f4f5] p-4 dark:border-transparent dark:bg-[#2e3039]">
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
    </div>
  )
}
