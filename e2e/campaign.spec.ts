import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import economy from '../src/content/economy.json' with { type: 'json' }
import en from '../src/i18n/en.json' with { type: 'json' }
import type { Profile } from '../src/game/meta/types.ts'
import {
  campaignWins,
  dialog,
  gameScreen,
  idle,
  LAST_LEVEL,
  LAST_PORT,
  LEVELS_PER_PORT,
  openLevel,
  openWith,
  playerProfile,
} from './shell-helpers.ts'

// The whole campaign (BRIEF §15 points 4 and 12): a test profile unlocks the last level, which is checked on the
// smallest screens with a skin and every vehicle type, and then won by the order the level solver prints.

const COLOURS = 10

/** A player one level before the end, with the last port's ferry in gold and every vehicle type switched on. */
function lastLevelProfile(): Profile {
  const port = JSON.parse(readFileSync(`src/content/ports/${LAST_PORT}/port.json`, 'utf8')) as { ferrySkin: { id: string } }
  const skin = port.ferrySkin.id
  return playerProfile(0, {
    levels: campaignWins(LAST_LEVEL),
    stamps: [LAST_PORT],
    skins: ['default', skin],
    goldSkins: [skin],
    equippedSkin: { skin, gold: true },
    vehicles: economy.vehicles.map(({ id }) => ({ id, enabled: true })),
  })
}

async function openLastLevel(page: Page) {
  const errors = await openWith(page, lastLevelProfile())
  await openLevel(page, LAST_PORT, LEVELS_PER_PORT)
  await expect(page.locator('.topbar')).toContainText(String(LAST_LEVEL))
  return errors
}

for (const viewport of [
  { width: 320, height: 568 },
  { width: 568, height: 320 },
]) {
  test(`${viewport.width} × ${viewport.height}: the last level shows both schedules, all ${COLOURS} colours by name and the board`, async ({ page }, testInfo) => {
    await page.setViewportSize(viewport)
    const errors = await openLastLevel(page)
    await idle(page)

    for (const berth of [0, 1]) {
      for (const part of ['.ship-wrap', '.ramp']) {
        await expect(page.locator(`.berth[data-berth="${berth}"] ${part}`)).toBeInViewport({ ratio: 1 })
      }
    }
    // The whole board is on screen or reachable by scrolling the page.
    for (const car of await page.locator('.board .car').all()) {
      await car.scrollIntoViewIfNeeded()
      await expect(car).toBeInViewport({ ratio: 0.99 })
    }
    const labels = await page.locator('.board .car').evaluateAll((cars) => cars.map((car) => car.getAttribute('aria-label') ?? ''))
    const shownTypes = Object.values(en.content.vehicles).filter((name) => labels.some((label) => label.startsWith(`${name},`)))
    expect(shownTypes.length, 'more than the two default vehicle types drive').toBeGreaterThan(2)
    await testInfo.attach(`board-${viewport.width}x${viewport.height}`, { body: await page.screenshot(), contentType: 'image/png' })

    await page.locator('[data-tool="more"]').click()
    await page.locator('[data-tool="schedule"]').click()
    const schedule = page.locator('dialog.schedule')
    await expect(schedule).toBeVisible()
    const chips = schedule.locator('.colour-chip[data-color]')
    const colours = await chips.evaluateAll((chips) => new Set(chips.map((chip) => chip.getAttribute('data-color'))).size)
    expect(colours).toBe(COLOURS)
    // Every colour is its chip and its name, no symbol anywhere.
    for (const row of await schedule.locator('li').all()) {
      await row.scrollIntoViewIfNeeded()
      await expect(row.locator('.colour-chip')).toBeInViewport()
      await expect(row.locator('.schedule-color')).not.toHaveText('')
    }
    await expect(page.locator('.symbol, .patch .symbol')).toHaveCount(0)
    // The list scrolls under the berth headings, which stay visible (BRIEF §10 "Rozpis").
    for (const heading of await schedule.locator('h3').all()) await expect(heading).toBeInViewport()
    await expect(schedule.locator('.schedule-close')).toBeInViewport()
    await testInfo.attach(`schedule-${viewport.width}x${viewport.height}`, { body: await page.screenshot(), contentType: 'image/png' })
    await schedule.locator('.schedule-close').click()
    await expect(schedule).toBeHidden()
    expect(errors).toEqual([])
  })
}

test('a test profile unlocks the last level and wins it by the order of the level solver', async ({ page }) => {
  const order = JSON.parse(execFileSync('npm', ['run', '--silent', 'levels:solution', '--', String(LAST_LEVEL)], { encoding: 'utf8' })) as number[]
  const errors = await openLastLevel(page)
  for (const carId of order) {
    await idle(page)
    await page.locator(`.board .car[data-car="${carId}"]`).click()
  }
  await expect(gameScreen(page)).toHaveAttribute('data-phase', 'won')
  // The last port has no next one: the win leads to the map, not to a voyage.
  await expect(dialog(page, 'win').locator('[data-action="next"]')).toHaveText(en.shell.win.map)
  expect(errors).toEqual([])
})

test('after the whole campaign the main button opens the map', async ({ page }) => {
  await openWith(page, playerProfile(0, { levels: campaignWins(LAST_LEVEL + 1) }))
  await expect(page.locator('main.home')).toContainText(`${LAST_LEVEL}/${LAST_LEVEL}`)
  await page.locator('.home-main').click()
  await expect(dialog(page, 'map')).toBeVisible()
})
