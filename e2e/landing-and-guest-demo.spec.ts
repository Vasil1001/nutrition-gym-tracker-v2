import { expect, test } from '@playwright/test'

test.describe('Landing Page & 1-Click Guest Demo', () => {
  test('renders unauthenticated landing page and launches pre-seeded guest demo on 1 click', async ({
    page
  }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { name: /Hit your macros,/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /Try Live Demo/i })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Sign In', exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Get started' })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Product preview' })).toBeVisible()

    // Click Try Live Demo -> anonymous Supabase sign-in + auto-seeded foods, targets, and 6-day history
    await page.getByRole('button', { name: /Try Live Demo/i }).click()

    await expect(page.getByText('Guest account demo').first()).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Chicken Breast' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Salmon' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'White Rice' })).toBeVisible()

    // Pre-seeded Daily Goals with expandable BMI bar
    const bmiToggle = page.getByRole('button', { name: /Daily Goals.*BMI 24\.1/i })
    await expect(bmiToggle).toBeVisible()
    await expect(bmiToggle).toHaveAttribute('aria-expanded', 'false')
    await bmiToggle.click()
    await expect(bmiToggle).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByText('24.1 · Normal weight')).toBeVisible()

    // Pre-seeded 6-day Food History + Momentum strip + Nutrition Trends chart
    await expect(page.getByRole('heading', { name: 'Food History' })).toBeVisible()
    await expect(page.getByText('6d avg')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Nutrition Trends' })).toBeVisible()

    // Anonymous guests are allowed to navigate to /register to upgrade their account
    await page.getByRole('link', { name: 'Create account →' }).first().click()
    await expect(page).toHaveURL(/\/register$/)
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible()
  })
})
