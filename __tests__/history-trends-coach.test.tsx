import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { subDays } from 'date-fns'
import type { Food, FoodSummary } from '@/lib/types'
import { makeMockSession } from './helpers/query-wrapper'

vi.mock('@/app/context/AuthContext', () => ({
  useAuth: () => ({
    session: makeMockSession('user-test-1'),
    user: makeMockSession('user-test-1').user,
    loading: false
  })
}))

vi.mock('@/hooks/useUserTargets', () => ({
  useUserTargets: () => ({
    targets: {
      calories: { current: 0, target: 2000 },
      protein: { current: 0, target: 150 },
      carbs: { current: 0, target: 220 }
    },
    hasSavedTargets: true,
    isLoading: false
  })
}))

vi.mock('next/dynamic', () => ({
  default: () => {
    return function MockDynamicChart() {
      return <div data-testid="mock-protein-chart">Chart</div>
    }
  }
}))

import { RemainingMacroCoach } from '@/app/components/right-panel/remaining-macro-coach'
import { WeeklyPaceStrip } from '@/app/components/right-panel/weekly-pace-strip'
import { useDashboardPrefsStore } from '@/store/useDashboardPrefsStore'
import StickyTotalsBar from '@/app/components/left-panel/sticky-totals-bar'
import { DashboardMomentumStrip } from '@/app/components/dashboard/dashboard-momentum-strip'
import FoodHistoryCards from '@/app/components/food-history/food-history-cards'
import { AdherenceHeatmapCard } from '@/app/components/trends/adherence-heatmap-card'
import { WeeklyComparisonCard } from '@/app/components/trends/weekly-comparison-card'
import { WeeklyCalorieBalanceCard } from '@/app/components/trends/weekly-calorie-balance-card'
import { TopFoodsBreakdownCard } from '@/app/components/trends/top-foods-breakdown-card'
import { ConsistencyMatrixCard } from '@/app/components/food-history/consistency-matrix-card'
import { MacroEqualizerCard } from '@/app/components/trends/macro-equalizer-card'
import { ProteinChart } from '@/app/components/charts/protein-chart'

const REF_DATE = new Date(2026, 11, 20, 14, 0, 0)

function makeSummary(
  id: string,
  daysAgo: number,
  protein: number,
  calories: number,
  carbs: number,
  foods: FoodSummary['foods']
): FoodSummary {
  const date = subDays(REF_DATE, daysAgo)
  date.setHours(18, 0, 0, 0)
  return {
    id,
    user_id: 'user-test-1',
    date: date.toISOString(),
    totalProtein: protein,
    totalCalories: calories,
    totalCarbs: carbs,
    foods
  }
}

const sampleFoods: Food[] = [
  { id: 1, name: 'Chicken Breast', serving_size: '100g', protein: 31, calories: 165, carbs: 0 },
  { id: 2, name: 'Protein Shake', serving_size: '1 scoop', protein: 24, calories: 120, carbs: 3 },
  { id: 3, name: 'Greek Yogurt', serving_size: '170g', protein: 17, calories: 100, carbs: 6 },
  { id: 4, name: 'White Rice', serving_size: '100g', protein: 2.7, calories: 129, carbs: 28 }
]

const sampleSummaries: FoodSummary[] = [
  makeSummary('s1', 0, 160, 2050, 210, [
    { food_id: 1, name: 'Chicken Breast', count: 2, protein: 62, calories: 330, carbs: 0 },
    { food_id: 4, name: 'White Rice', count: 2, protein: 5.4, calories: 258, carbs: 56 }
  ]),
  makeSummary('s2', 1, 152, 1980, 195, [
    { food_id: 1, name: 'Chicken Breast', count: 2, protein: 62, calories: 330, carbs: 0 },
    { food_id: 2, name: 'Protein Shake', count: 1, protein: 24, calories: 120, carbs: 3 }
  ]),
  makeSummary('s3', 2, 110, 1800, 180, [
    { food_id: 4, name: 'White Rice', count: 3, protein: 8.1, calories: 387, carbs: 84 }
  ]),
  makeSummary('s4', 8, 120, 1900, 200, [
    { food_id: 3, name: 'Greek Yogurt', count: 2, protein: 34, calories: 200, carbs: 12 }
  ])
]

describe('RemainingMacroCoach, Momentum streak, History & Trends components', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('RemainingMacroCoach auto-expands with space, collapses when 5+ items logged, and adds suggestions in 1 click', async () => {
    const user = userEvent.setup()
    const onAddFood = vi.fn()

    const { rerender } = render(
      <RemainingMacroCoach
        foods={sampleFoods}
        foodCounts={{}}
        targets={{ calories: 2000, protein: 150, carbs: 220 }}
        totals={{ calories: 1500, protein: 90, carbs: 150 }}
        onAddFood={onAddFood}
      />
    )

    // Auto-expanded when 0-4 foods are logged
    const addBtn = screen.getByRole('button', { name: 'Add Chicken Breast from coach' })
    expect(addBtn).toBeInTheDocument()
    expect(screen.getByText('Greek Yogurt')).toBeInTheDocument()

    await user.click(addBtn)
    expect(onAddFood).toHaveBeenCalledWith(sampleFoods[0], 1)

    // Auto-collapses to 1-line rail once 5+ foods are logged
    rerender(
      <RemainingMacroCoach
        foods={sampleFoods}
        foodCounts={{ '1': 1, '2': 1, '3': 1, '4': 1, '5': 1 }}
        targets={{ calories: 2000, protein: 150, carbs: 220 }}
        totals={{ calories: 1500, protein: 90, carbs: 150 }}
        onAddFood={onAddFood}
      />
    )

    const toggle = screen.getByRole('button', { name: /g protein/i })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
  })

  it('RemainingMacroCoach shows over_budget status with zero suggestions when protein is hit and calories are over', () => {
    render(
      <RemainingMacroCoach
        foods={sampleFoods}
        targets={{ calories: 2344, protein: 140, carbs: 299 }}
        totals={{ calories: 2600, protein: 184, carbs: 320 }}
        onAddFood={vi.fn()}
      />
    )

    expect(screen.getByText(/Protein hit · \+256 cal over/i)).toBeInTheDocument()
    expect(screen.getByText(/ready to Save Day/i)).toBeInTheDocument()
    expect(screen.queryByText(/-44g protein/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /from coach/i })).not.toBeInTheDocument()
  })

  it('StickyTotalsBar renders seamless 4-block architectural stats with +OVER / HIT status while keeping Clear and Save', () => {
    render(
      <StickyTotalsBar
        totals={{ calories: 2150, protein: 180, carbs: 260 }}
        foodCounts={{ '1': 2 }}
        onClear={vi.fn()}
        onSaveDay={vi.fn()}
      />
    )

    expect(screen.getByText('01 / CALORIES')).toBeInTheDocument()
    expect(screen.getByText('02 / PROTEIN')).toBeInTheDocument()
    expect(screen.getByText('03 / CARBS')).toBeInTheDocument()
    expect(screen.getByText('04 / BUDGET')).toBeInTheDocument()
    expect(screen.getByText('2,150')).toBeInTheDocument()
    expect(screen.getByText('180g')).toBeInTheDocument()
    expect(screen.getByText('260g')).toBeInTheDocument()
    expect(screen.getByText('+150 OVER')).toBeInTheDocument()
    expect(screen.getByText('120% · HIT')).toBeInTheDocument()
    expect(screen.getByText('118% · HIT')).toBeInTheDocument()
    expect(screen.getByText('Protein hit · +150 cal over')).toHaveClass('text-[#FF9800]')
    expect(screen.getAllByRole('button', { name: 'Clear' }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('button', { name: 'Save' }).length).toBeGreaterThan(0)
  })

  it('RemainingMacroCoach shows Targets hit complete state', () => {
    render(
      <RemainingMacroCoach
        foods={sampleFoods}
        targets={{ calories: 2000, protein: 150, carbs: 220 }}
        totals={{ calories: 1990, protein: 155, carbs: 215 }}
        onAddFood={vi.fn()}
      />
    )

    expect(screen.getByText(/Targets hit — ready to Save Day/i)).toBeInTheDocument()
  })

  it('WeeklyPaceStrip toggles guidance text and useDashboardPrefsStore updates KPI display prefs', async () => {
    const user = userEvent.setup()
    render(
      <WeeklyPaceStrip
        weekly={{
          loggedDays: 6,
          remainingDays: 1,
          totalCalories: 10268,
          dailyTarget: 2344,
          loggedBudget: 14064,
          weeklyTarget: 16408,
          avgCalories: 1711,
          balance: -3796,
          avgDailyDelta: -633,
          pctOfBudget: 73,
          status: 'under',
          verdictLabel: 'Under target',
          adjustmentPerRemainingDay: null,
          guidance: 'No need to cram it in — aim near your usual 2,344 cal/day and reset next week.'
        }}
      />
    )

    const toggle = screen.getByRole('button', { name: /7D Pace/i })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByText(/No need to cram it in/i).closest('[aria-hidden]')).toHaveAttribute(
      'aria-hidden',
      'true'
    )

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(/No need to cram it in/i).closest('[aria-hidden]')).toHaveAttribute(
      'aria-hidden',
      'false'
    )

    expect(useDashboardPrefsStore.getState().kpiDensity).toBe('compact')
    expect(useDashboardPrefsStore.getState().kpiMeter).toBe('blocks')
    useDashboardPrefsStore.getState().setKpiDensity('large')
    useDashboardPrefsStore.getState().setKpiMeter('bar')
    expect(useDashboardPrefsStore.getState().kpiDensity).toBe('large')
    expect(useDashboardPrefsStore.getState().kpiMeter).toBe('bar')
    useDashboardPrefsStore.getState().setKpiDensity('compact')
    useDashboardPrefsStore.getState().setKpiMeter('blocks')
  })

  it('DashboardMomentumStrip shows 🔥 streak pill only when >= 2 consecutive days hit', () => {
    const { rerender } = render(
      <DashboardMomentumStrip
        summaries={[sampleSummaries[0]]}
        proteinTarget={150}
        referenceDate={REF_DATE}
      />
    )
    expect(screen.queryByRole('link', { name: /Protein streak/i })).not.toBeInTheDocument()

    rerender(
      <DashboardMomentumStrip
        summaries={sampleSummaries}
        proteinTarget={150}
        referenceDate={REF_DATE}
      />
    )
    const streakLink = screen.getByRole('link', { name: 'Protein streak: 2 days' })
    expect(streakLink).toHaveAttribute('href', '/trends')
    expect(screen.getByRole('link', { name: 'History' })).toHaveAttribute('href', '/history')
    expect(screen.getByRole('link', { name: 'Trends' })).toHaveAttribute('href', '/trends')
  })

  it('FoodHistoryCards filters by Goal Hit / Under Target, searches by food name, and switches to List view', async () => {
    const user = userEvent.setup()

    render(
      <FoodHistoryCards
        summaries={sampleSummaries}
        onDeleteSummary={vi.fn()}
        isLoading={false}
      />
    )

    expect(screen.getByRole('heading', { name: 'Food History' })).toBeInTheDocument()
    expect(screen.getByText('4 LOGGED')).toBeInTheDocument()

    // Filter Goal Hit (s1, s2 = 2 cards)
    await user.click(screen.getByRole('button', { name: 'Goal Hit' }))
    expect(screen.getAllByRole('button', { name: 'Delete' })).toHaveLength(2)

    // Switch to List view and search for Protein Shake (only s2)
    await user.click(screen.getByRole('button', { name: 'List' }))
    expect(screen.getByRole('columnheader', { name: 'Items' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'All' }))
    await user.type(screen.getByLabelText('Search food history'), 'Protein Shake')
    const rows = screen.getAllByRole('row')
    expect(rows).toHaveLength(2) // header + 1 matching row
    expect(within(rows[1]).getByText('152g')).toBeInTheDocument()
  })

  it('FoodHistoryCards opens SummaryModal with Log day again action', async () => {
    const user = userEvent.setup()
    const onLogDayAgain = vi.fn().mockReturnValue(true)

    render(
      <FoodHistoryCards
        summaries={sampleSummaries}
        onDeleteSummary={vi.fn()}
        onLogDayAgain={onLogDayAgain}
        isLoading={false}
      />
    )

    // Open the first summary card
    await user.click(screen.getByText('160g'))
    const dialog = await screen.findByRole('dialog')
    const logAgainBtn = within(dialog).getByRole('button', { name: 'Log day again' })
    await user.click(logAgainBtn)

    expect(onLogDayAgain).toHaveBeenCalledTimes(1)
    expect(onLogDayAgain).toHaveBeenCalledWith(sampleSummaries[0])
  })

  it('renders AdherenceHeatmapCard, WeeklyComparisonCard, and TopFoodsBreakdownCard interactively', async () => {
    const user = userEvent.setup()

    render(
      <div>
        <AdherenceHeatmapCard
          summaries={sampleSummaries}
          proteinTarget={150}
          referenceDate={REF_DATE}
        />
        <WeeklyComparisonCard
          summaries={sampleSummaries}
          proteinTarget={150}
          referenceDate={REF_DATE}
        />
        <TopFoodsBreakdownCard summaries={sampleSummaries} rangeLabel="Last 7 days" />
      </div>
    )

    expect(screen.getByText('Protein Consistency (28d)')).toBeInTheDocument()
    expect(screen.getByText('2/28 days hit · 4 logged')).toBeInTheDocument()
    expect(screen.getByText('Best 2d')).toBeInTheDocument()

    expect(screen.getByText('This Week vs Prior Week')).toBeInTheDocument()
    expect(screen.getByText('3d logged vs 1d prior')).toBeInTheDocument()

    expect(screen.getByText('Top Foods & Protein Sources')).toBeInTheDocument()
    expect(screen.getByText('Chicken Breast')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Most Logged' }))
    expect(screen.getByText('White Rice')).toBeInTheDocument()
  })

  it('renders ConsistencyMatrixCard and MacroEqualizerCard with real summaries', () => {
    render(
      <div>
        <ConsistencyMatrixCard
          summaries={sampleSummaries}
          proteinTarget={150}
          referenceDate={REF_DATE}
        />
        <MacroEqualizerCard
          summaries={sampleSummaries}
          targets={{ calories: 2000, protein: 150 }}
          referenceDate={REF_DATE}
        />
      </div>
    )

    expect(screen.getByText('CONSISTENCY STREAK')).toBeInTheDocument()
    expect(screen.getByText('LAST 88 DAYS')).toBeInTheDocument()
    expect(screen.getByText('2D STREAK')).toBeInTheDocument()
    expect(screen.getByText('50% HIT RATE')).toBeInTheDocument()

    expect(screen.getByText('7-DAY MACRO CADENCE')).toBeInTheDocument()
    expect(screen.getByText('2/7 HIT')).toBeInTheDocument()
    expect(screen.getByText('3/7 days logged')).toBeInTheDocument()
  })

  it('renders WeeklyCalorieBalanceCard with pace verdict and navigates to prior week', async () => {
    const user = userEvent.setup()

    render(
      <WeeklyCalorieBalanceCard
        summaries={sampleSummaries}
        calorieTarget={2000}
        referenceDate={REF_DATE}
      />
    )

    // Current week: s1 (2050) + s2 (1980) + s3 (1800) = 5,830 vs 6,000 pace (-170, on track)
    expect(screen.getByText('7-Day Calorie Balance')).toBeInTheDocument()
    expect(screen.getByText('On track')).toBeInTheDocument()
    expect(screen.getByText('5,830 cal')).toBeInTheDocument()
    expect(screen.getByText('of 6,000 cal pace')).toBeInTheDocument()
    expect(screen.getByText('-170 cal')).toBeInTheDocument()

    // Navigate to prior week: s4 (1900 vs 2000 pace, -100, -5% = on track)
    await user.click(screen.getByRole('button', { name: 'Previous week calorie balance' }))
    expect(screen.getAllByText('1,900 cal')).toHaveLength(2)
    expect(screen.getByText('of 2,000 cal pace')).toBeInTheDocument()
    expect(screen.getByText('-100 cal')).toBeInTheDocument()
  })

  it('toggles ProteinChart between Line and Equalizer views', async () => {
    const user = userEvent.setup()

    render(<ProteinChart data={sampleSummaries} range="7d" />)

    expect(screen.getByRole('button', { name: 'Line' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Equalizer' })).toHaveAttribute(
      'aria-pressed',
      'false'
    )
    expect(screen.getByText('Protein Trend')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Equalizer' }))
    expect(screen.getByRole('button', { name: 'Equalizer' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    expect(screen.getByText('7-Day Macro Cadence')).toBeInTheDocument()
  })
})
