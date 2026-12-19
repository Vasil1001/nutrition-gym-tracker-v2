import { useMemo } from 'react'
import { Food } from '@/lib/types'
import { calculateNutritionTotals } from '@/lib/nutrition-totals'

/**
 * Custom hook to calculate nutrition totals from selected foods
 */
export function useNutritionTotals(selectedFoods: Food[], foodCounts: { [key: string]: number }) {
  return useMemo(
    () => calculateNutritionTotals(selectedFoods, foodCounts),
    [selectedFoods, foodCounts]
  )
}
