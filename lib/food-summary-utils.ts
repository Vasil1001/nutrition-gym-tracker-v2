import type { Food, FoodItem } from '@/lib/types'

export function buildSelectedItems(foods: Food[], foodCounts: Record<string, number>): FoodItem[] {
  return Object.entries(foodCounts)
    .map(([name, count]): FoodItem | null => {
      if (count <= 0) return null
      const food = foods.find((f) => f.name === name)
      if (!food) return null
      return {
        name,
        count,
        protein: Number((food.protein * count).toFixed(2)),
        calories: Number((food.calories * count).toFixed(2)),
        carbs: Number((food.carbs * count).toFixed(2))
      }
    })
    .filter((item): item is FoodItem => item !== null)
}

export function mergeFoodItems(existing: FoodItem[], incoming: FoodItem[]): FoodItem[] {
  const merged = new Map<string, FoodItem>()

  for (const item of existing) {
    merged.set(item.name, { ...item })
  }

  for (const item of incoming) {
    const prev = merged.get(item.name)
    if (prev) {
      merged.set(item.name, {
        name: item.name,
        count: prev.count + item.count,
        protein: Number((prev.protein + item.protein).toFixed(2)),
        calories: Number((prev.calories + item.calories).toFixed(2)),
        carbs: Number((prev.carbs + item.carbs).toFixed(2))
      })
    } else {
      merged.set(item.name, { ...item })
    }
  }

  return Array.from(merged.values())
}

export function summarizeItems(items: FoodItem[]) {
  return {
    totalProtein: Number(items.reduce((total, item) => total + item.protein, 0).toFixed(2)),
    totalCalories: Number(items.reduce((total, item) => total + item.calories, 0).toFixed(2)),
    totalCarbs: Number(items.reduce((total, item) => total + item.carbs, 0).toFixed(2))
  }
}
