import { expect, test } from '@playwright/test'

test('the game page loads in English without errors', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto('/')
  await expect(page.locator('main[data-state="ready"]')).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dockside Jam')
  await expect(page).toHaveTitle('Dockside Jam')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  expect(errors).toEqual([])
})

test.describe('with a Czech browser', () => {
  test.use({ locale: 'cs-CZ' })

  test('the game name stays Dockside Jam in Czech', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Dockside Jam')
    await expect(page).toHaveTitle('Dockside Jam')
    await expect(page.locator('html')).toHaveAttribute('lang', 'cs')
  })
})
