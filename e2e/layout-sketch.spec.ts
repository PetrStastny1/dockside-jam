import { expect, test, type Page } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import campaign from '../src/content/campaign.json' with { type: 'json' }
import type { Level } from '../src/content/types.ts'
import { compileRules, startBoard } from '../src/game/logic/rules.ts'
import { solve } from '../src/game/logic/solver.ts'
import { campaignWins, gameScreen, idle, openLevel, openWith, playerProfile } from './shell-helpers.ts'

// Layout sketch of v1.4 for Petr (BRIEF, "Přestavba herní obrazovky podle předlohy s předností", point 6): level 5
// (rovinj/5, 4 × 3) in Czech beside the reference docs/game/reference/pristav-uroven.png scaled to the height of the
// column, with the measured bands as shares of the column height. Written to docs/design/v14/:
//   sketch-l5-<width>x<height>.png  the screenshot (left) beside the reference (right)
//   bands-l5-<width>x<height>.json  top and bottom of each band in % of the column height, ferry widths in % of its width
// Not part of the normal run:
//   SCREENS=1 E2E_PORT=43480 npx playwright test e2e/layout-sketch.spec.ts

test.skip(!process.env.SCREENS, 'Set SCREENS=1 to make the layout sketch.')
test.use({ reducedMotion: 'reduce' })

const OUTPUT = 'docs/design/v14'
const REFERENCE = 'docs/game/reference/pristav-uroven.png'
/** The reference picture: the column the bands are measured from. */
const REFERENCE_SIZE = { width: 941, height: 1672 }
const PORT = campaign[0]
const LEVEL = 5
/** Moves of the solution played before the shot, so a car waits and one stands on a deck. */
const MOVES = 2

function firstMoves(): number[] {
  const level = JSON.parse(readFileSync(`src/content/ports/${PORT}/levels/0${LEVEL}.json`, 'utf8')) as Level
  const rules = compileRules(level)
  const solved = solve(rules, startBoard(rules, level), 2_000_000)
  if (solved.result !== 'win') throw new Error(`level ${PORT}:${LEVEL} is not solved: ${solved.result}`)
  return solved.order.slice(0, MOVES)
}

/** Each band in % of the column height (top, bottom) and each ferry in % of the column width. */
function bands(page: Page) {
  return page.evaluate((aspect) => {
    const height = document.documentElement.clientHeight
    const columnWidth = Math.min(document.documentElement.clientWidth, height * aspect)
    const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect()
    const share = (value: number, of: number) => Math.round((value / of) * 1000) / 10
    const vertical = (rect: DOMRect) => [share(rect.top, height), share(rect.bottom, height)]
    const ships = [0, 1].map((berth) => box(`.berth[data-berth="${berth}"] .ship-wrap`))
    return {
      column: { width: Math.round(columnWidth), height },
      header: vertical(box('.topbar')),
      ferries: [share(Math.min(...ships.map((ship) => ship.top)), height), share(Math.max(...ships.map((ship) => ship.bottom)), height)],
      ferryWidth: ships.map((ship) => share(ship.width, columnWidth)),
      queue: vertical(box('.queue')),
      board: vertical(box('.board-area')),
      tools: vertical(box('.tools')),
      cell: getComputedStyle(document.querySelector('section.game')!).getPropertyValue('--cell'),
    }
  }, REFERENCE_SIZE.width / REFERENCE_SIZE.height)
}

test.beforeAll(() => mkdirSync(OUTPUT, { recursive: true }))

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1920, height: 1080 },
]) {
  test.describe(`${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport })

    test('level 5 beside the reference', async ({ page }) => {
      const profile = playerProfile(0, { levels: campaignWins(LEVEL, 2), coins: 340, settings: { language: 'cs', sound: false, music: false, vibration: false } })
      const errors = await openWith(page, profile)
      await openLevel(page, PORT, LEVEL)
      for (const carId of firstMoves()) {
        await idle(page)
        await page.locator(`.board .car[data-car="${carId}"]`).click()
      }
      await idle(page)
      await expect(gameScreen(page)).toHaveAttribute('data-phase', 'playing')
      await page.evaluate(() => document.fonts.ready)
      await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => undefined))))
      const name = `l5-${viewport.width}x${viewport.height}`
      writeFileSync(`${OUTPUT}/bands-${name}.json`, `${JSON.stringify(await bands(page), null, 2)}\n`)
      const shot = await page.screenshot({ type: 'png' })
      expect(errors).toEqual([])

      // The reference at the column height (the window height), beside the shot, rendered by the browser.
      const referenceWidth = Math.round((REFERENCE_SIZE.width * viewport.height) / REFERENCE_SIZE.height)
      const gap = 16
      const composite = { width: viewport.width + gap + referenceWidth, height: viewport.height }
      const picture = (data: Buffer, width: number) => `<img src="data:image/png;base64,${data.toString('base64')}" width="${width}" height="${viewport.height}">`
      await page.setViewportSize(composite)
      await page.setContent(
        `<body style="margin: 0; display: flex; gap: ${gap}px; background: #222">${picture(shot, viewport.width)}${picture(readFileSync(REFERENCE), referenceWidth)}</body>`,
      )
      await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())))
      await page.screenshot({ path: `${OUTPUT}/sketch-${name}.png`, type: 'png' })
    })
  })
}
