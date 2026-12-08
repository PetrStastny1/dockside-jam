import { expect, test, type Page } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import campaign from '../src/content/campaign.json' with { type: 'json' }
import type { Level } from '../src/content/types.ts'
import { berthView, createGame, exitCar, legalExits } from '../src/game/logic/game.ts'
import { HULL } from '../src/game/render/layout.ts'
import { openShot, readScene } from './sketch-measure.ts'
import { campaignWins, gameScreen, idle, LEVELS_PER_PORT, openLevel, openWith, playerProfile } from './shell-helpers.ts'

// Places on the decks (docs/decisions/LOG.md, "místa na palubách", "pořadí otevřených míst na palubě"): every deck has
// 2 × 2 places the size of a car, as many open as the ferry takes column by column from the bow, the rest closed
// (darkened, hatched, no car outline); a car fills its place and is as large for every capacity; a van stands on two
// places open before it boarded. rovinj/1 has a ferry of 2 at the left and of 1 at the right, rovinj/18 one of 4 at
// the right. With SCREENS=1 the decks are shot to docs/design/v14/final/decks-<capacities>-<w>x<h>.png.

test.use({ reducedMotion: 'reduce' })

/** A car whose first tap boards the active ferry of `berth`, which then stays (it is not full). */
function boarderOf(port: string, level: number, berth: 0 | 1): number {
  const data = JSON.parse(readFileSync(`src/content/ports/${port}/levels/${String(level).padStart(2, '0')}.json`, 'utf8')) as Level
  const game = createGame(data, { levelNumber: 1, spaceLimit: 1 })
  const carId = legalExits(game).find((id) => {
    const move = exitCar(game, id)
    return move.ok && berthView(move.game, berth).used === 1 && move.game.board.queue.length === 0
  })
  if (carId === undefined) throw new Error(`no car boards berth ${berth} of ${port}/${level}`)
  return carId
}

/** The sea with both ferries, with SCREENS=1. */
async function shootDecks(page: Page, name: string) {
  if (!process.env.SCREENS) return
  const sea = await page.locator('.berths').boundingBox()
  mkdirSync('docs/design/v14/final', { recursive: true })
  writeFileSync(`docs/design/v14/final/${name}.png`, await page.screenshot({ type: 'png', clip: sea! }))
}

async function open(page: Page, port: string, level: number) {
  const errors = await openWith(page, playerProfile(0, { levels: campaignWins(campaign.indexOf(port) * LEVELS_PER_PORT + level) }))
  await openLevel(page, port, level)
  await idle(page)
  return errors
}

/** The places of the deck of `berth` on screen and in the plane, and the boarded vehicle in its place. */
function deckOf(page: Page, berth: 0 | 1) {
  return page.locator(`.berth[data-berth="${berth}"] .deck`).evaluate((deck) => {
    const units = [...deck.querySelectorAll<HTMLElement>('.deck-unit')]
    const filled = deck.querySelector<HTMLElement>('.deck-unit[data-filled]')
    const vehicle = filled?.querySelector<HTMLElement>('.deck-vehicle')
    const fat = Number.parseFloat(getComputedStyle(deck).getPropertyValue('--car-fat'))
    return {
      places: units.length,
      open: units.filter((unit) => !unit.hasAttribute('data-closed')).length,
      outlines: deck.querySelectorAll('.deck-unit:not([data-closed]) .deck-mark').length,
      closedOutlines: deck.querySelectorAll('.deck-unit[data-closed] .deck-mark').length,
      closedLook: units.filter((unit) => unit.hasAttribute('data-closed')).map((unit) => getComputedStyle(unit).backgroundImage),
      openLook: units.filter((unit) => !unit.hasAttribute('data-closed')).map((unit) => getComputedStyle(unit).backgroundImage),
      car:
        filled && vehicle
          ? {
              // In the plane of the deck: the place and the car as wide as its picture (layout.ts `deckCar`).
              place: filled.offsetWidth,
              inPlane: vehicle.offsetWidth * fat,
              // On screen: the picture against its place at the near edge of the place.
              onScreen: vehicle.querySelector('img')!.getBoundingClientRect().width / filled.getBoundingClientRect().width,
            }
          : null,
    }
  })
}

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1920, height: 1080 },
]) {
  test(`${viewport.width} × ${viewport.height}: ferries of 1, 2 and 4 show 2 × 2 places, as many open, a car filling its place alike`, async ({ page }) => {
    await page.setViewportSize(viewport)
    const errors = await open(page, 'rovinj', 1)
    const [two, one] = [await deckOf(page, 0), await deckOf(page, 1)]
    await page.locator(`.board .car[data-car="${boarderOf('rovinj', 1, 0)}"]`).click()
    await idle(page)
    const twoLoaded = await deckOf(page, 0)
    await shootDecks(page, `decks-2-1-${viewport.width}x${viewport.height}`)
    const sizes = await readScene(page)

    // rovinj/18 in a tab of its own: the profile is set once per tab (shell-helpers.ts `openWith`).
    const fourPage = await page.context().newPage()
    await fourPage.setViewportSize(viewport)
    errors.push(...(await open(fourPage, 'rovinj', 18)))
    const four = await deckOf(fourPage, 1)
    await fourPage.locator(`.board .car[data-car="${boarderOf('rovinj', 18, 1)}"]`).click()
    await idle(fourPage)
    const fourLoaded = await deckOf(fourPage, 1)
    await shootDecks(fourPage, `decks-4-${viewport.width}x${viewport.height}`)
    test.info().annotations.push({ type: 'car of place', description: `in the plane ${twoLoaded.car?.inPlane}/${twoLoaded.car?.place}, ${fourLoaded.car?.inPlane}/${fourLoaded.car?.place}; on screen ${twoLoaded.car?.onScreen}, ${fourLoaded.car?.onScreen}` })
    const scene = await readScene(fourPage)
    await expect(gameScreen(fourPage)).toHaveAttribute('data-phase', 'playing')

    for (const [deck, capacity] of [
      [one, 1],
      [two, 2],
      [four, 4],
    ] as const) {
      expect({ places: deck.places, open: deck.open, outlines: deck.outlines, closedOutlines: deck.closedOutlines }, `ferry of ${capacity}`).toEqual({
        places: 4,
        open: capacity,
        outlines: capacity,
        closedOutlines: 0,
      })
      // Closed places are hatched, open ones bare: told apart without their colour.
      for (const look of deck.closedLook) expect(look, `ferry of ${capacity}`).toMatch(/repeating-linear-gradient/)
      for (const look of deck.openLook) expect(look, `ferry of ${capacity}`).toBe('none')
    }
    // A boarded car fills its place (the reference: about 80 % of its width) and is as large on a ferry of 2 as of 4.
    for (const loaded of [twoLoaded, fourLoaded]) {
      expect(loaded.car).not.toBeNull()
      expect(loaded.car!.inPlane / loaded.car!.place).toBeGreaterThanOrEqual(0.8)
      expect(loaded.car!.inPlane).toBeLessThanOrEqual(loaded.car!.place + 0.5)
      expect(loaded.car!.onScreen).toBeGreaterThanOrEqual(0.8)
    }
    expect(Math.abs(twoLoaded.car!.inPlane - fourLoaded.car!.inPlane)).toBeLessThanOrEqual(0.5)
    expect(twoLoaded.open).toBe(2)
    // Every place lies between the rails of its deck (layout.ts `HULL`), within a pixel as the painted hulls differ.
    for (const { ferries, deckBays } of [sizes, scene]) {
      ferries.forEach((ship, index) => {
        const rails = {
          left: ship.left + HULL.deck.left * ship.width,
          right: ship.left + HULL.deck.right * ship.width,
          top: ship.top + (HULL.deck.top / HULL.sprite) * ship.height,
          bottom: ship.top + (HULL.deck.bottom / HULL.sprite) * ship.height,
        }
        const over = deckBays[index].filter((bay) => bay.left < rails.left - 1 || bay.right > rails.right + 1 || bay.top < rails.top - 1 || bay.bottom > rails.bottom + 1)
        expect(over).toEqual([])
      })
    }
    expect(errors).toEqual([])
  })
}

/** Each cell `column,row` of the deck of `berth` covered by a place, and whether that place is closed or taken. */
function cellsOf(page: Page, berth: 0 | 1) {
  return page.locator(`.berth[data-berth="${berth}"] .deck`).evaluate((deck) =>
    [...deck.querySelectorAll<HTMLElement>('.deck-unit')]
      .flatMap((unit) => {
        const style = getComputedStyle(unit)
        const [column, row] = [Number.parseInt(style.gridColumnStart, 10) - 1, Number.parseInt(style.gridRowStart, 10) - 1]
        const rows = unit.hasAttribute('data-span') ? 2 : 1
        return Array.from({ length: rows }, (_, index) => ({ cell: `${column},${row + index}`, closed: unit.hasAttribute('data-closed'), taken: unit.hasAttribute('data-filled') }))
      })
      .sort((a, b) => a.cell.localeCompare(b.cell)),
  )
}

test('390 × 844 istanbul/1: a van boards a ferry of 2 onto its open left column; no place turns open or closed', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const errors = await open(page, 'istanbul', 1)
  const before = await cellsOf(page, 1)
  // The ferry of 2 places at the right: its left column open, the right one closed.
  expect(before.map(({ cell, closed }) => `${cell}${closed ? ' closed' : ''}`)).toEqual(['0,0', '0,1', '1,0 closed', '1,1 closed'])
  const van = page.locator('.board .car[data-car="11"]')
  await expect(van).toHaveAttribute('data-size', '2')
  await van.click()
  await idle(page)
  const after = await cellsOf(page, 1)
  await expect(page.locator('.berth[data-berth="1"] .deck-unit[data-span="2"] img.deck-sprite')).toHaveCount(1)
  expect(after.filter(({ taken }) => taken).map(({ cell }) => cell)).toEqual(['0,0', '0,1'])
  expect(after.map(({ cell, closed }) => `${cell}${closed ? ' closed' : ''}`)).toEqual(before.map(({ cell, closed }) => `${cell}${closed ? ' closed' : ''}`))
  await shootDecks(page, 'decks-2-van-390x844')
  expect(errors).toEqual([])
})

// BRIEF v1.4, upraveného znění OK k náčrtu 6, 1: a car on a deck 15–20 % larger than in sketch 6 (its width as drawn
// against the hull of its ferry, docs/design/v14/measure6-l12-*.json, the screen of rovinj/12 there), within the side
// rails of the deck.
for (const viewport of [
  { width: 390, height: 844 },
  { width: 432, height: 768 },
]) {
  test(`${viewport.width} × ${viewport.height} rovinj/12: the car on the deck as drawn is 15–20 % larger than in sketch 6 and inside the rails`, async ({ page }) => {
    await page.setViewportSize(viewport)
    expect(await openShot(page, 'rovinj', 12, campaign.indexOf('rovinj') * LEVELS_PER_PORT + 12)).toEqual([])
    const sketch = (JSON.parse(readFileSync(`docs/design/v14/measure6-l12-${viewport.width}x${viewport.height}.json`, 'utf8')) as { decks: { carOfFerry: { sketch: number[] } } }).decks.carOfFerry.sketch[0]
    const scene = await readScene(page)
    expect(scene.deckCars).toHaveLength(1)
    const berth = scene.deckPictures.findIndex((pictures) => pictures.length > 0)
    const ferry = scene.ferries[berth]
    const growth = scene.deckCars[0] / ferry.width / sketch - 1
    expect(growth, 'larger than in sketch 6').toBeGreaterThanOrEqual(0.15)
    expect(growth, 'larger than in sketch 6').toBeLessThanOrEqual(0.2)
    const [picture] = scene.deckPictures[berth]
    const rails = { left: ferry.left + HULL.deck.left * ferry.width, right: ferry.left + HULL.deck.right * ferry.width }
    expect(picture.left).toBeGreaterThanOrEqual(rails.left - 1)
    expect(picture.left + picture.width).toBeLessThanOrEqual(rails.right + 1)
  })
}
