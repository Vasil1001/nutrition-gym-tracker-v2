import { describe, expect, it } from 'vitest'
import { buildSelectedItems, mergeFoodItems, summarizeItems } from '@/lib/food-summary-utils'
import type { Food, FoodItem } from '@/lib/types'

const sampleFoods: Food[] = [
  { name: 'Chicken Breast', serving_size: '100g', protein: 31, calories: 165, carbs: 0 },
  { name: 'White Rice', serving_size: '100g', protein: 2.66, calories: 129, carbs: 27.9 },
  { name: 'Eggs', serving_size: '50g', protein: 6.3, calories: 72, carbs: 0.36 }
]

describe('food-summary-utils', () => {
  it('builds selected food items with 2-decimal precision and skips unknown or zero counts', () => {
    const items = buildSelectedItems(sampleFoods, {
      'Chicken Breast': 2,
      'White Rice': 3,
      Eggs: 0,
      'Unknown Food': 4
    })

    expect(items).toEqual([
      { name: 'Chicken Breast', count: 2, protein: 62, calories: 330, carbs: 0 },
      { name: 'White Rice', count: 3, protein: 7.98, calories: 387, carbs: 83.7 }
    ])
  })

  it('merges overlapping and new same-day items without mutating inputs', () => {
    const existing: FoodItem[] = [
      { name: 'Chicken Breast', count: 1, protein: 31, calories: 165, carbs: 0 },
      { name: 'White Rice', count: 2, protein: 5.32, calories: 258, carbs: 55.8 }
    ]
    const incoming: FoodItem[] = [
      { name: 'Chicken Breast', count: 2, protein: 62, calories: 330, carbs: 0 },
      { name: 'Eggs', count: 3, protein: 18.9, calories: 216, carbs: 1.08 }
    ]

    const merged = mergeFoodItems(existing, incoming)

    expect(merged).toEqual([
      { name: 'Chicken Breast', count: 3, protein: 93, calories: 495, carbs: 0 },
      { name: 'White Rice', count: 2, protein: 5.32, calories: 258, carbs: 55.8 },
      { name: 'Eggs', count: 3, protein: 18.9, calories: 216, carbs: 1.08 }
    ])
    expect(existing[0].count).toBe(1)
  })

  it('summarizes macro totals cleanly across all items', () => {
    const totals = summarizeItems([
      { name: 'Chicken Breast', count: 2, protein: 62, calories: 330, carbs: 0 },
      { name: 'White Rice', count: 1, protein: 2.66, calories: 129, carbs: 27.9 },
      { name: 'Eggs', count: 1, protein: 6.3, calories: 72, carbs: 0.36 }
    ])

    expect(totals).toEqual({
      totalProtein: 70.96,
      totalCalories: 531,
      totalCarbs: 28.26
    })
  })
})
