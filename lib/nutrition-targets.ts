import {
  calculateBmi,
  calculateBmiPosition,
  getBmiRangePositions,
  getBmiStatus
} from '@/lib/bmi-utils'
import type { SavedTargets } from '@/lib/types'

export type BiologicalSex = 'Male' | 'Female'
export type ActivityLevel = 'Sedentary' | 'Moderately Active' | 'Highly Active'
export type FitnessGoal = 'Build Muscle' | 'Lose Weight' | 'Maintain'
export type UnitSystem = 'metric' | 'imperial'

export const DEFAULT_AGE = 28
export const LBS_TO_KG = 0.45359237
export const INCHES_TO_CM = 2.54

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  Sedentary: 1.2,
  'Moderately Active': 1.55,
  'Highly Active': 1.725
}

const GOAL_CALORIE_ADJUSTMENT: Record<FitnessGoal, number> = {
  'Lose Weight': -400,
  Maintain: 0,
  'Build Muscle': 250
}

const PROTEIN_GRAMS_PER_KG: Record<FitnessGoal, number> = {
  'Build Muscle': 1.8,
  'Lose Weight': 1.8,
  Maintain: 1.6
}

const MIN_CALORIES_BY_SEX: Record<BiologicalSex, number> = {
  Male: 1500,
  Female: 1200
}

export interface NutritionTargetInput {
  sex: BiologicalSex
  weightKg: number
  heightCm: number
  age?: number
  activityLevel: ActivityLevel
  fitnessGoal: FitnessGoal
}

export interface CalculatedNutritionTargets {
  bmr: number
  tdee: number
  bmi: number
  bmiPosition: number
  bmiStatus: { status: string; color: string }
  underweightMax: number
  normalMax: number
  overweightMax: number
  calorieTarget: number
  calorieAdjustment: number
  fitnessGoal: FitnessGoal
  activityLevel: ActivityLevel
  proteinTarget: number
  carbsTarget: number
  fatTarget: number
  weightKg: number
  heightCm: number
  age: number
}

export function convertToMetric(
  weight: number,
  height: number,
  unitSystem: UnitSystem
): { weightKg: number; heightCm: number } {
  if (unitSystem === 'imperial') {
    return {
      weightKg: weight * LBS_TO_KG,
      heightCm: height * INCHES_TO_CM
    }
  }
  return { weightKg: weight, heightCm: height }
}

export function convertToImperial(
  weightKg: number,
  heightCm: number
): { weightLbs: number; heightInches: number } {
  return {
    weightLbs: weightKg / LBS_TO_KG,
    heightInches: heightCm / INCHES_TO_CM
  }
}

/**
 * Calculates Basal Metabolic Rate using the Mifflin-St Jeor equation.
 */
export function calculateMifflinStJeorBmr(
  sex: BiologicalSex,
  weightKg: number,
  heightCm: number,
  age: number = DEFAULT_AGE
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age
  return sex === 'Male' ? base + 5 : base - 161
}

/**
 * Computes BMI, TDEE, and coherent daily calorie/protein/carb/fat targets
 * from Mifflin-St Jeor BMR × activity factor + goal adjustment.
 */
export function calculateNutritionTargets(
  input: NutritionTargetInput
): CalculatedNutritionTargets {
  const { sex, weightKg, heightCm, activityLevel, fitnessGoal } = input
  const age =
    typeof input.age === 'number' && Number.isFinite(input.age) && input.age >= 13 && input.age <= 100
      ? Math.round(input.age)
      : DEFAULT_AGE

  const bmr = calculateMifflinStJeorBmr(sex, weightKg, heightCm, age)
  const tdee = bmr * ACTIVITY_MULTIPLIERS[activityLevel]
  const roundedTdee = Math.round(tdee)
  const rawCalories = tdee + GOAL_CALORIE_ADJUSTMENT[fitnessGoal]
  const calorieTarget = Math.round(Math.max(MIN_CALORIES_BY_SEX[sex], rawCalories))
  const calorieAdjustment = calorieTarget - roundedTdee

  const proteinTarget = Math.round(weightKg * PROTEIN_GRAMS_PER_KG[fitnessGoal])
  const fatCalories = calorieTarget * 0.25
  const fatTarget = Math.round(fatCalories / 9)
  const remainingCarbCalories = calorieTarget - proteinTarget * 4 - fatCalories
  const carbsTarget = Math.max(50, Math.round(remainingCarbCalories / 4))

  const bmi = calculateBmi(weightKg, heightCm)
  const bmiPosition = calculateBmiPosition(bmi)
  const bmiStatus = getBmiStatus(bmi)
  const { underweightMax, normalMax, overweightMax } = getBmiRangePositions()

  return {
    bmr: Math.round(bmr),
    tdee: roundedTdee,
    bmi,
    bmiPosition,
    bmiStatus,
    underweightMax,
    normalMax,
    overweightMax,
    calorieTarget,
    calorieAdjustment,
    fitnessGoal,
    activityLevel,
    proteinTarget,
    carbsTarget,
    fatTarget,
    weightKg,
    heightCm,
    age
  }
}

export function toSavedTargets(calculated: CalculatedNutritionTargets): SavedTargets {
  return {
    calories: { target: calculated.calorieTarget, current: 0 },
    protein: { target: calculated.proteinTarget, current: 0 },
    carbs: { target: calculated.carbsTarget, current: 0 },
    bmi: Number(calculated.bmi.toFixed(1)),
    bmiPosition: calculated.bmiPosition,
    bmiStatus: calculated.bmiStatus,
    underweightMax: calculated.underweightMax,
    normalMax: calculated.normalMax,
    overweightMax: calculated.overweightMax,
    heightCm: Math.round(calculated.heightCm),
    weightKg: Math.round(calculated.weightKg)
  }
}
