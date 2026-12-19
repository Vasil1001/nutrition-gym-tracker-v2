import { describe, expect, it } from 'vitest'
import { defaultFoods } from '@/lib/foods'
import {
  buildSampleDayMeals,
  formatServingsToHitTarget,
  getProteinEfficiency,
  getShareOfTargetPercent,
  suggestFoodsToCompleteDay
} from '@/lib/nutrition-cues'

describe('nutrition-cues', () => {
  it('splits daily calories into 4 meal slots summing to exact target', () => {
    for (const target of [1650, 2344, 2949]) {
      const meals = buildSampleDayMeals(target)
      expect(meals).toHaveLength(4)
      const total = meals.reduce((sum, m) => sum + m.calories, 0)
      expect(total).toBe(target)
    }
  })

  it('classifies protein sources by calorie efficiency', () => {
    expect(getProteinEfficiency(47, 248).label).toBe('Lean')
    expect(getProteinEfficiency(12.6, 143).label).toBe('Balanced')
    expect(getProteinEfficiency(6, 164).label).toBe('Calorie-Dense')
  })

  it('formats servings and share percentages safely', () => {
    expect(formatServingsToHitTarget(135, 47)).toBe('2.9')
    expect(formatServingsToHitTarget(135, 6)).toBe('23')
    expect(formatServingsToHitTarget(0, 47)).toBe('—')
    expect(formatServingsToHitTarget(135, 0)).toBe('—')

    expect(getShareOfTargetPercent(650, 2949)).toEqual({ rawPercent: 22, barWidth: 22 })
    expect(getShareOfTargetPercent(5, 2949)).toEqual({ rawPercent: 0, barWidth: 4 })
  })

  it('suggests relevant foods to complete remaining daily targets', () => {
    expect(
      suggestFoodsToCompleteDay(defaultFoods, 'protein', { calories: 300, protein: 0, carbs: 40 })
    ).toEqual([])

    const proteinSuggestions = suggestFoodsToCompleteDay(defaultFoods, 'protein', {
      calories: 260,
      protein: 50,
      carbs: 30
    })
    expect(proteinSuggestions).toHaveLength(3)
    const proteinNames = proteinSuggestions.map((s) => s.food.name)
    expect(proteinNames).not.toContain('Almonds')
    expect(proteinNames).toEqual(
      expect.arrayContaining(['Chicken Breast', 'Greek Yogurt', 'Protein Shake'])
    )

    const carbSuggestions = suggestFoodsToCompleteDay(defaultFoods, 'carbs', {
      calories: 400,
      protein: 10,
      carbs: 60
    })
    expect(carbSuggestions).toHaveLength(3)
    expect(carbSuggestions[0].food.carbs).toBeGreaterThan(15)

    const calorieSuggestions = suggestFoodsToCompleteDay(defaultFoods, 'calories', {
      calories: 1800,
      protein: 100,
      carbs: 180
    })
    expect(calorieSuggestions).toHaveLength(3)
    expect(calorieSuggestions.map((s) => s.tag)).toEqual([
      'Meal idea',
      'Protein boost',
      'Light add-on'
    ])
    for (const suggestion of calorieSuggestions) {
      expect(suggestion.food.calories).toBeLessThanOrEqual(1800)
      expect(suggestion.reason).toContain('cal')
    }
  })
})
