import { expect, test } from '@playwright/test'

test.describe('Landing Page & 1-Click Guest Demo', () => {
  test('renders unauthenticated landing page and launches pre-seeded guest demo on 1 click', async ({
    page
  }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { name: /Every gram, locked in\./i })).toBeVisible()
    await expect(page.getByRole('button', { name: /Try Demo Account/i }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: 'Sign in', exact: true }).first()).toBeVisible()
    await expect(page.getByRole('link', { name: /Create account/i }).first()).toBeVisible()
    await expect(page.getByRole('region', { name: 'Product preview' })).toBeVisible()
    await expect(
      page.getByRole('heading', { name: /Ready to lock in today's macros\?/i })
    ).toBeVisible()

    // Click Try Demo Account -> anonymous Supabase sign-in + auto-seeded foods, targets, and 77-day history
    await page.getByRole('button', { name: /Try Demo Account/i }).first().click()

    await expect(page.getByText(/^DEMO( MODE)?$/).first()).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Chicken Breast' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Salmon' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'White Rice' })).toBeVisible()

    // Pre-seeded Today header with expandable BMI bar
    const bmiToggle = page.getByRole('button', { name: /Today \(\d+\).*BMI 24\.1/i })
    await expect(bmiToggle).toBeVisible()
    await expect(bmiToggle).toHaveAttribute('aria-expanded', 'false')
    await bmiToggle.click()
    await expect(bmiToggle).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByText('24.1 · Normal weight')).toBeVisible()

    // Today route stays focused on daily logging with inline navbar HIT stat + 4-block KPI row
    await expect(page.getByText(/\d+\/7 HIT/i)).toBeVisible()
    await expect(page.getByText('01 / CALORIES')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Food History' })).toHaveCount(0)
    await expect(page.getByRole('heading', { name: 'Nutrition Trends' })).toHaveCount(0)

    // Navigate to dedicated /history route via navbar
    const primaryNav = page.getByRole('navigation', { name: 'Primary navigation' })
    await primaryNav.getByRole('link', { name: 'History' }).click()
    await expect(page).toHaveURL(/\/history$/)
    await expect(page.getByRole('heading', { name: 'Food History' })).toBeVisible()
    await expect(page.getByText(/77 logged/i)).toBeVisible()

    // Navigate to dedicated /trends route via navbar (now hosts the 7d avg protein pill!)
    await primaryNav.getByRole('link', { name: 'Trends' }).click()
    await expect(page).toHaveURL(/\/trends$/)
    await expect(page.getByRole('heading', { name: 'Nutrition Trends' })).toBeVisible()
    await expect(page.getByRole('heading', { name: '7-Day Calorie Balance' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Protein Trend' })).toBeVisible()
    await expect(page.getByText('Protein Consistency (28d)')).toBeVisible()
    await expect(page.getByText('Top Foods & Protein Sources')).toBeVisible()

    // Anonymous guests are allowed to navigate to /register to upgrade their account
    await page.getByRole('link', { name: /Create account/i }).first().click()
    await expect(page).toHaveURL(/\/register$/)
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible()
  })
})
