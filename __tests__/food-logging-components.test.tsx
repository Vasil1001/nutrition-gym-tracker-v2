import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { format, subDays } from 'date-fns'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { defaultFoods } from '@/lib/foods'
import type { Food, FoodSummary } from '@/lib/types'
import { useTargetsModalStore } from '@/store/useTargetsModalStore'
import { createQueryWrapper, makeMockSession } from './helpers/query-wrapper'

const { toastMock } = vi.hoisted(() => ({
  toastMock: Object.assign(vi.fn(), {
    success: vi.fn(),
    error: vi.fn()
  })
}))

vi.mock('react-hot-toast', () => ({
  toast: toastMock,
  default: toastMock
}))

vi.mock('@/app/context/AuthContext', () => ({
  useAuth: () => ({
    session: makeMockSession('user-ui-1'),
    user: makeMockSession('user-ui-1').user,
    loading: false
  })
}))

import FoodList from '@/app/components/left-panel/food-list'
import { AddFoodModal } from '@/app/components/left-panel/add-food-modal'
import { FoodDetailSheet } from '@/app/components/left-panel/food-detail-sheet'
import { MealList } from '@/app/components/left-panel/meal-list'
import SelectedFoodList from '@/app/components/right-panel/selected-food-list'
import { DashboardMomentumStrip } from '@/app/components/dashboard/dashboard-momentum-strip'

const sampleFoods: Food[] = [
  { id: 1, name: 'Chicken Breast', serving_size: '100g', protein: 31, calories: 165, carbs: 0 },
  { id: 2, name: 'White Rice', serving_size: '100g', protein: 2.66, calories: 129, carbs: 27.9 },
  { id: 3, name: 'Broccoli', serving_size: '85g', protein: 2.5, calories: 31, carbs: 6 }
]

describe('FoodList, AddFoodModal, DashboardMomentumStrip', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    useTargetsModalStore.setState({ isOpen: false })
  })

  it('FoodList filters by search, sorts by macro, toggles Gallery/List views, adds missing defaults, and triggers add/delete callbacks', async () => {
    const user = userEvent.setup()
    const onAdd = vi.fn()
    const onRemove = vi.fn()
    const onAddFood = vi.fn()
    const onAddDefaultFoods = vi.fn()
    const onDeleteFood = vi.fn()

    const onOpenFoodDetail = vi.fn()

    render(
      <FoodList
        foods={sampleFoods}
        foodCounts={{ '1': 1 }}
        onAdd={onAdd}
        onRemove={onRemove}
        onAddFood={onAddFood}
        onAddDefaultFoods={onAddDefaultFoods}
        onDeleteFood={onDeleteFood}
        onOpenFoodDetail={onOpenFoodDetail}
        meals={[
          {
            id: 'meal-1',
            user_id: 'user-ui-1',
            name: 'Lunch Bowl',
            items: [{ food_id: 1, name: 'Chicken Breast', count: 1.5, protein: 46.5, calories: 247.5, carbs: 0 }],
            totalProtein: 46.5,
            totalCalories: 247.5,
            totalCarbs: 0
          }
        ]}
        onLogMeal={vi.fn()}
        isLoading={false}
      />
    )

    // Missing defaults button shows exact count (21 - 3 = 18)
    const defaultsBtn = screen.getByRole('button', { name: `+${defaultFoods.length - 3} Defaults` })
    await user.click(defaultsBtn)
    expect(onAddDefaultFoods).toHaveBeenCalledTimes(1)
    expect(onAddDefaultFoods.mock.calls[0][0]).toHaveLength(defaultFoods.length - 3)

    // Sort by Low Cal -> Broccoli (31) should appear first
    await user.click(screen.getByRole('button', { name: /Sort/i }))
    await user.click(await screen.findByText('Low Cal'))
    const headingsAfterLowCal = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
    expect(headingsAfterLowCal).toEqual(['Broccoli', 'White Rice', 'Chicken Breast'])

    // Click card to add food
    await user.click(screen.getByText('Broccoli'))
    expect(onAdd).toHaveBeenCalledWith(sampleFoods[2])

    // Delete unselected food via confirmation modal
    await user.click(screen.getByRole('button', { name: 'Delete White Rice' }))
    const deleteDialog = await screen.findByRole('dialog')
    expect(within(deleteDialog).getByText(/Are you sure you want to delete White Rice/i)).toBeInTheDocument()
    await user.click(within(deleteDialog).getByRole('button', { name: 'Delete' }))
    expect(onDeleteFood).toHaveBeenCalledWith(sampleFoods[1])

    // Click serving-size button on FoodCard to open portion picker directly
    await user.click(screen.getByRole('button', { name: 'Choose portion size for Broccoli' }))
    expect(onOpenFoodDetail).toHaveBeenCalledWith(sampleFoods[2])

    // Toggle List table view, sort by clicking Protein header directly, then toggle back
    await user.click(screen.getByRole('button', { name: 'List' }))
    expect(screen.getByRole('columnheader', { name: 'Food' })).toBeInTheDocument()
    const proteinHeader = screen.getByRole('columnheader', { name: /Protein/i })
    await user.click(within(proteinHeader).getByRole('button'))
    expect(proteinHeader).toHaveAttribute('aria-sort', 'descending')
    await user.click(within(proteinHeader).getByRole('button'))
    expect(proteinHeader).toHaveAttribute('aria-sort', 'ascending')
    await user.click(screen.getByRole('button', { name: 'Gallery' }))
    expect(screen.queryByRole('columnheader', { name: 'Food' })).not.toBeInTheDocument()

    // Search filtering + empty search state
    const searchInput = screen.getByPlaceholderText('Search for food...')
    await user.type(searchInput, 'rice')
    expect(screen.getByText('White Rice')).toBeInTheDocument()
    expect(screen.queryByText('Broccoli')).not.toBeInTheDocument()

    await user.clear(searchInput)
    await user.type(searchInput, 'nonexistent-food-xyz')
    expect(screen.getByText('No matching foods found')).toBeInTheDocument()

    // Switch to Meals tab
    await user.clear(searchInput)
    await user.click(screen.getByRole('tab', { name: /Meals \(1\)/i }))
    expect(screen.getByText('Lunch Bowl')).toBeInTheDocument()
  })

  it('FoodDetailSheet allows selecting fractional portions, syncing exact grams, and editing a food', async () => {
    const user = userEvent.setup()
    const onSetCount = vi.fn()
    const onUpdateFood = vi.fn().mockResolvedValue({
      ...sampleFoods[0],
      name: 'Grilled Chicken',
      serving_size: '1 large fillet (150g)'
    })
    const onOpenChange = vi.fn()

    render(
      <FoodDetailSheet
        food={sampleFoods[0]}
        currentCount={0}
        open={true}
        onOpenChange={onOpenChange}
        onSetCount={onSetCount}
        onUpdateFood={onUpdateFood}
        onDeleteFood={vi.fn()}
      />
    )

    // Visual portion cue appears
    expect(screen.getByText(/palm of your hand/i)).toBeInTheDocument()

    // Click 1.5x preset -> live preview updates and Log 1.5x logs fractional count
    await user.click(screen.getByRole('button', { name: /1\.5x/i }))
    expect(screen.getByText('46.5g')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Log 1.5x' }))
    expect(onSetCount).toHaveBeenCalledWith(sampleFoods[0], 1.5)

    // Switch to Edit Food tab and save changes
    await user.click(screen.getByRole('tab', { name: 'Edit Food' }))
    const nameInput = screen.getByLabelText('Food Name')
    await user.clear(nameInput)
    await user.type(nameInput, 'Grilled Chicken')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))

    await waitFor(() => {
      expect(onUpdateFood).toHaveBeenCalledWith({
        id: 1,
        name: 'Grilled Chicken',
        serving_size: '100g',
        protein: 31,
        calories: 165,
        carbs: 0
      })
    })
  })

  it('AddFoodModal submits trimmed food values, closes on success, and shows alert on failure', async () => {
    const user = userEvent.setup()
    const onAddFood = vi
      .fn()
      .mockRejectedValueOnce(new Error('Duplicate food error'))
      .mockResolvedValueOnce({
        id: 50,
        name: 'Skyr',
        serving_size: '150g',
        protein: 18,
        calories: 95,
        carbs: 6
      })

    const { Wrapper } = createQueryWrapper()
    render(<AddFoodModal onAddFood={onAddFood} />, { wrapper: Wrapper })

    await user.click(screen.getByRole('button', { name: 'Add Food' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('tab', { name: 'Custom' }))

    await user.type(within(dialog).getByLabelText('Food Name'), '  Skyr  ')
    await user.type(within(dialog).getByLabelText('Serving Size'), ' 150g ')
    await user.type(within(dialog).getByLabelText(/Protein/i), '18')
    await user.type(within(dialog).getByLabelText(/Calories/i), '95')
    await user.type(within(dialog).getByLabelText(/Carbs/i), '6')

    // First submit rejects and shows error alert
    await user.click(within(dialog).getByRole('button', { name: 'Add Food' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Duplicate food error')

    // Second submit succeeds and closes modal
    await user.click(within(dialog).getByRole('button', { name: 'Add Food' }))
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
    expect(onAddFood).toHaveBeenLastCalledWith({
      name: 'Skyr',
      serving_size: '150g',
      protein: 18,
      calories: 95,
      carbs: 6
    })
  })

  it('DashboardMomentumStrip computes average protein, vs prev delta, and days hit', () => {
    const { container, rerender } = render(
      <DashboardMomentumStrip summaries={[]} proteinTarget={150} isLoading={false} />
    )
    expect(container).toBeEmptyDOMElement()

    const summaries: FoodSummary[] = [
      {
        id: '1',
        user_id: 'u1',
        date: '2026-12-10T12:00:00Z',
        totalProtein: 120,
        totalCalories: 1900,
        totalCarbs: 200,
        foods: []
      },
      {
        id: '2',
        user_id: 'u1',
        date: '2026-12-11T12:00:00Z',
        totalProtein: 180,
        totalCalories: 2300,
        totalCarbs: 240,
        foods: []
      }
    ]

    rerender(<DashboardMomentumStrip summaries={summaries} proteinTarget={150} isLoading={false} />)
    expect(screen.getByText('2d avg')).toBeInTheDocument()
    expect(screen.getByText('150.0g')).toBeInTheDocument()
    expect(screen.getByText('180.0g')).toBeInTheDocument()
    expect(screen.getByText('vs prev +50%')).toBeInTheDocument()
    expect(screen.getByText(/1\/2/)).toBeInTheDocument()
  })

  it('MealList opens MealPreviewModal from +1 more item, logs meal, and supports New Meal creation with exact unit scaling', async () => {
    const user = userEvent.setup()
    const onLogMeal = vi.fn()
    const onCreateMeal = vi.fn().mockResolvedValue({
      id: 'meal-new',
      user_id: 'user-ui-1',
      name: 'Brand New Meal',
      items: [],
      totalProtein: 2.66,
      totalCalories: 129,
      totalCarbs: 27.9
    })

    const fiveItemFoods: Food[] = [
      ...sampleFoods,
      { id: 4, name: 'Eggs', serving_size: '1 large egg (50g)', protein: 6.3, calories: 72, carbs: 0.36 },
      { id: 5, name: 'Almonds', serving_size: '1 handful (28g)', protein: 6, calories: 164, carbs: 6 }
    ]

    const { rerender } = render(
      <MealList
        meals={[
          {
            id: 'meal-5',
            user_id: 'user-ui-1',
            name: 'Big Five Combo',
            items: fiveItemFoods.map((f) => ({
              food_id: f.id,
              name: f.name,
              serving_size: f.serving_size,
              count: 1,
              protein: f.protein,
              calories: f.calories,
              carbs: f.carbs
            })),
            totalProtein: 48.46,
            totalCalories: 561,
            totalCarbs: 40.26
          }
        ]}
        foods={fiveItemFoods}
        searchTerm=""
        isLoading={false}
        isCreateOpen={false}
        onLogMeal={onLogMeal}
        onCreateMeal={onCreateMeal}
        onUpdateMeal={vi.fn()}
        onDeleteMeal={vi.fn()}
      />
    )

    // Click "+1 more item" -> opens preview modal showing the 5th ingredient (Almonds)
    await user.click(screen.getByRole('button', { name: '+1 more item' }))
    const previewDialog = await screen.findByRole('dialog')
    expect(within(previewDialog).getByText('Almonds')).toBeInTheDocument()
    await user.click(within(previewDialog).getByRole('button', { name: 'Log Meal' }))
    expect(onLogMeal).toHaveBeenCalledTimes(1)

    // Create mode: White Rice 2.66g P -> -0.25 repeated 3x -> +0.25 repeated 3x stays exact 2.66g P
    rerender(
      <MealList
        meals={[]}
        foods={fiveItemFoods}
        searchTerm=""
        isLoading={false}
        isCreateOpen={true}
        onCloseCreate={vi.fn()}
        onLogMeal={onLogMeal}
        onCreateMeal={onCreateMeal}
        onUpdateMeal={vi.fn()}
        onDeleteMeal={vi.fn()}
      />
    )
    const createDialog = await screen.findByRole('dialog')
    await user.type(within(createDialog).getByLabelText('Meal Name'), 'Rice Scale Test')
    await user.click(within(createDialog).getByRole('button', { name: 'White Rice' }))
    const decBtn = within(createDialog).getByRole('button', { name: 'Decrease White Rice' })
    const incBtn = within(createDialog).getByRole('button', { name: 'Increase White Rice' })
    await user.click(decBtn)
    await user.click(decBtn)
    await user.click(decBtn)
    await user.click(incBtn)
    await user.click(incBtn)
    await user.click(incBtn)
    await user.click(within(createDialog).getByRole('button', { name: 'Create Meal' }))

    await waitFor(() => {
      expect(onCreateMeal).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Rice Scale Test',
          totalProtein: 2.66,
          totalCalories: 129,
          totalCarbs: 27.9
        })
      )
    })
  })

  it('SelectedFoodList renders recessed Totals footer without duplicate Protein Goal block and expands modal', async () => {
    const user = userEvent.setup()
    const onOpenFoodDetail = vi.fn()

    render(
      <SelectedFoodList
        selectedFoods={sampleFoods}
        foodCounts={{ '1': 1.5, '2': 1 }}
        onAdd={vi.fn()}
        onRemove={vi.fn()}
        onOpenFoodDetail={onOpenFoodDetail}
        onSaveDay={vi.fn()}
        totals={{ protein: 49.16, calories: 376.5, carbs: 27.9 }}
      />
    )

    expect(screen.getByText('Totals (2)')).toBeInTheDocument()
    expect(screen.getByText('377 cal')).toBeInTheDocument()
    expect(screen.getByText('49g protein')).toBeInTheDocument()
    expect(screen.queryByText('Protein Goal')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Expand selected foods' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText("Today's Selected Foods")).toBeInTheDocument()
    expect(within(dialog).getByText('Chicken Breast')).toBeInTheDocument()
    expect(within(dialog).getByText('White Rice')).toBeInTheDocument()
    expect(within(dialog).getByText('27.9g')).toBeInTheDocument()

    // Clicking the portion badge jumps to FoodDetailSheet
    await user.click(within(dialog).getByRole('button', { name: /150g/i }))
    expect(onOpenFoodDetail).toHaveBeenCalledWith(sampleFoods[0])
  })

  it('FoodList focuses search on / shortcut, clears and blurs on Escape, and ignores / inside open dialogs', async () => {
    const user = userEvent.setup()

    render(
      <FoodList
        foods={sampleFoods}
        foodCounts={{}}
        onAdd={vi.fn()}
        onRemove={vi.fn()}
        onAddFood={vi.fn()}
        onAddDefaultFoods={vi.fn()}
        onDeleteFood={vi.fn()}
        isLoading={false}
      />
    )

    const searchInput = screen.getByPlaceholderText('Search for food...')
    expect(searchInput).not.toHaveFocus()

    await user.keyboard('/')
    expect(searchInput).toHaveFocus()

    await user.keyboard('rice')
    expect(searchInput).toHaveValue('rice')
    expect(screen.getByText('White Rice')).toBeInTheDocument()
    expect(screen.queryByText('Broccoli')).not.toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(searchInput).toHaveValue('')
    expect(searchInput).not.toHaveFocus()
    expect(screen.getByText('Broccoli')).toBeInTheDocument()

    // Open Delete dialog -> pressing / must not steal focus to search input
    await user.click(screen.getByRole('button', { name: 'Delete Broccoli' }))
    await screen.findByRole('dialog')
    await user.keyboard('/')
    expect(searchInput).not.toHaveFocus()
  })

  it('SelectedFoodList renders SaveDayDatePicker with max=today and updates Save Day button for past dates', async () => {
    const user = userEvent.setup()
    const todayKey = format(new Date(), 'yyyy-MM-dd')
    const yesterday = subDays(new Date(), 1)
    const yesterdayKey = format(yesterday, 'yyyy-MM-dd')
    const yesterdayShort = format(yesterday, 'MMM d')

    function Harness() {
      const [saveDate, setSaveDate] = React.useState(todayKey)
      return (
        <SelectedFoodList
          selectedFoods={sampleFoods}
          foodCounts={{ '1': 1 }}
          summaries={[
            {
              id: 'yest-1',
              user_id: 'u1',
              date: yesterday.toISOString(),
              totalCalories: 200,
              totalProtein: 20,
              totalCarbs: 10,
              foods: []
            }
          ]}
          onAdd={vi.fn()}
          onRemove={vi.fn()}
          onSaveDay={vi.fn()}
          saveDate={saveDate}
          onSaveDateChange={setSaveDate}
          totals={{ protein: 31, calories: 165, carbs: 0 }}
        />
      )
    }

    render(<Harness />)

    expect(screen.getByRole('button', { name: 'Save Day' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Choose save date (Today)' }))
    const dateInput = screen.getByLabelText('Pick save date')
    expect(dateInput).toHaveAttribute('max', todayKey)

    await user.click(screen.getByRole('button', { name: /Yesterday/i }))
    expect(screen.getByRole('button', { name: `Save ${yesterdayShort}` })).toBeInTheDocument()
    expect(screen.getByText(`Logging for ${yesterdayShort} · merges`)).toBeInTheDocument()

    // Reset back to Today
    await user.click(screen.getByRole('button', { name: 'Today' }))
    expect(screen.getByRole('button', { name: 'Save Day' })).toBeInTheDocument()
    expect(screen.queryByText(`Logging for ${yesterdayShort} · merges`)).not.toBeInTheDocument()
    expect(yesterdayKey).not.toBe(todayKey)
  })
})

