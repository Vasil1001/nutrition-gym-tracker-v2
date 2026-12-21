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

  it('seeds ~88 days of realistic history with gaps plus under-, on-target, and over-eating days', () => {
    const targets = buildGuestDemoTargets()
    const now = new Date('2026-12-16T12:00:00Z')
    const summaries = buildGuestDemoSummaries('guest-user-123', now)

    expect(summaries.length).toBeGreaterThanOrEqual(65)
    expect(summaries.length).toBeLessThan(88)
    expect(summaries.every((s) => s.user_id === 'guest-user-123')).toBe(true)
    expect(summaries.every((s) => s.foods.length >= 5)).toBe(true)
    expect(summaries.every((s) => new Date(s.date).getTime() < now.getTime())).toBe(true)

    const hitDays = summaries.filter((s) => s.totalProtein >= targets.protein.target)
    const missDays = summaries.filter((s) => s.totalProtein < targets.protein.target)
    const overCalDays = summaries.filter((s) => s.totalCalories > targets.calories.target)
    const underCalDays = summaries.filter((s) => s.totalCalories < targets.calories.target - 300)

    expect(hitDays.length).toBeGreaterThanOrEqual(25)
    expect(missDays.length).toBeGreaterThanOrEqual(15)
    expect(overCalDays.length).toBeGreaterThanOrEqual(10)
    expect(underCalDays.length).toBeGreaterThanOrEqual(10)
  })
})
