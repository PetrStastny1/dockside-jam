import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import type { Level } from '../src/content/types.ts'
import { PROFILE_KEY } from '../src/game/meta/types.ts'
import {
  dialog,
  FIRST_PORT,
  gameScreen,
  idle,
  LEVEL_1_WIN,
  openLevel,
  openWith,
  platformLog,
  playerProfile,
  savedProfile,
  serveLevel,
  TEST_NOW,
  winLevel1,
} from './shell-helpers.ts'

// Windows after a level (BRIEF revision 4. 12. 2026): only the result first, then chests, news and introductions one
// by one, never two windows over each other, and nothing of the game above the dimmed backdrop. The game name is
// "Dockside Jam" in both languages.

const LEVEL_1 = JSON.parse(readFileSync(`src/content/ports/${FIRST_PORT}/levels/01.json`, 'utf8')) as Level
/** Winning level 10 of the first port brings its port chest; level 1's layout keeps the winning moves known. */
const CHEST_LEVEL = 10

interface DialogRecord {
  /** Most open windows (every open dialog but a full-screen page) seen at once. */
  windows: number
  /** Most open pages (map, harbour, …) seen at once. */
  pages: number
  opened: string[]
}

/** Records, from the first script on, the most windows and pages open at once and the order in which they opened. */
async function watchDialogs(page: Page) {
  await page.addInitScript(() => {
    const record: DialogRecord = { windows: 0, pages: 0, opened: [] }
    Object.assign(window, { dialogRecord: record })
    const check = () => {
      const open = [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')]
      const pages = open.filter((dialog) => dialog.dataset.kind === 'page').length
      record.windows = Math.max(record.windows, open.length - pages)
      record.pages = Math.max(record.pages, pages)
      for (const dialog of open) {
        if (dialog.dataset.window && !dialog.dataset.seen) {
          dialog.dataset.seen = 'true'
          record.opened.push(dialog.dataset.window)
        }
      }
    }
    new MutationObserver(check).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] })
  })
}

const dialogRecord = (page: Page) =>
  page.evaluate(() => (window as unknown as { dialogRecord: DialogRecord }).dialogRecord)

/** Every sampled point of the screen, the window's centre included, hits the open window or its backdrop. */
async function expectNothingAbove(page: Page, name: string) {
  const hits = await page.evaluate((windowName) => {
    const window_ = document.querySelector<HTMLDialogElement>(`dialog[open][data-window="${windowName}"]`)
    if (!window_) return ['no window']
    const box = window_.getBoundingClientRect()
    const points: [number, number][] = [[box.left + box.width / 2, box.top + box.height / 2]]
    for (const x of [0.05, 0.5, 0.95]) for (const y of [0.05, 0.5, 0.95]) points.push([innerWidth * x, innerHeight * y])
    for (const piece of document.querySelectorAll('section.game .car, section.game .queue, section.game button')) {
      const rect = piece.getBoundingClientRect()
      if (rect.width > 0) points.push([rect.left + rect.width / 2, rect.top + rect.height / 2])
    }
    return points
      .filter(([x, y]) => x >= 0 && y >= 0 && x < innerWidth && y < innerHeight)
      .map(([x, y]) => document.elementFromPoint(x, y)?.closest('dialog[open]')?.getAttribute('data-window') ?? `game at ${Math.round(x)},${Math.round(y)}`)
  }, name)
  expect(new Set(hits)).toEqual(new Set([name]))
}

for (const viewport of [{ width: 1280, height: 720 }, { width: 390, height: 844 }]) {
  test(`${viewport.width} × ${viewport.height}: a win with a chest and an introduction shows one window at a time`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await watchDialogs(page)
    await serveLevel(page, CHEST_LEVEL, LEVEL_1)
    const seen = playerProfile(CHEST_LEVEL - 1).introsSeen.filter((id) => id !== 'chest')
    await openWith(page, playerProfile(CHEST_LEVEL - 1, { introsSeen: seen }))
    await openLevel(page, FIRST_PORT, CHEST_LEVEL)
    await winLevel1(page)

    // Only the result, with the chest named in it, over a dimmed game.
    const win = dialog(page, 'win')
    await expect(win).toBeVisible()
    await expect(win).toContainText('Earned: Harbour chest')
    await expect(page.locator('dialog[open]')).toHaveCount(1)
    await expectNothingAbove(page, 'win')

    // The cross closes the result like any other way out; the chest and then the introduction follow.
    await win.locator('.window-close').click()
    const chest = dialog(page, 'chest')
    await expect(chest).toBeVisible()
    await expect(page.locator('dialog[open]')).toHaveCount(1)
    await expectNothingAbove(page, 'chest')
    await chest.getByRole('button', { name: 'Open the chest' }).click()
    await chest.getByRole('button', { name: 'Collect' }).click()

    const intro = dialog(page, 'unlock')
    await expect(intro).toContainText('Good to know')
    await expect(page.locator('dialog[open]')).toHaveCount(1)
    await intro.getByRole('button', { name: 'Continue' }).click()

    // Then the way the cross leads: the level list of the port.
    await expect(dialog(page, 'levels')).toBeVisible()
    const record = await dialogRecord(page)
    expect(record.opened).toEqual(['map', 'levels', 'win', 'chest', 'unlock', 'map', 'levels'])
    // One window at a time; the level list is a window over the map page.
    expect(record).toMatchObject({ windows: 1, pages: 1 })
  })
}

test('Next level after a win with a chest: the chest first, then the next level', async ({ page }) => {
  await watchDialogs(page)
  await serveLevel(page, CHEST_LEVEL, LEVEL_1)
  await openWith(page, playerProfile(CHEST_LEVEL - 1))
  await openLevel(page, FIRST_PORT, CHEST_LEVEL)
  await winLevel1(page)
  await dialog(page, 'win').getByRole('button', { name: 'Next level' }).click()
  const chest = dialog(page, 'chest')
  await expect(chest).toBeVisible()
  await expect(gameScreen(page).locator('.level-pill')).toHaveText(`Level ${CHEST_LEVEL.toString()}`)
  await chest.locator('.window-close').click()
  await expect(gameScreen(page).locator('.level-pill')).toHaveText(`Level ${(CHEST_LEVEL + 1).toString()}`)
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  expect((await dialogRecord(page)).windows).toBe(1)
})

test('a failed chest video after a win is told inside the chest, which can still be collected', async ({ page }) => {
  await watchDialogs(page)
  await serveLevel(page, CHEST_LEVEL, LEVEL_1)
  await openWith(page, playerProfile(CHEST_LEVEL - 1), `?now=${TEST_NOW}&ads=test&adResult=error`)
  await openLevel(page, FIRST_PORT, CHEST_LEVEL)
  await winLevel1(page)
  await dialog(page, 'win').getByRole('button', { name: 'Next level' }).click()
  const chest = dialog(page, 'chest')
  await chest.getByRole('button', { name: 'Open the chest' }).click()
  await chest.locator('.button-video').click()
  await expect(chest.locator('.video-wait')).toHaveText('The video is not available right now. Nothing has changed.')
  await expect(dialog(page, 'notice')).toHaveCount(0)
  await expect(page.locator('dialog[open]')).toHaveCount(1)
  await chest.getByRole('button', { name: 'Collect' }).click()
  await expect(chest).toHaveCount(0)
  expect((await dialogRecord(page)).windows).toBe(1)
  expect((await savedProfile(page)).chests).toEqual([])
})

test('Home in the chest after a win leads home: no interstitial and no next level', async ({ page }) => {
  await serveLevel(page, CHEST_LEVEL, LEVEL_1)
  // Level 3 is won, so leaving a result asks for the interstitial.
  await openWith(page, playerProfile(CHEST_LEVEL - 1), `?now=${TEST_NOW}&ads=test&adResult=completed`)
  await openLevel(page, FIRST_PORT, CHEST_LEVEL)
  await winLevel1(page)
  await dialog(page, 'win').getByRole('button', { name: 'Next level' }).click()
  const chest = dialog(page, 'chest')
  await chest.getByRole('button', { name: 'Open the chest' }).click()
  await chest.locator('.window-home').click()

  await expect(page.locator('main.home')).toBeVisible()
  await expect(chest).toHaveCount(0)
  // Longer than the test ad (1 s): nothing starts the next level behind the home screen.
  await page.waitForTimeout(1500)
  await expect(gameScreen(page)).toHaveCount(0)
  await expect(page.locator('.ad-overlay')).toHaveCount(0)
  expect((await platformLog(page)).ads).toEqual([])
  const saved = await savedProfile(page)
  expect(saved.chests).toEqual([])
  expect(saved.attempt).toBeNull()
})

test('a save that fails at the end of a level warns after the result, not before it', async ({ page }) => {
  await page.addInitScript((key) => {
    const write = Storage.prototype.setItem
    Storage.prototype.setItem = function (name: string, value: string) {
      if (name === key && sessionStorage.getItem('fail-saves')) throw new DOMException('full', 'QuotaExceededError')
      write.call(this, name, value)
    }
  }, PROFILE_KEY)
  await watchDialogs(page)
  await openWith(page, playerProfile(1))
  await openLevel(page, FIRST_PORT, 1)
  for (const carId of LEVEL_1_WIN.slice(0, -1)) {
    await idle(page)
    await page.locator(`.board .car[data-car="${carId}"]`).click()
  }
  await idle(page)
  await page.evaluate(() => sessionStorage.setItem('fail-saves', '1'))
  await page.locator(`.board .car[data-car="${LEVEL_1_WIN[LEVEL_1_WIN.length - 1]}"]`).click()

  const win = dialog(page, 'win')
  await expect(win).toBeVisible()
  await expect(dialog(page, 'notice')).toHaveCount(0)
  await win.getByRole('button', { name: 'Next level' }).click()
  const notice = dialog(page, 'notice')
  await expect(notice.getByRole('alert')).toHaveText('Your progress could not be saved. Changes may be lost when the page reloads.')
  await notice.getByRole('button', { name: 'Continue' }).click()
  await expect(gameScreen(page).locator('.level-pill')).toHaveText('Level 2')
  expect((await dialogRecord(page)).windows).toBe(1)
})

test.describe('with a Czech browser', () => {
  test.use({ locale: 'cs-CZ' })

  test('the game is called Dockside Jam and the upgrade screen "Můj přístav"', async ({ page }) => {
    await openWith(page, playerProfile(1))
    await expect(page).toHaveTitle('Dockside Jam')
    await expect(page.locator('main.home').getByRole('heading', { level: 1 })).toHaveText('Dockside Jam')
    await page.locator('main.home').getByRole('button', { name: 'Můj přístav' }).click()
    await expect(dialog(page, 'harbour').locator('.window-title')).toHaveText('Můj přístav')
  })
})
