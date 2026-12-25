import { describe, expect, it } from 'vitest'
import {
  dedupeAndCapPortions,
  displayServingLabel,
  getFallbackPortionsForFood,
  getGrainPrepHint,
  getUnitSizeRule
} from '@/lib/portion-presets'

describe('portion-presets', () => {
  it('returns curated household fallbacks for common whole foods and powders', () => {
    const bananaPortions = getFallbackPortionsForFood('Banana')
    expect(bananaPortions.some((p) => p.label === '1 medium' && p.grams === 118)).toBe(true)

    const wheyPortions = getFallbackPortionsForFood('Whey Protein Isolate')
    expect(wheyPortions.some((p) => p.label === '1 scoop' && p.grams === 30)).toBe(true)

    const unknownPortions = getFallbackPortionsForFood('Mystery Superfood')
    expect(unknownPortions.map((p) => p.grams)).toEqual([100, 150, 200])
  })

  it('deduplicates near-identical gram weights and preserves 100g', () => {
    const deduped = dedupeAndCapPortions(
      [
        { label: '1 small', grams: 99 },
        { label: '1 small alt', grams: 101 },
        { label: '1 medium', grams: 150 },
        { label: '1 large', grams: 200 }
      ],
      4
    )
    expect(deduped).toHaveLength(3)
    expect(deduped.map((p) => p.grams)).toEqual([99, 150, 200])
  })

  it('enriches legacy 100g labels non-destructively without touching custom labels', () => {
    expect(displayServingLabel({ name: 'Sweet Potato', serving_size: '100g' })).toBe(
      '100g · ~1 small sweet potato'
    )
    expect(
      displayServingLabel({ name: 'Sweet Potato', serving_size: '1 medium (150g)' })
    ).toBe('1 medium (150g)')
  })

  it('detects Cooked vs Dry hints for grains and legumes', () => {
    expect(getGrainPrepHint('White Rice', '100g')).toBe('Cooked')
    expect(getGrainPrepHint('Rolled Oats', '40g')).toBe('Dry')
    expect(getGrainPrepHint('Dry Pasta', '85g')).toBe('Dry')
    expect(getGrainPrepHint('Chicken Breast', '100g')).toBeNull()
  })

  it('returns unit size rules for discrete whole foods', () => {
    const rule = getUnitSizeRule('Sweet Potato')
    expect(rule?.unitPlural).toBe('sweet potatoes')
    expect(rule?.sizes.map((s) => s.grams)).toEqual([100, 150, 200])
    expect(getUnitSizeRule('Olive Oil')).toBeNull()
  })
})

