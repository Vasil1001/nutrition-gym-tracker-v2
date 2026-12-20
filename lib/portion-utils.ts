import type { Food } from '@/lib/types'

export const SERVING_SIZE_QUICK_CHIPS = [
  '1 large egg (50g)',
  '1 medium apple (182g)',
  '1 medium banana (118g)',
  '1 small sweet potato (100g)',
  '1 small fillet (100g)',
  '1/2 cup cooked (100g)',
  '1 scoop (30g)',
  '1 cup (240ml)',
  '1 slice (30g)',
  '1 handful (28g)',
  '100g'
] as const

export interface ParsedServingAmount {
  amount: number
  unit: 'g' | 'ml'
}

export interface PortionPreset {
  label: string
  sublabel?: string
  multiplier: number
}

export interface PortionContext {
  visualCue: string
  presets: PortionPreset[]
  baseAmount: ParsedServingAmount | null
}

/**
 * Stable selection key for a food: prefers numeric database id so renaming
 * or duplicate food names never collide in selection state.
 */
export function getFoodKey(food: Pick<Food, 'id' | 'name'>): string {
  return food.id !== undefined ? String(food.id) : food.name
}

/**
 * Rounds portion multipliers to 2 decimals to prevent floating-point drift
 * (e.g. 0.1 + 0.2 -> 0.3). Returns 0 for invalid or non-positive values.
 */
export function roundPortionCount(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0
  return Math.round(value * 100) / 100
}

/**
 * Formats a portion multiplier cleanly without trailing zeroes (e.g. 1, 0.5, 1.5, 0.25).
 */
export function formatPortionCount(count: number): string {
  return Number(roundPortionCount(count).toFixed(2)).toString()
}

/**
 * Extracts a numeric gram or milliliter amount from a serving size string
 * such as "100g", "1 large egg (50g)", or "1 cup (240ml)".
 */
export function parseServingAmount(servingSize: string): ParsedServingAmount | null {
  const match = servingSize.match(/(\d+(?:\.\d+)?)\s*(g|ml)\b/i)
  if (!match) return null

  const amount = Number(match[1])
  if (!Number.isFinite(amount) || amount <= 0) return null

  return {
    amount,
    unit: match[2].toLowerCase() === 'ml' ? 'ml' : 'g'
  }
}

function formatAmount(amount: number, unit: 'g' | 'ml'): string {
  const rounded = Number(amount.toFixed(1))
  return `${rounded}${unit}`
}

const KNOWN_FRACTIONS: { value: number; label: string }[] = [
  { value: 0.25, label: '1/4' },
  { value: 0.33, label: '1/3' },
  { value: 0.5, label: '1/2' },
  { value: 0.67, label: '2/3' },
  { value: 0.75, label: '3/4' }
]

function formatHumanQuantity(value: number): string {
  const rounded = roundPortionCount(value)
  if (rounded <= 0) return '0'
  if (Math.abs(rounded - Math.round(rounded)) < 0.01) {
    return String(Math.round(rounded))
  }
  const match = KNOWN_FRACTIONS.find((frac) => Math.abs(rounded - frac.value) < 0.025)
  if (match) return match.label
  return Number(rounded.toFixed(2)).toString()
}

const PLURAL_UNIT_OVERRIDES: Record<string, string> = {
  egg: 'eggs',
  apple: 'apples',
  banana: 'bananas',
  fillet: 'fillets',
  scoop: 'scoops',
  cup: 'cups',
  slice: 'slices',
  cube: 'cubes',
  potato: 'potatoes',
  handful: 'handfuls',
  portion: 'portions',
  bowl: 'bowls',
  block: 'blocks',
  serving: 'servings'
}

function pluralizeHouseholdLabel(label: string, quantity: number): string {
  if (quantity <= 1) return label
  const words = label.split(/\s+/)
  for (let i = 0; i < words.length; i += 1) {
    const lower = words[i].toLowerCase()
    if (PLURAL_UNIT_OVERRIDES[lower]) {
      words[i] = PLURAL_UNIT_OVERRIDES[lower]
      return words.join(' ')
    }
  }
  return label
}

/**
 * Formats a (servingSize, count) pair into clear human-readable text
 * (e.g., "1.5 small fillets (150g)", "3/4 cup cooked (150g)", "1/2 handful (14g)").
 */
export function formatHumanPortion(servingSize: string | undefined, count: number): string {
  const safeCount = roundPortionCount(count)
  if (safeCount <= 0) return '0 servings'

  const trimmed = servingSize?.trim()
  if (!trimmed) {
    return safeCount === 1 ? '1 serving' : `${formatPortionCount(safeCount)} servings`
  }

  if (Math.abs(safeCount - 1) < 0.005) {
    return trimmed
  }

  const parsedAmount = parseServingAmount(trimmed)
  const scaledAmount = parsedAmount
    ? formatAmount(parsedAmount.amount * safeCount, parsedAmount.unit)
    : null

  // Plain weight/volume serving such as "100g" or "240ml"
  if (/^\d+(?:\.\d+)?\s*(g|ml)$/i.test(trimmed) && scaledAmount) {
    return scaledAmount
  }

  // Extract main household description before any "(...)" weight note or " / ..." alias
  const withoutParens = trimmed.replace(/\([^)]*\)/g, '').trim()
  const primaryLabel = withoutParens.split(/\s+\/\s+/)[0].trim()

  const qtyMatch = primaryLabel.match(/^(\d+\s*\/\s*\d+|\d+(?:\.\d+)?)\s+(.+)$/)
  if (qtyMatch) {
    const rawQty = qtyMatch[1].replace(/\s+/g, '')
    let baseQty = Number.NaN
    if (rawQty.includes('/')) {
      const [num, den] = rawQty.split('/').map(Number)
      if (den > 0) baseQty = num / den
    } else {
      baseQty = Number(rawQty)
    }

    if (Number.isFinite(baseQty) && baseQty > 0) {
      const nextQty = baseQty * safeCount
      const rest = pluralizeHouseholdLabel(qtyMatch[2].trim(), nextQty)
      const qtyText = formatHumanQuantity(nextQty)
      return scaledAmount ? `${qtyText} ${rest} (${scaledAmount})` : `${qtyText} ${rest}`
    }
  }

  return scaledAmount
    ? `${formatPortionCount(safeCount)}x ${trimmed} (${scaledAmount})`
    : `${formatPortionCount(safeCount)}x ${trimmed}`
}

/**
 * Returns a human-readable scaled serving label for a multiplier.
 */
export function formatScaledServing(servingSize: string, count: number): string {
  const safeCount = roundPortionCount(count)
  if (safeCount <= 0) return servingSize

  const parsed = parseServingAmount(servingSize)
  if (parsed) {
    const scaled = formatAmount(parsed.amount * safeCount, parsed.unit)
    return safeCount === 1 ? scaled : `${formatPortionCount(safeCount)}x · ${scaled}`
  }

  return safeCount === 1 ? servingSize : `${formatPortionCount(safeCount)} × ${servingSize}`
}

function makeScaledPresets(
  multipliers: number[],
  baseAmount: ParsedServingAmount | null
): PortionPreset[] {
  return multipliers.map((multiplier) => ({
    label: `${formatPortionCount(multiplier)}x`,
    sublabel: baseAmount ? formatAmount(baseAmount.amount * multiplier, baseAmount.unit) : undefined,
    multiplier
  }))
}

interface PortionRule {
  matches: (name: string) => boolean
  visualCue: string
  buildPresets: (baseAmount: ParsedServingAmount | null) => PortionPreset[]
}

const PORTION_RULES: PortionRule[] = [
  {
    matches: (name) => /\begg(s)?\b/.test(name),
    visualCue: '1 small ≈ 42g · 1 large ≈ 50g · 1 XL ≈ 58g (2 eggs ≈ 100g)',
    buildPresets: (base) => [
      { label: 'Half', sublabel: '0.5x', multiplier: 0.5 },
      { label: '1 small', sublabel: '0.85x', multiplier: 0.85 },
      { label: '1 large', sublabel: base ? formatAmount(base.amount, base.unit) : '1x', multiplier: 1 },
      { label: '1 XL', sublabel: '1.15x', multiplier: 1.15 },
      { label: '2 eggs', sublabel: base ? formatAmount(base.amount * 2, base.unit) : '2x', multiplier: 2 },
      { label: '3 eggs', sublabel: base ? formatAmount(base.amount * 3, base.unit) : '3x', multiplier: 3 }
    ]
  },
  {
    matches: (name) => /\bapple(s)?\b/.test(name),
    visualCue: '1 medium apple ≈ 180g (about the size of a tennis ball)',
    buildPresets: () => [
      { label: 'Half', sublabel: '0.5x', multiplier: 0.5 },
      { label: '1 small', sublabel: '0.75x', multiplier: 0.75 },
      { label: '1 medium', sublabel: '1x', multiplier: 1 },
      { label: '1 large', sublabel: '1.25x', multiplier: 1.25 },
      { label: '2 apples', sublabel: '2x', multiplier: 2 }
    ]
  },
  {
    matches: (name) => /\bbanana(s)?\b/.test(name),
    visualCue: '1 small ≈ 100g · 1 medium ≈ 118g · 1 large ≈ 135g',
    buildPresets: () => [
      { label: 'Half', sublabel: '~50g', multiplier: 0.5 },
      { label: '1 small', sublabel: '100g', multiplier: 1 },
      { label: '1 medium', sublabel: '~118g', multiplier: 1.2 },
      { label: '1 large', sublabel: '~135g', multiplier: 1.35 },
      { label: '2 bananas', sublabel: '~200g', multiplier: 2 }
    ]
  },
  {
    matches: (name) => /\b(chicken|salmon|beef|steak|turkey|pork|tuna|cod|shrimp)\b/.test(name),
    visualCue: '100g ≈ palm of your hand · 150g ≈ full fillet or generous portion',
    buildPresets: (base) => makeScaledPresets([0.5, 1, 1.5, 2], base)
  },
  {
    matches: (name) => /\b(rice|pasta|quinoa|lentils|oat(s|meal)?|couscous)\b/.test(name),
    visualCue: '100g cooked ≈ a cupped handful · 1 cup ≈ the size of a closed fist',
    buildPresets: (base) => [
      { label: 'Half', sublabel: base ? formatAmount(base.amount * 0.5, base.unit) : '0.5x', multiplier: 0.5 },
      { label: '1 serving', sublabel: base ? formatAmount(base.amount, base.unit) : '1x', multiplier: 1 },
      { label: '1.5x', sublabel: base ? formatAmount(base.amount * 1.5, base.unit) : 'Large bowl', multiplier: 1.5 },
      { label: '2x', sublabel: base ? formatAmount(base.amount * 2, base.unit) : 'Double', multiplier: 2 }
    ]
  },
  {
    matches: (name) => /\b(protein|whey|casein|shake)\b/.test(name),
    visualCue: '1 level scoop ≈ 30g powder',
    buildPresets: (base) => [
      { label: '0.5 scoop', sublabel: base ? formatAmount(base.amount * 0.5, base.unit) : '0.5x', multiplier: 0.5 },
      { label: '1 scoop', sublabel: base ? formatAmount(base.amount, base.unit) : '1x', multiplier: 1 },
      { label: '1.5 scoops', sublabel: base ? formatAmount(base.amount * 1.5, base.unit) : '1.5x', multiplier: 1.5 },
      { label: '2 scoops', sublabel: base ? formatAmount(base.amount * 2, base.unit) : '2x', multiplier: 2 }
    ]
  },
  {
    matches: (name) => /\b(yogurt|skyr)\b/.test(name),
    visualCue: '170g ≈ 3/4 cup (a standard single-serve tub)',
    buildPresets: (base) => makeScaledPresets([0.5, 1, 1.5, 2], base)
  },
  {
    matches: (name) => /\bmilk\b/.test(name),
    visualCue: '240ml ≈ 1 standard cup or small mug',
    buildPresets: (base) => [
      { label: 'Splash', sublabel: '0.25x', multiplier: 0.25 },
      { label: 'Half cup', sublabel: base ? formatAmount(base.amount * 0.5, base.unit) : '0.5x', multiplier: 0.5 },
      { label: '1 cup', sublabel: base ? formatAmount(base.amount, base.unit) : '1x', multiplier: 1 },
      { label: '1.5 cups', sublabel: base ? formatAmount(base.amount * 1.5, base.unit) : '1.5x', multiplier: 1.5 },
      { label: '2 cups', sublabel: base ? formatAmount(base.amount * 2, base.unit) : '2x', multiplier: 2 }
    ]
  },
  {
    matches: (name) => /\b(almond|hazelnut|walnut|peanut|cashew|nut(s)?)\b/.test(name),
    visualCue: '28g ≈ 1 small handful (~20–23 almonds)',
    buildPresets: (base) => [
      { label: 'Half handful', sublabel: '0.5x', multiplier: 0.5 },
      { label: '1 handful', sublabel: base ? formatAmount(base.amount, base.unit) : '1x', multiplier: 1 },
      { label: '1.5x', sublabel: base ? formatAmount(base.amount * 1.5, base.unit) : 'Generous', multiplier: 1.5 },
      { label: '2 handfuls', sublabel: base ? formatAmount(base.amount * 2, base.unit) : '2x', multiplier: 2 }
    ]
  },
  {
    matches: (name) => /\b(sweet potato|potato)\b/.test(name),
    visualCue: '1 small ≈ 100g · 1 medium ≈ 150g · 3 small ≈ 300g (computer mouse ≈ 150g)',
    buildPresets: () => [
      { label: 'Half', sublabel: '0.5x · 50g', multiplier: 0.5 },
      { label: '1 small', sublabel: '1x · 100g', multiplier: 1 },
      { label: '1 medium', sublabel: '1.5x · 150g', multiplier: 1.5 },
      { label: '1 large', sublabel: '2x · 200g', multiplier: 2 },
      { label: '2 small', sublabel: '2x · 200g', multiplier: 2 },
      { label: '3 small', sublabel: '3x · 300g', multiplier: 3 }
    ]
  },
  {
    matches: (name) => /\b(broccoli|spinach|salad|veggie|vegetable)\b/.test(name),
    visualCue: '85g ≈ 1 full cup of florets (about the size of a fist)',
    buildPresets: (base) => [
      { label: 'Half cup', sublabel: '0.5x', multiplier: 0.5 },
      { label: '1 cup', sublabel: base ? formatAmount(base.amount, base.unit) : '1x', multiplier: 1 },
      { label: '1.5 cups', sublabel: base ? formatAmount(base.amount * 1.5, base.unit) : '1.5x', multiplier: 1.5 },
      { label: '2 cups', sublabel: base ? formatAmount(base.amount * 2, base.unit) : '2x', multiplier: 2 }
    ]
  },
  {
    matches: (name) => /\bcheese\b/.test(name),
    visualCue: '28g ≈ 1 standard slice or a cube the size of two thumbs',
    buildPresets: () => [
      { label: '0.5 slice', sublabel: '0.5x', multiplier: 0.5 },
      { label: '1 slice', sublabel: '1x', multiplier: 1 },
      { label: '2 slices', sublabel: '2x', multiplier: 2 },
      { label: '3 slices', sublabel: '3x', multiplier: 3 }
    ]
  },
  {
    matches: (name) => /\btofu\b/.test(name),
    visualCue: '85g ≈ about 1/3 of a standard block',
    buildPresets: (base) => [
      { label: '0.5x', sublabel: base ? formatAmount(base.amount * 0.5, base.unit) : 'Light', multiplier: 0.5 },
      { label: '1/3 block', sublabel: base ? formatAmount(base.amount, base.unit) : '1x', multiplier: 1 },
      { label: '1/2 block', sublabel: base ? formatAmount(base.amount * 1.5, base.unit) : '1.5x', multiplier: 1.5 },
      { label: '2/3 block', sublabel: base ? formatAmount(base.amount * 2, base.unit) : '2x', multiplier: 2 }
    ]
  },
  {
    matches: (name) => /\b(bread|toast|slice|bagel|tortilla)\b/.test(name),
    visualCue: '1 standard slice ≈ 30g',
    buildPresets: () => [
      { label: 'Half', sublabel: '0.5x', multiplier: 0.5 },
      { label: '1 slice', sublabel: '1x', multiplier: 1 },
      { label: '2 slices', sublabel: '2x', multiplier: 2 },
      { label: '3 slices', sublabel: '3x', multiplier: 3 }
    ]
  }
]

/**
 * Returns a human-recognizable visual portion cue and quick-pick presets
 * for a given food item, with a clean generic fallback for custom foods.
 */
export function getPortionContext(food: Pick<Food, 'name' | 'serving_size'>): PortionContext {
  const baseAmount = parseServingAmount(food.serving_size)
  const normalizedName = food.name.toLowerCase()

  const rule = PORTION_RULES.find((candidate) => candidate.matches(normalizedName))
  if (rule) {
    return {
      visualCue: rule.visualCue,
      presets: rule.buildPresets(baseAmount),
      baseAmount
    }
  }

  return {
    visualCue: baseAmount
      ? `1 serving = ${food.serving_size} · adjust by multiplier or exact ${baseAmount.unit}`
      : `1 serving = ${food.serving_size} · tap a preset or enter any fraction`,
    presets: makeScaledPresets([0.25, 0.5, 1, 1.5, 2], baseAmount),
    baseAmount
  }
}
