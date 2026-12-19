import { describe, expect, it } from 'vitest'
import { buildGuestDemoSummaries, buildGuestDemoTargets } from '@/lib/guest-demo-seed'

describe('guest-demo-seed', () => {
  it('builds valid Mifflin-St Jeor default targets with hex BMI color and rounded metrics', () => {
    const targets = buildGuestDemoTargets()

    expect(targets.calories.target).toBeGreaterThan(1800)
    expect(targets.protein.target).toBeGreaterThan(120)
    expect(targets.carbs.target).toBeGreaterThan(150)
    expect(targets.bmi).toBeCloseTo(24.1, 1)
    expect(targets.bmiStatus?.color).toMatch(/^#[0-9a-f]{6}$/i)
    expect(Number.isInteger(targets.heightCm)).toBe(true)
    expect(Number.isInteger(targets.weightKg)).toBe(true)
  })

  it('builds 6 realistic past days with a mix of days hitting and missing the protein target', () => {
    const targets = buildGuestDemoTargets()
    const now = new Date('2026-12-16T12:00:00Z')
    const summaries = buildGuestDemoSummaries('guest-user-123', now)

    expect(summaries).toHaveLength(6)
    expect(summaries.every((s) => s.user_id === 'guest-user-123')).toBe(true)
    expect(summaries.every((s) => s.foods.length >= 5)).toBe(true)
    expect(summaries.every((s) => new Date(s.date).getTime() < now.getTime())).toBe(true)

    const hitDays = summaries.filter((s) => s.totalProtein >= targets.protein.target)
    const missDays = summaries.filter((s) => s.totalProtein < targets.protein.target)

    expect(hitDays.length).toBeGreaterThanOrEqual(3)
    expect(missDays.length).toBeGreaterThanOrEqual(1)
  })
})
