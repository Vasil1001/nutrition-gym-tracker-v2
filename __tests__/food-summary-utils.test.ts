import { describe, expect, it } from 'vitest'
import {
  buildSelectedItems,
  clampSaveDateValue,
  consolidateSameDaySummaries,
  getTodayDateInputValue,
  isSameSummaryDay,
  mergeFoodItems,
  mergeLiveTodaySummary,
  parseSummaryDate,
  resolveSummaryTargetDate,
  resolveSummaryToFoodEntries,
  summarizeItems
} from '@/lib/food-summary-utils'
import type { Food, FoodItem, FoodSummary } from '@/lib/types'

const sampleFoods: Food[] = [
  { id: 1, name: 'Chicken Breast', serving_size: '1 small fillet (100g)', protein: 31, calories: 165, carbs: 0 },
  { id: 2, name: 'Chicken Breast', serving_size: '1 large fillet (150g)', protein: 46.5, calories: 247.5, carbs: 0 },
  { id: 3, name: 'White Rice', serving_size: '1/2 cup cooked (100g)', protein: 2.66, calories: 129, carbs: 27.9 },
  { id: 4, name: 'Eggs', serving_size: '1 large egg (50g)', protein: 6.3, calories: 72, carbs: 0.36 }
]

describe('food-summary-utils', () => {
  it('builds selected items keyed by food.id without colliding duplicate names and supports fractional counts', () => {
    const items = buildSelectedItems(sampleFoods, {
      '1': 1.5,
      '2': 1,
      '3': 0.5,
      '4': 0,
      '999': 4
    })

    expect(items).toEqual([
      { food_id: 1, name: 'Chicken Breast', count: 1.5, protein: 46.5, calories: 247.5, carbs: 0 },
      { food_id: 2, name: 'Chicken Breast', count: 1, protein: 46.5, calories: 247.5, carbs: 0 },
      { food_id: 3, name: 'White Rice', count: 0.5, protein: 1.33, calories: 64.5, carbs: 13.95 }
    ])
  })

  it('merges overlapping items by food_id, falls back to name for legacy summaries, and rounds fractional counts', () => {
    const existing: FoodItem[] = [
      { name: 'Chicken Breast', count: 1, protein: 31, calories: 165, carbs: 0 },
      { food_id: 3, name: 'White Rice', count: 0.1, protein: 0.27, calories: 12.9, carbs: 2.79 }
    ]
    const incoming: FoodItem[] = [
      { food_id: 1, name: 'Chicken Breast', count: 1.5, protein: 46.5, calories: 247.5, carbs: 0 },
      { food_id: 3, name: 'White Rice', count: 0.2, protein: 0.53, calories: 25.8, carbs: 5.58 },
      { food_id: 4, name: 'Eggs', count: 2, protein: 12.6, calories: 144, carbs: 0.72 }
    ]

    const merged = mergeFoodItems(existing, incoming)

    expect(merged).toEqual([
      { food_id: 1, name: 'Chicken Breast', count: 2.5, protein: 77.5, calories: 412.5, carbs: 0 },
      { food_id: 3, name: 'White Rice', count: 0.3, protein: 0.8, calories: 38.7, carbs: 8.37 },
      { food_id: 4, name: 'Eggs', count: 2, protein: 12.6, calories: 144, carbs: 0.72 }
    ])
    expect(existing[0].count).toBe(1)
  })

  it('summarizes macro totals cleanly across all items', () => {
    const totals = summarizeItems([
      { food_id: 1, name: 'Chicken Breast', count: 2, protein: 62, calories: 330, carbs: 0 },
      { food_id: 3, name: 'White Rice', count: 1, protein: 2.66, calories: 129, carbs: 27.9 },
      { food_id: 4, name: 'Eggs', count: 1, protein: 6.3, calories: 72, carbs: 0.36 }
    ])

    expect(totals).toEqual({
      totalProtein: 70.96,
      totalCalories: 531,
      totalCarbs: 28.26
    })
  })

  it('parses naive UTC timestamps and date-only strings without shifting the calendar day', () => {
    const withZ = parseSummaryDate('2026-12-21T02:50:49.000Z')
    const naiveIso = parseSummaryDate('2026-12-21T02:50:49.000')
    const naivePg = parseSummaryDate('2026-12-21 02:50:49')
    const dateOnly = parseSummaryDate('2026-12-21')

    expect(naiveIso.getTime()).toBe(withZ.getTime())
    expect(naivePg.getTime()).toBe(withZ.getTime())
    expect(isSameSummaryDay('2026-12-21T02:50:49', '2026-12-21T02:50:49.000Z')).toBe(true)
    expect(dateOnly.getFullYear()).toBe(2026)
    expect(dateOnly.getMonth()).toBe(11)
    expect(dateOnly.getDate()).toBe(21)
  })

  it('consolidates multiple same-day summaries into one canonical card with merged foods and totals', () => {
    const rows: FoodSummary[] = [
      {
        id: 'dec21-newest',
        user_id: 'u1',
        date: '2026-12-21T18:00:00.000Z',
        totalProtein: 31,
        totalCalories: 165,
        totalCarbs: 0,
        foods: [{ food_id: 1, name: 'Chicken Breast', count: 1, protein: 31, calories: 165, carbs: 0 }]
      },
      {
        id: 'dec21-older',
        user_id: 'u1',
        date: '2026-12-21T12:00:00.000Z',
        totalProtein: 33.66,
        totalCalories: 294,
        totalCarbs: 27.9,
        foods: [
          { food_id: 1, name: 'Chicken Breast', count: 1, protein: 31, calories: 165, carbs: 0 },
          { food_id: 3, name: 'White Rice', count: 1, protein: 2.66, calories: 129, carbs: 27.9 }
        ]
      },
      {
        id: 'dec20-only',
        user_id: 'u1',
        date: '2026-12-20T18:00:00.000Z',
        totalProtein: 6.3,
        totalCalories: 72,
        totalCarbs: 0.36,
        foods: [{ food_id: 4, name: 'Eggs', count: 1, protein: 6.3, calories: 72, carbs: 0.36 }]
      }
    ]

    const { consolidated, merges } = consolidateSameDaySummaries(rows)

    expect(consolidated).toHaveLength(2)
    expect(consolidated[0].id).toBe('dec21-newest')
    expect(consolidated[0].totalCalories).toBe(459)
    expect(consolidated[0].totalProtein).toBe(64.66)
    expect(consolidated[0].foods).toEqual([
      { food_id: 1, name: 'Chicken Breast', count: 2, protein: 62, calories: 330, carbs: 0 },
      { food_id: 3, name: 'White Rice', count: 1, protein: 2.66, calories: 129, carbs: 27.9 }
    ])
    expect(merges).toHaveLength(1)
    expect(merges[0].duplicateIds).toEqual(['dec21-older'])
  })

  it('clamps future or invalid save dates to today and resolves past dates to local noon', () => {
    const ref = new Date(2026, 11, 21, 16, 30, 0) // Dec 21, 2026 16:30 local
    expect(getTodayDateInputValue(ref)).toBe('2026-12-21')

    expect(clampSaveDateValue('2026-12-19', ref)).toBe('2026-12-19')
    expect(clampSaveDateValue('2026-12-25', ref)).toBe('2026-12-21')
    expect(clampSaveDateValue('2026-02-31', ref)).toBe('2026-12-21')
    expect(clampSaveDateValue('not-a-date', ref)).toBe('2026-12-21')

    const todayResolved = resolveSummaryTargetDate('2026-12-21', ref)
    expect(todayResolved).toEqual({
      dateKey: '2026-12-21',
      iso: ref.toISOString(),
      isToday: true,
      label: 'Today',
      shortLabel: 'Today'
    })

    const yesterdayResolved = resolveSummaryTargetDate('2026-12-20', ref)
    expect(yesterdayResolved.isToday).toBe(false)
    expect(yesterdayResolved.dateKey).toBe('2026-12-20')
    expect(yesterdayResolved.label).toBe('Yesterday')
    expect(yesterdayResolved.shortLabel).toBe('Dec 20')
    expect(isSameSummaryDay(yesterdayResolved.iso, '2026-12-20')).toBe(true)

    const futureResolved = resolveSummaryTargetDate('2027-01-05', ref)
    expect(futureResolved.isToday).toBe(true)
    expect(futureResolved.dateKey).toBe('2026-12-21')
  })

  it('resolves saved FoodSummary items back to live food catalog keys and reports deleted items', () => {
    const summary: FoodSummary = {
      id: 'sum-1',
      user_id: 'u1',
      date: '2026-12-20T12:00:00.000Z',
      totalProtein: 70,
      totalCalories: 400,
      totalCarbs: 30,
      foods: [
        { food_id: 1, name: 'Renamed Chicken', count: 1.5, protein: 46.5, calories: 247.5, carbs: 0 },
        { name: 'white rice', count: 1, protein: 2.66, calories: 129, carbs: 27.9 },
        { food_id: 999, name: 'Discontinued Bar', count: 1, protein: 20, calories: 200, carbs: 15 }
      ]
    }

    expect(resolveSummaryToFoodEntries(summary, sampleFoods)).toEqual({
      matched: [
        { foodKey: '1', count: 1.5 },
        { foodKey: '3', count: 1 }
      ],
      missingNames: ['Discontinued Bar']
    })
  })

  it('merges transient live-today totals only when calories > 0 and today is unsaved', () => {
    const ref = new Date(2026, 11, 21, 14, 0, 0)
    const yesterdaySummary: FoodSummary = {
      id: 'sum-yest',
      user_id: 'u1',
      date: '2026-12-20T18:00:00.000Z',
      totalProtein: 120,
      totalCalories: 1900,
      totalCarbs: 180,
      foods: []
    }

    expect(
      mergeLiveTodaySummary([yesterdaySummary], { calories: 0, protein: 0, carbs: 0 }, ref)
    ).toHaveLength(1)

    const merged = mergeLiveTodaySummary(
      [yesterdaySummary],
      { calories: 850, protein: 65, carbs: 80 },
      ref
    )
    expect(merged).toHaveLength(2)
    expect(merged[1].id).toBe('live-today')
    expect(merged[1].totalCalories).toBe(850)

    const todaySaved: FoodSummary = {
      ...yesterdaySummary,
      id: 'sum-today',
      date: ref.toISOString()
    }
    expect(
      mergeLiveTodaySummary(
        [yesterdaySummary, todaySaved],
        { calories: 850, protein: 65, carbs: 80 },
        ref
      )
    ).toHaveLength(2)
  })
})
