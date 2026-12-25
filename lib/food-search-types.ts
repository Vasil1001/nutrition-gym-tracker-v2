import { z } from 'zod'
import { dedupeAndCapPortions, getFallbackPortionsForFood } from './portion-presets'

export const FoodSearchQuerySchema = z
  .string()
  .trim()
  .min(2, 'Enter at least 2 characters to search')
  .max(80, 'Search query is too long')

export const NormalizedPortionSchema = z.object({
  label: z.string().min(1),
  grams: z.number().positive()
})

export const MacrosPer100gSchema = z.object({
  calories: z.number().min(0),
  protein: z.number().min(0),
  carbs: z.number().min(0)
})

export const NormalizedFoodResultSchema = z.object({
  externalId: z.string().min(1),
  source: z.enum(['usda', 'off']),
  name: z.string().min(1),
  brand: z.string().optional(),
  per100g: MacrosPer100gSchema,
  portions: z.array(NormalizedPortionSchema).min(1)
})

export const FoodSearchResponseSchema = z.object({
  results: z.array(NormalizedFoodResultSchema),
  page: z.number().int().min(1).default(1),
  hasMore: z.boolean().default(false),
  sources: z.object({
    usda: z.enum(['ok', 'degraded']),
    off: z.enum(['ok', 'degraded'])
  })
})

export type NormalizedPortion = z.infer<typeof NormalizedPortionSchema>
export type MacrosPer100g = z.infer<typeof MacrosPer100gSchema>
export type NormalizedFoodResult = z.infer<typeof NormalizedFoodResultSchema>
export type FoodSearchResponse = z.infer<typeof FoodSearchResponseSchema>

// Raw upstream validation schemas (permissive on extra fields, strict on types we read)
export const UsdaFoodSchema = z.object({
  fdcId: z.union([z.number(), z.string()]),
  description: z.string().min(1),
  dataType: z.string().optional(),
  foodNutrients: z
    .array(
      z.object({
        nutrientId: z.number().optional(),
        nutrientNumber: z.string().optional(),
        nutrientName: z.string().optional(),
        unitName: z.string().optional(),
        value: z.number().optional()
      })
    )
    .optional(),
  foodMeasures: z
    .array(
      z.object({
        disseminationText: z.string().optional(),
        gramWeight: z.number().optional()
      })
    )
    .optional(),
  foodPortions: z
    .array(
      z.object({
        portionDescription: z.string().optional(),
        modifier: z.string().optional(),
        amount: z.number().optional(),
        gramWeight: z.number().optional()
      })
    )
    .optional()
})

export const UsdaSearchPayloadSchema = z.object({
  foods: z.array(UsdaFoodSchema).default([])
})

export const OffProductSchema = z.object({
  code: z.union([z.string(), z.number()]).optional(),
  product_name: z.string().optional(),
  brands: z.string().optional(),
  serving_size: z.string().optional(),
  serving_quantity: z.union([z.number(), z.string()]).optional(),
  nutriments: z
    .object({
      'energy-kcal_100g': z.union([z.number(), z.string()]).optional(),
      proteins_100g: z.union([z.number(), z.string()]).optional(),
      carbohydrates_100g: z.union([z.number(), z.string()]).optional()
    })
    .optional()
})

export const OffSearchPayloadSchema = z.object({
  products: z.array(OffProductSchema).default([])
})

function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10
}

function toFiniteNonNeg(val: unknown): number | null {
  if (val === undefined || val === null || val === '') return null
  const num = Number(val)
  if (!Number.isFinite(num) || num < 0) return null
  return num
}

/**
 * Scales per-100g macros cleanly to any target gram weight.
 */
export function scaleMacrosByGrams(
  per100g: MacrosPer100g,
  grams: number
): { calories: number; protein: number; carbs: number } {
  const safeGrams = Number.isFinite(grams) && grams > 0 ? grams : 0
  const ratio = safeGrams / 100
  return {
    calories: Math.round(per100g.calories * ratio),
    protein: roundOneDecimal(per100g.protein * ratio),
    carbs: roundOneDecimal(per100g.carbs * ratio)
  }
}

/**
 * Formats USDA all-caps/comma-heavy descriptions into crisp display names
 * (e.g. "Bananas, raw" -> "Bananas (raw)").
 */
export function formatUsdaName(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, ' ')
  const parts = cleaned.split(',').map((p) => p.trim()).filter(Boolean)
  if (parts.length <= 1) return cleaned
  const head = parts[0]
  const details = parts.slice(1, 3).join(', ')
  return `${head} (${details})`
}

function extractUsdaPortions(
  raw: z.infer<typeof UsdaFoodSchema>,
  displayName: string
): NormalizedPortion[] {
  const extracted: NormalizedPortion[] = []

  for (const measure of raw.foodMeasures ?? []) {
    const label = measure.disseminationText?.trim()
    const grams = measure.gramWeight
    if (label && grams && grams > 0 && !/quantity not specified/i.test(label)) {
      extracted.push({ label, grams: Math.round(grams) })
    }
  }

  for (const portion of raw.foodPortions ?? []) {
    const grams = portion.gramWeight
    if (!grams || grams <= 0) continue
    const desc = portion.portionDescription?.trim()
    const modifier = portion.modifier?.trim()
    const amount = portion.amount && portion.amount > 0 ? portion.amount : 1
    const label =
      desc && !/quantity not specified/i.test(desc)
        ? desc
        : modifier
          ? `${amount} ${modifier}`
          : null
    if (label) {
      extracted.push({ label, grams: Math.round(grams) })
    }
  }

  const fallbacks = getFallbackPortionsForFood(displayName)
  return dedupeAndCapPortions([...extracted, ...fallbacks], 7)
}

export function normalizeUsdaFood(
  raw: z.infer<typeof UsdaFoodSchema>
): NormalizedFoodResult | null {
  const nutrients = raw.foodNutrients ?? []

  let calories: number | null = null
  let protein: number | null = null
  let carbs: number | null = null

  for (const n of nutrients) {
    const num = n.nutrientNumber
    const id = n.nutrientId
    const unit = n.unitName?.toUpperCase()
    const val = toFiniteNonNeg(n.value)
    if (val === null) continue

    if (
      calories === null &&
      (num === '208' || id === 1008 || (n.nutrientName === 'Energy' && unit === 'KCAL'))
    ) {
      calories = Math.round(val)
    } else if (protein === null && (num === '203' || id === 1003)) {
      protein = roundOneDecimal(val)
    } else if (carbs === null && (num === '205' || id === 1005)) {
      carbs = roundOneDecimal(val)
    }
  }

  if (calories === null || calories > 950) return null
  const safeProtein = protein ?? 0
  const safeCarbs = carbs ?? 0
  if (calories === 0 && safeProtein === 0 && safeCarbs === 0) return null

  const name = formatUsdaName(raw.description)

  return {
    externalId: `usda:${raw.fdcId}`,
    source: 'usda',
    name,
    per100g: {
      calories,
      protein: safeProtein,
      carbs: safeCarbs
    },
    portions: extractUsdaPortions(raw, name)
  }
}

export function normalizeOffFood(
  raw: z.infer<typeof OffProductSchema>
): NormalizedFoodResult | null {
  const name = raw.product_name?.trim()
  if (!name || name.length < 2) return null

  const nutriments = raw.nutriments
  if (!nutriments) return null

  const calories = toFiniteNonNeg(nutriments['energy-kcal_100g'])
  const protein = toFiniteNonNeg(nutriments.proteins_100g)
  const carbs = toFiniteNonNeg(nutriments.carbohydrates_100g)

  // Filter incomplete or implausible OFF entries
  if (calories === null || protein === null || carbs === null) return null
  if (calories > 950 || protein > 100 || carbs > 100) return null
  if (calories === 0 && protein === 0 && carbs === 0) return null

  const portions: NormalizedPortion[] = []
  const servingGrams = toFiniteNonNeg(raw.serving_quantity)
  if (servingGrams && servingGrams >= 5 && servingGrams <= 1000) {
    const servingLabel = raw.serving_size?.trim()
    portions.push({
      label: servingLabel && servingLabel.length <= 28 ? servingLabel : '1 serving',
      grams: Math.round(servingGrams)
    })
  }

  const brand = raw.brands?.split(',')[0]?.trim() || undefined
  const fallbacks = getFallbackPortionsForFood(name)

  return {
    externalId: `off:${raw.code ?? name.toLowerCase()}`,
    source: 'off',
    name,
    brand,
    per100g: {
      calories: Math.round(calories),
      protein: roundOneDecimal(protein),
      carbs: roundOneDecimal(carbs)
    },
    portions: dedupeAndCapPortions([...portions, ...fallbacks], 7)
  }
}

const NOISE_TERMS = [
  'babyfood',
  'infant formula',
  'candies',
  'confectioner',
  'fast foods',
  'restaurant',
  'imitation',
  'frozen yogurt'
] as const

/**
 * Merges USDA (whole foods first) and Open Food Facts (branded) results,
 * prioritizing primary-name matches and demoting noisy categories unless queried.
 */
export function mergeAndRankSearchResults(
  usdaResults: NormalizedFoodResult[],
  offResults: NormalizedFoodResult[],
  query: string,
  maxResults = 15
): NormalizedFoodResult[] {
  const q = query.trim().toLowerCase()
  const queryWords = q.split(/\s+/).filter(Boolean)
  const seen = new Set<string>()
  const merged: NormalizedFoodResult[] = []

  const score = (item: NormalizedFoodResult) => {
    const lower = item.name.toLowerCase()
    const head = lower.split('(')[0].trim()
    let pts = item.source === 'usda' ? 12 : 0

    if (head === q) pts += 45
    else if (head.startsWith(q)) pts += 32
    else if (lower.startsWith(q)) pts += 25
    else if (queryWords.every((w) => head.includes(w))) pts += 20
    else if (queryWords.every((w) => lower.includes(w))) pts += 12
    else if (lower.includes(q)) pts += 6

    if (/\b(greek|plain|raw|cooked|roasted|grilled)\b/.test(lower)) {
      pts += 5
    }

    for (const noise of NOISE_TERMS) {
      if (lower.includes(noise) && !q.includes(noise)) {
        pts -= 30
      }
    }

    return pts
  }

  const sorted = [...usdaResults, ...offResults].sort((a, b) => score(b) - score(a))

  for (const item of sorted) {
    const key = `${item.name.toLowerCase().replace(/[^a-z0-9]/g, '')}:${(item.brand ?? '').toLowerCase()}`
    if (seen.has(key)) continue
    seen.add(key)
    merged.push(item)
    if (merged.length >= maxResults) break
  }

  return merged
}

