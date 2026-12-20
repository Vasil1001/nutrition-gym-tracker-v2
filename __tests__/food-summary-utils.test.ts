import { describe, expect, it } from 'vitest'
import { buildSelectedItems, mergeFoodItems, summarizeItems } from '@/lib/food-summary-utils'
import type { Food, FoodItem } from '@/lib/types'

const sampleFoods: Food[] = [
  { id: 1, name: 'Chicken Breast', serving_size: '1 small fillet (100g)', protein: 31, calories: 165, carbs: 0 },
  { id: 2, name: 'Chicken Breast', serving_size: '1 large fillet (150g)', protein: 46.5, calories: 247.5, carbs: 0 },
  { id: 3, name: 'White Rice', serving_size: '1/2 cup cooked (100g)', protein: 2.66, calories: 129, carbs: 27.9 },
  { id: 4, name: 'Eggs', serving_size: '1 large egg (50g)', protein: 6.3, calories: 72, carbs: 0.36 }
]

describe('food-summary-utils', () => {
  it('builds selected items keyed by food.id without colliding duplicate names and supports fractional counts', () => {
    const items = buildSelectedItems(sampleFoods, {
      '1': 1.5,
      '2': 1,
      '3': 0.5,
      '4': 0,
      '999': 4
    })

    expect(items).toEqual([
      { food_id: 1, name: 'Chicken Breast', count: 1.5, protein: 46.5, calories: 247.5, carbs: 0 },
      { food_id: 2, name: 'Chicken Breast', count: 1, protein: 46.5, calories: 247.5, carbs: 0 },
      { food_id: 3, name: 'White Rice', count: 0.5, protein: 1.33, calories: 64.5, carbs: 13.95 }
    ])
  })

  it('merges overlapping items by food_id, falls back to name for legacy summaries, and rounds fractional counts', () => {
    const existing: FoodItem[] = [
      { name: 'Chicken Breast', count: 1, protein: 31, calories: 165, carbs: 0 },
      { food_id: 3, name: 'White Rice', count: 0.1, protein: 0.27, calories: 12.9, carbs: 2.79 }
    ]
    const incoming: FoodItem[] = [
      { food_id: 1, name: 'Chicken Breast', count: 1.5, protein: 46.5, calories: 247.5, carbs: 0 },
      { food_id: 3, name: 'White Rice', count: 0.2, protein: 0.53, calories: 25.8, carbs: 5.58 },
      { food_id: 4, name: 'Eggs', count: 2, protein: 12.6, calories: 144, carbs: 0.72 }
    ]

    const merged = mergeFoodItems(existing, incoming)

    expect(merged).toEqual([
      { food_id: 1, name: 'Chicken Breast', count: 2.5, protein: 77.5, calories: 412.5, carbs: 0 },
      { food_id: 3, name: 'White Rice', count: 0.3, protein: 0.8, calories: 38.7, carbs: 8.37 },
      { food_id: 4, name: 'Eggs', count: 2, protein: 12.6, calories: 144, carbs: 0.72 }
    ])
    expect(existing[0].count).toBe(1)
  })

  it('summarizes macro totals cleanly across all items', () => {
    const totals = summarizeItems([
      { food_id: 1, name: 'Chicken Breast', count: 2, protein: 62, calories: 330, carbs: 0 },
      { food_id: 3, name: 'White Rice', count: 1, protein: 2.66, calories: 129, carbs: 27.9 },
      { food_id: 4, name: 'Eggs', count: 1, protein: 6.3, calories: 72, carbs: 0.36 }
    ])

    expect(totals).toEqual({
      totalProtein: 70.96,
      totalCalories: 531,
      totalCarbs: 28.26
    })
  })
})
