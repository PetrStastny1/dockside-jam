import { expect, test, type Page } from '@playwright/test'
import {
  dialog,
  FIRST_PORT,
  gameScreen,
  idle,
  LOSABLE_LEVEL,
  openLevel,
  openWith,
  playerProfile,
  savedProfile,
  serveLevel,
  winLevel1,
} from './shell-helpers.ts'

// Storage the game cannot rely on (BRIEF §15): blocked in a portal iframe, or shared with another tab of the game.

/** Exits 0, 4, 1, 2, 5, 6, 3, 7 win the losable level. */
const LOSABLE_WIN = [0, 4, 1, 2, 5, 6, 3, 7]

async function play(page: Page, carIds: readonly number[]) {
  for (const carId of carIds) {
    await idle(page)
    await page.locator(`.board .car[data-car="${carId}"]`).click()
  }
}

test('the game starts and plays when even reaching localStorage throws', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('The document is sandboxed and lacks the allow-same-origin flag.', 'SecurityError')
      },
    })
  })
  const errors = await openWith(page, null)
  const notice = dialog(page, 'notice')
  await expect(notice).toContainText('Saved progress could not be read')
  await notice.getByRole('button', { name: 'Continue' }).click()

  await openLevel(page, FIRST_PORT, 1)
  await expect(notice).toContainText('Your progress could not be saved')
  await notice.getByRole('button', { name: 'Continue' }).click()
  await winLevel1(page)
  await expect(dialog(page, 'win')).toBeVisible()
  expect(errors).toEqual([])
})

test('a win saved by another tab is kept when this tab saves its own result', async ({ page, context }) => {
  await serveLevel(page, 2, LOSABLE_LEVEL)
  await openWith(page, playerProfile(1, { coins: 0 }))
  await openLevel(page, FIRST_PORT, 2)
  await play(page, LOSABLE_WIN.slice(0, 1))

  const other = await context.newPage()
  await openWith(other, null)
  await openLevel(other, FIRST_PORT, 1)
  await winLevel1(other)
  const fromOther = await savedProfile(other)
  expect(fromOther.levels[`${FIRST_PORT}:1`].stars, 'the other tab improved level 1').toBeGreaterThan(1)
  expect(fromOther.coins).toBeGreaterThan(0)
  await other.close()

  await play(page, LOSABLE_WIN.slice(1))
  await expect(gameScreen(page)).toHaveAttribute('data-phase', 'won')
  await expect(dialog(page, 'win')).toBeVisible()
  const saved = await savedProfile(page)
  expect(saved.levels[`${FIRST_PORT}:1`], 'the other tab’s win stays').toEqual(fromOther.levels[`${FIRST_PORT}:1`])
  expect(saved.levels[`${FIRST_PORT}:2`], 'this tab’s attempt went on and counted').toBeDefined()
  expect(saved.coins).toBeGreaterThan(fromOther.coins)
})
