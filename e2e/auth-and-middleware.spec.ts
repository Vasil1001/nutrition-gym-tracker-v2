import crypto from 'node:crypto'
import { expect, test } from '@playwright/test'

function uniqueEmail(prefix = 'athlete') {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}@example.com`
}

test.describe('Authentication, Middleware Routing & Cross-User Isolation', () => {
  test('redirects unauthenticated requests for /history and /trends to /login', async ({ page }) => {
    await page.goto('/history')
    await expect(page).toHaveURL(/\/login$/)

    await page.goto('/trends')
    await expect(page).toHaveURL(/\/login$/)
  })

  test('login shows friendly errors, toggles password visibility, and forgot-password returns neutral status', async ({
    page
  }) => {
    await page.goto('/login')

    const passwordInput = page.getByLabel('Password', { exact: true })
    await expect(passwordInput).toHaveAttribute('type', 'password')
    await page.getByRole('button', { name: 'Show password' }).click()
    await expect(passwordInput).toHaveAttribute('type', 'text')

    await page.getByLabel('Email address').fill('nonexistent@example.com')
    await passwordInput.fill('wrongpassword')
    await page.getByRole('button', { name: 'Sign In' }).click()

    await expect(page.locator('form [role="alert"]')).toHaveText(
      'Invalid email or password. Please check your credentials and try again.'
    )

    await page.getByRole('link', { name: 'Forgot password?' }).click()
    await expect(page).toHaveURL(/\/forgot-password$/)

    await page.getByLabel('Email address').fill('athlete@example.com')
    await page.getByRole('button', { name: 'Send reset link' }).click()
    await expect(page.getByRole('status')).toContainText(
      'If an account exists for that email, a password reset link has been sent'
    )
  })

  test('register validates password mismatch and shows anti-enumeration banner when confirmation is required', async ({
    page
  }) => {
    await page.goto('/register')

    await page.getByLabel('Email address').fill(uniqueEmail('confirm'))
    await page.getByLabel('Password', { exact: true }).fill('password123')
    await page.getByLabel('Confirm password', { exact: true }).fill('mismatch123')
    await page.getByRole('button', { name: 'Create account' }).click()

    await expect(page.getByText('Passwords do not match')).toBeVisible()

    // Now use matching password with confirm-* email -> mock server omits session -> anti-enumeration message
    await page.getByLabel('Confirm password', { exact: true }).fill('password123')
    await page.getByRole('button', { name: 'Create account' }).click()

    await expect(page.getByRole('status')).toContainText(
      'Check your email for a confirmation link to activate your account'
    )
  })

  test('registered user sees onboarding banner, middleware redirects /login and /register to /, and logout isolates next user', async ({
    page
  }) => {
    const userA = uniqueEmail('user-a')
    const userB = uniqueEmail('user-b')

    // Register User A
    await page.goto('/register')
    await page.getByLabel('Email address').fill(userA)
    await page.getByLabel('Password', { exact: true }).fill('secret123')
    await page.getByLabel('Confirm password', { exact: true }).fill('secret123')
    await page.getByRole('button', { name: 'Create account' }).click()

    await expect(page).toHaveURL(/\/$/)
    const onboardingDialogA = page.getByRole('dialog', { name: 'Set macro targets' })
    await expect(onboardingDialogA).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(onboardingDialogA).toBeHidden()
    await expect(page.getByRole('heading', { name: 'Chicken Breast' })).toBeVisible()

    // Authenticated non-anonymous user visiting /login or /register is redirected by middleware back to /
    await page.goto('/login')
    await expect(page).toHaveURL(/\/$/)
    await page.goto('/register')
    await expect(page).toHaveURL(/\/$/)

    // Select a food as User A
    await page.getByRole('heading', { name: 'Chicken Breast' }).click()
    await expect(page.getByText('165cal').first()).toBeVisible()

    // Logout via Account menu -> should clear Zustand storage & query cache and return to landing page
    await page.getByRole('button', { name: 'Account menu' }).click()
    await page.getByRole('menuitem', { name: 'Logout' }).click()

    await expect(page.getByRole('heading', { name: /Every gram, locked in\./i })).toBeVisible()

    // Register User B -> must start completely clean with no leaked food selection from User A
    await page.getByRole('link', { name: /Create account/i }).first().click()
    await page.getByLabel('Email address').fill(userB)
    await page.getByLabel('Password', { exact: true }).fill('secret123')
    await page.getByLabel('Confirm password', { exact: true }).fill('secret123')
    await page.getByRole('button', { name: 'Create account' }).click()

    await expect(page).toHaveURL(/\/$/)
    const onboardingDialogB = page.getByRole('dialog', { name: 'Set macro targets' })
    await expect(onboardingDialogB).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(onboardingDialogB).toBeHidden()
    await expect(page.getByText('No foods selected')).toBeVisible()
  })
})
