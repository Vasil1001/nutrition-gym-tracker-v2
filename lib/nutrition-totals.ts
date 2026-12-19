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
  const foodByName = new Map<string, Food>()
  for (const food of selectedFoods) {
    foodByName.set(food.name, food)
  }

  let protein = 0
  let calories = 0
  let carbs = 0

  for (const [foodName, count] of Object.entries(foodCounts)) {
    if (!count || count <= 0) continue
    const food = foodByName.get(foodName)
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
