import { getFoodKey, roundPortionCount } from '@/lib/portion-utils'
import type { Food } from '@/lib/types'

export interface NutritionTotals {
  protein: number
  calories: number
  carbs: number
}

/**
 * Pure helper to calculate macro totals for currently selected foods.
 */
export function calculateNutritionTotals(
  selectedFoods: Food[],
  foodCounts: Record<string, number>
): NutritionTotals {
  const foodByKey = new Map<string, Food>()
  for (const food of selectedFoods) {
    foodByKey.set(getFoodKey(food), food)
  }

  let protein = 0
  let calories = 0
  let carbs = 0

  for (const [foodKey, rawCount] of Object.entries(foodCounts)) {
    const count = roundPortionCount(rawCount)
    if (count <= 0) continue
    const food = foodByKey.get(foodKey)
    if (!food) continue

    protein += Number(food.protein) * count
    calories += Number(food.calories) * count
    carbs += Number(food.carbs) * count
  }

  return {
    protein: Number(protein.toFixed(2)),
    calories: Number(calories.toFixed(2)),
    carbs: Number(carbs.toFixed(2))
  }
}

/**
 * Formats a gram macro value cleanly without trailing `.0` (e.g. `47` or `12.6`).
 */
export function formatMacro(value: number): string {
  const rounded = Math.round(value * 10) / 10
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)
}
