import { describe, expect, it } from 'vitest'
import {
  calculateMifflinStJeorBmr,
  calculateNutritionTargets,
  convertToImperial,
  convertToMetric,
  toSavedTargets
} from '@/lib/nutrition-targets'

describe('nutrition-targets', () => {
  it('differentiates Male and Female BMR using Mifflin-St Jeor', () => {
    const maleBmr = calculateMifflinStJeorBmr('Male', 75, 180, 28)
    const femaleBmr = calculateMifflinStJeorBmr('Female', 75, 180, 28)

    expect(maleBmr).toBe(1740)
    expect(femaleBmr).toBe(1574)
    expect(maleBmr - femaleBmr).toBe(166)
  })

  it('scales calories across activity levels and fitness goals', () => {
    const sedentary = calculateNutritionTargets({
      sex: 'Male',
      weightKg: 75,
      heightCm: 180,
      age: 28,
      activityLevel: 'Sedentary',
      fitnessGoal: 'Maintain'
    })
    const moderate = calculateNutritionTargets({
      sex: 'Male',
      weightKg: 75,
      heightCm: 180,
      age: 28,
      activityLevel: 'Moderately Active',
      fitnessGoal: 'Maintain'
    })
    const active = calculateNutritionTargets({
      sex: 'Male',
      weightKg: 75,
      heightCm: 180,
      age: 28,
      activityLevel: 'Highly Active',
      fitnessGoal: 'Maintain'
    })

    expect(sedentary.calorieTarget).toBeLessThan(moderate.calorieTarget)
    expect(moderate.calorieTarget).toBeLessThan(active.calorieTarget)

    const cut = calculateNutritionTargets({
      sex: 'Male',
      weightKg: 75,
      heightCm: 180,
      age: 28,
      activityLevel: 'Moderately Active',
      fitnessGoal: 'Lose Weight'
    })
    const bulk = calculateNutritionTargets({
      sex: 'Male',
      weightKg: 75,
      heightCm: 180,
      age: 28,
      activityLevel: 'Moderately Active',
      fitnessGoal: 'Build Muscle'
    })

    expect(cut.calorieTarget).toBe(moderate.calorieTarget - 400)
    expect(cut.fitnessGoal).toBe('Lose Weight')
    expect(cut.activityLevel).toBe('Moderately Active')
    expect(cut.calorieAdjustment).toBe(-400)
    expect(cut.tdee + cut.calorieAdjustment).toBe(cut.calorieTarget)

    expect(bulk.calorieTarget).toBe(moderate.calorieTarget + 250)
    expect(bulk.fitnessGoal).toBe('Build Muscle')
    expect(bulk.activityLevel).toBe('Moderately Active')
    expect(bulk.calorieAdjustment).toBe(250)
    expect(bulk.tdee + bulk.calorieAdjustment).toBe(bulk.calorieTarget)

    expect(moderate.fitnessGoal).toBe('Maintain')
    expect(moderate.calorieAdjustment).toBe(0)
    expect(bulk.proteinTarget).toBe(Math.round(75 * 1.8))
    expect(moderate.proteinTarget).toBe(Math.round(75 * 1.6))
  })

  it('enforces safe calorie floors and computes coherent carbs', () => {
    const smallFemaleCut = calculateNutritionTargets({
      sex: 'Female',
      weightKg: 46,
      heightCm: 155,
      age: 35,
      activityLevel: 'Sedentary',
      fitnessGoal: 'Lose Weight'
    })

    expect(smallFemaleCut.calorieTarget).toBeGreaterThanOrEqual(1200)
    expect(smallFemaleCut.carbsTarget).toBeGreaterThanOrEqual(50)
    expect(smallFemaleCut.fitnessGoal).toBe('Lose Weight')
    expect(smallFemaleCut.activityLevel).toBe('Sedentary')
    expect(smallFemaleCut.tdee + smallFemaleCut.calorieAdjustment).toBe(smallFemaleCut.calorieTarget)

    const macroCalories =
      smallFemaleCut.proteinTarget * 4 +
      smallFemaleCut.carbsTarget * 4 +
      smallFemaleCut.fatTarget * 9
    expect(Math.abs(macroCalories - smallFemaleCut.calorieTarget)).toBeLessThan(25)
  })

  it('converts accurately between imperial and metric units', () => {
    const metric = convertToMetric(165, 70, 'imperial')
    expect(metric.weightKg).toBeCloseTo(74.84, 2)
    expect(metric.heightCm).toBeCloseTo(177.8, 1)

    const backToImperial = convertToImperial(metric.weightKg, metric.heightCm)
    expect(backToImperial.weightLbs).toBeCloseTo(165, 2)
    expect(backToImperial.heightInches).toBeCloseTo(70, 2)
  })

  it('maps calculated targets to SavedTargets with hex color and rounded measurements', () => {
    const calculated = calculateNutritionTargets({
      sex: 'Male',
      weightKg: 74.84,
      heightCm: 177.8,
      age: 28,
      activityLevel: 'Moderately Active',
      fitnessGoal: 'Build Muscle'
    })

    const saved = toSavedTargets(calculated)
    expect(saved.heightCm).toBe(178)
    expect(saved.weightKg).toBe(75)
    expect(saved.bmiStatus?.color).toMatch(/^#[0-9a-f]{6}$/i)
    expect(saved.carbs.target).toBe(calculated.carbsTarget)
  })
})
