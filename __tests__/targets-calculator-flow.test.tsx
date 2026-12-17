import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BMITargetsManager from '@/app/components/right-panel/bmi-graphic/bmi-targets-manager'
import { useTargetsModalStore } from '@/store/useTargetsModalStore'
import type { SavedTargets } from '@/lib/types'

const emptyTargets: SavedTargets = {
  calories: { target: 2000, current: 0 },
  protein: { target: 150, current: 0 },
  carbs: { target: 250, current: 0 }
}

describe('BMITargetsManager + TargetsModal + TargetsResults flow', () => {
  beforeEach(() => {
    useTargetsModalStore.setState({ isOpen: false })
  })

  it('opens TargetsModal, validates invalid age, calculates Metric targets, supports Start Over, guards unsaved discard, and saves rounded SavedTargets', async () => {
    const user = userEvent.setup()
    const onSaveTargets = vi.fn()

    render(<BMITargetsManager savedTargets={emptyTargets} onSaveTargets={onSaveTargets} />)

    await user.click(screen.getByRole('button', { name: 'Set Targets' }))
    expect(await screen.findByText('Calculate Daily Targets')).toBeInTheDocument()

    await user.type(screen.getByLabelText(/Weight \(kg\)/i), '80')
    await user.type(screen.getByLabelText(/Height \(cm\)/i), '180')
    await user.click(screen.getByRole('button', { name: 'Calculate Your Targets' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Please select your sex, activity level, goal, and enter valid measurements.'
    )

    await user.click(screen.getByText('Male'))
    await user.type(screen.getByLabelText(/Age/i), '10')
    await user.click(screen.getByText('Moderately Active'))
    await user.click(screen.getByText('Build Muscle'))
    const form = screen.getByRole('button', { name: 'Calculate Your Targets' }).closest('form')!
    fireEvent.submit(form)

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Please enter a valid age between 13 and 100, or leave it blank.'
    )

    // Fix age to 28 and submit
    const ageInput = screen.getByLabelText(/Age/i)
    await user.clear(ageInput)
    await user.type(ageInput, '28')
    await user.click(screen.getByRole('button', { name: 'Calculate Your Targets' }))

    expect(await screen.findByText('Your Calculated Targets')).toBeInTheDocument()
    expect(screen.getByText('+250 kcal/day')).toBeInTheDocument()
    expect(screen.getByText('24.7 · Normal weight')).toBeInTheDocument()
    expect(screen.getByText('Daily Carbs')).toBeInTheDocument()

    // Start Over returns to TargetsModal with measurements preserved
    await user.click(screen.getByRole('button', { name: 'Start Over' }))
    expect(await screen.findByText('Calculate Daily Targets')).toBeInTheDocument()
    expect((screen.getByLabelText(/Weight \(kg\)/i) as HTMLInputElement).value).toBe('80')
    expect((screen.getByLabelText(/Height \(cm\)/i) as HTMLInputElement).value).toBe('180')

    // Re-submit to return to TargetsResults
    await user.click(screen.getByRole('button', { name: 'Calculate Your Targets' }))
    expect(await screen.findByText('Your Calculated Targets')).toBeInTheDocument()

    // Escape triggers unsaved discard guard, Keep Reviewing keeps dialog open
    await user.keyboard('{Escape}')
    expect(await screen.findByText('Discard unsaved targets?')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Keep Reviewing' }))
    await waitFor(() => {
      expect(screen.queryByText('Discard unsaved targets?')).not.toBeInTheDocument()
    })

    // Save Targets persists rounded metrics and hex BMI color
    await user.click(screen.getByRole('button', { name: 'Save Targets' }))
    expect(onSaveTargets).toHaveBeenCalledTimes(1)
    const savedArg = onSaveTargets.mock.calls[0][0] as SavedTargets
    expect(savedArg.weightKg).toBe(80)
    expect(savedArg.heightCm).toBe(180)
    expect(savedArg.bmiStatus?.color).toMatch(/^#[0-9a-f]{6}$/i)
    expect(savedArg.calories.target).toBeGreaterThan(2500)
    expect(savedArg.protein.target).toBeGreaterThan(140)
    expect(savedArg.carbs.target).toBeGreaterThan(200)
  })

  it('supports Imperial unit calculations and shows Edit button when BMI is already saved', async () => {
    const user = userEvent.setup()
    const onSaveTargets = vi.fn()
    const existingTargets: SavedTargets = {
      ...emptyTargets,
      bmi: 23.1,
      heightCm: 178,
      weightKg: 75
    }

    render(<BMITargetsManager savedTargets={existingTargets} onSaveTargets={onSaveTargets} />)

    await user.click(screen.getByRole('button', { name: 'Edit' }))
    expect(await screen.findByText('Calculate Daily Targets')).toBeInTheDocument()

    await user.click(screen.getByText('Imperial (lbs & in)'))
    const weightInput = screen.getByLabelText(/Weight \(lbs\)/i)
    const heightInput = screen.getByLabelText(/Height \(in\)/i)
    await user.clear(weightInput)
    await user.type(weightInput, '165')
    await user.clear(heightInput)
    await user.type(heightInput, '70')

    await user.click(screen.getByText('Male'))
    await user.click(screen.getByText('Moderately Active'))
    await user.click(screen.getByText('Build Muscle'))
    await user.click(screen.getByRole('button', { name: 'Calculate Your Targets' }))

    expect(await screen.findByText('Your Calculated Targets')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Save Targets' }))

    expect(onSaveTargets).toHaveBeenCalledTimes(1)
    const savedArg = onSaveTargets.mock.calls[0][0] as SavedTargets
    expect(savedArg.weightKg).toBe(75)
    expect(savedArg.heightCm).toBe(178)
    expect(savedArg.bmi).toBeCloseTo(23.7, 1)
  })
})
