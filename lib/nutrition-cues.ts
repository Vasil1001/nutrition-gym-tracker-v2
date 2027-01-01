import type { Food } from './types'

export type CueMacroTab = 'calories' | 'protein' | 'carbs'

export type ProteinEfficiencyLabel = 'Lean' | 'Balanced' | 'Calorie-Dense'

export interface FoodCueItem {
  id: string
  name: string
  portion: string
  calories: number
  protein: number
  carbs: number
  unitLabel: string
  note: string
  caution?: boolean
}

export interface DailyFoodSuggestion {
  food: Food
  tag: string
  reason: string
}

export interface ProteinTier {
  range: string
  title: string
  examples: string
  accent: string
}

export interface CarbTier {
  range: string
  title: string
  examples: string
  accent: string
}

export interface SampleMealSlot {
  slot: string
  sharePercent: number
  calories: number
  example: string
}

export interface SmartSwapTip {
  title: string
  detail: string
}

export const SMART_SWAPS: Record<CueMacroTab, SmartSwapTip[]> = {
  calories: [
    {
      title: '2 burgers > 1 burger + fries',
      detail:
        'A second burger adds real protein and keeps you full for roughly the same calories as medium fries (~380–450 kcal).'
    },
    {
      title: 'Watch invisible add-ons',
      detail:
        '1 tbsp oil (120 kcal) + 1 handful almonds (164 kcal) = 284 kcal — almost a breakfast sandwich before you feel full.'
    },
    {
      title: 'Easy liquid win',
      detail:
        'Swapping one regular soda or sweet coffee (~150–250 kcal) for diet or water frees up a whole snack.'
    }
  ],
  protein: [
    {
      title: 'Palm / deck of cards rule',
      detail:
        '100g cooked chicken breast ≈ your palm ≈ 31g protein (165 kcal). A typical 150g breast is just 1.5× that.'
    },
    {
      title: 'Chicken vs. almonds',
      detail:
        'Both are ~165 kcal: almonds give 6g protein, while 100g chicken breast gives 31g — over 5× more for the same calories.'
    },
    {
      title: 'Order double meat, skip the extra side',
      detail:
        'Extra meat or Greek yogurt adds 15–25g protein for far fewer calories than sauces, cheese, or fried sides.'
    }
  ],
  carbs: [
    {
      title: 'Closed fist rule',
      detail:
        '1 cup cooked rice or pasta ≈ a closed fist ≈ 45g carbs (~210 kcal). Restaurant bowls are often 2–3× that.'
    },
    {
      title: '1 bun ≈ 2 slices of bread',
      detail:
        'A burger bun is ~26g carbs. Eat it open-faced or bunless when you would rather spend carbs on rice or potatoes.'
    },
    {
      title: 'Whole fruit > juice',
      detail:
        'A medium banana (27g carbs) actually fills you up with fiber; a glass of juice has similar carbs in seconds.'
    }
  ]
}

export const CALORIE_CUES: FoodCueItem[] = [
  {
    id: 'bread-slice',
    name: 'Slice of bread',
    portion: '1 slice (~30g)',
    calories: 77,
    protein: 2.6,
    carbs: 14,
    unitLabel: 'slices',
    note: 'Simple baseline (1 burger bun ≈ 2 slices)'
  },
  {
    id: 'almonds-handful',
    name: 'Raw almonds',
    portion: '1 handful (28g)',
    calories: 164,
    protein: 6,
    carbs: 6,
    unitLabel: 'handfuls',
    note: 'Healthy fats, calorie-dense',
    caution: true
  },
  {
    id: 'breakfast-sandwich',
    name: 'Breakfast sandwich',
    portion: 'Egg, cheese & muffin',
    calories: 350,
    protein: 18,
    carbs: 28,
    unitLabel: 'sandwiches',
    note: 'Classic grab-and-go breakfast'
  },
  {
    id: 'chicken-rice-bowl',
    name: 'Chicken & rice bowl',
    portion: '150g chicken + 1.5 cups rice',
    calories: 555,
    protein: 53,
    carbs: 67,
    unitLabel: 'bowls',
    note: 'High-protein everyday gym meal'
  },
  {
    id: 'pub-burger',
    name: 'Average pub burger',
    portion: 'Patty, cheese, bun & sauce',
    calories: 650,
    protein: 36,
    carbs: 40,
    unitLabel: 'burgers',
    note: 'Full meal before adding fries'
  },
  {
    id: 'pasta-meat-plate',
    name: 'Pasta with meat / chicken',
    portion: '1 hearty dinner plate',
    calories: 720,
    protein: 38,
    carbs: 78,
    unitLabel: 'plates',
    note: 'Classic restaurant-size dinner'
  }
]

export const PROTEIN_CUES: FoodCueItem[] = [
  {
    id: 'chicken-150',
    name: 'Chicken breast',
    portion: '1 medium (150g cooked)',
    calories: 248,
    protein: 47,
    carbs: 0,
    unitLabel: 'breasts',
    note: 'Gold-standard lean protein anchor'
  },
  {
    id: 'salmon-beef',
    name: 'Salmon or lean beef',
    portion: '1 palm portion (115g)',
    calories: 225,
    protein: 26,
    carbs: 0,
    unitLabel: 'portions',
    note: 'Hearty main-meal protein'
  },
  {
    id: 'whey-scoop',
    name: 'Whey protein shake',
    portion: '1 scoop (30g powder)',
    calories: 120,
    protein: 24,
    carbs: 3,
    unitLabel: 'scoops',
    note: 'Fastest way to close a gap'
  },
  {
    id: 'lentils-cup',
    name: 'Cooked lentils',
    portion: '1 cup (200g)',
    calories: 230,
    protein: 18,
    carbs: 40,
    unitLabel: 'cups',
    note: 'Plant protein + fiber + carbs'
  },
  {
    id: 'greek-yogurt',
    name: '0% Greek yogurt',
    portion: '1 single cup (170g)',
    calories: 100,
    protein: 17,
    carbs: 6,
    unitLabel: 'cups',
    note: 'Easy sweet snack anchor'
  },
  {
    id: 'two-eggs-p',
    name: '2 large eggs',
    portion: '2 whole (~100g)',
    calories: 143,
    protein: 12.6,
    carbs: 0.7,
    unitLabel: '2-egg servings',
    note: 'Remember: 1 egg ≈ 6g, 2 eggs ≈ 12.6g'
  },
  {
    id: 'almonds-p',
    name: 'Raw almonds',
    portion: '1 handful (28g)',
    calories: 164,
    protein: 6,
    carbs: 6,
    unitLabel: 'handfuls',
    note: 'Mostly fat calories, not a protein anchor',
    caution: true
  }
]

export const PROTEIN_LADDER: ProteinTier[] = [
  {
    range: '~6–10g',
    title: 'Mini Boost',
    examples: '1 handful almonds (6g, 164 kcal) · 1 large egg (6.3g) · 1 glass milk (8g)',
    accent: 'text-amber-500'
  },
  {
    range: '~12–20g',
    title: 'Solid Anchor',
    examples: '2 large eggs (12.6g) · 170g Greek yogurt (17g) · 1 cup lentils (18g)',
    accent: 'text-sky-500'
  },
  {
    range: '~24–47g',
    title: 'Heavy Hitter',
    examples: '1 scoop whey (24g) · 115g beef/salmon (26g) · 150g chicken breast (47g)',
    accent: 'text-emerald-500'
  }
]

export const CARB_CUES: FoodCueItem[] = [
  {
    id: 'bread-slice-c',
    name: 'Bread',
    portion: '1 slice (~30g)',
    calories: 77,
    protein: 2.6,
    carbs: 14,
    unitLabel: 'slices',
    note: 'Simple ~15g carb benchmark'
  },
  {
    id: 'burger-bun-c',
    name: 'Burger bun',
    portion: 'Top + bottom (~52g)',
    calories: 140,
    protein: 5,
    carbs: 26,
    unitLabel: 'buns',
    note: 'Same carbs as ~2 slices of bread'
  },
  {
    id: 'banana-c',
    name: 'Medium banana',
    portion: '1 medium (~118g)',
    calories: 105,
    protein: 1.3,
    carbs: 27,
    unitLabel: 'bananas',
    note: 'Fast pre-workout energy'
  },
  {
    id: 'oats-c',
    name: 'Rolled oats',
    portion: '½ cup dry (40g)',
    calories: 150,
    protein: 5,
    carbs: 27,
    unitLabel: 'bowls',
    note: 'Slow-digesting breakfast staple'
  },
  {
    id: 'pasta-c',
    name: 'Cooked pasta',
    portion: '1 cup (140g)',
    calories: 220,
    protein: 8,
    carbs: 43,
    unitLabel: 'cups',
    note: 'Smaller than a restaurant bowl'
  },
  {
    id: 'rice-c',
    name: 'Cooked white rice',
    portion: '1 cup (158g)',
    calories: 205,
    protein: 4.2,
    carbs: 45,
    unitLabel: 'cups',
    note: 'Easy-digesting gym staple'
  }
]

export const CARB_LADDER: CarbTier[] = [
  {
    range: '~14–15g',
    title: 'Small Unit',
    examples: '1 slice of bread (14g) · ½ medium banana · small fruit',
    accent: 'text-emerald-500'
  },
  {
    range: '~26–30g',
    title: 'Standard Side',
    examples: '1 burger bun (26g) · 1 banana (27g) · ½ cup dry oats (27g) · 1 potato (30g)',
    accent: 'text-sky-500'
  },
  {
    range: '~43–45g',
    title: 'Training Fuel',
    examples: '1 cup cooked white rice (45g) · 1 cup cooked pasta (43g)',
    accent: 'text-amber-500'
  }
]

/**
 * Formats how many servings of a food would equal the user's daily target.
 */
export function formatServingsToHitTarget(target: number, perServing: number): string {
  if (!Number.isFinite(target) || !Number.isFinite(perServing) || target <= 0 || perServing <= 0) {
    return '—'
  }
  const ratio = target / perServing
  if (ratio >= 10) return String(Math.round(ratio))
  return ratio.toFixed(1).replace(/\.0$/, '')
}

/**
 * Returns the rounded percentage share of a daily target (with bar width clamped 0..100).
 */
export function getShareOfTargetPercent(
  amount: number,
  target: number
): { rawPercent: number; barWidth: number } {
  if (!Number.isFinite(amount) || !Number.isFinite(target) || target <= 0 || amount <= 0) {
    return { rawPercent: 0, barWidth: 0 }
  }
  const rawPercent = Math.round((amount / target) * 100)
  return {
    rawPercent,
    barWidth: Math.min(100, Math.max(4, rawPercent))
  }
}

/**
 * Classifies how calorie-efficient a protein source is based on kcal per gram of protein.
 */
export function getProteinEfficiency(
  protein: number,
  calories: number
): { kcalPerGram: number; label: ProteinEfficiencyLabel } {
  if (!Number.isFinite(protein) || protein <= 0 || !Number.isFinite(calories) || calories <= 0) {
    return { kcalPerGram: 0, label: 'Calorie-Dense' }
  }
  const kcalPerGram = Number((calories / protein).toFixed(1))
  if (kcalPerGram < 7) return { kcalPerGram, label: 'Lean' }
  if (kcalPerGram <= 15) return { kcalPerGram, label: 'Balanced' }
  return { kcalPerGram, label: 'Calorie-Dense' }
}

/**
 * Splits a daily calorie target into 4 realistic meal slots whose calories sum to the rounded target.
 */
export function buildSampleDayMeals(targetCalories: number): SampleMealSlot[] {
  const safeTarget = Number.isFinite(targetCalories) && targetCalories > 0 ? Math.round(targetCalories) : 2000

  const isLow = safeTarget < 2000
  const isHigh = safeTarget >= 2600

  const definitions: { slot: string; sharePercent: number; example: string }[] = [
    {
      slot: 'Breakfast',
      sharePercent: 25,
      example: isLow
        ? '2 eggs, 1 slice toast, Greek yogurt & berries'
        : isHigh
          ? '3 eggs, 2 slices toast, bowl of oats & banana'
          : '2–3 eggs, 2 slices toast & a banana'
    },
    {
      slot: 'Lunch',
      sharePercent: 30,
      example: isLow
        ? '150g chicken breast, 1 cup rice & veggies'
        : isHigh
          ? '150g chicken breast, 2 cups rice, olive oil & veggies'
          : '150g chicken breast, 1.5 cups rice & veggies'
    },
    {
      slot: 'Snack',
      sharePercent: 15,
      example: isLow
        ? 'Whey shake + 170g Greek yogurt'
        : isHigh
          ? 'Whey shake, banana & 1 handful almonds'
          : 'Whey shake + small handful of almonds or yogurt'
    },
    {
      slot: 'Dinner',
      sharePercent: 30,
      example: isLow
        ? 'Lean beef or salmon (115g), 1 potato & salad'
        : isHigh
          ? 'Homemade cheeseburger + extra patty or pasta bowl'
          : 'Pub-style burger or salmon with rice/potatoes'
    }
  ]

  let allocated = 0
  return definitions.map((item, idx) => {
    const calories =
      idx === definitions.length - 1
        ? safeTarget - allocated
        : Math.round((safeTarget * item.sharePercent) / 100)
    allocated += calories
    return {
      slot: item.slot,
      sharePercent: item.sharePercent,
      calories,
      example: item.example
    }
  })
}

function formatCalorieReason(food: Food): string {
  const cal = Math.round(food.calories)
  const p = Math.round(food.protein)
  const c = Math.round(food.carbs)
  if (food.carbs > food.protein * 2) {
    return `+${cal} cal · ${c}g carbs`
  }
  return `+${cal} cal · ${p}g protein`
}

/**
 * Recommends 1 realistic serving per food from the user's library to help close
 * the remaining daily gap with balanced variety instead of multi-serving repeats.
 */
export function suggestFoodsToCompleteDay(
  foods: Food[],
  activeTab: CueMacroTab,
  remaining: { calories: number; protein: number; carbs: number },
  limit = 3
): DailyFoodSuggestion[] {
  if (!foods.length || remaining[activeTab] <= 0 || limit <= 0) {
    return []
  }

  const calRemaining = Math.max(0, remaining.calories)
  const proteinRemaining = Math.max(0, remaining.protein)
  const validFoods = foods.filter((food) => food[activeTab] > 0)
  if (!validFoods.length) return []

  const fittingFoods = validFoods.filter((food) => food.calories <= calRemaining + 60)
  const pool = fittingFoods.length > 0 ? fittingFoods : validFoods

  if (activeTab === 'protein') {
    return [...pool]
      .sort((a, b) => {
        const aScore =
          (a.protein / Math.max(a.calories, 1)) * 100 +
          (Math.min(a.protein, proteinRemaining) / Math.max(proteinRemaining, 1)) * 12 +
          (a.calories <= calRemaining + 50 ? 8 : -18)
        const bScore =
          (b.protein / Math.max(b.calories, 1)) * 100 +
          (Math.min(b.protein, proteinRemaining) / Math.max(proteinRemaining, 1)) * 12 +
          (b.calories <= calRemaining + 50 ? 8 : -18)
        return bScore - aScore
      })
      .slice(0, limit)
      .map((food) => ({
        food,
        tag: food.calories / Math.max(food.protein, 1) < 7 ? 'Lean pick' : 'Protein boost',
        reason: `+${Math.round(food.protein)}g protein · ${Math.round(food.calories)} cal`
      }))
  }

  if (activeTab === 'carbs') {
    return [...pool]
      .sort((a, b) => {
        const aScore =
          (a.carbs / Math.max(a.calories, 1)) * 100 +
          (Math.min(a.carbs, remaining.carbs) / Math.max(remaining.carbs, 1)) * 12 +
          (a.calories <= calRemaining + 50 ? 8 : -18)
        const bScore =
          (b.carbs / Math.max(b.calories, 1)) * 100 +
          (Math.min(b.carbs, remaining.carbs) / Math.max(remaining.carbs, 1)) * 12 +
          (b.calories <= calRemaining + 50 ? 8 : -18)
        return bScore - aScore
      })
      .slice(0, limit)
      .map((food) => ({
        food,
        tag: 'Carb fuel',
        reason: `+${Math.round(food.carbs)}g carbs · ${Math.round(food.calories)} cal`
      }))
  }

  const picks: DailyFoodSuggestion[] = []
  const pickedNames = new Set<string>()
  const addPick = (food: Food | undefined, tag: string) => {
    if (!food || pickedNames.has(food.name) || picks.length >= limit) return
    pickedNames.add(food.name)
    picks.push({
      food,
      tag,
      reason: formatCalorieReason(food)
    })
  }

  // 1. Meal idea when enough calories remain for a real meal
  if (calRemaining >= 350) {
    const mealCandidate = [...pool]
      .filter((food) => food.calories >= 200)
      .sort((a, b) => {
        const aProteinBonus = proteinRemaining >= 20 ? (a.protein / Math.max(a.calories, 1)) * 40 : 0
        const bProteinBonus = proteinRemaining >= 20 ? (b.protein / Math.max(b.calories, 1)) * 40 : 0
        const aScore = Math.min(a.calories, calRemaining) / Math.max(calRemaining, 1) * 25 + aProteinBonus
        const bScore = Math.min(b.calories, calRemaining) / Math.max(calRemaining, 1) * 25 + bProteinBonus
        return bScore - aScore
      })[0]
    addPick(mealCandidate, 'Meal idea')
  }

  // 2. Protein boost when protein is still needed
  if (proteinRemaining >= 15) {
    const proteinCandidate = [...pool]
      .filter((food) => !pickedNames.has(food.name))
      .sort(
        (a, b) =>
          b.protein / Math.max(b.calories, 1) - a.protein / Math.max(a.calories, 1)
      )[0]
    addPick(proteinCandidate, 'Protein boost')
  }

  // 3. Light add-on (easy carb / snack under ~260 cal)
  const lightLimit = Math.min(calRemaining + 40, 260)
  const lightPool = pool.filter((food) => !pickedNames.has(food.name) && food.calories <= lightLimit)
  const lightCandidate = [...(lightPool.length ? lightPool : pool.filter((f) => !pickedNames.has(f.name)))]
    .sort((a, b) => {
      const aFit = (a.carbs + a.protein) / Math.max(a.calories, 1)
      const bFit = (b.carbs + b.protein) / Math.max(b.calories, 1)
      return bFit - aFit
    })[0]
  addPick(lightCandidate, 'Light add-on')

  // Fill any remaining slots if the user's food library is small
  if (picks.length < limit) {
    const remainingPool = [...pool]
      .filter((food) => !pickedNames.has(food.name))
      .sort(
        (a, b) =>
          Math.abs(calRemaining - a.calories) - Math.abs(calRemaining - b.calories)
      )
    for (const food of remainingPool) {
      addPick(food, 'Fits budget')
      if (picks.length >= limit) break
    }
  }

  return picks
}
