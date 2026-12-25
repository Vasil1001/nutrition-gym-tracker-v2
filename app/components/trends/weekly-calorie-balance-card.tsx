'use client'

import { useMemo, useState } from 'react'
import { format, subDays } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  buildMacroEqualizerDays,
  buildWeeklyCalorieBalance,
  WeeklyBalanceStatus
} from '@/lib/nutrition-analytics'
import { FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'
import { PixelFlameIcon } from '@/app/components/pixel-icons'

interface WeeklyCalorieBalanceCardProps {
  summaries: FoodSummary[]
  calorieTarget: number
  proteinTarget?: number
  carbsTarget?: number
  isLoading?: boolean
  referenceDate?: Date
}

const STATUS_STYLES: Record<WeeklyBalanceStatus, string> = {
  on_track: 'bg-emerald-500/15 text-emerald-600 dark:text-[#84E83B]',
  slightly_over: 'bg-orange-500/15 text-orange-600 dark:text-[#FF9800]',
  slightly_under: 'bg-amber-500/15 text-amber-600 dark:text-[#FFB000]',
  over: 'bg-orange-500/15 text-orange-600 dark:text-[#FA4B21]',
  under: 'bg-amber-500/15 text-amber-600 dark:text-[#FFB000]',
  no_data: 'bg-black/5 text-muted-foreground dark:bg-white/[0.06]',
  no_target: 'bg-black/5 text-muted-foreground dark:bg-white/[0.06]'
}

const BAR_COLORS: Record<WeeklyBalanceStatus, string> = {
  on_track: 'bg-emerald-500 dark:bg-[#84E83B]',
  slightly_over: 'bg-[#FF9800]',
  slightly_under: 'bg-amber-500 dark:bg-[#FFB000]',
  over: 'bg-[#FA4B21]',
  under: 'bg-amber-500 dark:bg-[#FFB000]',
  no_data: 'bg-black/20 dark:bg-white/20',
  no_target: 'bg-[#FF9800]'
}

function formatSignedCalories(value: number): string {
  const abs = Math.abs(Math.round(value)).toLocaleString()
  if (value > 0) return `+${abs} cal`
  if (value < 0) return `-${abs} cal`
  return '0 cal'
}

export function WeeklyCalorieBalanceCard({
  summaries,
  calorieTarget,
  proteinTarget = 0,
  carbsTarget = 0,
  isLoading = false,
  referenceDate
}: WeeklyCalorieBalanceCardProps) {
  const [weekOffset, setWeekOffset] = useState(0)
  const effectiveRef = useMemo(
    () => subDays(referenceDate ?? new Date(), weekOffset * 7),
    [referenceDate, weekOffset]
  )

  const summary = useMemo(
    () => buildWeeklyCalorieBalance(summaries, calorieTarget, effectiveRef),
    [summaries, calorieTarget, effectiveRef]
  )

  const dailyTiles = useMemo(
    () =>
      buildMacroEqualizerDays(
        summaries,
        { calories: calorieTarget, protein: proteinTarget },
        7,
        effectiveRef
      ).days,
    [summaries, calorieTarget, proteinTarget, effectiveRef]
  )

  const weekStartLabel = format(subDays(effectiveRef, 6), 'MMM d')
  const weekEndLabel = format(effectiveRef, 'MMM d')

  // Scale the bar so 100% of logged pace budget sits at ~77% width (cap display at 130%)
  const barWidthPct =
    summary.loggedBudget > 0
      ? Math.min(100, Math.max(0, (summary.pctOfBudget / 130) * 100))
      : 0
  const targetMarkerPct = (100 / 130) * 100

  return (
    <section
      aria-label="7-day calorie balance"
      className="rounded-xl border border-black/5 bg-[#f4f4f5] p-4 dark:border-transparent dark:bg-[#2e3039]">
      <div className="mb-3.5 flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="inline-flex items-center gap-1.5 text-base font-semibold tracking-tight text-foreground">
              <PixelFlameIcon width={12} height={13} className="animate-gram-flame" />
              <span>7-Day Calorie Balance</span>
            </h2>
            <div className="inline-flex items-center gap-0.5">
              <button
                type="button"
                aria-label="Previous week calorie balance"
                onClick={() => setWeekOffset((prev) => prev + 1)}
                className="inline-flex h-5 w-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-black/10 hover:text-foreground dark:hover:bg-white/10">
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Next week calorie balance"
                disabled={weekOffset === 0}
                onClick={() => setWeekOffset((prev) => Math.max(0, prev - 1))}
                className="inline-flex h-5 w-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-black/10 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35 dark:hover:bg-white/10">
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <p className="text-xs tabular-nums text-muted-foreground">
            {weekStartLabel} – {weekEndLabel} · {summary.loggedDays}/7 days logged
          </p>
        </div>

        {!isLoading && (
          <span
            className={cn(
              'rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums',
              STATUS_STYLES[summary.status]
            )}>
            {summary.verdictLabel}
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-[74px] animate-pulse rounded-xl bg-white dark:bg-[#19191f]" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div className="rounded-xl bg-white p-3 dark:bg-[#19191f]">
              <p className="text-xs text-muted-foreground">
                Logged Total ({summary.loggedDays}d)
              </p>
              <p className="mt-1 text-xl font-bold tabular-nums text-foreground">
                {summary.loggedDays > 0 ? `${summary.totalCalories.toLocaleString()} cal` : '—'}
              </p>
              <p className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">
                {summary.loggedBudget > 0
                  ? `of ${summary.loggedBudget.toLocaleString()} cal pace`
                  : summary.weeklyTarget > 0
                    ? `Weekly goal ${summary.weeklyTarget.toLocaleString()} cal`
                    : 'No target set'}
              </p>
            </div>

            <div className="rounded-xl bg-white p-3 dark:bg-[#19191f]">
              <p className="text-xs text-muted-foreground">7-Day Avg / Day</p>
              <p className="mt-1 text-xl font-bold tabular-nums text-foreground">
                {summary.loggedDays > 0 ? `${summary.avgCalories.toLocaleString()} cal` : '—'}
              </p>
              <p className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">
                {summary.dailyTarget > 0
                  ? `Target ${summary.dailyTarget.toLocaleString()} cal/day`
                  : 'Set a daily calorie target'}
              </p>
            </div>

            <div className="rounded-xl bg-white p-3 dark:bg-[#19191f]">
              <p className="text-xs text-muted-foreground">Net vs Pace</p>
              <p
                className={cn(
                  'mt-1 text-xl font-bold tabular-nums',
                  summary.status === 'on_track'
                    ? 'text-emerald-600 dark:text-[#84E83B]'
                    : summary.status === 'over'
                      ? 'text-orange-600 dark:text-[#FA4B21]'
                      : summary.status === 'slightly_over'
                        ? 'text-orange-500 dark:text-[#FF9800]'
                        : summary.status === 'under' || summary.status === 'slightly_under'
                          ? 'text-amber-600 dark:text-[#FFB000]'
                          : 'text-foreground'
                )}>
                {summary.loggedDays > 0 && summary.dailyTarget > 0
                  ? formatSignedCalories(summary.balance)
                  : '—'}
              </p>
              <p className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">
                {summary.loggedDays > 0 && summary.dailyTarget > 0
                  ? `${formatSignedCalories(summary.avgDailyDelta)} / day avg`
                  : 'Compare logged days to target'}
              </p>
            </div>
          </div>

          {summary.loggedDays > 0 && summary.loggedBudget > 0 && (
            <div className="mt-3 space-y-2.5 rounded-xl bg-white p-3 dark:bg-[#19191f]">
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-7">
                {dailyTiles.map((day) => {
                  const hasLog = day.calories > 0
                  const calPct =
                    calorieTarget > 0 ? Math.round((day.calories / calorieTarget) * 100) : 0
                  const proHit = proteinTarget > 0 && day.protein >= proteinTarget
                  const carbHit = carbsTarget > 0 && day.carbs >= carbsTarget
                  const calOver = calorieTarget > 0 && day.calories > calorieTarget * 1.1
                  const calSegClass = !hasLog
                    ? 'bg-black/10 dark:bg-white/[0.08]'
                    : calOver
                      ? 'bg-[#FA4B21]'
                      : 'bg-[#FFB000]'
                  return (
                    <div
                      key={day.dateKey}
                      title={
                        hasLog
                          ? `${day.dayLabel}, ${day.shortDate}: ${day.calories.toLocaleString()} cal (${calPct}%) · ${day.protein}g protein · ${day.carbs}g carbs`
                          : `${day.dayLabel}, ${day.shortDate}: No entry`
                      }
                      className="flex flex-col justify-between gap-1.5 rounded-lg border border-black/[0.06] bg-[#f4f4f5]/70 px-2 py-1.5 transition-colors hover:bg-[#eaeaee] dark:border-white/[0.07] dark:bg-[#23252d]/70 dark:hover:bg-[#2a2d37]">
                      <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground">
                        <span>{day.dayLabel}</span>
                        <span className="tabular-nums">{hasLog ? `${calPct}%` : '—'}</span>
                      </div>
                      <div className="font-mono text-xs font-bold tabular-nums text-foreground">
                        {hasLog ? day.calories.toLocaleString() : '—'}
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        <span
                          className={cn(
                            'h-1.5 rounded-[1px]',
                            proHit
                              ? 'bg-[#38BDF8]'
                              : hasLog
                                ? 'bg-[#38BDF8]/30'
                                : 'bg-black/10 dark:bg-white/[0.08]'
                          )}
                        />
                        <span
                          className={cn(
                            'h-1.5 rounded-[1px]',
                            carbHit
                              ? 'bg-[#84E83B]'
                              : hasLog
                                ? 'bg-[#84E83B]/30'
                                : 'bg-black/10 dark:bg-white/[0.08]'
                          )}
                        />
                        <span className={cn('h-1.5 rounded-[1px]', calSegClass)} />
                      </div>
                    </div>
                  )
                })}
              </div>

              <div>
                <div className="relative h-2 w-full overflow-hidden rounded-full bg-black/10 dark:bg-[#2e3039]">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-300',
                      BAR_COLORS[summary.status]
                    )}
                    style={{ width: `${barWidthPct}%` }}
                  />
                  <div
                    aria-hidden="true"
                    title={`Pace target: ${summary.loggedBudget.toLocaleString()} cal`}
                    className="absolute top-0 h-full w-0.5 bg-foreground/60"
                    style={{ left: `${targetMarkerPct}%` }}
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[10px] tabular-nums text-muted-foreground">
                  <span>{summary.pctOfBudget}% of logged-day pace</span>
                  <span>Target mark ({summary.loggedDays}d)</span>
                </div>
              </div>
            </div>
          )}

          <p className="mt-2.5 text-xs text-muted-foreground">{summary.guidance}</p>
        </>
      )}
    </section>
  )
}
