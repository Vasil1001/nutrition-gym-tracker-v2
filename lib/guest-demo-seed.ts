import { subDays } from 'date-fns'
import { defaultFoods } from '@/lib/foods'
import { buildSelectedItems, summarizeItems } from '@/lib/food-summary-utils'
import { buildMealFromSelection } from '@/lib/meal-utils'
import { getFoodKey } from '@/lib/portion-utils'
import { calculateNutritionTargets, toSavedTargets } from '@/lib/nutrition-targets'
import type { Food, FoodSummary, SavedMeal, SavedTargets } from '@/lib/types'

/**
 * Default Mifflin-St Jeor calibrated targets for first-time guest demos:
 * Male, 78 kg, 180 cm, age 28, Moderately Active, Lose Weight (~2,344 cal, 140g protein, 299g carbs, BMI 24.1).
 */
export function buildGuestDemoTargets(): SavedTargets {
  const calculated = calculateNutritionTargets({
    sex: 'Male',
    weightKg: 78,
    heightCm: 180,
    age: 28,
    activityLevel: 'Moderately Active',
    fitnessGoal: 'Lose Weight'
  })

  return toSavedTargets(calculated)
}

interface DemoDayPlan {
  daysAgo: number
  counts: Record<string, number>
}

// Reusable realistic day archetypes spanning hit, close, moderate, under-eating, and over-eating days
const DAY_ARCHETYPES: ReadonlyArray<Record<string, number>> = [
  // 0: Strong hit, on-budget calories
  {
    'Chicken Breast': 2,
    Salmon: 1,
    'Greek Yogurt': 2,
    'White Rice': 2,
    Eggs: 2,
    Banana: 1,
    Broccoli: 2,
    Almonds: 1
  },
  // 1: High-protein hit, slightly under calories
  {
    'Chicken Breast': 2,
    Beef: 1,
    'Protein Shake': 2,
    'Sweet Potato': 2,
    'Greek Yogurt': 1,
    Quinoa: 1,
    Broccoli: 1
  },
  // 2: Close to protein target, lighter day
  {
    Salmon: 2,
    Eggs: 3,
    'Greek Yogurt': 1,
    Pasta: 1,
    Banana: 1,
    Broccoli: 2
  },
  // 3: Over-eating / surplus day (above 2,344 cal, high protein)
  {
    'Chicken Pasta': 2,
    Beef: 1,
    'Protein Shake': 2,
    'White Rice': 2,
    Cheese: 2,
    Banana: 2,
    Almonds: 1,
    Milk: 1
  },
  // 4: Moderate protein, under-eating day (~75–105g protein)
  {
    Eggs: 3,
    'Greek Yogurt': 1,
    'White Rice': 2,
    Oats: 1,
    Banana: 2,
    Almonds: 1,
    Broccoli: 1
  },
  // 5: Light / under-eating day (~45–68g protein)
  {
    Eggs: 2,
    Oats: 1,
    'Greek Yogurt': 1,
    Banana: 2,
    'White Rice': 1,
    Broccoli: 1
  },
  // 6: Strong hit with plant + lean mix
  {
    'Chicken Breast': 3,
    'Protein Shake': 1,
    'Greek Yogurt': 1,
    'White Rice': 2,
    Quinoa: 1,
    Milk: 1,
    Broccoli: 2,
    Almonds: 1
  },
  // 7: Weekend surplus / higher carb day
  {
    'Chicken Pasta': 2,
    Salmon: 1,
    Pasta: 2,
    Eggs: 2,
    Cheese: 1,
    Banana: 2,
    Milk: 2
  },
  // 8: Solid close day (80–95% protein)
  {
    Beef: 1,
    Eggs: 3,
    Lentils: 1,
    'Greek Yogurt': 1,
    'White Rice': 2,
    Almonds: 1,
    Banana: 1,
    Tofu: 1
  }
]

// Recent 6 days hand-picked (today = daysAgo 0 stays clean for live logging & same-day merge)
const RECENT_DAYS: DemoDayPlan[] = [
  { daysAgo: 1, counts: DAY_ARCHETYPES[0] },
  { daysAgo: 2, counts: DAY_ARCHETYPES[1] },
  { daysAgo: 3, counts: DAY_ARCHETYPES[3] },
  { daysAgo: 4, counts: DAY_ARCHETYPES[6] },
  { daysAgo: 5, counts: DAY_ARCHETYPES[2] },
  { daysAgo: 6, counts: DAY_ARCHETYPES[7] }
]

// Deterministic 88-day history pattern across daysAgo 7..87:
// null = rest / unlogged gap so the GitHub-style matrix looks lived-in
const HISTORY_PATTERN: ReadonlyArray<number | null> = [
  0, 6, 3, 2, null, 1, 0, 8, 4, 7,
  null, 0, 1, 6, 5, 2, 0, 3, null, 1,
  8, 4, 6, 0, 2, 7, null, 1, 0, 5,
  6, 3, 8, 0, 1, null, 4, 2, 6, 7,
  0, 1, null, 8, 5, 3, 0, 6, 2, 1,
  null, 4, 0, 7, 6, 1, 8, 2, null, 0,
  5, 6, 3, 1, 0, 4, null, 2, 7, 6,
  0, 8, 1, null, 5, 0, 3, 6, 2, 1,
  0
]

const GUEST_DEMO_DAY_PLANS: DemoDayPlan[] = [
  ...RECENT_DAYS,
  ...HISTORY_PATTERN.flatMap((archetypeIdx, idx) => {
    if (archetypeIdx === null) return []
    return [{ daysAgo: idx + 7, counts: DAY_ARCHETYPES[archetypeIdx] }]
  })
]

export function buildGuestDemoSummaries(
  userId: string,
  referenceDate: Date = new Date()
): FoodSummary[] {
  return GUEST_DEMO_DAY_PLANS.map((plan) => {
    const dayDate = subDays(referenceDate, plan.daysAgo)
    dayDate.setHours(19, 30, 0, 0)

    const items = buildSelectedItems(defaultFoods, plan.counts)
    const totals = summarizeItems(items)

    return {
      id: crypto.randomUUID(),
      date: dayDate.toISOString(),
      user_id: userId,
      ...totals,
      foods: items
    }
  })
}

const GUEST_DEMO_MEAL_PLANS: { name: string; countsByName: Record<string, number> }[] = [
  {
    name: 'Post-Workout Chicken & Rice',
    countsByName: {
      'Chicken Breast': 1.5,
      'White Rice': 1.5,
      Broccoli: 1
    }
  },
  {
    name: 'Greek Yogurt & Fruit Bowl',
    countsByName: {
      'Greek Yogurt': 1,
      Banana: 1,
      Almonds: 0.5
    }
  },
  {
    name: 'High-Protein Breakfast Bowl',
    countsByName: {
      Eggs: 2,
      Oats: 1,
      Milk: 1,
      Banana: 1,
      Almonds: 0.5
    }
  }
]

export function buildGuestDemoMeals(userId: string, foods: Food[]): SavedMeal[] {
  const byName = new Map<string, Food>()
  for (const food of foods) {
    if (!byName.has(food.name)) byName.set(food.name, food)
  }

  const now = new Date().toISOString()
  return GUEST_DEMO_MEAL_PLANS.flatMap((plan) => {
    const countsByKey: Record<string, number> = {}
    for (const [name, count] of Object.entries(plan.countsByName)) {
      const food = byName.get(name)
      if (food) {
        countsByKey[getFoodKey(food)] = count
      }
    }

    const payload = buildMealFromSelection(plan.name, foods, countsByKey)
    if (payload.items.length === 0) return []

    return [
      {
        id: crypto.randomUUID(),
        user_id: userId,
        ...payload,
        created_at: now,
        updated_at: now
      }
    ]
  })
}
