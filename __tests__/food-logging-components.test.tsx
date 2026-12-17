import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { defaultFoods } from '@/lib/foods'
import type { Food, FoodSummary } from '@/lib/types'
import { useTargetsModalStore } from '@/store/useTargetsModalStore'
import { makeMockSession } from './helpers/query-wrapper'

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
import { DashboardMomentumStrip } from '@/app/components/dashboard/dashboard-momentum-strip'
import { TargetsOnboardingBanner } from '@/app/components/dashboard/targets-onboarding-banner'

const sampleFoods: Food[] = [
  { id: 1, name: 'Chicken Breast', serving_size: '100g', protein: 31, calories: 165, carbs: 0 },
  { id: 2, name: 'White Rice', serving_size: '100g', protein: 2.66, calories: 129, carbs: 27.9 },
  { id: 3, name: 'Broccoli', serving_size: '85g', protein: 2.5, calories: 31, carbs: 6 }
]

describe('FoodList, AddFoodModal, DashboardMomentumStrip & TargetsOnboardingBanner', () => {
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

    render(
      <FoodList
        foods={sampleFoods}
        foodCounts={{ 'Chicken Breast': 1 }}
        onAdd={onAdd}
        onRemove={onRemove}
        onAddFood={onAddFood}
        onAddDefaultFoods={onAddDefaultFoods}
        onDeleteFood={onDeleteFood}
        isLoading={false}
      />
    )

    // Missing defaults button shows exact count (19 - 3 = 16)
    const defaultsBtn = screen.getByRole('button', { name: '+16 Defaults' })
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

    // Toggle List table view & back
    await user.click(screen.getByRole('button', { name: 'List' }))
    expect(screen.getByRole('columnheader', { name: 'Food' })).toBeInTheDocument()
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

    render(<AddFoodModal onAddFood={onAddFood} />)

    await user.click(screen.getByRole('button', { name: 'Add Food' }))
    const dialog = await screen.findByRole('dialog')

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

  it('TargetsOnboardingBanner opens targets modal and persists dismissal in localStorage', async () => {
    const user = userEvent.setup()

    render(<TargetsOnboardingBanner userId="user-new-1" visible={true} />)

    expect(screen.getByText('Personalize your daily macro targets')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Set Targets' }))
    expect(useTargetsModalStore.getState().isOpen).toBe(true)

    await user.click(screen.getByRole('button', { name: 'Dismiss targets onboarding prompt' }))
    expect(screen.queryByText('Personalize your daily macro targets')).not.toBeInTheDocument()
    expect(localStorage.getItem('targets_prompt_dismissed_user-new-1')).toBe('true')
  })
})

