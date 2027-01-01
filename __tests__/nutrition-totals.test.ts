import { describe, expect, it } from 'vitest'
import { calculateNutritionTotals, formatMacro } from '@/lib/nutrition-totals'
import type { Food } from '@/lib/types'

const foods: Food[] = [
  { id: 1, name: 'Salmon', serving_size: '1 fillet (113g)', protein: 23, calories: 206, carbs: 0 },
  { id: 2, name: 'Greek Yogurt', serving_size: '3/4 cup (170g)', protein: 17.3, calories: 100, carbs: 6.1 },
  { id: 3, name: 'Banana', serving_size: '1 small banana (100g)', protein: 1.1, calories: 89, carbs: 22.8 }
]

describe('calculateNutritionTotals', () => {
  it('returns zeroes when no foods are selected', () => {
    expect(calculateNutritionTotals(foods, {})).toEqual({
      protein: 0,
      calories: 0,
      carbs: 0
    })
  })

  it('sums macros accurately using food.id keys and fractional servings', () => {
    expect(
      calculateNutritionTotals(foods, {
        '1': 1.5,
        '2': 1,
        '3': 0.5
      })
    ).toEqual({
      protein: 52.35,
      calories: 453.5,
      carbs: 17.5
    })
  })

  it('ignores unknown food keys and non-positive counts', () => {
    expect(
      calculateNutritionTotals(foods, {
        '1': 1,
        '999': 3,
        '3': 0
      })
    ).toEqual({
      protein: 23,
      calories: 206,
      carbs: 0
    })
  })

  it('formats macro gram values without trailing .0', () => {
    expect(formatMacro(47)).toBe('47')
    expect(formatMacro(12.04)).toBe('12')
    expect(formatMacro(12.64)).toBe('12.6')
    expect(formatMacro(0)).toBe('0')
  })
})
