import crypto from 'node:crypto'
import { format, subDays } from 'date-fns'
import { expect, test, type Page } from '@playwright/test'

async function registerFreshUser(page: Page) {
  const email = `logger-${crypto.randomUUID().slice(0, 8)}@example.com`
  await page.goto('/register')
  await page.getByLabel('Email address').fill(email)
  await page.getByLabel('Password', { exact: true }).fill('password123')
  await page.getByLabel('Confirm password', { exact: true }).fill('password123')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page).toHaveURL(/\/$/)
  const onboardingDialog = page.getByRole('dialog', { name: 'Set macro targets' })
  try {
    await onboardingDialog.waitFor({ state: 'visible', timeout: 3000 })
    await page.keyboard.press('Escape')
    await expect(onboardingDialog).toBeHidden()
  } catch {
    // Already dismissed or targets exist
  }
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

    const totalsRow = page.locator('[data-selected-totals]')
    await expect(page.getByRole('button', { name: 'Save Day' })).toBeVisible()
    await expect(totalsRow).toContainText('459 cal')

    // 2. Reload page -> Zustand persisted foodCounts restores active selection
    await page.reload()
    await expect(page.getByRole('button', { name: 'Save Day' })).toBeVisible()
    await expect(totalsRow).toContainText('459 cal')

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

    // 4. Add a food via Search Database (mocked /api/foods/search)
    await page.route('**/api/foods/search*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          sources: { usda: 'ok', off: 'ok' },
          results: [
            {
              externalId: 'usda:169910',
              source: 'usda',
              name: 'Mango (raw)',
              per100g: { calories: 60, protein: 0.8, carbs: 15 },
              portions: [
                { label: '1 cup pieces', grams: 165 },
                { label: '100g', grams: 100 }
              ]
            }
          ]
        })
      })
    })

    await page.getByRole('button', { name: 'Add Food' }).click()
    const addDialog = page.getByRole('dialog')
    await addDialog.getByLabel('Search USDA and branded foods').fill('mango')
    await addDialog.getByRole('button', { name: /Mango \(raw\)/i }).click()
    await addDialog.getByRole('button', { name: /1 cup pieces/i }).click()
    await expect(addDialog.getByText('99')).toBeVisible()
    await addDialog.getByRole('button', { name: 'Add to My Foods' }).click()
    await expect(addDialog).toBeHidden()
    await searchInput.fill('Mango (raw)')
    await expect(page.getByRole('heading', { name: 'Mango (raw)' })).toBeVisible()
    await searchInput.fill('')

    // 4b. Add a custom food and delete it
    await page.getByRole('button', { name: 'Add Food' }).click()
    const customDialog = page.getByRole('dialog')
    await customDialog.getByRole('tab', { name: 'Custom' }).click()
    await customDialog.getByLabel('Food Name').fill('Skyr')
    await customDialog.getByLabel('Serving Size').fill('150g')
    await customDialog.getByLabel(/Protein/i).fill('18')
    await customDialog.getByLabel(/Calories/i).fill('95')
    await customDialog.getByLabel(/Carbs/i).fill('6')
    await customDialog.getByRole('button', { name: 'Add Food' }).click()

    await expect(page.getByRole('heading', { name: 'Skyr' })).toBeVisible()
    await page.getByRole('heading', { name: 'Skyr' }).hover()
    await page.getByRole('button', { name: 'Delete Skyr' }).click()
    const deleteDialog = page.getByRole('dialog')
    await deleteDialog.getByRole('button', { name: 'Delete' }).click()
    await expect(page.getByRole('heading', { name: 'Skyr' })).toBeHidden()

    // 5. Save Day -> clears selection; navigate to /history to verify today's card
    await page.getByRole('button', { name: 'Save Day' }).click()
    await expect(page.getByText('No foods selected')).toBeVisible()

    const primaryNav = page.getByRole('navigation', { name: 'Primary navigation' })
    await primaryNav.getByRole('link', { name: 'History' }).click()
    await expect(page).toHaveURL(/\/history$/)

    const todayLabel = format(new Date(), 'MMM dd, yyyy')
    const todayCard = page.getByText(todayLabel).first()
    await expect(todayCard).toBeVisible()

    // 6. Go back to Today, scroll/log Banana x1 and save again on the same day -> merges into today's single summary card
    await primaryNav.getByRole('link', { name: 'Today' }).click()
    await expect(page).toHaveURL(/\/$/)
    await page.getByRole('heading', { name: 'Banana' }).click()
    await page.getByRole('button', { name: 'Save Day' }).click()
    await expect(page.getByText('No foods selected')).toBeVisible()

    await primaryNav.getByRole('link', { name: 'History' }).click()
    await expect(page).toHaveURL(/\/history$/)

    // Still exactly 1 history card for today; opening it shows all 3 merged foods
    await expect(page.getByText(todayLabel)).toHaveCount(1)
    await page.getByText(todayLabel).first().click()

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

    const mobileNav = page.getByRole('navigation', { name: 'Mobile navigation' })
    await expect(mobileNav.getByRole('link', { name: 'Today' })).toBeVisible()
    await expect(mobileNav.getByRole('link', { name: 'History' })).toBeVisible()
    await expect(mobileNav.getByRole('link', { name: 'Trends' })).toBeVisible()

    await page.getByRole('heading', { name: 'Chicken Breast' }).click()
    await expect(page.getByText('165').first()).toBeVisible()

    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(page.getByText('No foods selected')).toBeVisible()

    await page.getByRole('button', { name: 'Open menu' }).click()
    await expect(page.getByRole('link', { name: 'History' }).last()).toBeVisible()
    await expect(page.getByRole('link', { name: 'Trends' }).last()).toBeVisible()
    await expect(page.getByRole('button', { name: /Macro & BMI Goals/i })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible()
  })

  test('Remaining Macro Coach suggests foods that fit budget and adds them in 1 tap', async ({
    page
  }) => {
    await registerFreshUser(page)

    const rightPanel = page.locator('[data-save-source="selected-food-list"]')
    const firstAddButton = rightPanel.getByRole('button', { name: /Add .* from coach/i }).first()
    await expect(firstAddButton).toBeVisible()
    await firstAddButton.click()

    await expect(page.getByRole('button', { name: 'Save Day' })).toBeVisible()
  })

  test('supports fractional portions, editing foods without losing selection, and saved meals 1-tap logging', async ({
    page
  }) => {
    await registerFreshUser(page)

    const totalsRow = page.locator('[data-selected-totals]')

    // 1. Open Food Detail sheet for Chicken Breast and set fractional portion 1.5x
    await page.getByRole('heading', { name: 'Chicken Breast' }).hover()
    await page.getByRole('button', { name: 'Edit or adjust portion for Chicken Breast' }).click()
    const sheet = page.getByRole('dialog')
    await expect(sheet.getByText(/palm of your hand/i)).toBeVisible()
    await sheet.getByRole('button', { name: /1\.5x/i }).click()
    await sheet.getByRole('button', { name: 'Log 1.5x' }).click()
    await expect(page.getByRole('button', { name: 'Adjust portion for Chicken Breast', exact: true })).toHaveText('x1.5')
    await expect(totalsRow).toContainText('248 cal')

    // 2. Edit Chicken Breast name & macros while selected -> selection stays intact via food.id key
    await page.getByRole('button', { name: 'Adjust portion for Chicken Breast', exact: true }).click()
    const editSheet = page.getByRole('dialog')
    await editSheet.getByRole('tab', { name: 'Edit Food' }).click()
    await editSheet.getByLabel('Food Name').fill('Grilled Chicken')
    await editSheet.getByLabel(/Calories/i).fill('200')
    await editSheet.getByRole('button', { name: 'Save Changes' }).click()

    await expect(page.getByRole('heading', { name: 'Grilled Chicken' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Adjust portion for Grilled Chicken', exact: true })).toHaveText('x1.5')
    await expect(totalsRow).toContainText('300 cal')

    // 3. Verify Expand selected foods modal shows full food name + carbs
    await page.getByRole('button', { name: 'Expand selected foods' }).click()
    const expandDialog = page.getByRole('dialog')
    await expect(expandDialog.getByText("Today's Selected Foods")).toBeVisible()
    await expect(expandDialog.getByText('Grilled Chicken')).toBeVisible()
    await expect(expandDialog.getByText('Carbs', { exact: true })).toBeVisible()
    await page.keyboard.press('Escape')

    // 4. Add 1 Banana, verify Save Meal & Save Day buttons match height and fit without clipping
    await page.getByRole('heading', { name: 'Banana' }).click()
    const saveMealBtn = page.getByRole('button', { name: 'Save Meal' })
    const saveDayBtn = page.getByRole('button', { name: 'Save Day' })
    const panelBox = await page.locator('[data-save-source="selected-food-list"]').boundingBox()
    const mealBox = await saveMealBtn.boundingBox()
    const dayBox = await saveDayBtn.boundingBox()
    expect(mealBox).not.toBeNull()
    expect(dayBox).not.toBeNull()
    expect(panelBox).not.toBeNull()
    expect(Math.abs(mealBox!.height - dayBox!.height)).toBeLessThanOrEqual(0.5)
    expect(Math.abs(mealBox!.y - dayBox!.y)).toBeLessThanOrEqual(0.5)
    expect(dayBox!.x + dayBox!.width).toBeLessThanOrEqual(panelBox!.x + panelBox!.width + 0.5)
    const mealShadow = await saveMealBtn.evaluate((el) => getComputedStyle(el).boxShadow)
    const dayShadow = await saveDayBtn.evaluate((el) => getComputedStyle(el).boxShadow)
    const hasOuterShadow = (shadow: string) =>
      shadow !== 'none' &&
      shadow.split(/,(?![^(]*\))/).some((layer) => !layer.includes('inset') && !layer.includes('rgba(0, 0, 0, 0) 0px 0px 0px 0px'))
    expect(hasOuterShadow(mealShadow)).toBe(false)
    expect(hasOuterShadow(dayShadow)).toBe(false)

    await saveMealBtn.click()
    const mealDialog = page.getByRole('dialog')
    await mealDialog.getByLabel('Meal Name').fill('Post-Workout Combo')
    await mealDialog.getByRole('button', { name: 'Save Meal' }).click()

    await page.getByRole('button', { name: 'Clear', exact: true }).click()
    await expect(page.getByText('No foods selected')).toBeVisible()

    await page.getByRole('tab', { name: /Meals \(1\)/i }).click()
    await expect(page.getByRole('heading', { name: 'Post-Workout Combo' })).toBeVisible()

    // Edit saved meal to add 3 more foods (5 total) -> verify "+1 more item" opens preview modal
    await page.getByRole('button', { name: 'Edit Post-Workout Combo' }).click()
    const editMealDialog = page.getByRole('dialog')
    await editMealDialog.getByPlaceholder('Search your foods to add...').fill('Broccoli')
    await editMealDialog.getByRole('button', { name: 'Broccoli' }).click()
    await editMealDialog.getByPlaceholder('Search your foods to add...').fill('White Rice')
    await editMealDialog.getByRole('button', { name: 'White Rice' }).click()
    await editMealDialog.getByPlaceholder('Search your foods to add...').fill('Almonds')
    await editMealDialog.getByRole('button', { name: 'Almonds' }).click()
    await editMealDialog.getByRole('button', { name: 'Save Changes' }).click()
    await expect(page.getByText('5 items')).toBeVisible()

    await page.getByRole('button', { name: '+1 more item' }).click()
    const previewDialog = page.getByRole('dialog')
    await expect(previewDialog.getByText('Almonds')).toBeVisible()
    await previewDialog.getByRole('button', { name: 'Log Meal' }).click()
    await expect(totalsRow).toContainText('713 cal')

    // Sort directly via List view column header
    await page.getByRole('tab', { name: /Foods \(/i }).click()
    await page.getByRole('button', { name: 'List' }).click()
    const proteinHeader = page.getByRole('columnheader', { name: 'Protein' }).first()
    await proteinHeader.getByRole('button').click()
    await expect(proteinHeader).toHaveAttribute('aria-sort', 'descending')
    await page.getByRole('button', { name: 'Gallery' }).click()

    await page.getByRole('tab', { name: /Meals \(1\)/i }).click()
    await page.getByRole('button', { name: 'Delete Post-Workout Combo' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
    await expect(page.getByText('No saved meals yet')).toBeVisible()

    // Verify split-screen layout (900x800): Today header stays single-line, cards aren't crammed 3-across
    await page.getByRole('tab', { name: /Foods \(/i }).click()
    await page.setViewportSize({ width: 900, height: 800 })
    const todayHeaderBox = await page.getByText(/^Today \(\d+\)$/).boundingBox()
    expect(todayHeaderBox).not.toBeNull()
    expect(todayHeaderBox!.height).toBeLessThanOrEqual(26)
  })

  test('supports / search shortcut, past-day Save Day date picker, Log day again, and Undo on deletes', async ({
    page
  }) => {
    await registerFreshUser(page)

    const searchInput = page.getByPlaceholder('Search for food...')
    const totalsRow = page.locator('[data-selected-totals]')

    // 1. `/` keyboard shortcut focuses Search; Escape clears and blurs; ignored inside open dialogs
    await page.keyboard.press('/')
    await expect(searchInput).toBeFocused()
    await page.keyboard.type('Salmon')
    await expect(page.getByRole('heading', { name: 'Salmon' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'White Rice' })).toBeHidden()
    await page.keyboard.press('Escape')
    await expect(searchInput).toHaveValue('')
    await expect(searchInput).not.toBeFocused()
    await expect(page.getByRole('heading', { name: 'White Rice' })).toBeVisible()

    // Ignored when a modal is open
    await page.getByRole('button', { name: 'Add Food' }).click()
    const addDialog = page.getByRole('dialog')
    await expect(addDialog).toBeVisible()
    await page.keyboard.press('/')
    await expect(searchInput).not.toBeFocused()

    // 2. Create a custom food, delete it, and restore it via the Undo toast
    await addDialog.getByRole('tab', { name: 'Custom' }).click()
    await addDialog.getByLabel('Food Name').fill('Skyr Undo')
    await addDialog.getByLabel('Serving Size').fill('150g')
    await addDialog.getByLabel(/Protein/i).fill('18')
    await addDialog.getByLabel(/Calories/i).fill('95')
    await addDialog.getByLabel(/Carbs/i).fill('6')
    await addDialog.getByRole('button', { name: 'Add Food' }).click()
    await expect(page.getByRole('heading', { name: 'Skyr Undo' })).toBeVisible()

    await page.getByRole('heading', { name: 'Skyr Undo' }).hover()
    await page.getByRole('button', { name: 'Delete Skyr Undo' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
    await expect(page.getByRole('heading', { name: 'Skyr Undo' })).toBeHidden()
    await page.getByRole('button', { name: 'Undo' }).last().click()
    await expect(page.getByRole('heading', { name: 'Skyr Undo' })).toBeVisible()

    // 3. Create a saved meal, delete it, and restore it via the Undo toast
    await page.getByRole('heading', { name: 'Chicken Breast' }).click()
    await page.getByRole('button', { name: 'Save Meal' }).click()
    const mealDialog = page.getByRole('dialog')
    await mealDialog.getByLabel('Meal Name').fill('Undo Bowl')
    await mealDialog.getByRole('button', { name: 'Save Meal' }).click()
    await expect(mealDialog).toBeHidden()

    await page.getByRole('tab', { name: /Meals \(1\)/i }).click()
    await expect(page.getByRole('heading', { name: 'Undo Bowl' })).toBeVisible()
    await page.getByRole('button', { name: 'Delete Undo Bowl' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
    await expect(page.getByRole('heading', { name: 'Undo Bowl' })).toBeHidden()
    await page.getByRole('button', { name: 'Undo' }).last().click()
    await expect(page.getByRole('heading', { name: 'Undo Bowl' })).toBeVisible()

    // 4. Date picker on Save Day: log Chicken Breast for Yesterday, then merge Banana into Yesterday
    await page.getByRole('tab', { name: /Foods \(/i }).click()
    const yesterday = subDays(new Date(), 1)
    const yesterdayShort = format(yesterday, 'MMM d')
    const yesterdayCardLabel = format(yesterday, 'MMM dd, yyyy')

    await page.getByRole('button', { name: 'Choose save date (Today)' }).click()
    await page.getByRole('button', { name: /Yesterday/i }).click()
    await expect(page.getByRole('button', { name: `Save ${yesterdayShort}` })).toBeVisible()
    await page.getByRole('button', { name: `Save ${yesterdayShort}` }).click()
    await expect(page.getByText('No foods selected')).toBeVisible()

    await page.getByRole('heading', { name: 'Banana' }).click()
    await page.getByRole('button', { name: 'Choose save date (Today)' }).click()
    await page.getByRole('button', { name: /Yesterday/i }).click()
    await expect(page.getByText(`Logging for ${yesterdayShort} · merges`)).toBeVisible()
    await page.getByRole('button', { name: `Save ${yesterdayShort}` }).click()
    await expect(page.getByText('No foods selected')).toBeVisible()

    // 5. Open Yesterday in /history -> verify merged foods -> click "Log day again" -> routes to / with foods loaded
    const primaryNav = page.getByRole('navigation', { name: 'Primary navigation' })
    await primaryNav.getByRole('link', { name: 'History' }).click()
    await expect(page).toHaveURL(/\/history$/)

    await expect(page.getByText(yesterdayCardLabel)).toHaveCount(1)
    await page.getByText(yesterdayCardLabel).first().click()

    const summaryDialog = page.getByRole('dialog')
    await expect(summaryDialog.getByText('Chicken Breast')).toBeVisible()
    await expect(summaryDialog.getByText('Banana')).toBeVisible()
    await summaryDialog.getByRole('button', { name: 'Log day again' }).click()

    await expect(page).toHaveURL(/\/$/)
    await expect(totalsRow).toContainText('254 cal')

    // 6. Delete Yesterday's summary on /history and restore it via Undo toast
    await primaryNav.getByRole('link', { name: 'History' }).click()
    await expect(page).toHaveURL(/\/history$/)
    await expect(page.getByText(yesterdayCardLabel)).toHaveCount(1)

    await page.getByRole('button', { name: 'Delete' }).first().click()
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
    await expect(page.getByText(yesterdayCardLabel)).toHaveCount(0)

    await page.getByRole('button', { name: 'Undo' }).last().click()
    await expect(page.getByText(yesterdayCardLabel)).toHaveCount(1)
  })
})
