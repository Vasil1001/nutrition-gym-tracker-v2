import { describe, expect, it } from 'vitest'
import { groupHistorySummaries } from '@/lib/history-groups'
import type { FoodSummary } from '@/lib/types'

function makeSummary(id: string, dateStr: string, protein: number, calories: number): FoodSummary {
  return {
    id,
    user_id: 'u1',
    date: dateStr,
    totalProtein: protein,
    totalCalories: calories,
    totalCarbs: 200,
    foods: []
  }
}

describe('groupHistorySummaries', () => {
  // Tuesday Dec 29, 2026 -> this week starts Mon Dec 28; last week is Mon Dec 21 - Sun Dec 27
  const ref = new Date(2026, 11, 29, 12, 0, 0)

  it('returns empty array for empty input', () => {
    expect(groupHistorySummaries([], 150, ref)).toEqual([])
  })

  it('buckets summaries into This Week, Last Week, Earlier in Month, and collapsible Past Months', () => {
    const summaries: FoodSummary[] = [
      makeSummary('oct1', '2026-10-15', 140, 1900),
      makeSummary('dec29', '2026-12-29', 160, 2100),
      makeSummary('dec28', '2026-12-28', 150, 2000),
      makeSummary('dec24', '2026-12-24', 170, 2200),
      makeSummary('dec10', '2026-12-10', 120, 1800),
      makeSummary('nov20', '2026-11-20', 155, 2050),
      makeSummary('nov05', '2026-11-05', 145, 1950)
    ]

    const groups = groupHistorySummaries(summaries, 150, ref)

    expect(groups.map((g) => g.label)).toEqual([
      'THIS WEEK',
      'LAST WEEK',
      'EARLIER IN DECEMBER',
      'NOVEMBER 2026',
      'OCTOBER 2026'
    ])

    // THIS WEEK: dec29 + dec28
    expect(groups[0]).toMatchObject({
      id: 'this-week',
      dateRangeLabel: 'Dec 28 – Dec 29',
      defaultExpanded: true,
      isPastMonth: false,
      loggedDays: 2,
      hitDays: 2,
      avgProtein: 155,
      avgCalories: 2050
    })

    // LAST WEEK: dec24
    expect(groups[1]).toMatchObject({
      id: 'last-week',
      dateRangeLabel: 'Dec 24',
      defaultExpanded: true,
      loggedDays: 1,
      hitDays: 1
    })

    // EARLIER IN DECEMBER: dec10
    expect(groups[2]).toMatchObject({
      id: 'earlier-this-month',
      defaultExpanded: true,
      loggedDays: 1,
      hitDays: 0
    })

    // Past months collapsed by default when recent groups exist
    expect(groups[3]).toMatchObject({
      id: 'month-2026-11',
      dateRangeLabel: null,
      defaultExpanded: false,
      isPastMonth: true,
      loggedDays: 2,
      hitDays: 1,
      avgProtein: 150
    })
    expect(groups[4].defaultExpanded).toBe(false)
  })

  it('expands the first past month by default when no recent entries exist', () => {
    const summaries: FoodSummary[] = [
      makeSummary('nov18', '2026-11-18', 160, 2100),
      makeSummary('oct12', '2026-10-12', 140, 1900)
    ]

    const groups = groupHistorySummaries(summaries, 150, ref)
    expect(groups.map((g) => g.label)).toEqual(['NOVEMBER 2026', 'OCTOBER 2026'])
    expect(groups[0].defaultExpanded).toBe(true)
    expect(groups[1].defaultExpanded).toBe(false)
  })

  it('safely skips summaries with invalid date values instead of throwing', () => {
    const summaries: FoodSummary[] = [
      makeSummary('bad', 'not-a-date', 100, 1500),
      makeSummary('dec29', '2026-12-29', 160, 2100)
    ]

    const groups = groupHistorySummaries(summaries, 150, ref)
    expect(groups).toHaveLength(1)
    expect(groups[0].summaries.map((s) => s.id)).toEqual(['dec29'])
  })
})
