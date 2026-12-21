import { subDays } from 'date-fns'
import { describe, expect, it } from 'vitest'
import {
  buildAdherenceHeatmap,
  buildConsistencyMatrix,
  buildMacroEqualizerDays,
  buildRemainingMacroCoach,
  buildTopFoodsBreakdown,
  buildWeeklyCalorieBalance,
  buildWeeklyComparison,
  calculateProteinStreak,
  filterSummariesByRange
} from '@/lib/nutrition-analytics'
import { buildGuestDemoSummaries, buildGuestDemoTargets } from '@/lib/guest-demo-seed'
import type { Food, FoodSummary } from '@/lib/types'

const REF_DATE = new Date(2026, 11, 20, 14, 0, 0) // Dec 20, 2026 local

function makeSummary(
  id: string,
  daysAgo: number,
  protein: number,
  calories = 2000,
  carbs = 200,
  foods: FoodSummary['foods'] = []
): FoodSummary {
  const date = subDays(REF_DATE, daysAgo)
  date.setHours(18, 0, 0, 0)
  return {
    id,
    user_id: 'u1',
    date: date.toISOString(),
    totalProtein: protein,
    totalCalories: calories,
    totalCarbs: carbs,
    foods
  }
}

describe('nutrition-analytics', () => {
  describe('calculateProteinStreak', () => {
    it('returns zeros when target is invalid or no summaries exist', () => {
      expect(calculateProteinStreak([], 150, REF_DATE)).toEqual({
        currentStreak: 0,
        longestStreak: 0,
        hitToday: false,
        atRisk: false,
        target: 150
      })
      expect(calculateProteinStreak([makeSummary('1', 0, 160)], 0, REF_DATE).currentStreak).toBe(0)
    })

    it('counts active streak including today and tracks longer historical run', () => {
      const summaries = [
        makeSummary('a', 0, 155),
        makeSummary('b', 1, 150),
        makeSummary('c', 2, 170),
        makeSummary('d', 3, 120), // miss
        makeSummary('e', 5, 160),
        makeSummary('f', 6, 160),
        makeSummary('g', 7, 160),
        makeSummary('h', 8, 160)
      ]

      const result = calculateProteinStreak(summaries, 150, REF_DATE)
      expect(result).toEqual({
        currentStreak: 3,
        longestStreak: 4,
        hitToday: true,
        atRisk: false,
        target: 150
      })
    })

    it('keeps streak alive and marks atRisk when yesterday hit but today not logged yet', () => {
      const summaries = [makeSummary('1', 1, 150), makeSummary('2', 2, 160), makeSummary('3', 3, 100)]
      const result = calculateProteinStreak(summaries, 150, REF_DATE)
      expect(result.currentStreak).toBe(2)
      expect(result.hitToday).toBe(false)
      expect(result.atRisk).toBe(true)
      expect(result.longestStreak).toBe(2)
    })

    it('sums multiple entries on the same calendar day', () => {
      const summaries = [makeSummary('1', 0, 80), makeSummary('2', 0, 75), makeSummary('3', 1, 155)]
      const result = calculateProteinStreak(summaries, 150, REF_DATE)
      expect(result.currentStreak).toBe(2)
      expect(result.hitToday).toBe(true)
    })

    it('computes a streak of >= 2 for the seeded guest demo', () => {
      const summaries = buildGuestDemoSummaries('guest-1', REF_DATE)
      const target = buildGuestDemoTargets().protein.target
      const result = calculateProteinStreak(summaries, target, REF_DATE)
      expect(result.longestStreak).toBeGreaterThanOrEqual(2)
    })
  })

  describe('filterSummariesByRange', () => {
    it('filters inclusively for 7d, 14d, 30d, and returns ascending order for all', () => {
      const future = new Date(REF_DATE)
      future.setDate(future.getDate() + 2)
      const summaries = [
        makeSummary('d0', 0, 150),
        makeSummary('d6', 6, 150),
        makeSummary('d7', 7, 150),
        makeSummary('d13', 13, 150),
        makeSummary('d14', 14, 150),
        makeSummary('d40', 40, 150),
        { ...makeSummary('future', 0, 150), date: future.toISOString() }
      ]

      expect(filterSummariesByRange(summaries, '7d', REF_DATE).map((s) => s.id)).toEqual(['d6', 'd0'])
      expect(filterSummariesByRange(summaries, '14d', REF_DATE).map((s) => s.id)).toEqual([
        'd13',
        'd7',
        'd6',
        'd0'
      ])
      expect(filterSummariesByRange(summaries, '30d', REF_DATE).map((s) => s.id)).toEqual([
        'd14',
        'd13',
        'd7',
        'd6',
        'd0'
      ])
      expect(filterSummariesByRange(summaries, 'all', REF_DATE).map((s) => s.id)).toEqual([
        'd40',
        'd14',
        'd13',
        'd7',
        'd6',
        'd0',
        'future'
      ])
    })
  })

  describe('buildAdherenceHeatmap', () => {
    it('classifies hit, close (>=80%), partial, and empty days accurately', () => {
      const summaries = [
        makeSummary('hit', 0, 160),
        makeSummary('close', 1, 125), // 83% of 150
        makeSummary('partial', 2, 90) // 60% of 150
      ]
      const heatmap = buildAdherenceHeatmap(summaries, 150, 7, REF_DATE)
      expect(heatmap.totalDays).toBe(7)
      expect(heatmap.loggedCount).toBe(3)
      expect(heatmap.hitCount).toBe(1)
      expect(heatmap.cells.slice(-3).map((c) => c.status)).toEqual(['partial', 'close', 'hit'])
      expect(heatmap.cells[0].status).toBe('empty')
    })
  })

  describe('buildWeeklyComparison', () => {
    it('computes week-over-week deltas and returns null deltas when prior week is empty', () => {
      const oneWeek = [makeSummary('1', 0, 150, 2000, 220), makeSummary('2', 1, 150, 2000, 220)]
      const noPrior = buildWeeklyComparison(oneWeek, 150, REF_DATE)
      expect(noPrior.currentWeek.avgProtein).toBe(150)
      expect(noPrior.previousWeek.loggedDays).toBe(0)
      expect(noPrior.proteinDeltaPct).toBeNull()

      const twoWeeks = [
        ...oneWeek,
        makeSummary('3', 7, 100, 2000, 200),
        makeSummary('4', 8, 100, 2000, 200)
      ]
      const compared = buildWeeklyComparison(twoWeeks, 150, REF_DATE)
      expect(compared.proteinDeltaPct).toBe(50)
      expect(compared.caloriesDeltaPct).toBe(0)
      expect(compared.carbsDeltaPct).toBe(10)
      expect(compared.hitRateDeltaPct).toBe(100)
    })
  })

  describe('buildWeeklyCalorieBalance', () => {
    it('handles empty week and missing target states', () => {
      const empty = buildWeeklyCalorieBalance([], 2000, REF_DATE)
      expect(empty.status).toBe('no_data')
      expect(empty.verdictLabel).toBe('No logs')
      expect(empty.loggedDays).toBe(0)
      expect(empty.remainingDays).toBe(7)
      expect(empty.adjustmentPerRemainingDay).toBeNull()

      const noTarget = buildWeeklyCalorieBalance([makeSummary('1', 0, 150, 2100)], 0, REF_DATE)
      expect(noTarget.status).toBe('no_target')
      expect(noTarget.verdictLabel).toBe('Set target')
      expect(noTarget.totalCalories).toBe(2100)
      expect(noTarget.avgCalories).toBe(2100)
    })

    it('scores partial weeks against logged-day pace and computes daily adjustment hint', () => {
      // 4 logged days totaling 9,400 vs 8,800 pace (2,200 * 4) -> +600 (+6.8%, slightly_over)
      const slightlyOver = [
        makeSummary('1', 0, 150, 2400),
        makeSummary('2', 1, 150, 2300),
        makeSummary('3', 2, 150, 2400),
        makeSummary('4', 3, 150, 2300)
      ]
      const resOver = buildWeeklyCalorieBalance(slightlyOver, 2200, REF_DATE)
      expect(resOver.loggedDays).toBe(4)
      expect(resOver.remainingDays).toBe(3)
      expect(resOver.loggedBudget).toBe(8800)
      expect(resOver.totalCalories).toBe(9400)
      expect(resOver.balance).toBe(600)
      expect(resOver.avgDailyDelta).toBe(150)
      expect(resOver.status).toBe('slightly_over')
      expect(resOver.verdictLabel).toBe('Slightly over')
      expect(resOver.adjustmentPerRemainingDay).toBe(-200)
      expect(resOver.guidance).toContain('Ease back ~200 cal/day over the remaining 3 days')

      // 4 logged days totaling 7,600 vs 8,800 pace -> -1,200 (-13.6%, under)
      const under = [
        makeSummary('1', 0, 150, 1900),
        makeSummary('2', 1, 150, 1900),
        makeSummary('3', 2, 150, 1900),
        makeSummary('4', 3, 150, 1900)
      ]
      const resUnder = buildWeeklyCalorieBalance(under, 2200, REF_DATE)
      expect(resUnder.status).toBe('under')
      expect(resUnder.adjustmentPerRemainingDay).toBe(400)
      expect(resUnder.guidance).toContain('Add ~400 cal/day over the remaining 3 days')
    })

    it('classifies complete 7-day weeks accurately including on_track and over', () => {
      const onTrackWeek = Array.from({ length: 7 }, (_, i) =>
        makeSummary(`ot-${i}`, i, 150, i % 2 === 0 ? 2050 : 1980)
      )
      const ot = buildWeeklyCalorieBalance(onTrackWeek, 2000, REF_DATE)
      expect(ot.loggedDays).toBe(7)
      expect(ot.remainingDays).toBe(0)
      expect(ot.status).toBe('on_track')
      expect(ot.adjustmentPerRemainingDay).toBeNull()
      expect(ot.guidance).toContain('No changes needed')

      const overWeek = Array.from({ length: 7 }, (_, i) => makeSummary(`ov-${i}`, i, 150, 2350))
      const ov = buildWeeklyCalorieBalance(overWeek, 2000, REF_DATE)
      expect(ov.status).toBe('over')
      expect(ov.balance).toBe(2450)
      expect(ov.guidance).toContain('Finished 2,450 cal over')
    })

    it('sums multiple entries on the same calendar day', () => {
      const summaries = [
        makeSummary('a', 0, 80, 1000),
        makeSummary('b', 0, 80, 1050)
      ]
      const res = buildWeeklyCalorieBalance(summaries, 2000, REF_DATE)
      expect(res.loggedDays).toBe(1)
      expect(res.totalCalories).toBe(2050)
      expect(res.status).toBe('on_track')
    })
  })

  describe('buildTopFoodsBreakdown', () => {
    it('groups renamed foods by food_id and ranks by protein and frequency', () => {
      const summaries = [
        makeSummary('1', 0, 100, 1000, 100, [
          { food_id: 1, name: 'Grilled Chicken', count: 2, protein: 62, calories: 330, carbs: 0 },
          { food_id: 2, name: 'White Rice', count: 1, protein: 3, calories: 130, carbs: 28 }
        ]),
        makeSummary('2', 1, 100, 1000, 100, [
          { food_id: 1, name: 'Chicken Breast', count: 1, protein: 31, calories: 165, carbs: 0 },
          { food_id: 3, name: 'Eggs', count: 2, protein: 12.6, calories: 144, carbs: 0.7 }
        ]),
        makeSummary('3', 2, 100, 1000, 100, [
          { food_id: 2, name: 'White Rice', count: 1, protein: 3, calories: 130, carbs: 28 },
          { food_id: 2, name: 'White Rice', count: 1, protein: 3, calories: 130, carbs: 28 }
        ]),
        makeSummary('4', 3, 100, 1000, 100, [
          { food_id: 2, name: 'White Rice', count: 1, protein: 3, calories: 130, carbs: 28 }
        ])
      ]

      const result = buildTopFoodsBreakdown(summaries, 5)
      expect(result.totalUniqueFoods).toBe(3)
      expect(result.byProtein[0].name).toBe('Grilled Chicken')
      expect(result.byProtein[0].totalProtein).toBe(93)
      expect(result.byProtein[0].daysLogged).toBe(2)
      expect(result.byProtein[0].proteinSharePct).toBe(79)

      expect(result.byFrequency[0].name).toBe('White Rice')
      expect(result.byFrequency[0].daysLogged).toBe(3)
      expect(result.byFrequency[0].totalCount).toBe(4)
    })
  })

  describe('buildRemainingMacroCoach', () => {
    const foods: Food[] = [
      { id: 1, name: 'Chicken Breast', serving_size: '100g', protein: 31, calories: 165, carbs: 0 },
      { id: 2, name: 'Greek Yogurt', serving_size: '170g', protein: 17, calories: 100, carbs: 6 },
      { id: 3, name: 'Protein Shake', serving_size: '1 scoop', protein: 24, calories: 120, carbs: 3 },
      { id: 4, name: 'White Rice', serving_size: '100g', protein: 2.7, calories: 129, carbs: 28 },
      { id: 5, name: 'Big Pasta Bowl', serving_size: '1 bowl', protein: 20, calories: 520, carbs: 65 }
    ]

    it('returns complete state with no suggestions when targets are hit', () => {
      const result = buildRemainingMacroCoach(
        foods,
        { calories: 2000, protein: 150, carbs: 220 },
        { calories: 1980, protein: 155, carbs: 210 }
      )
      expect(result.status).toBe('complete')
      expect(result.suggestions).toEqual([])
    })

    it('prioritizes lean high-protein foods and halves oversized items when budget is tight', () => {
      const result = buildRemainingMacroCoach(
        foods,
        { calories: 2000, protein: 150, carbs: 200 },
        { calories: 1820, protein: 110, carbs: 180 } // 40g P in 180 cal -> lean_needed
      )
      expect(result.status).toBe('lean_needed')
      expect(result.suggestions).toHaveLength(3)
      expect(result.suggestions[0].food.name).toBe('Chicken Breast')
      expect(result.suggestions.some((s) => s.food.name === 'Protein Shake')).toBe(true)

      const halveResult = buildRemainingMacroCoach(
        [{ id: 5, name: 'Big Pasta Bowl', serving_size: '1 bowl', protein: 20, calories: 520, carbs: 65 }],
        { calories: 2000, protein: 150, carbs: 200 },
        { calories: 1700, protein: 130, carbs: 140 } // 300 cal left -> 520 cal bowl halved to 0.5
      )
      expect(halveResult.suggestions[0].suggestedCount).toBe(0.5)
      expect(halveResult.suggestions[0].calories).toBe(260)
    })

    it('switches to flexible carb/light picks once protein target is hit with calories remaining', () => {
      const result = buildRemainingMacroCoach(
        foods,
        { calories: 2200, protein: 150, carbs: 250 },
        { calories: 1700, protein: 155, carbs: 120 }
      )
      expect(result.status).toBe('protein_hit')
      expect(result.suggestions.some((s) => s.fitBadge === 'Carb fuel')).toBe(true)
    })

    it('suggests ultra-lean options when already over calories with protein remaining', () => {
      const result = buildRemainingMacroCoach(
        foods,
        { calories: 2000, protein: 150, carbs: 200 },
        { calories: 2150, protein: 120, carbs: 230 }
      )
      expect(result.status).toBe('over_calories')
      expect(result.suggestions[0].fitBadge).toBe('Lean fit')
    })

    it('returns over_budget with zero suggestions when protein is hit and calories are over', () => {
      const result = buildRemainingMacroCoach(
        foods,
        { calories: 2344, protein: 140, carbs: 299 },
        { calories: 2644, protein: 184, carbs: 320 }
      )
      expect(result.status).toBe('over_budget')
      expect(result.suggestions).toEqual([])
      expect(result.headline).toContain('300 cal over budget')
      expect(result.headline).not.toContain('-44')
    })

    it('returns over_calories lean suggestions when protein remains and 0 calories are left', () => {
      const result = buildRemainingMacroCoach(
        foods,
        { calories: 2000, protein: 150, carbs: 200 },
        { calories: 2000, protein: 120, carbs: 220 }
      )
      expect(result.status).toBe('over_calories')
      expect(result.headline).toContain('0 cal left')
      expect(result.suggestions[0].fitBadge).toBe('Lean fit')
    })

    it('boosts foods not yet logged today when loggedFoodKeys is provided', () => {
      const resultWithoutLog = buildRemainingMacroCoach(
        foods,
        { calories: 2000, protein: 150, carbs: 200 },
        { calories: 1600, protein: 100, carbs: 160 }
      )
      expect(resultWithoutLog.suggestions[0].food.name).toBe('Protein Shake')

      const resultWithShakeLogged = buildRemainingMacroCoach(
        foods,
        { calories: 2000, protein: 150, carbs: 200 },
        { calories: 1600, protein: 100, carbs: 160 },
        3,
        new Set(['3'])
      )
      expect(resultWithShakeLogged.suggestions[0].food.name).toBe('Chicken Breast')
    })
  })

  describe('buildConsistencyMatrix', () => {
    it('returns 88 cells with green intensity levels and hit rate over logged days', () => {
      const ref = new Date(2026, 11, 20, 12, 0, 0)
      const summaries: FoodSummary[] = [
        {
          id: '1',
          user_id: 'u1',
          date: ref.toISOString(),
          totalProtein: 160,
          totalCalories: 2100,
          totalCarbs: 220,
          foods: []
        },
        {
          id: '2',
          user_id: 'u1',
          date: new Date(2026, 11, 19, 12, 0, 0).toISOString(),
          totalProtein: 125,
          totalCalories: 1900,
          totalCarbs: 200,
          foods: []
        },
        {
          id: '3',
          user_id: 'u1',
          date: new Date(2026, 11, 18, 12, 0, 0).toISOString(),
          totalProtein: 80,
          totalCalories: 1500,
          totalCarbs: 150,
          foods: []
        },
        {
          id: '4',
          user_id: 'u1',
          date: new Date(2026, 11, 17, 12, 0, 0).toISOString(),
          totalProtein: 40,
          totalCalories: 900,
          totalCarbs: 100,
          foods: []
        }
      ]

      const result = buildConsistencyMatrix(summaries, 150, 88, ref)
      expect(result.cells).toHaveLength(88)
      expect(result.loggedCount).toBe(4)
      expect(result.hitCount).toBe(1)
      expect(result.hitRatePct).toBe(25)
      expect(result.cells[87].level).toBe(4)
      expect(result.cells[86].level).toBe(3)
      expect(result.cells[85].level).toBe(2)
      expect(result.cells[84].level).toBe(1)
      expect(result.cells[0].level).toBe(0)
    })
  })

  describe('buildMacroEqualizerDays', () => {
    it('returns 7 days ending with TDY, scaling segments and marking hit days', () => {
      const ref = new Date(2026, 11, 20, 12, 0, 0)
      const summaries: FoodSummary[] = [
        {
          id: '1',
          user_id: 'u1',
          date: ref.toISOString(),
          totalProtein: 160,
          totalCalories: 2000,
          totalCarbs: 210,
          foods: []
        },
        {
          id: '2',
          user_id: 'u1',
          date: new Date(2026, 11, 18, 12, 0, 0).toISOString(),
          totalProtein: 75,
          totalCalories: 1000,
          totalCarbs: 120,
          foods: []
        }
      ]

      const result = buildMacroEqualizerDays(summaries, { calories: 2000, protein: 150 }, 7, ref)
      expect(result.days).toHaveLength(7)
      expect(result.days[6].dayLabel).toBe('TDY')
      expect(result.days[6].hit).toBe(true)
      expect(result.days[6].segments).toBe(6)
      expect(result.days[5].logged).toBe(false)
      expect(result.days[5].segments).toBe(0)
      expect(result.days[4].logged).toBe(true)
      expect(result.days[4].hit).toBe(false)
      expect(result.days[4].segments).toBe(3)
      expect(result.hitCount).toBe(1)
      expect(result.loggedCount).toBe(2)
    })
  })
})
