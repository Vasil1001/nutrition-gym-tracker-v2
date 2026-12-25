import { describe, expect, it } from 'vitest'
import {
  formatUsdaName,
  mergeAndRankSearchResults,
  normalizeOffFood,
  normalizeUsdaFood,
  scaleMacrosByGrams
} from '@/lib/food-search-types'

describe('food-search-types', () => {
  it('scales per-100g macros cleanly to arbitrary gram weights', () => {
    const per100g = { calories: 89, protein: 1.1, carbs: 22.8 }
    expect(scaleMacrosByGrams(per100g, 118)).toEqual({
      calories: 105,
      protein: 1.3,
      carbs: 26.9
    })
    expect(scaleMacrosByGrams(per100g, 0)).toEqual({
      calories: 0,
      protein: 0,
      carbs: 0
    })
  })

  it('formats USDA comma descriptions cleanly', () => {
    expect(formatUsdaName('Bananas, raw')).toBe('Bananas (raw)')
    expect(formatUsdaName('Chicken, broilers or fryers, breast, meat only, cooked')).toBe(
      'Chicken (broilers or fryers, breast)'
    )
  })

  it('normalizes USDA foods with foodMeasures and filters invalid entries', () => {
    const normalized = normalizeUsdaFood({
      fdcId: 173944,
      description: 'Bananas, raw',
      foodNutrients: [
        { nutrientNumber: '208', unitName: 'KCAL', value: 89 },
        { nutrientNumber: '203', unitName: 'G', value: 1.09 },
        { nutrientNumber: '205', unitName: 'G', value: 22.84 }
      ],
      foodMeasures: [
        { disseminationText: '1 medium (7" to 7-7/8" long)', gramWeight: 118 },
        { disseminationText: 'Quantity not specified', gramWeight: 100 }
      ]
    })

    expect(normalized).not.toBeNull()
    expect(normalized?.externalId).toBe('usda:173944')
    expect(normalized?.per100g).toEqual({ calories: 89, protein: 1.1, carbs: 22.8 })
    expect(normalized?.portions.some((p) => p.grams === 118)).toBe(true)
    expect(normalized?.portions.some((p) => /quantity not specified/i.test(p.label))).toBe(false)

    // Missing calories -> rejected
    expect(
      normalizeUsdaFood({
        fdcId: 999,
        description: 'Empty item',
        foodNutrients: [{ nutrientNumber: '203', value: 5 }]
      })
    ).toBeNull()
  })

  it('normalizes Open Food Facts products and rejects incomplete/garbage rows', () => {
    const valid = normalizeOffFood({
      code: '123456',
      product_name: 'Greek Yogurt 0%',
      brands: 'Fage, Fage USA',
      serving_size: '1 tub (170g)',
      serving_quantity: 170,
      nutriments: {
        'energy-kcal_100g': 54,
        proteins_100g: 10.3,
        carbohydrates_100g: 3.0
      }
    })

    expect(valid).not.toBeNull()
    expect(valid?.brand).toBe('Fage')
    expect(valid?.portions[0]).toEqual({ label: '1 tub (170g)', grams: 170 })

    // Missing protein -> rejected
    expect(
      normalizeOffFood({
        code: '999',
        product_name: 'Incomplete Bar',
        nutriments: { 'energy-kcal_100g': 200, carbohydrates_100g: 25 }
      })
    ).toBeNull()

    // Implausible >950 kcal/100g -> rejected
    expect(
      normalizeOffFood({
        code: '998',
        product_name: 'Corrupt Oil',
        nutriments: { 'energy-kcal_100g': 1400, proteins_100g: 0, carbohydrates_100g: 0 }
      })
    ).toBeNull()
  })

  it('ranks USDA whole foods ahead of branded duplicates and deduplicates matches', () => {
    const usda = [
      {
        externalId: 'usda:1',
        source: 'usda' as const,
        name: 'Banana',
        per100g: { calories: 89, protein: 1.1, carbs: 22.8 },
        portions: [{ label: '1 medium', grams: 118 }]
      }
    ]
    const off = [
      {
        externalId: 'off:1',
        source: 'off' as const,
        name: 'Banana',
        per100g: { calories: 90, protein: 1, carbs: 23 },
        portions: [{ label: '100g', grams: 100 }]
      },
      {
        externalId: 'off:2',
        source: 'off' as const,
        name: 'Banana Chips',
        brand: 'Trader Joes',
        per100g: { calories: 519, protein: 2.3, carbs: 58.4 },
        portions: [{ label: '100g', grams: 100 }]
      }
    ]

    const merged = mergeAndRankSearchResults(usda, off, 'banana')
    expect(merged).toHaveLength(2)
    expect(merged[0].externalId).toBe('usda:1')
    expect(merged[1].externalId).toBe('off:2')
  })

  it('ranks primary yogurt matches ahead of noisy babyfood/candy entries', () => {
    const usda = [
      {
        externalId: 'usda:noise1',
        source: 'usda' as const,
        name: 'Babyfood (dessert, peach yogurt)',
        per100g: { calories: 77, protein: 0.9, carbs: 17.6 },
        portions: [{ label: '100g', grams: 100 }]
      },
      {
        externalId: 'usda:noise2',
        source: 'usda' as const,
        name: "Candies (confectioner's coating, yogurt)",
        per100g: { calories: 522, protein: 5.9, carbs: 63.9 },
        portions: [{ label: '100g', grams: 100 }]
      },
      {
        externalId: 'usda:greek',
        source: 'usda' as const,
        name: 'Yogurt (Greek, plain)',
        per100g: { calories: 59, protein: 10.2, carbs: 3.6 },
        portions: [{ label: '100g', grams: 100 }]
      }
    ]

    const ranked = mergeAndRankSearchResults(usda, [], 'yogurt')
    expect(ranked[0].externalId).toBe('usda:greek')
  })
})

