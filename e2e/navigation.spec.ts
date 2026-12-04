import { expect, test, type Locator, type Page } from '@playwright/test'
import { dialog, FIRST_PORT, gameScreen, openWith, playerProfile, TEST_NOW, wins } from './shell-helpers.ts'

// The states of BRIEF §10 that the shell tests (shell.spec.ts) do not reach (§15 point 10): a level that cannot be
// loaded, the skin purchase confirmation and the waiting state of a video. Every window has the cross and Home.

const home = (page: Page) => page.locator('main.home')

async function expectWindowChrome(window: Locator) {
  await expect(window.locator('.window-close')).toBeVisible()
  await expect(window.locator('.window-home')).toBeVisible()
}

test('a level that cannot be loaded offers Try again, the cross and Home', async ({ page }) => {
  let failures = 1
  await page.route(`**/src/content/ports/${FIRST_PORT}/levels/01.json*`, (route) => (failures-- > 0 ? route.abort() : route.continue()))
  await openWith(page, playerProfile(0))
  await home(page).locator('.home-main').click()
  const loadError = dialog(page, 'load-error')
  await expectWindowChrome(loadError)
  await expect(loadError).toContainText('The game could not load.')
  await loadError.getByRole('button', { name: 'Try again' }).click()
  await expect(gameScreen(page)).toBeVisible()
  await expect(loadError).toHaveCount(0)
})

test('Home of the load error leads to the title screen', async ({ page }) => {
  await page.route(`**/src/content/ports/${FIRST_PORT}/levels/01.json*`, (route) => route.abort())
  await openWith(page, playerProfile(0))
  await home(page).locator('.home-main').click()
  await dialog(page, 'load-error').locator('.window-home').click()
  await expect(dialog(page, 'load-error')).toHaveCount(0)
  await expect(home(page).locator('.home-main')).toBeVisible()
})

test('buying a port ferry asks first, with the cross and Home', async ({ page }) => {
  await openWith(page, playerProfile(0, { levels: wins(FIRST_PORT, 1, 20), stamps: [FIRST_PORT], coins: 100_000 }))
  await home(page).getByRole('button', { name: 'Ship log' }).click()
  const logbook = dialog(page, 'logbook')
  await logbook.getByRole('tab', { name: 'Fleet' }).click()
  await logbook.locator('[data-action="buy"]').first().click()
  const confirm = dialog(page, 'confirm-skin')
  await expectWindowChrome(confirm)
  await confirm.locator('.window-home').click()
  await expect(confirm).toHaveCount(0)
  await expect(home(page)).toBeVisible()
})

test('while a video is requested the window shows that it waits and the game takes no input', async ({ page }) => {
  const chest = { sourceId: 'chest:stars:1', kind: 'stars' as const, grant: { coins: 50, boosters: { undo: 0, shuffle: 0, space: 0 }, skins: [], vehicles: [], entitlements: [] } }
  await openWith(page, playerProfile(9, { chests: [chest] }), `?now=${TEST_NOW}&ads=test&adResult=skipped`)
  const window = dialog(page, 'chest')
  await window.getByRole('button', { name: 'Open the chest' }).click()
  await window.locator('.button-video').click()
  await expect(window.locator('.video-wait')).toHaveText('Waiting for the video…')
  expect(await page.locator('#app').evaluate((app: HTMLElement) => app.inert)).toBe(true)
  // After the skipped video the window works again and the cross takes the chest as Collect does.
  await expect(window.locator('.video-wait')).toHaveText('')
  await expectWindowChrome(window)
  await window.locator('.window-close').click()
  await expect(window).toHaveCount(0)
})
