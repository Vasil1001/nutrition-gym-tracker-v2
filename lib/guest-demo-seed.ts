import { subDays } from 'date-fns'
import { defaultFoods } from '@/lib/foods'
import { buildSelectedItems, summarizeItems } from '@/lib/food-summary-utils'
import { buildMealFromSelection } from '@/lib/meal-utils'
import { getFoodKey } from '@/lib/portion-utils'
import { calculateNutritionTargets, toSavedTargets } from '@/lib/nutrition-targets'
import type { Food, FoodSummary, SavedMeal, SavedTargets } from '@/lib/types'

/**
 * Default Mifflin-St Jeor calibrated targets for first-time guest demos:
 * Male, 78 kg, 180 cm, age 28, Moderately Active, Lose Weight (~2,344 cal, 140g P, 299g C, BMI 24.1).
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

// 6 completed past days (leaving today clean for testing live logging & same-day merge)
// Mix of days hitting (>= 140g protein) and slightly missing the protein target
const GUEST_DEMO_DAY_PLANS: DemoDayPlan[] = [
  {
    daysAgo: 1,
    counts: {
      'Chicken Breast': 2,
      Salmon: 1,
      'Greek Yogurt': 2,
      'White Rice': 2,
      Eggs: 2,
      Banana: 1,
      Broccoli: 2,
      Almonds: 1
    }
  },
  {
    daysAgo: 2,
    counts: {
      'Chicken Breast': 2,
      Beef: 1,
      'Protein Shake': 2,
      'Sweet Potato': 2,
      'Greek Yogurt': 1,
      Quinoa: 1,
      Broccoli: 1
    }
  },
  {
    daysAgo: 3,
    counts: {
      Salmon: 2,
      Eggs: 3,
      'Greek Yogurt': 2,
      Pasta: 2,
      Banana: 2,
      Broccoli: 2,
      Cheese: 1
    }
  },
  {
    daysAgo: 4,
    counts: {
      'Chicken Pasta': 1,
      'Chicken Breast': 2,
      'Protein Shake': 1,
      'Greek Yogurt': 1,
      'Sweet Potato': 1,
      Broccoli: 2
    }
  },
  {
    daysAgo: 5,
    counts: {
      Beef: 1,
      Eggs: 3,
      Lentils: 1,
      'Greek Yogurt': 1,
      'White Rice': 2,
      Almonds: 1,
      Banana: 1,
      Tofu: 1
    }
  },
  {
    daysAgo: 6,
    counts: {
      'Chicken Breast': 3,
      'Protein Shake': 1,
      'Greek Yogurt': 1,
      'White Rice': 2,
      Quinoa: 1,
      Milk: 1,
      Broccoli: 2,
      Almonds: 1
    }
  }
]

export function buildGuestDemoSummaries(userId: string, referenceDate: Date = new Date()): FoodSummary[] {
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
