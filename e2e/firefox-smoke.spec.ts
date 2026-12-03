import { expect, test } from '@playwright/test'

// Runs in Chromium by default and also in Firefox where E2E_FIREFOX=1 (CI). Any page error fails it.

test('smoke: the start screen loads without a page error', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`)
  })
  await page.goto('/')
  await expect(page.locator('main[data-state="ready"]')).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dockside Jam')
  expect(errors).toEqual([])
})
