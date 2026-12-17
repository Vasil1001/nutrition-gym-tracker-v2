import crypto from 'node:crypto'
import { format } from 'date-fns'
import { expect, test, type Page } from '@playwright/test'

async function registerFreshUser(page: Page) {
  const email = `logger-${crypto.randomUUID().slice(0, 8)}@example.com`
  await page.goto('/register')
  await page.getByLabel('Email address').fill(email)
  await page.getByLabel('Password', { exact: true }).fill('password123')
  await page.getByLabel('Confirm password', { exact: true }).fill('password123')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { name: 'Chicken Breast' })).toBeVisible()
}

test.describe('Food Logging, Search/Sort, Custom Foods & Same-Day History Merge', () => {
  test('logs foods, persists across reload, creates & deletes custom foods, and merges same-day summaries', async ({
    page
  }) => {
    await registerFreshUser(page)

    // 1. Select Chicken Breast x2 and White Rice x1
    await page.getByRole('heading', { name: 'Chicken Breast' }).click()
    await page.getByRole('heading', { name: 'Chicken Breast' }).click()
    await page.getByRole('heading', { name: 'White Rice' }).click()

    await expect(page.getByRole('button', { name: "Save Today's Food" })).toBeVisible()
    await expect(page.getByText('459cal')).toBeVisible()

    // 2. Reload page -> Zustand persisted foodCounts restores active selection
    await page.reload()
    await expect(page.getByRole('button', { name: "Save Today's Food" })).toBeVisible()
    await expect(page.getByText('459cal')).toBeVisible()

    // 3. Sort (Low Carb), Search, and List/Gallery view toggle
    await page.getByRole('button', { name: /Sort/i }).click()
    await page.getByRole('menuitem', { name: /Low Carb/i }).click()
    await expect(page.getByRole('button', { name: /Low Carb/i })).toBeVisible()

    await page.getByRole('button', { name: 'List' }).click()
    await expect(page.getByRole('columnheader', { name: 'Serving' })).toBeVisible()
    await page.getByRole('button', { name: 'Gallery' }).click()

    const searchInput = page.getByPlaceholder('Search for food...')
    await searchInput.fill('Salmon')
    await expect(page.getByRole('heading', { name: 'Salmon' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'White Rice' })).toBeHidden()
    await searchInput.fill('')

    // 4. Add a custom food and delete it
    await page.getByRole('button', { name: 'Add Food' }).click()
    const addDialog = page.getByRole('dialog')
    await addDialog.getByLabel('Food Name').fill('Skyr')
    await addDialog.getByLabel('Serving Size').fill('150g')
    await addDialog.getByLabel(/Protein/i).fill('18')
    await addDialog.getByLabel(/Calories/i).fill('95')
    await addDialog.getByLabel(/Carbs/i).fill('6')
    await addDialog.getByRole('button', { name: 'Add Food' }).click()

    await expect(page.getByRole('heading', { name: 'Skyr' })).toBeVisible()
    await page.getByRole('heading', { name: 'Skyr' }).hover()
    await page.getByRole('button', { name: 'Delete Skyr' }).click()
    const deleteDialog = page.getByRole('dialog')
    await deleteDialog.getByRole('button', { name: 'Delete' }).click()
    await expect(page.getByRole('heading', { name: 'Skyr' })).toBeHidden()

    // 5. Save Today's Food -> clears selection and adds today's card to Food History
    await page.getByRole('button', { name: "Save Today's Food" }).click()
    await expect(page.getByText('No foods selected')).toBeVisible()

    const todayLabel = format(new Date(), 'MMM dd, yyyy')

    const todayCard = page.getByText(todayLabel).first()
    await expect(todayCard).toBeVisible()

    // 6. Log Banana x1 and save again on the same day -> merges into today's single summary card
    await page.getByRole('heading', { name: 'Banana' }).click()
    await page.getByRole('button', { name: "Save Today's Food" }).click()
    await expect(page.getByText('No foods selected')).toBeVisible()

    // Still exactly 1 history card for today; opening it shows all 3 merged foods
    await expect(page.getByText(todayLabel)).toHaveCount(1)
    await todayCard.click()

    const summaryDialog = page.getByRole('dialog')
    await expect(summaryDialog.getByText('Chicken Breast')).toBeVisible()
    await expect(summaryDialog.getByText('White Rice')).toBeVisible()
    await expect(summaryDialog.getByText('Banana')).toBeVisible()
  })

  test('supports mobile 375px viewport food logging, saving, and navigation sheet', async ({
    page
  }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await registerFreshUser(page)

    await page.getByRole('heading', { name: 'Chicken Breast' }).click()
    await expect(page.getByText('165').first()).toBeVisible()

    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(page.getByText('No foods selected')).toBeVisible()

    await page.getByRole('button', { name: 'Open menu' }).click()
    await expect(page.getByRole('button', { name: /Macro & BMI Goals/i })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible()
  })
})
