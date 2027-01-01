import { useMemo } from 'react'
import {
  buildWeeklyCalorieBalance,
  type WeeklyCalorieBalanceResult
} from '@/lib/nutrition-analytics'
import { mergeLiveTodaySummary } from '@/lib/food-summary-utils'
import type { NutritionTotals } from '@/lib/nutrition-totals'
import type { FoodSummary } from '@/lib/types'

/**
 * Computes the rolling 7-day calorie balance, seamlessly folding in live unsaved
 * Today totals when today has not been saved to history yet.
 */
export function useWeeklyCalorieBalance(
  summaries: FoodSummary[],
  calorieTarget: number,
  totals: NutritionTotals
): WeeklyCalorieBalanceResult | null {
  return useMemo(() => {
    if (calorieTarget <= 0) return null
    const today = new Date()
    const merged = mergeLiveTodaySummary(summaries, totals, today)
    const balance = buildWeeklyCalorieBalance(merged, calorieTarget, today)
    return balance.status === 'no_data' || balance.status === 'no_target' ? null : balance
  }, [summaries, calorieTarget, totals.calories, totals.protein, totals.carbs])
}
