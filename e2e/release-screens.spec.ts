import { expect, test, type Page } from '@playwright/test'
import type { Profile } from '../src/game/meta/types.ts'
import { mkdirSync, readFileSync } from 'node:fs'
import campaign from '../src/content/campaign.json' with { type: 'json' }
import type { Level } from '../src/content/types.ts'
import { applyExit, compileRules, queueUnits, startBoard } from '../src/game/logic/rules.ts'
import { solve } from '../src/game/logic/solver.ts'
import {
  campaignWins,
  dialog,
  gameScreen,
  idle,
  LEVELS_PER_PORT,
  openLevel,
  openWith,
  playerProfile,
} from './shell-helpers.ts'

// Release screenshots for the visual review of the whole game in 5 viewports in Czech, written to
// docs/design/release/<screen>-<width>x<height>.jpg. The game is shot on level 3 (4 × 3, `game-l3`) and on
// copenhagen/15 (5 × 5, `game-5x5`), and once on a 4 × 6 grid at 844 × 390 (`game-4x6`); 844 × 390 on a touch phone
// shows the rotate prompt (`rotate`). Not part of the normal run:
//   SCREENS=1 E2E_PORT=43412 npx playwright test e2e/release-screens.spec.ts

test.skip(!process.env.SCREENS, 'Set SCREENS=1 to take the release screenshots.')
test.use({ reducedMotion: 'reduce' })

const OUTPUT = 'docs/design/release'
const VIEWPORTS = [
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
  { width: 1366, height: 768 },
  { width: 390, height: 844 },
  { width: 844, height: 390 },
]

/** The player stands on level 10 of the fourth port: three ports won with stamps, coins in the purse. */
const MIDDLE = 3 * LEVELS_PER_PORT + 10
const STAMPED = campaign.slice(0, 3)
/** Winning level 10 of a port brings its port chest. */
const CHEST_PORT = campaign[1]
const CHEST_LEVEL = 10

/**
 * The winning order of a level and how many leading moves show the most of the game screen: a car loaded on a deck
 * and a van still on the grid, with a car waiting in the queue if such a moment exists (0 if there is none).
 */
function plan(portId: string, levelNumber: number) {
  const file = String(levelNumber).padStart(2, '0')
  const level = JSON.parse(readFileSync(`src/content/ports/${portId}/levels/${file}.json`, 'utf8')) as Level
  const rules = compileRules(level)
  let board = startBoard(rules, level)
  const solved = solve(rules, board, 2_000_000)
  if (solved.result !== 'win') throw new Error(`level ${portId}:${levelNumber} is not solved: ${solved.result}`)
  let loaded = 0
  let shown = 0
  for (const [index, carId] of solved.order.entries()) {
    board = applyExit(rules, board, carId)
    const vanOnGrid = board.carCell.some((cell, car) => cell >= 0 && rules.cars[car].size === 2)
    if (!vanOnGrid || board.deck.every((used) => used === 0)) continue
    if (loaded === 0) loaded = index + 1
    if (shown === 0 && queueUnits(rules, board) > 0) shown = index + 1
  }
  return { order: solved.order, shown: shown || loaded }
}

const exit = async (page: Page, carId: number) => {
  await idle(page)
  await page.locator(`.board .car[data-car="${carId}"]`).click()
}

const profile = (levels: ReturnType<typeof campaignWins>, introsSeen?: Profile['introsSeen']) =>
  playerProfile(0, {
    levels,
    stamps: STAMPED,
    coins: 740,
    streak: 4,
    settings: { language: 'cs', sound: true, music: true, vibration: true },
    ...(introsSeen ? { introsSeen } : {}),
  })

async function shoot(page: Page, name: string) {
  const { width, height } = page.viewportSize()!
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => undefined))))
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${OUTPUT}/${name}-${width}x${height}.jpg`, type: 'jpeg', quality: 80 })
}

/** The game after the first moves of the solution, up to a loaded deck with a van on the grid and a car waiting. */
async function shootGame(page: Page, name: string, portId: string, levelNumber: number) {
  const errors = await openWith(page, profile(campaignWins(campaign.indexOf(portId) * LEVELS_PER_PORT + levelNumber, 2)))
  await openLevel(page, portId, levelNumber)
  await idle(page)
  const { order, shown } = plan(portId, levelNumber)
  for (const carId of order.slice(0, shown || 2)) await exit(page, carId)
  await idle(page)
  await expect(gameScreen(page)).toHaveAttribute('data-phase', 'playing')
  await shoot(page, `game-${name}`)
  expect(errors).toEqual([])
}

/** Level 3 (4 × 3) and the largest grid of the campaign, 5 × 5 (no level has 6 × 6; docs/decisions/LOG.md v1.2 Q3). */
const GAME_SHOTS = [
  ['l3', campaign[0], 3],
  ['5x5', 'copenhagen', 15],
] as const

test.beforeAll(() => mkdirSync(OUTPUT, { recursive: true }))

test.describe('844x390 4 × 6', () => {
  test.use({ viewport: { width: 844, height: 390 } })

  test('game 4x6', async ({ page }) => {
    await shootGame(page, '4x6', 'athinios', 15)
  })
})

// A touch phone held in landscape gets the rotate prompt instead of the game (`rotate-844x390`).
test.describe('844x390 touch', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })

  test('rotate prompt', async ({ page }) => {
    const errors = await openWith(page, profile(campaignWins(3, 2)))
    await openLevel(page, campaign[0], 3)
    await page.setViewportSize({ width: 844, height: 390 })
    await expect(page.locator('dialog.rotate-prompt')).toBeVisible()
    await shoot(page, 'rotate')
    expect(errors).toEqual([])
  })
})

for (const viewport of VIEWPORTS) {
  test.describe(`${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport })

    test('home, map, logbook', async ({ page }) => {
      const errors = await openWith(page, profile(campaignWins(MIDDLE, 2)))
      await expect(page.locator('main.home')).toContainText('Pokračovat')
      await shoot(page, 'home')

      await page.locator('main.home [data-action="map"]').click()
      const map = dialog(page, 'map')
      await expect(map).toBeVisible()
      await shoot(page, 'map')
      await map.locator('.window-home').click()
      await expect(map).toBeHidden()

      await page.locator('main.home [data-action="logbook"]').click()
      const logbook = dialog(page, 'logbook')
      await expect(logbook.locator('.log-page').first()).toBeVisible()
      await shoot(page, 'logbook')
      await logbook.locator('.window-close').click()
      await expect(logbook).toBeHidden()
      expect(errors).toEqual([])
    })

    for (const [name, portId, levelNumber] of GAME_SHOTS) {
      test(`game ${name}`, async ({ page }) => {
        await shootGame(page, name, portId, levelNumber)
      })
    }

    test('win and chest', async ({ page }) => {
      const seen = profile({}).introsSeen.filter((id) => id !== 'chest')
      const levels = campaignWins(LEVELS_PER_PORT + CHEST_LEVEL, 2)
      const errors = await openWith(page, profile(levels, seen))
      await openLevel(page, CHEST_PORT, CHEST_LEVEL)
      for (const carId of plan(CHEST_PORT, CHEST_LEVEL).order) await exit(page, carId)
      await expect(gameScreen(page)).toHaveAttribute('data-phase', 'won')
      const win = dialog(page, 'win')
      await expect(win).toBeVisible()
      await shoot(page, 'win')

      await win.locator('.window-close').click()
      const chest = dialog(page, 'chest')
      await chest.getByRole('button', { name: 'Otevřít truhlu' }).click()
      await expect(chest.getByRole('button', { name: 'Vzít' })).toBeVisible()
      await shoot(page, 'chest')
      expect(errors).toEqual([])
    })
  })
}
