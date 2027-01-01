'use client'

import dynamic from 'next/dynamic'
import { format } from 'date-fns'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { FoodSummary } from '@/lib/types'
import { parseSummaryDate } from '@/lib/food-summary-utils'
import { formatPortionCount } from '@/lib/portion-utils'
import { DashboardSemiGauge } from '../right-panel/progress-metrics-card'
import { PixelTargetIcon } from '../pixel-icons'

const ProteinChart = dynamic(
  () => import('../charts/protein-chart').then((mod) => mod.ProteinChart),
  {
    ssr: false,
    loading: () => (
      <div className="h-[220px] animate-pulse rounded-xl bg-black/5 dark:bg-[#19191f]" />
    )
  }
)

interface SummaryModalProps {
  selectedSummary: FoodSummary | null
  userTargets: { calories: number; protein: number; carbs: number }
  setSelectedSummary: (summary: FoodSummary | null) => void
  summaries: FoodSummary[]
  onDeleteSummary: (summaryId: string) => void
  onLogDayAgain?: (summary: FoodSummary) => void
  isLoadingFoods?: boolean
}

export default function SummaryModal({
  selectedSummary,
  userTargets,
  setSelectedSummary,
  summaries,
  onLogDayAgain,
  isLoadingFoods = false
}: SummaryModalProps) {
  const proteinPct =
    selectedSummary && userTargets.protein > 0
      ? Math.round((selectedSummary.totalProtein / userTargets.protein) * 100)
      : 0
  const isProteinHit =
    selectedSummary !== null &&
    userTargets.protein > 0 &&
    selectedSummary.totalProtein >= userTargets.protein

  return (
    <Dialog open={!!selectedSummary} onOpenChange={() => setSelectedSummary(null)}>
      <DialogContent className="mx-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-xl border-0 bg-[#f4f4f5] p-0 shadow-2xl dark:bg-[#2e3039] sm:mx-auto sm:rounded-2xl lg:max-w-3xl">
        <div className="max-h-[calc(90vh-2rem)] overflow-y-auto px-4 py-5 sm:px-6">
          <DialogHeader className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <DialogTitle className="text-lg font-bold tracking-tight sm:text-xl">
                {selectedSummary && format(parseSummaryDate(selectedSummary.date), 'MMMM dd, yyyy')}
              </DialogTitle>
              {selectedSummary && (
                <span
                  className={
                    isProteinHit
                      ? 'inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-600 dark:text-[#84E83B]'
                      : 'inline-flex items-center rounded-full bg-sky-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-sky-600 dark:text-[#38BDF8]'
                  }>
                  {isProteinHit && <PixelTargetIcon width={11} height={11} />}
                  {isProteinHit ? `GOAL HIT · ${proteinPct}%` : `${proteinPct}% PROTEIN`}
                </span>
              )}
            </div>
          </DialogHeader>

          {selectedSummary && (
            <div className="mt-4 flex flex-col gap-4">
              {/* 3 Semi-Circle Macro Gauges (matching Today dashboard) */}
              <div className="rounded-xl border border-black/10 bg-white px-4 py-5 dark:border-white/[0.08] dark:bg-[#19191f] sm:px-6">
                <div className="mx-auto grid max-w-xl grid-cols-3 gap-3 sm:gap-6">
                  <DashboardSemiGauge
                    macroKey="calories"
                    label="Calories"
                    current={selectedSummary.totalCalories}
                    target={userTargets.calories}
                    unit="cal"
                    color="#FF9800"
                    accentColor="#FBBF24"
                    maxWidthClass="max-w-[144px]"
                  />
                  <DashboardSemiGauge
                    macroKey="protein"
                    label="Protein"
                    current={selectedSummary.totalProtein}
                    target={userTargets.protein}
                    unit="g"
                    color="#2196F3"
                    accentColor="#38BDF8"
                    maxWidthClass="max-w-[144px]"
                  />
                  <DashboardSemiGauge
                    macroKey="carbs"
                    label="Carbs"
                    current={selectedSummary.totalCarbs || 0}
                    target={userTargets.carbs}
                    unit="g"
                    color="#4CAF50"
                    accentColor="#34D399"
                    maxWidthClass="max-w-[144px]"
                  />
                </div>
              </div>

              {/* Compact Protein Trend Context */}
              <div className="rounded-xl border border-black/10 bg-white p-4 dark:border-white/[0.08] dark:bg-[#19191f]">
                <ProteinChart data={summaries} selectedSummaryId={selectedSummary.id} compact />
              </div>

              {/* Logged Foods Ledger */}
              <div className="overflow-hidden rounded-xl border border-black/10 bg-white dark:border-white/[0.08] dark:bg-[#19191f]">
                <div className="flex items-center justify-between border-b border-black/10 px-4 py-2.5 dark:border-white/[0.08]">
                  <span className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
                    Logged Foods ({selectedSummary.foods.length})
                  </span>
                  <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                    <span className="font-semibold text-amber-600 dark:text-[#FFB000]">
                      {Math.round(selectedSummary.totalCalories).toLocaleString()} cal
                    </span>
                    <span className="font-semibold text-sky-600 dark:text-[#38BDF8]">
                      {Math.round(selectedSummary.totalProtein)}g protein
                    </span>
                    <span className="hidden font-semibold text-emerald-600 dark:text-[#84E83B] sm:inline">
                      {Math.round(selectedSummary.totalCarbs || 0)}g carbs
                    </span>
                  </div>
                </div>

                <div className="max-h-[280px] overflow-y-auto px-4 py-1">
                  <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                    {selectedSummary.foods.map((food, index) => (
                      <div
                        key={index}
                        className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="shrink-0 rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-emerald-600 dark:text-[#84E83B]">
                            x{formatPortionCount(food.count)}
                          </span>
                          <span className="truncate text-sm font-medium text-foreground">
                            {food.name}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 pl-8 font-mono text-xs tabular-nums text-muted-foreground sm:pl-0">
                          <span className="whitespace-nowrap text-amber-600/90 dark:text-[#FFB000]/90">
                            {Math.round(food.calories)} cal
                          </span>
                          <span className="whitespace-nowrap text-sky-600/90 dark:text-[#38BDF8]/90">
                            {Math.round(food.protein)}g protein
                          </span>
                          <span className="whitespace-nowrap text-emerald-600/90 dark:text-[#84E83B]/90">
                            {Math.round(food.carbs)}g carbs
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {onLogDayAgain && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/10 bg-white px-4 py-3 dark:border-white/[0.08] dark:bg-[#19191f]">
                  <p className="text-xs text-muted-foreground">
                    Load {selectedSummary.foods.length}{' '}
                    {selectedSummary.foods.length === 1 ? 'food' : 'foods'} back into Today&apos;s
                    log
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    disabled={isLoadingFoods || selectedSummary.foods.length === 0}
                    onClick={() => onLogDayAgain(selectedSummary)}
                    className="h-9 gap-1.5 rounded-lg px-3.5 text-xs font-semibold shadow-none">
                    <RotateCcw className="h-3.5 w-3.5" />
                    Log day again
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
