import { getFoodKey, roundPortionCount } from '@/lib/portion-utils'
import { summarizeItems } from '@/lib/food-summary-utils'
import type { Food, MealItem, SavedMeal } from '@/lib/types'

export interface NewMealPayload {
  name: string
  items: MealItem[]
  totalProtein: number
  totalCalories: number
  totalCarbs: number
}

export interface HydratedMealItem extends MealItem {
  isMissing: boolean
  unitProtein: number
  unitCalories: number
  unitCarbs: number
}

export interface HydratedSavedMeal extends SavedMeal {
  hydratedItems: HydratedMealItem[]
}

export type MealSortOption = 'recent' | 'protein-desc' | 'cal-asc' | 'cal-desc' | 'name-asc'

export const MEAL_SORT_OPTIONS: {
  value: MealSortOption
  label: string
  description: string
  dotColor?: string
}[] = [
  { value: 'recent', label: 'Recent', description: 'Newest saved first' },
  { value: 'protein-desc', label: 'High Protein', description: 'Most protein per meal', dotColor: '#2196F3' },
  { value: 'cal-asc', label: 'Low Cal', description: 'Fewest calories per meal', dotColor: '#FF9800' },
  { value: 'cal-desc', label: 'High Cal', description: 'Most calories per meal', dotColor: '#FF9800' },
  { value: 'name-asc', label: 'Name (A–Z)', description: 'Alphabetical order' }
]

const MEAL_COMPARATORS: Record<Exclude<MealSortOption, 'recent'>, (a: SavedMeal, b: SavedMeal) => number> = {
  'protein-desc': (a, b) => b.totalProtein - a.totalProtein,
  'cal-asc': (a, b) => a.totalCalories - b.totalCalories,
  'cal-desc': (a, b) => b.totalCalories - a.totalCalories,
  'name-asc': (a, b) => a.name.localeCompare(b.name)
}

export function sortMeals<T extends SavedMeal>(meals: T[], sortBy: MealSortOption): T[] {
  if (sortBy === 'recent') return meals
  return [...meals].sort(MEAL_COMPARATORS[sortBy])
}

/**
 * Hydrates a saved meal against the user's live food catalog so renamed foods,
 * updated serving sizes, and changed macros stay in sync everywhere, while
 * deleted catalog foods gracefully fall back to their saved snapshot.
 */
export function hydrateMealWithLiveFoods(meal: SavedMeal, foods: Food[]): HydratedSavedMeal {
  const byId = new Map<number, Food>()
  const byNameLower = new Map<string, Food>()

  for (const food of foods) {
    if (food.id !== undefined) byId.set(food.id, food)
    const key = food.name.toLowerCase()
    if (!byNameLower.has(key)) byNameLower.set(key, food)
  }

  const hydratedItems: HydratedMealItem[] = (meal.items || []).map((item) => {
    const count = roundPortionCount(item.count)
    const liveFood =
      (item.food_id !== undefined ? byId.get(item.food_id) : undefined) ??
      byNameLower.get(item.name.toLowerCase())

    if (liveFood) {
      const unitProtein = Number(liveFood.protein)
      const unitCalories = Number(liveFood.calories)
      const unitCarbs = Number(liveFood.carbs)
      return {
        food_id: liveFood.id ?? item.food_id,
        name: liveFood.name,
        serving_size: liveFood.serving_size || item.serving_size,
        count,
        protein: Number((unitProtein * count).toFixed(2)),
        calories: Number((unitCalories * count).toFixed(2)),
        carbs: Number((unitCarbs * count).toFixed(2)),
        isMissing: false,
        unitProtein,
        unitCalories,
        unitCarbs
      }
    }

    const safeCount = count > 0 ? count : 1
    return {
      ...item,
      count,
      isMissing: true,
      unitProtein: Number(item.protein) / safeCount,
      unitCalories: Number(item.calories) / safeCount,
      unitCarbs: Number(item.carbs) / safeCount
    }
  })

  const totals = summarizeItems(hydratedItems)

  return {
    ...meal,
    ...totals,
    hydratedItems
  }
}

/**
 * Builds a SavedMeal payload from the user's currently selected foods.
 */
export function buildMealFromSelection(
  name: string,
  foods: Food[],
  foodCounts: Record<string, number>
): NewMealPayload {
  const foodByKey = new Map<string, Food>()
  for (const food of foods) {
    foodByKey.set(getFoodKey(food), food)
  }

  const items: MealItem[] = []
  for (const [key, rawCount] of Object.entries(foodCounts)) {
    const count = roundPortionCount(rawCount)
    if (count <= 0) continue
    const food = foodByKey.get(key)
    if (!food) continue

    items.push({
      ...(food.id !== undefined ? { food_id: food.id } : {}),
      name: food.name,
      serving_size: food.serving_size,
      count,
      protein: Number((food.protein * count).toFixed(2)),
      calories: Number((food.calories * count).toFixed(2)),
      carbs: Number((food.carbs * count).toFixed(2))
    })
  }

  const totals = summarizeItems(items)

  return {
    name: name.trim(),
    items,
    ...totals
  }
}

export interface ResolvedMealEntries {
  matched: { foodKey: string; count: number }[]
  missingNames: string[]
}

/**
 * Maps a saved meal's items back to live food keys (by food_id first, then
 * case-insensitive name fallback) for 1-tap logging into today's selection.
 */
export function resolveMealToFoodEntries(meal: SavedMeal, foods: Food[]): ResolvedMealEntries {
  const byId = new Map<number, Food>()
  const byNameLower = new Map<string, Food>()

  for (const food of foods) {
    if (food.id !== undefined) byId.set(food.id, food)
    if (!byNameLower.has(food.name.toLowerCase())) {
      byNameLower.set(food.name.toLowerCase(), food)
    }
  }

  const matched: { foodKey: string; count: number }[] = []
  const missingNames: string[] = []

  for (const item of meal.items || []) {
    const count = roundPortionCount(item.count)
    if (count <= 0) continue

    const food =
      (item.food_id !== undefined ? byId.get(item.food_id) : undefined) ??
      byNameLower.get(item.name.toLowerCase())

    if (food) {
      matched.push({ foodKey: getFoodKey(food), count })
    } else {
      missingNames.push(item.name)
    }
  }

  return { matched, missingNames }
}
