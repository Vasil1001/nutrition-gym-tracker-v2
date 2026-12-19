import { describe, expect, it } from 'vitest'
import { calculateNutritionTotals } from '@/lib/nutrition-totals'
import type { Food } from '@/lib/types'

const foods: Food[] = [
  { name: 'Salmon', serving_size: '113g', protein: 23, calories: 206, carbs: 0 },
  { name: 'Greek Yogurt', serving_size: '170g', protein: 17.3, calories: 100, carbs: 6.1 },
  { name: 'Banana', serving_size: '100g', protein: 1.1, calories: 89, carbs: 22.8 }
]

describe('calculateNutritionTotals', () => {
  it('returns zeroes when no foods are selected', () => {
    expect(calculateNutritionTotals(foods, {})).toEqual({
      protein: 0,
      calories: 0,
      carbs: 0
    })
  })

  it('sums macros across multiple foods and servings accurately', () => {
    expect(
      calculateNutritionTotals(foods, {
        Salmon: 2,
        'Greek Yogurt': 1,
        Banana: 2
      })
    ).toEqual({
      protein: 65.5,
      calories: 690,
      carbs: 51.7
    })
  })

  it('ignores unknown food names and non-positive counts', () => {
    expect(
      calculateNutritionTotals(foods, {
        Salmon: 1,
        'Deleted Food': 3,
        Banana: 0
      })
    ).toEqual({
      protein: 23,
      calories: 206,
      carbs: 0
    })
  })
})
