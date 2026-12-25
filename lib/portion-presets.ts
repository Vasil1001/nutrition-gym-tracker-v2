import type { Food } from '@/lib/types'

export interface CuratedPortion {
  label: string
  grams: number
}

export interface UnitSizeOption {
  label: string
  grams: number
}

export interface UnitSizeRule {
  unitSingular: string
  unitPlural: string
  sizes: UnitSizeOption[]
}

interface FallbackCategoryRule {
  matches: (normalizedName: string) => boolean
  portions: CuratedPortion[]
  legacy100gHint: string
}

const FALLBACK_CATEGORY_RULES: FallbackCategoryRule[] = [
  {
    matches: (n) => /\bbanana(s)?\b/.test(n),
    portions: [
      { label: '1 small', grams: 100 },
      { label: '1 medium', grams: 118 },
      { label: '1 large', grams: 136 }
    ],
    legacy100gHint: '~1 small banana'
  },
  {
    matches: (n) => /\bapple(s)?\b/.test(n),
    portions: [
      { label: '1 small', grams: 149 },
      { label: '1 medium', grams: 182 },
      { label: '1 large', grams: 223 }
    ],
    legacy100gHint: '~1/2 medium apple'
  },
  {
    matches: (n) => /\bsweet potato(es)?\b/.test(n),
    portions: [
      { label: '1 small', grams: 100 },
      { label: '1 medium', grams: 150 },
      { label: '1 large', grams: 200 }
    ],
    legacy100gHint: '~1 small sweet potato'
  },
  {
    matches: (n) => /\bpotato(es)?\b/.test(n),
    portions: [
      { label: '1 small', grams: 138 },
      { label: '1 medium', grams: 173 },
      { label: '1 large', grams: 299 }
    ],
    legacy100gHint: '~1 small potato'
  },
  {
    matches: (n) => /\begg(s)?\b/.test(n),
    portions: [
      { label: '1 medium egg', grams: 44 },
      { label: '1 large egg', grams: 50 },
      { label: '2 large eggs', grams: 100 },
      { label: '3 large eggs', grams: 150 }
    ],
    legacy100gHint: '~2 large eggs'
  },
  {
    matches: (n) => /\b(chicken|turkey|beef|steak|pork|salmon|tuna|cod|shrimp|tilapia)\b/.test(n),
    portions: [
      { label: '1 small fillet', grams: 100 },
      { label: '4 oz portion', grams: 113 },
      { label: '1 medium fillet', grams: 150 },
      { label: '6 oz fillet', grams: 170 },
      { label: 'Large portion', grams: 200 }
    ],
    legacy100gHint: '~1 palm / small fillet'
  },
  {
    matches: (n) => /\b(protein|whey|casein|collagen|creatine)\b/.test(n),
    portions: [
      { label: '1 scoop', grams: 30 },
      { label: '1.5 scoops', grams: 45 },
      { label: '2 scoops', grams: 60 }
    ],
    legacy100gHint: '~3.3 scoops'
  },
  {
    matches: (n) => /\boat(s|meal)?\b/.test(n),
    portions: [
      { label: '1/2 cup dry', grams: 40 },
      { label: '3/4 cup dry', grams: 60 },
      { label: '1 cup dry', grams: 80 }
    ],
    legacy100gHint: '~1.25 cups dry'
  },
  {
    matches: (n) => /\b(rice|pasta|quinoa|lentils|couscous)\b/.test(n),
    portions: [
      { label: '1/2 cup cooked', grams: 100 },
      { label: '3/4 cup cooked', grams: 150 },
      { label: '1 cup cooked', grams: 195 }
    ],
    legacy100gHint: '~1/2 cup cooked'
  },
  {
    matches: (n) => /\b(yogurt|skyr|cottage cheese)\b/.test(n),
    portions: [
      { label: '1/2 cup', grams: 115 },
      { label: '3/4 cup tub', grams: 170 },
      { label: '1 cup', grams: 227 }
    ],
    legacy100gHint: '~1/2 cup'
  },
  {
    matches: (n) => /\b(milk|almond milk|oat milk|soy milk|juice)\b/.test(n),
    portions: [
      { label: 'Splash', grams: 60 },
      { label: '1/2 cup', grams: 120 },
      { label: '1 cup', grams: 240 }
    ],
    legacy100gHint: '~1/2 cup'
  },
  {
    matches: (n) => /\b(oil|butter|peanut butter|almond butter|honey|maple syrup|mayo|sauce)\b/.test(n),
    portions: [
      { label: '1 tsp', grams: 5 },
      { label: '1 tbsp', grams: 15 },
      { label: '2 tbsp', grams: 30 }
    ],
    legacy100gHint: '~6.5 tbsp'
  },
  {
    matches: (n) => /\b(almond|walnut|cashew|peanut|pecan|pistachio|hazelnut|nut(s)?|seed(s)?)\b/.test(n),
    portions: [
      { label: '1/2 handful', grams: 14 },
      { label: '1 handful (1 oz)', grams: 28 },
      { label: '2 handfuls', grams: 56 }
    ],
    legacy100gHint: '~3.5 handfuls'
  },
  {
    matches: (n) => /\b(bread|toast|bagel|tortilla|cheese)\b/.test(n),
    portions: [
      { label: '1 slice', grams: 30 },
      { label: '2 slices', grams: 60 }
    ],
    legacy100gHint: '~3 slices'
  }
]

const UNIT_SIZE_RULES: Array<{ matches: (n: string) => boolean; rule: UnitSizeRule }> = [
  {
    matches: (n) => /\bsweet potato(es)?\b/.test(n),
    rule: {
      unitSingular: 'sweet potato',
      unitPlural: 'sweet potatoes',
      sizes: [
        { label: 'Small', grams: 100 },
        { label: 'Medium', grams: 150 },
        { label: 'Large', grams: 200 }
      ]
    }
  },
  {
    matches: (n) => /\bpotato(es)?\b/.test(n),
    rule: {
      unitSingular: 'potato',
      unitPlural: 'potatoes',
      sizes: [
        { label: 'Small', grams: 138 },
        { label: 'Medium', grams: 173 },
        { label: 'Large', grams: 299 }
      ]
    }
  },
  {
    matches: (n) => /\bbanana(s)?\b/.test(n),
    rule: {
      unitSingular: 'banana',
      unitPlural: 'bananas',
      sizes: [
        { label: 'Small', grams: 100 },
        { label: 'Medium', grams: 118 },
        { label: 'Large', grams: 136 }
      ]
    }
  },
  {
    matches: (n) => /\bapple(s)?\b/.test(n),
    rule: {
      unitSingular: 'apple',
      unitPlural: 'apples',
      sizes: [
        { label: 'Small', grams: 149 },
        { label: 'Medium', grams: 182 },
        { label: 'Large', grams: 223 }
      ]
    }
  },
  {
    matches: (n) => /\begg(s)?\b/.test(n),
    rule: {
      unitSingular: 'egg',
      unitPlural: 'eggs',
      sizes: [
        { label: 'Medium', grams: 44 },
        { label: 'Large', grams: 50 },
        { label: 'XL', grams: 56 }
      ]
    }
  },
  {
    matches: (n) => /\b(chicken|salmon|turkey|steak|beef|cod)\b/.test(n),
    rule: {
      unitSingular: 'fillet',
      unitPlural: 'fillets',
      sizes: [
        { label: 'Small (100g)', grams: 100 },
        { label: 'Medium (150g)', grams: 150 },
        { label: 'Large (200g)', grams: 200 }
      ]
    }
  }
]

const GENERIC_FALLBACK_PORTIONS: CuratedPortion[] = [
  { label: '100g', grams: 100 },
  { label: '150g', grams: 150 },
  { label: '200g', grams: 200 }
]

/**
 * Deduplicates near-identical gram weights and caps displayed chips to the most
 * intuitive household measures while keeping 100g accessible.
 */
export function dedupeAndCapPortions(
  portions: CuratedPortion[],
  maxCount = 5
): CuratedPortion[] {
  const cleaned: CuratedPortion[] = []
  for (const item of portions) {
    const grams = Math.round(item.grams)
    const label = item.label.trim()
    if (!label || !Number.isFinite(grams) || grams <= 0 || grams > 2000) continue
    const duplicate = cleaned.some(
      (existing) =>
        existing.label.toLowerCase() === label.toLowerCase() ||
        Math.abs(existing.grams - grams) <= 3
    )
    if (!duplicate) {
      cleaned.push({ label, grams })
    }
    if (cleaned.length >= maxCount) break
  }

  if (!cleaned.some((item) => Math.abs(item.grams - 100) <= 2)) {
    if (cleaned.length >= maxCount) {
      cleaned[cleaned.length - 1] = { label: '100g', grams: 100 }
    } else {
      cleaned.push({ label: '100g', grams: 100 })
    }
  }

  return cleaned
}

/**
 * Returns curated household serving presets for a food name, falling back to
 * standard gram weights when no category matches.
 */
export function getFallbackPortionsForFood(name: string): CuratedPortion[] {
  const normalized = name.toLowerCase()
  const match = FALLBACK_CATEGORY_RULES.find((rule) => rule.matches(normalized))
  if (!match) return [...GENERIC_FALLBACK_PORTIONS]
  return dedupeAndCapPortions([...match.portions, { label: '100g', grams: 100 }], 5)
}

/**
 * Returns a Count x Unit Size rule when a food naturally maps to discrete
 * household sizes (Small / Medium / Large).
 */
export function getUnitSizeRule(name: string): UnitSizeRule | null {
  const normalized = name.toLowerCase()
  const match = UNIT_SIZE_RULES.find((entry) => entry.matches(normalized))
  return match ? match.rule : null
}

/**
 * Non-destructively enriches legacy "100g" serving strings with a gentle
 * real-world cue without modifying stored macros or custom labels.
 */
export function displayServingLabel(food: Pick<Food, 'name' | 'serving_size'>): string {
  const trimmed = food.serving_size.trim()
  if (!/^100\s*g$/i.test(trimmed)) return trimmed
  const normalized = food.name.toLowerCase()
  const match = FALLBACK_CATEGORY_RULES.find((rule) => rule.matches(normalized))
  return match ? `${trimmed} · ${match.legacy100gHint}` : trimmed
}

/**
 * Highlights Cooked vs Dry state for grains and legumes to prevent the most
 * common calorie-logging mistake.
 */
export function getGrainPrepHint(
  name: string,
  servingSize?: string
): 'Cooked' | 'Dry' | null {
  const combined = `${name} ${servingSize ?? ''}`.toLowerCase()
  if (!/\b(rice|pasta|quinoa|lentils|oat(s|meal)?|couscous)\b/.test(combined)) {
    return null
  }
  if (/\b(dry|uncooked|raw|rolled)\b/.test(combined)) return 'Dry'
  if (/\b(cooked|boiled|steamed)\b/.test(combined)) return 'Cooked'
  if (/\boat(s|meal)?\b/.test(combined)) return 'Dry'
  return 'Cooked'
}

