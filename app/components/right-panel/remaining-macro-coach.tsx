'use client'

import { useMemo, useState } from 'react'
import { CheckCircle2, ChevronDown, Plus } from 'lucide-react'
import { PixelSparkleIcon } from '@/app/components/pixel-icons'
import { buildRemainingMacroCoach, buildWeeklyCalorieBalance } from '@/lib/nutrition-analytics'
import { isSameSummaryDay } from '@/lib/food-summary-utils'
import { formatHumanPortion, getFoodKey } from '@/lib/portion-utils'
import type { Food, FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'

interface RemainingMacroCoachProps {
  foods: Food[]
  foodCounts?: Record<string, number>
  summaries?: FoodSummary[]
  targets: {
    calories: number
    protein: number
    carbs: number
  }
  totals: {
    calories: number
    protein: number
    carbs: number
  }
  onAddFood: (food: Food, count: number) => void
}

export function RemainingMacroCoach({
  foods,
  foodCounts,
  summaries = [],
  targets,
  totals,
  onAddFood
}: RemainingMacroCoachProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const loggedFoodKeys = useMemo(() => {
    if (!foodCounts) return undefined
    const keys = new Set<string>()
    for (const [key, count] of Object.entries(foodCounts)) {
      if (count > 0) keys.add(key)
    }
    return keys
  }, [foodCounts])

  const coach = useMemo(
    () => buildRemainingMacroCoach(foods, targets, totals, 3, loggedFoodKeys),
    [foods, targets, totals, loggedFoodKeys]
  )

  const weekly = useMemo(() => {
    if (targets.calories <= 0) return null
    const today = new Date()
    const hasTodaySaved = summaries.some((s) => isSameSummaryDay(s.date, today))
    const merged: FoodSummary[] =
      !hasTodaySaved && totals.calories > 0
        ? [
            ...summaries,
            {
              id: 'live-today',
              date: today.toISOString(),
              user_id: '',
              totalCalories: totals.calories,
              totalProtein: totals.protein,
              totalCarbs: totals.carbs,
              foods: []
            }
          ]
        : summaries
    const res = buildWeeklyCalorieBalance(merged, targets.calories, today)
    return res.status === 'no_data' || res.status === 'no_target' ? null : res
  }, [summaries, targets.calories, totals.calories, totals.protein, totals.carbs])

  const summaryBadge =
    coach.status === 'complete'
      ? 'Targets hit'
      : coach.status === 'over_budget'
        ? `Protein hit · +${Math.abs(coach.remaining.calories).toLocaleString()} cal over`
        : coach.status === 'protein_hit'
          ? `Protein hit · ${coach.remaining.calories.toLocaleString()} cal left`
          : coach.status === 'over_calories'
            ? `${coach.remaining.protein}g protein left · ${
                coach.remaining.calories < 0
                  ? `+${Math.abs(coach.remaining.calories).toLocaleString()} cal over`
                  : '0 cal left'
              }`
            : `${coach.remaining.protein}g protein · ${coach.remaining.calories.toLocaleString()} cal left`

  const isOverBadge =
    coach.status === 'over_budget' ||
    (coach.status === 'over_calories' && coach.remaining.calories < 0)

  return (
    <div className="overflow-hidden rounded-xl border border-black/5 bg-[#f4f4f5] dark:border-transparent dark:bg-[#2e3039]">
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        aria-expanded={isExpanded}
        aria-controls="remaining-macro-coach-panel"
        className="flex w-full flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors hover:bg-black/[0.03] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring dark:hover:bg-white/[0.03]">
        <div className="flex min-w-0 items-center gap-1.5">
          <PixelSparkleIcon width={13} height={13} className="animate-gram-sparkle" />
          <span className="truncate text-xs font-semibold text-foreground">
            What fits right now?
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {coach.status === 'over_budget' ? (
            <div className="flex items-center gap-1">
              <span className="whitespace-nowrap rounded-full bg-sky-500/15 px-2 py-1 text-[11px] font-semibold text-sky-600 dark:text-[#38BDF8]">
                Protein hit
              </span>
              <span className="whitespace-nowrap rounded-full bg-orange-500/15 px-2 py-1 text-[11px] font-semibold tabular-nums text-orange-600 dark:text-[#FA4B21]">
                +{Math.abs(coach.remaining.calories).toLocaleString()} cal
              </span>
            </div>
          ) : (
            <span
              className={cn(
                'whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums',
                coach.status === 'complete' || coach.status === 'protein_hit'
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : isOverBadge || coach.status === 'over_calories'
                    ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                    : 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
              )}>
              {summaryBadge}
            </span>
          )}
          <ChevronDown
            className={cn(
              'h-3.5 w-3.5 text-muted-foreground transition-transform duration-200',
              isExpanded && 'rotate-180 text-foreground'
            )}
          />
        </div>
      </button>

      <div
        id="remaining-macro-coach-panel"
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-200 ease-out',
          isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        )}>
        <div className="overflow-hidden">
          <div className="space-y-2 px-2 pb-2">
            {weekly && (
              <div className="space-y-2 rounded-lg bg-white p-2.5 dark:bg-[#19191f]">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      7-Day Pace
                    </span>
                    <span
                      className={cn(
                        'rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase',
                        weekly.status === 'on_track'
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-[#84E83B]'
                          : weekly.status === 'under'
                            ? 'bg-amber-500/15 text-amber-600 dark:text-[#FFB000]'
                            : 'bg-orange-500/15 text-orange-600 dark:text-[#FA4B21]'
                      )}>
                      {weekly.verdictLabel}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                    {weekly.balance >= 0 ? '+' : ''}
                    {weekly.balance.toLocaleString()} cal · {weekly.loggedDays}/7d
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-300',
                      weekly.status === 'on_track'
                        ? 'bg-emerald-500 dark:bg-[#84E83B]'
                        : weekly.status === 'under'
                          ? 'bg-amber-500 dark:bg-[#FFB000]'
                          : 'bg-orange-500 dark:bg-[#FA4B21]'
                    )}
                    style={{ width: `${Math.min(100, weekly.pctOfBudget)}%` }}
                  />
                </div>
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  {weekly.guidance}
                </p>
              </div>
            )}
            <div className="rounded-lg bg-white p-2.5 dark:bg-[#19191f]">
              {coach.status === 'complete' || coach.status === 'over_budget' ? (
                <div className="flex items-center gap-2 py-0.5 text-xs font-medium text-muted-foreground">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                  <span>
                    {coach.status === 'complete'
                      ? coach.headline
                      : 'Protein target met for today — ready to Save Day.'}
                  </span>
                </div>
              ) : coach.suggestions.length === 0 ? (
                <p className="py-1 text-xs text-muted-foreground">
                  Add a few foods to your list to get tailored macro suggestions.
                </p>
              ) : (
                <div className="space-y-2">
                  <p className="text-[11px] font-medium text-muted-foreground">{coach.headline}</p>
                  <div className="space-y-1.5">
                    {coach.suggestions.map((item) => (
                      <div
                        key={getFoodKey(item.food)}
                        className="flex items-center justify-between gap-2 rounded-lg border border-black/5 bg-[#f4f4f5]/70 px-2.5 py-2 dark:border-white/[0.06] dark:bg-[#24262f]">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-xs font-semibold text-foreground">
                              {item.food.name}
                            </span>
                            <span className="shrink-0 rounded bg-black/5 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground dark:bg-white/10">
                              {item.fitBadge}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] tabular-nums text-muted-foreground">
                            {formatHumanPortion(item.food.serving_size, item.suggestedCount)} · +
                            {Math.round(item.protein)}g protein · {Math.round(item.calories)} cal
                            {item.closesProteinPct > 0
                              ? ` · ${item.closesProteinPct}% of protein left`
                              : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Add ${item.food.name} from coach`}
                          onClick={() => onAddFood(item.food, item.suggestedCount)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-md bg-primary/15 px-2 py-1 text-[11px] font-semibold text-primary transition-colors hover:bg-primary/25 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                          <Plus className="h-3 w-3" />
                          Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
