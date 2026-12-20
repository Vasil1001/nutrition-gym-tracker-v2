import { getFoodKey, roundPortionCount } from '@/lib/portion-utils'
import type { Food, FoodItem } from '@/lib/types'

export function buildSelectedItems(foods: Food[], foodCounts: Record<string, number>): FoodItem[] {
  const foodByKey = new Map<string, Food>()
  for (const food of foods) {
    foodByKey.set(getFoodKey(food), food)
  }

  return Object.entries(foodCounts)
    .map(([key, rawCount]): FoodItem | null => {
      const count = roundPortionCount(rawCount)
      if (count <= 0) return null
      const food = foodByKey.get(key)
      if (!food) return null
      return {
        ...(food.id !== undefined ? { food_id: food.id } : {}),
        name: food.name,
        count,
        protein: Number((food.protein * count).toFixed(2)),
        calories: Number((food.calories * count).toFixed(2)),
        carbs: Number((food.carbs * count).toFixed(2))
      }
    })
    .filter((item): item is FoodItem => item !== null)
}

export function mergeFoodItems(existing: FoodItem[], incoming: FoodItem[]): FoodItem[] {
  const merged = existing.map((item) => ({ ...item }))

  for (const item of incoming) {
    const incomingCount = roundPortionCount(item.count)
    if (incomingCount <= 0) continue

    const matchIndex = merged.findIndex((prev) => {
      if (prev.food_id !== undefined && item.food_id !== undefined) {
        return prev.food_id === item.food_id
      }
      return prev.name === item.name
    })

    if (matchIndex >= 0) {
      const prev = merged[matchIndex]
      merged[matchIndex] = {
        ...prev,
        food_id: item.food_id ?? prev.food_id,
        name: item.name,
        count: roundPortionCount(prev.count + incomingCount),
        protein: Number((prev.protein + item.protein).toFixed(2)),
        calories: Number((prev.calories + item.calories).toFixed(2)),
        carbs: Number((prev.carbs + item.carbs).toFixed(2))
      }
    } else {
      merged.push({ ...item, count: incomingCount })
    }
  }

  return merged
}

export function summarizeItems(items: FoodItem[]) {
  return {
    totalProtein: Number(items.reduce((total, item) => total + item.protein, 0).toFixed(2)),
    totalCalories: Number(items.reduce((total, item) => total + item.calories, 0).toFixed(2)),
    totalCarbs: Number(items.reduce((total, item) => total + item.carbs, 0).toFixed(2))
  }
}
