import crypto from 'node:crypto'
import { expect, test } from '@playwright/test'

test.describe('Targets Calculator, Portion Visuals & Nutrition Trends Chart', () => {
  test('calculates and saves personalized Mifflin-St Jeor targets with unsaved discard guard and reload persistence', async ({
    page
  }) => {
    const email = `targets-${crypto.randomUUID().slice(0, 8)}@example.com`
    await page.goto('/register')
    await page.getByLabel('Email address').fill(email)
    await page.getByLabel('Password', { exact: true }).fill('password123')
    await page.getByLabel('Confirm password', { exact: true }).fill('password123')
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page).toHaveURL(/\/$/)

    // Calculator auto-opens on first visit for newly registered users without targets
    const calcDialog = page.getByRole('dialog', { name: 'Set macro targets' })
    await expect(calcDialog).toBeVisible()

    await calcDialog.getByText('Male', { exact: true }).click()
    await calcDialog.getByLabel(/Weight \(kg\)/i).fill('80')
    await calcDialog.getByLabel(/Height \(cm\)/i).fill('182')
    await calcDialog.getByLabel(/Age/i).fill('28')
    await calcDialog.getByText('Moderately Active').click()
    await calcDialog.getByText('Build Muscle').click()
    await calcDialog.getByRole('button', { name: 'Calculate targets' }).click()

    await expect(page.getByText('Your Calculated Targets')).toBeVisible()
    await expect(page.getByText('24.2 · Normal weight')).toBeVisible()

    // Pressing Escape triggers unsaved discard guard; Keep Reviewing preserves results
    await page.keyboard.press('Escape')
    await expect(page.getByText('Discard unsaved targets?')).toBeVisible()
    await page.getByRole('button', { name: 'Keep Reviewing' }).click()
    await expect(page.getByText('Your Calculated Targets')).toBeVisible()

    await page.getByRole('button', { name: 'Save Targets' }).click()
    await expect(page.getByRole('button', { name: /Today \(\d+\).*BMI 24\.2/i })).toBeVisible()

    // Reload page -> saved targets and BMI persist from Supabase
    await page.reload()
    await expect(page.getByRole('button', { name: /Today \(\d+\).*BMI 24\.2/i })).toBeVisible()

    // Open Everyday Portion Visuals modal from explicit Guide button and switch tabs
    await page.getByRole('button', { name: 'Guide', exact: true }).click()
    const guideDialog = page.getByRole('dialog')
    await expect(guideDialog.getByText('Everyday Portion Visuals')).toBeVisible()
    await guideDialog.getByRole('tab', { name: /Carbs/i }).click()
    await expect(guideDialog.getByRole('tab', { name: /Carbs/i })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    await guideDialog.getByRole('tab', { name: /Calories/i }).click()
    await expect(guideDialog.getByRole('tab', { name: /Calories/i })).toHaveAttribute(
      'aria-selected',
      'true'
    )
  })

  test('switches Nutrition Trends chart metrics and ranges on pre-seeded guest history', async ({
    page
  }) => {
    await page.goto('/')
    await page.getByRole('button', { name: /Try Demo Account/i }).first().click()

    const primaryNav = page.getByRole('navigation', { name: 'Primary navigation' })
    await primaryNav.getByRole('link', { name: 'Trends' }).click()
    await expect(page).toHaveURL(/\/trends$/)

    const rangeGroup = page.getByRole('group', { name: 'Select time range' })
    await expect(rangeGroup.getByRole('button', { name: '7d' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    await rangeGroup.getByRole('button', { name: '30d' }).click()
    await expect(rangeGroup.getByRole('button', { name: '30d' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    await expect(page.getByText(/Last 30 days/i).first()).toBeVisible()

    const metricGroup = page.getByRole('group', { name: 'Select nutrition metric' })
    await expect(metricGroup).toBeVisible()
    await expect(metricGroup.getByRole('button', { name: 'Protein' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )

    await metricGroup.getByRole('button', { name: 'Calories' }).click()
    await expect(metricGroup.getByRole('button', { name: 'Calories' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    await expect(page.getByRole('heading', { name: 'Calories Trend' })).toBeVisible()

    await metricGroup.getByRole('button', { name: 'Carbs' }).click()
    await expect(metricGroup.getByRole('button', { name: 'Carbs' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    await expect(page.getByRole('heading', { name: 'Carbs Trend' })).toBeVisible()
  })
})
