export type Food = {
  id?: number
  name: string
  serving_size: string
  protein: number
  calories: number
  carbs: number
  user_id?: string
}

export type FoodCardProps = {
  food: Food
  count: number
  onAdd: () => void
  onRemove: () => void
  onRemoveFoodCard: () => void
  onOpenDetail?: () => void
  activeSortMetric?: 'protein' | 'calories' | 'carbs' | null
  isNew?: boolean
  onDismissNew?: () => void
}

export type FoodItem = {
  food_id?: number
  name: string
  count: number
  protein: number
  calories: number
  carbs: number
}

export type MealItem = {
  food_id?: number
  name: string
  serving_size?: string
  count: number
  protein: number
  calories: number
  carbs: number
}

export interface SavedMeal {
  id: string
  user_id: string
  name: string
  items: MealItem[]
  totalProtein: number
  totalCalories: number
  totalCarbs: number
  created_at?: string
  updated_at?: string
}

export interface FoodSummary {
  id: string
  date: string
  user_id: string
  totalProtein: number
  totalCalories: number
  totalCarbs: number
  foods: FoodItem[]
}

export type NutritionTarget = {
  current: number
  target: number
}

export type UserTargets = {
  calories: NutritionTarget
  protein: NutritionTarget
  carbs: NutritionTarget
  bmi?: number
}

export interface ProgressRingProps {
  calories: NutritionTarget
  protein: NutritionTarget
  carbs: NutritionTarget
  showLabels?: boolean
}

export interface SavedTargets {
  calories: NutritionTarget
  protein: NutritionTarget
  carbs: NutritionTarget
  bmi?: number
  // BMI visualization properties
  bmiPosition?: number
  bmiStatus?: { status: string; color: string }
  underweightMax?: number
  normalMax?: number
  overweightMax?: number
  // User measurements
  heightCm?: number
  weightKg?: number
}
