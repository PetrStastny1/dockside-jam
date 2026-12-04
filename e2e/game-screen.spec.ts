import { devices, expect, test, type Locator, type Page } from '@playwright/test'
import campaign from '../src/content/campaign.json' with { type: 'json' }
import { campaignWins, LAST_PORT, LEVEL_1_WIN, LEVELS_PER_PORT, openLevel, openWith, playerProfile } from './shell-helpers.ts'

// Game screen (WP05), opened through the shell: home → Levels → port → level. `<portId>/<n>` opens level n with the
// campaign levels before it won and boosters in stock. Level 1 is won by the order from docs/game/PROTOTYPE.md:
// B, A, C, D, E, F are the car IDs 1, 0, 2, 3, 4, 5. The last level of the campaign has all ten colours.

const screen = (page: Page) => page.locator('section.game')
const car = (page: Page, carId: number) => page.locator(`.board .car[data-car="${carId}"]`)
const idle = (page: Page) => expect(screen(page)).toHaveAttribute('data-busy', 'false')

async function open(page: Page, route: string) {
  const [portId, level] = route.split('/')
  const levelNumber = Number(level)
  const campaignNumber = campaign.indexOf(portId) * LEVELS_PER_PORT + levelNumber
  const errors = await openWith(page, playerProfile(0, { levels: campaignWins(campaignNumber), boosters: { undo: 3, shuffle: 3, space: 3 } }))
  await openLevel(page, portId, levelNumber)
  return errors
}

async function winLevel1(page: Page, press: (target: Locator) => Promise<void>) {
  for (const carId of LEVEL_1_WIN) {
    await idle(page)
    await press(car(page, carId))
  }
  await expect(screen(page)).toHaveAttribute('data-phase', 'won')
  await expect(page.locator('.board .car')).toHaveCount(0)
}

test('level 1 is won with the mouse on desktop', async ({ page }) => {
  const errors = await open(page, 'rovinj/1')
  await expect(car(page, 1)).toHaveAttribute('aria-label', 'Car, Blue, arrow up, can leave')
  await expect(car(page, 0)).toHaveAttribute('aria-label', 'Car, Blue, arrow left, blocked')
  await winLevel1(page, (target) => target.click())
  expect(errors).toEqual([])
})

test('lesson 1 marks a free car for the ferry and dots its way to the edge', async ({ page }) => {
  await open(page, 'rovinj/1')
  await expect(car(page, 1)).toHaveAttribute('data-pulse', '')
  await car(page, 1).click()
  await idle(page)
  // Car 0 points left; its way crosses the now empty cell [0, 0].
  await expect(car(page, 0)).toHaveAttribute('data-pulse', '')
  await expect(page.locator('.path-dot')).toHaveCount(1)
  await expect(page.locator('.path-dot')).toHaveCSS('grid-column-start', '1')
})

test.describe('on a phone', () => {
  const { viewport, deviceScaleFactor, isMobile, hasTouch, userAgent } = devices['Pixel 7']
  test.use({ viewport, deviceScaleFactor, isMobile, hasTouch, userAgent })

  test('level 1 is won by touch', async ({ page }) => {
    await open(page, 'rovinj/1')
    await winLevel1(page, (target) => target.tap())
  })
})

test('level 1 is won with the keyboard', async ({ page }) => {
  await open(page, 'rovinj/1')
  await page.keyboard.press('Tab')
  await expect(page.locator('.pause-button')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(car(page, 0)).toBeFocused()
  // Car 0 is blocked by car 1 on its left; the left arrow key moves to the nearest car that way.
  await page.keyboard.press('ArrowLeft')
  await expect(car(page, 1)).toBeFocused()
  await expect(page.locator('.berth[data-berth="0"] .ramp')).toHaveAttribute('data-ready', '')
  for (const carId of LEVEL_1_WIN) {
    await idle(page)
    await expect(car(page, carId)).toBeFocused()
    await page.keyboard.press(carId === 1 ? 'Enter' : 'Space')
  }
  await expect(screen(page)).toHaveAttribute('data-phase', 'won')
})

test('level 2 marks the left ferry as first when both are blue', async ({ page }) => {
  await open(page, 'rovinj/2')
  const left = page.locator('.berth[data-berth="0"]')
  const right = page.locator('.berth[data-berth="1"]')
  await expect(left.locator('.ferry-badge')).toHaveText('Priorityif the car fits')
  await expect(right.locator('.ferry-badge')).toHaveText('Thenif the car fits')
  await expect(page.locator('.tip')).toHaveText('Left ferry first')
  await expect(left.locator('.berth-label')).toHaveText('1 · Left')
  await expect(right.locator('.berth-label')).toHaveText('2 · Right')
})

test('a refused exit outlines the first obstacle and changes nothing', async ({ page }) => {
  await open(page, 'rovinj/2')
  // Car 1 points left and car 0 stands in its way.
  await page.evaluate(() => {
    const seen: string[] = []
    Object.assign(window, { obstacles: seen })
    new MutationObserver((records) => {
      for (const record of records) {
        const element = record.target as HTMLElement
        if (element.hasAttribute('data-obstacle')) seen.push(element.dataset.car ?? element.className)
      }
    }).observe(document.body, { subtree: true, attributeFilter: ['data-obstacle'] })
  })
  await car(page, 1).click()
  await expect.poll(() => page.evaluate(() => (window as unknown as { obstacles: string[] }).obstacles)).toEqual(['0'])
  await expect(car(page, 0)).not.toHaveAttribute('data-obstacle')
  await expect(page.locator('.queue-free')).toHaveText('5 free places')
  await expect(page.locator('.board .car')).toHaveCount(8)
})

test('Undo, Shuffle and +1 space come back from the caller as commands', async ({ page }) => {
  const errors = await open(page, 'rovinj/2')
  const undoButton = page.getByRole('button', { name: /^Undo/ })
  await expect(undoButton).toBeDisabled()
  await car(page, 0).click()
  await idle(page)
  await expect(page.locator('.queue .car[data-car="0"]')).toHaveCount(1)
  await undoButton.click()
  await idle(page)
  await expect(car(page, 0)).toHaveCSS('grid-column-start', '1')
  await expect(page.locator('.queue-free')).toHaveText('5 free places')

  const layout = () => page.locator('.board .car').evaluateAll((cars) => cars.map((element) => `${element.dataset.car}@${(element as HTMLElement).style.gridArea}`).sort())
  const before = await layout()
  await page.getByRole('button', { name: /^Shuffle/ }).click()
  await expect.poll(layout).not.toEqual(before)
  await idle(page)

  await page.getByRole('button', { name: /^\+1 space/ }).click()
  await idle(page)
  await expect(page.locator('.queue-free')).toHaveText('6 free places')
  await expect(page.getByRole('button', { name: /^\+1 space/ })).toBeDisabled()
  expect(errors).toEqual([])
})

test('the Schedule lists both berths and closes back to the game', async ({ page }) => {
  await open(page, 'rovinj/2')
  await page.getByRole('button', { name: 'Schedule' }).click()
  const dialog = page.getByRole('dialog', { name: 'Schedule' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('heading', { name: '1 · Left' })).toBeVisible()
  await expect(dialog.getByRole('heading', { name: '2 · Right' })).toBeVisible()
  await expect(dialog.locator('[data-berth="0"] li')).toHaveText([/Blue2 placesNow/, /Yellow2 places/, /Green1 place/])
  await expect(dialog.locator('[data-berth="1"] li')).toHaveText([/Blue1 placeNow/, /Red1 place/, /Orange1 place/])
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('button', { name: 'Schedule' })).toBeFocused()
  await expect(screen(page)).not.toHaveAttribute('data-paused')
})

test('pausing stops a move half way and resuming finishes it', async ({ page }) => {
  await open(page, 'rovinj/1')
  await car(page, 1).click()
  await page.keyboard.press('Escape')
  await expect(screen(page)).toHaveAttribute('data-paused', 'true')
  const playing = () => page.evaluate(() => document.getAnimations().filter((animation) => animation.playState === 'running').length)
  expect(await playing()).toBe(0)
  await page.waitForTimeout(600)
  await expect(screen(page)).toHaveAttribute('data-busy', 'true')
  await page.keyboard.press('Enter')
  await idle(page)
  await expect(page.locator('.berth[data-berth="0"] .ferry-info .occupancy')).toHaveText('1/2')
})

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('a move settles at once', async ({ page }) => {
    await open(page, 'rovinj/1')
    await car(page, 1).click()
    await expect(screen(page)).toHaveAttribute('data-busy', 'false', { timeout: 300 })
    await expect(page.locator('.berth[data-berth="0"] .ferry-info .occupancy')).toHaveText('1/2')
  })
})

const VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 568, height: 320 },
  { width: 640, height: 360 },
  { width: 836, height: 470 },
  { width: 1031, height: 580 },
  { width: 1440, height: 900 },
]

for (const viewport of VIEWPORTS) {
  for (const route of ['rovinj/2', `${LAST_PORT}/${LEVELS_PER_PORT}`]) {
    test(`${viewport.width} × ${viewport.height} ${route}: both schedules, nothing overlaps, targets of 44 px`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await open(page, route)
      if (route === 'rovinj/2') await expect(page.locator('.tip'), 'the tip is checked for overlaps').toBeVisible()
      for (const berth of [0, 1]) {
        for (const part of ['.berth-label', '.next-card', '.ferry-info', '.ramp']) {
          await expect(page.locator(`.berth[data-berth="${berth}"] ${part}`)).toBeInViewport({ ratio: 1 })
        }
      }
      const boxes = await page.evaluate(() =>
        ['.topbar', '.berths', '.queue', '.tip:not([hidden])', '.board', '.tools'].map((selector) => {
          const rect = document.querySelector(selector)?.getBoundingClientRect()
          return { selector, top: rect?.top ?? 0, bottom: rect?.bottom ?? 0, left: rect?.left ?? 0, right: rect?.right ?? 0 }
        }),
      )
      for (const [index, a] of boxes.entries()) {
        for (const b of boxes.slice(index + 1)) {
          const overlap = a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
          expect(overlap, `${a.selector} overlaps ${b.selector}`).toBe(false)
        }
      }
      const contained = await page.evaluate(() => {
        const slots = document.querySelector('.queue-slots')?.getBoundingClientRect()
        const queue = document.querySelector('.queue')?.getBoundingClientRect()
        return !!slots && !!queue && slots.left >= queue.left && slots.right <= queue.right
      })
      expect(contained, 'the waiting places stay inside their panel').toBe(true)
      const widest = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(widest).toBeLessThanOrEqual(viewport.width)
      for (const target of await page.locator('.board .car, .tool, .topbar .icon-button').all()) {
        await target.scrollIntoViewIfNeeded()
        await expect(target).toBeInViewport({ ratio: 0.99 })
        const box = await target.boundingBox()
        expect(box?.width).toBeGreaterThanOrEqual(44)
        expect(box?.height).toBeGreaterThanOrEqual(44)
      }
    })
  }
}

for (const viewport of [
  { width: 320, height: 568 },
  { width: 640, height: 360 },
  { width: 844, height: 390 },
]) {
  test(`${viewport.width} × ${viewport.height}: priority marks stand off the ferries, booster labels fit one line`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await open(page, 'rovinj/2')
    for (const berth of [0, 1]) {
      const badge = await page.locator(`.berth[data-berth="${berth}"] .ferry-badge`).boundingBox()
      expect(badge, 'the priority mark is shown').not.toBeNull()
      for (const other of [0, 1]) {
        for (const part of ['.ship-wrap', '.berth-cards', '.ramp']) {
          const box = await page.locator(`.berth[data-berth="${other}"] ${part}`).boundingBox()
          if (!badge || !box) throw new Error('missing box')
          const overlap =
            badge.x < box.x + box.width && box.x < badge.x + badge.width && badge.y < box.y + box.height && box.y < badge.y + badge.height
          expect(overlap, `mark of berth ${berth} overlaps ${part} of berth ${other}`).toBe(false)
        }
      }
    }
    const labelsFit = await page.evaluate(() =>
      [...document.querySelectorAll('.tool')].every((tool) => {
        const label = tool.querySelector('.tool-label')
        if (!label) return false
        const box = label.getBoundingClientRect()
        const button = tool.getBoundingClientRect()
        return label.getClientRects().length === 1 && box.left >= button.left && box.right <= button.right
      }),
    )
    expect(labelsFit, 'every booster label is one line inside its button').toBe(true)
  })
}

test('1440 × 900: the game is one block centred in the window, the backdrop quay on the border of its columns', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page, 'rovinj/2')
  const rect = (selector: string) => page.locator(selector).evaluate((element) => element.getBoundingClientRect().toJSON() as DOMRect)
  const block = await rect('.game-layout')
  expect(Math.abs(block.left - (1440 - block.right)), 'centred horizontally').toBeLessThanOrEqual(1)
  expect(Math.abs(block.top - (900 - block.bottom)), 'centred vertically').toBeLessThanOrEqual(1)
  expect(block.width).toBeLessThan(1440)
  const topbar = await rect('.topbar')
  const board = await rect('.board-area')
  const berths = await rect('.berths')
  expect(topbar.left).toBeGreaterThanOrEqual(block.left)
  expect(topbar.right).toBeLessThanOrEqual(block.right)
  // The stand-in backdrop draws the quay corner at x 50 % and y 52 % of the picture (BRIEF §9).
  const backdrop = await rect('.backdrop')
  expect(backdrop.left + backdrop.width * 0.5).toBeCloseTo((berths.right + board.left) / 2, 0)
  expect(backdrop.top + backdrop.height * 0.52).toBeCloseTo(berths.bottom, 0)
  expect(backdrop.left).toBeLessThanOrEqual(0)
  expect(backdrop.top).toBeLessThanOrEqual(0)
  expect(backdrop.right).toBeGreaterThanOrEqual(1440)
  expect(backdrop.bottom).toBeGreaterThanOrEqual(900)
})
