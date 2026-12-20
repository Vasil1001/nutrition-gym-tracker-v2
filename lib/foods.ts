import { Food } from './types'
import { getFoodKey, roundPortionCount } from './portion-utils'

export const defaultFoods: Omit<Food, 'id' | 'user_id'>[] = [
  {
    name: 'White Rice',
    serving_size: '1/2 cup cooked (100g)',
    protein: 2.66,
    calories: 129,
    carbs: 27.9
  },
  {
    name: 'Pasta',
    serving_size: '2/3 cup cooked (100g)',
    protein: 5,
    calories: 131,
    carbs: 25
  },
  {
    name: 'Protein Shake',
    serving_size: '1 scoop (30g)',
    protein: 19,
    calories: 120,
    carbs: 3
  },
  {
    name: 'Chicken Breast',
    serving_size: '1 small fillet (100g)',
    protein: 31,
    calories: 165,
    carbs: 0
  },
  {
    name: 'Salmon',
    serving_size: '1 fillet (113g)',
    protein: 23,
    calories: 206,
    carbs: 0
  },
  {
    name: 'Beef',
    serving_size: '1 palm portion (113g)',
    protein: 30.6,
    calories: 250,
    carbs: 0
  },
  {
    name: 'Sweet Potato',
    serving_size: '1 small potato (100g)',
    protein: 1.6,
    calories: 86,
    carbs: 20.1
  },
  {
    name: 'Broccoli',
    serving_size: '1 cup florets (85g)',
    protein: 2.5,
    calories: 31,
    carbs: 6
  },
  {
    name: 'Eggs',
    serving_size: '1 large egg (50g)',
    protein: 6.3,
    calories: 72,
    carbs: 0.36
  },
  {
    name: 'Lentils',
    serving_size: '1 cup cooked (200g)',
    protein: 17.9,
    calories: 230,
    carbs: 40
  },
  {
    name: 'Greek Yogurt',
    serving_size: '3/4 cup (170g)',
    protein: 17.3,
    calories: 100,
    carbs: 6.1
  },
  {
    name: 'Milk',
    serving_size: '1 cup (240ml)',
    protein: 7.9,
    calories: 149,
    carbs: 12.3
  },
  {
    name: 'Almonds',
    serving_size: '1 handful / 23 nuts (28g)',
    protein: 6,
    calories: 164,
    carbs: 6
  },
  {
    name: 'Hazelnuts',
    serving_size: '1 handful / 21 nuts (30g)',
    protein: 4.4,
    calories: 188,
    carbs: 5
  },
  {
    name: 'Cheese',
    serving_size: '1 slice / cube (28g)',
    protein: 7,
    calories: 113,
    carbs: 0.5
  },
  {
    name: 'Banana',
    serving_size: '1 small banana (100g)',
    protein: 1.1,
    calories: 89,
    carbs: 22.8
  },
  {
    name: 'Apple',
    serving_size: '1 medium apple (182g)',
    protein: 0.5,
    calories: 95,
    carbs: 25.1
  },
  {
    name: 'Oats',
    serving_size: '1/2 cup dry (40g)',
    protein: 5.3,
    calories: 154,
    carbs: 27.4
  },
  {
    name: 'Chicken Pasta',
    serving_size: '1 bowl (350g)',
    protein: 46,
    calories: 675,
    carbs: 72
  },
  {
    name: 'Quinoa',
    serving_size: '1 cup cooked (185g)',
    protein: 8.1,
    calories: 222,
    carbs: 39.4
  },
  {
    name: 'Tofu',
    serving_size: '1/3 block (85g)',
    protein: 7.2,
    calories: 64,
    carbs: 2.3
  }
]

export function calculateTotalNutrition(foods: Food[], counts: { [key: string]: number }) {
  let totalProtein = 0
  let totalCalories = 0
  let totalCarbs = 0

  const foodByKey = new Map<string, Food>()
  for (const food of foods) {
    foodByKey.set(getFoodKey(food), food)
  }

  const foodItems = Object.entries(counts)
    .map(([key, rawCount]) => {
      const count = roundPortionCount(rawCount)
      if (count <= 0) return null
      const food = foodByKey.get(key)
      if (!food) return null

      const protein = food.protein * count
      const calories = food.calories * count
      const carbs = food.carbs * count

      totalProtein += protein
      totalCalories += calories
      totalCarbs += carbs

      return {
        name: food.name,
        count,
        protein,
        calories,
        carbs
      }
    })
    .filter(Boolean)

  return {
    totalProtein,
    totalCalories,
    totalCarbs,
    foodItems
  }
}

export function isProteinTargetHit(proteinAmount: number, target: number) {
  return proteinAmount >= target
}

export function formatNutritionValue(value: number) {
  return value.toFixed(1)
}
