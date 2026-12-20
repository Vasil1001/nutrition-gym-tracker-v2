import { describe, expect, it } from 'vitest'
import {
  formatHumanPortion,
  formatPortionCount,
  formatScaledServing,
  getFoodKey,
  getPortionContext,
  parseServingAmount,
  roundPortionCount
} from '@/lib/portion-utils'

describe('portion-utils', () => {
  it('computes stable food keys preferring numeric database id', () => {
    expect(getFoodKey({ id: 42, name: 'Chicken Breast' })).toBe('42')
    expect(getFoodKey({ name: 'Unpersisted Food' })).toBe('Unpersisted Food')
  })

  it('rounds and formats fractional portion counts cleanly', () => {
    expect(roundPortionCount(0.1 + 0.2)).toBe(0.3)
    expect(roundPortionCount(-1)).toBe(0)
    expect(roundPortionCount(Number.NaN)).toBe(0)
    expect(formatPortionCount(1)).toBe('1')
    expect(formatPortionCount(0.5)).toBe('0.5')
    expect(formatPortionCount(1.5)).toBe('1.5')
    expect(formatPortionCount(0.25)).toBe('0.25')
  })

  it('parses gram and ml amounts from human-readable serving sizes', () => {
    expect(parseServingAmount('100g')).toEqual({ amount: 100, unit: 'g' })
    expect(parseServingAmount('1 large egg (50g)')).toEqual({ amount: 50, unit: 'g' })
    expect(parseServingAmount('1 cup (240ml)')).toEqual({ amount: 240, unit: 'ml' })
    expect(parseServingAmount('1 bowl')).toBeNull()
  })

  it('formats scaled serving labels for gram/ml and unit-only foods', () => {
    expect(formatScaledServing('1 small fillet (100g)', 1.5)).toBe('1.5x · 150g')
    expect(formatScaledServing('1 small fillet (100g)', 1)).toBe('100g')
    expect(formatScaledServing('1 slice', 2)).toBe('2 × 1 slice')
  })

  it('returns human-recognizable visual cues and presets for eggs, apple, banana, chicken, and generic foods', () => {
    const eggCtx = getPortionContext({ name: 'Eggs', serving_size: '1 large egg (50g)' })
    expect(eggCtx.visualCue).toMatch(/50g/i)
    expect(eggCtx.presets.some((p) => p.label === '1 small' && p.multiplier === 0.85)).toBe(true)
    expect(eggCtx.presets.some((p) => p.label === '1 XL' && p.multiplier === 1.15)).toBe(true)
    expect(eggCtx.presets.some((p) => p.label === '2 eggs' && p.multiplier === 2)).toBe(true)

    const appleCtx = getPortionContext({ name: 'Apple', serving_size: '1 medium apple (182g)' })
    expect(appleCtx.visualCue).toMatch(/tennis ball/i)
    expect(appleCtx.presets.some((p) => p.label === 'Half' && p.multiplier === 0.5)).toBe(true)

    const bananaCtx = getPortionContext({ name: 'Banana', serving_size: '1 small banana (100g)' })
    expect(bananaCtx.presets.some((p) => p.label === '1 medium' && p.multiplier === 1.2)).toBe(true)
    expect(bananaCtx.presets.some((p) => p.label === '1 large' && p.multiplier === 1.35)).toBe(true)

    const chickenCtx = getPortionContext({ name: 'Chicken Breast', serving_size: '1 small fillet (100g)' })
    expect(chickenCtx.visualCue).toMatch(/palm/i)
    expect(chickenCtx.presets.find((p) => p.multiplier === 1.5)?.sublabel).toBe('150g')

    const customCtx = getPortionContext({ name: 'Mystery Snack', serving_size: '40g' })
    expect(customCtx.presets.map((p) => p.multiplier)).toEqual([0.25, 0.5, 1, 1.5, 2])
    expect(customCtx.baseAmount).toEqual({ amount: 40, unit: 'g' })
  })

  it('formats human-readable portions for household measures, fractions, plurals, grams, and fallbacks', () => {
    expect(formatHumanPortion('1 cup florets (85g)', 1)).toBe('1 cup florets (85g)')
    expect(formatHumanPortion('1 large egg (50g)', 2)).toBe('2 large eggs (100g)')
    expect(formatHumanPortion('1/2 cup cooked (100g)', 1.5)).toBe('3/4 cup cooked (150g)')
    expect(formatHumanPortion('1 handful / 23 nuts (28g)', 0.5)).toBe('1/2 handful (14g)')
    expect(formatHumanPortion('1 small fillet (100g)', 1.5)).toBe('1.5 small fillets (150g)')
    expect(formatHumanPortion('100g', 1.5)).toBe('150g')
    expect(formatHumanPortion(undefined, 1)).toBe('1 serving')
    expect(formatHumanPortion(undefined, 1.5)).toBe('1.5 servings')
  })
})
