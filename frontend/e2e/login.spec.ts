import { test, expect } from '@playwright/test'

test('opens the workspace directly without signing in', async ({ page }) => {
  const meResponse = page.waitForResponse(
    (response) =>
      response.url().includes('/auth/me') &&
      response.request().method() === 'GET'
  )

  await page.goto('/login')

  await expect(page).toHaveURL(/\/dashboard/)
  const meResp = await meResponse
  expect(meResp.status()).toBe(200)

  await expect(page.locator('input[type="password"]')).toHaveCount(0)
  await expect(page.locator('header')).toBeVisible()
})
