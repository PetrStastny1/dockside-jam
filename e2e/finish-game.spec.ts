import { expect, test, type Page } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import campaign from '../src/content/campaign.json' with { type: 'json' }
import { HULL, QUAY_EDGE, tapReach } from '../src/game/render/layout.ts'
import { BACKDROP_SIZE } from '../src/game/render/backdrop.ts'
import { fullestLane, laneFit, openFullest } from './fullest-lane.ts'
import { REFERENCE6, REFERENCE_SIZE, besideReference, openShot, readScene, round } from './sketch-measure.ts'
import { campaignWins, idle, LEVELS_PER_PORT, openLevel, openWith, playerProfile } from './shell-helpers.ts'

// The finished game screen of v1.4 (BRIEF v1.4, "Náčrt 6 schválen, dodělávka (… upravené znění)", add-ons C and D):
// rovinj/12 on the phone, the 9:16 window, the desktop windows and a low landscape window, with a touch screen (the
// rotate prompt) and with a mouse. Written to docs/design/v14/:
//   final/game-<w>x<h>.png         the screenshot (left) beside the reference at the same height (right)
//   final/game-844x390-touch.png   a touch phone in landscape: the rotate prompt
//   final/game-844x390-mouse.png   a desktop with a low window: the game
//   d6/game-<w>x<h>.png            the screenshot alone (add-on D, 6)
//   final/measure-<w>x<h>.json     the screen measured against the reference and against sketch 6 (each window), and
//                                  the fullest lane of the campaign on it (e2e/fullest-lane.ts)
//   final/mechanics-<port>-390x844.png  the marks of the mechanics at the start of a level: ice and switches on the
//                                  largest grid with both, switches, the pair code, the order of two ferries of one colour
// Not part of the normal run:
//   SCREENS=1 E2E_PORT=43421 npx playwright test e2e/finish-game.spec.ts

test.skip(!process.env.SCREENS, 'Set SCREENS=1 to make the screenshots of the finished game screen.')
test.use({ reducedMotion: 'reduce' })

const FINAL = 'docs/design/v14/final'
const D6 = 'docs/design/v14/d6'
const LEVEL = { port: 'rovinj', level: 12, number: campaign.indexOf('rovinj') * 20 + 12 }
const FULLEST = fullestLane()

const WINDOWS = [
  { width: 390, height: 844, final: true, d6: true },
  { width: 432, height: 768, final: true, d6: false },
  { width: 1366, height: 768, final: true, d6: true },
  { width: 1920, height: 1080, final: true, d6: true },
  { width: 2560, height: 1440, final: false, d6: true },
  { width: 2560, height: 1080, final: false, d6: true },
  { width: 844, height: 390, final: true, d6: false },
]

test.beforeAll(() => {
  mkdirSync(FINAL, { recursive: true })
  mkdirSync(D6, { recursive: true })
})

async function shoot(page: Page, viewport: { width: number; height: number }, name: string, final: boolean, d6: boolean) {
  const png = await page.screenshot({ type: 'png' })
  if (d6) writeFileSync(`${D6}/game-${viewport.width}x${viewport.height}.png`, png)
  if (final) await besideReference(page, png, viewport, `${FINAL}/${name}.png`)
}

/**
 * Measured on the reference besides `REFERENCE6`: the bottom of the waiting places (their white lines) at y 833, so
 * 38 px above the asphalt of the parking and 52.5 px above its outer line; a waiting car 88 px wide (the green and the
 * red, 92 and 85 px).
 */
const REFERENCE_QUEUE = { bottom: 833, car: 88 }

/** Sketch 6 as Petr approved it (docs/design/v14/measure6-l12-*.json), a share of the window width per item. */
type Sketch6 = { cars: Record<'acrossFar' | 'acrossNear' | 'alongFar' | 'alongNear' | 'apartNoseToTail', { sketch: number }>; parking: { outerLineBottom: { sketch: number } }; decks: { carOfFerry: { sketch: number[] } } }
const sketch6 = (size: string): Sketch6 => JSON.parse(readFileSync(`docs/design/v14/measure6-l12-${size}.json`, 'utf8')) as Sketch6

const meanOf = (values: number[]) => (values.length > 0 ? values.reduce((sum, value) => sum + value, 0) / values.length : Number.NaN)
const percent = (ratio: number) => round((ratio - 1) * 100)

/** The screen against the reference and against sketch 6 (on a landscape window per pitch of the parking columns). */
async function measure(page: Page, viewport: { width: number; height: number }) {
  const scene = await readScene(page)
  const [W, H] = [scene.window.width, scene.window.height]
  const portrait = scene.orientation === 'portrait'
  // The pitch of the columns at the near edge of the grid: the reference has 907.3 px over 4 columns there.
  const pitch = scene.lines.near / scene.cols
  const referencePitch = REFERENCE6.lines.bottom / 4
  const own = sketch6(portrait && W === 390 ? '390x844' : '432x768')
  const ownPitch = own.parking.outerLineBottom.sketch / 4
  const ref = REFERENCE6
  const categories = {
    acrossFar: { way: 'across', row: 0, reference: ref.across.far },
    acrossNear: { way: 'across', row: scene.rows - 1, reference: ref.across.near },
    alongFar: { way: 'along', row: 0, reference: ref.along.far },
    alongNear: { way: 'along', row: scene.rows - 1, reference: ref.along.near },
  } as const
  const cars = Object.fromEntries(
    Object.entries(categories).map(([key, { way, row, reference }]) => {
      const chosen = scene.cars.filter((car) => car.size === 1 && car.way === way && car.row === row)
      const width = meanOf(chosen.map((car) => car.picture.width))
      // Sketch 6 drew the picture at its own shape: how much more it grows in height than in width now.
      const shape = meanOf(chosen.map((car) => (car.picture.height * car.aspect) / car.picture.width))
      const widthGrowth = width / pitch / (own.cars[key as keyof typeof categories].sketch / ownPitch)
      return [
        key,
        {
          widthPx: round(width),
          heightPx: round(meanOf(chosen.map((car) => car.picture.height))),
          perPitch: { now: round(width / pitch, 3), sketch6: round(own.cars[key as keyof typeof categories].sketch / ownPitch, 3), reference: round(reference / referencePitch, 3) },
          ofWindowWidth: { now: round(width / W, 4), reference: round(reference / REFERENCE_SIZE.width, 4) },
          growthPercent: { width: percent(widthGrowth), height: percent(widthGrowth * shape), againstReferenceWidth: percent(width / pitch / (reference / referencePitch)) },
        },
      ]
    }),
  )
  const apart = scene.cars
    .filter((car) => car.way === 'across' && car.size === 1)
    .flatMap((car) => scene.cars.filter((other) => other.way === 'across' && other.row === car.row && other.column === car.column + 1).map((other) => other.picture.left - (car.picture.left + car.picture.width)))
  const queueCar = scene.queueCars[0]
  const slotBottom = Math.max(...scene.slots.map((slot) => slot.bottom))
  const ships = scene.ferries
  const deckCar = scene.deckCars.map((width) => round(width / ships[0].width, 3))
  // The deck of each hull sprite between its rails (layout.ts `HULL`, in shares of the sprite).
  const deckRails = ships.map((ship) => ({
    left: ship.left + HULL.deck.left * ship.width,
    right: ship.left + HULL.deck.right * ship.width,
    top: ship.top + (HULL.deck.top / HULL.sprite) * ship.height,
    bottom: ship.top + (HULL.deck.bottom / HULL.sprite) * ship.height,
  }))
  // Within a pixel: the painted hulls differ from the measured deck by up to 1 % (layout.ts `SPRITE`).
  const overRails = scene.deckBays.flatMap((bays, index) =>
    bays.filter((bay) => bay.left < deckRails[index].left - 1 || bay.right > deckRails[index].right + 1 || bay.top < deckRails[index].top - 1 || bay.bottom > deckRails[index].bottom + 1),
  ).length
  // The boarded cars as drawn stay between the side rails as well (BRIEF v1.4, upraveného znění 1).
  const picturesOverRails = scene.deckPictures.flatMap((pictures, index) =>
    pictures.filter((picture) => picture.left < deckRails[index].left - 1 || picture.left + picture.width > deckRails[index].right + 1),
  ).length
  const picture = BACKDROP_SIZE[portrait ? 'portrait' : 'landscape']
  const quay = scene.stage.top + (QUAY_EDGE[portrait ? 'portrait' : 'landscape'] / picture.height) * scene.stage.height
  const reach = tapReach(scene.farRow, scene.gap, scene.target)
  const inWindow = (box: { left: number; top: number; width: number; height: number }) => box.left >= -0.5 && box.top >= -0.5 && box.left + box.width <= W + 0.5 && box.top + box.height <= H + 0.5
  const clipped = {
    asphalt: !(scene.asphalt.top >= -0.5 && scene.asphalt.bottom <= H + 0.5 && scene.board.left >= -0.5 && scene.board.right <= W + 0.5),
    cars: scene.cars.filter((car) => !inWindow(car.picture)).length,
    ferries: ships.filter((ship) => !inWindow(ship)).length,
    waitingPlaces: scene.slots.filter((slot) => !inWindow(slot)).length,
    boosters: [...scene.boosters, scene.more].filter((button) => !inWindow(button)).length,
  }
  const coveredFerries = ships.filter((ship) => scene.topBar.some((part) => part.left < ship.left + ship.width && ship.left < part.right && part.top < ship.top + ship.height && ship.top < part.bottom)).length
  return {
    window: viewport,
    orientation: scene.orientation,
    level: `${LEVEL.port}/${LEVEL.level}`,
    method:
      'cars per pitch of the parking columns at the near edge of the grid (the reference: 907.3 px over 4 columns), so a landscape window compares with the portrait reference; growth against sketch 6 per pitch (docs/design/v14/measure6-l12-*.json, the same window on a phone, else 432 × 768), its height growth from the shape of the picture (sketch 6 drew it at its own shape); shares of the window as there',
    cars: { ...cars, apartNoseToTail: { ofWindowWidth: round(meanOf(apart) / W, 4), perPitch: round(meanOf(apart) / pitch, 3), reference: { ofWindowWidth: round(ref.across.apart / REFERENCE_SIZE.width, 4), perPitch: round(ref.across.apart / referencePitch, 3) } } },
    arrows: { overCar: scene.arrows.filter((arrow) => arrow.overCar).length, count: scene.arrows.length },
    parking: {
      asphaltWidth: { ofWindowWidth: round(scene.asphalt.near / W, 4), reference: round(ref.asphalt.bottom / REFERENCE_SIZE.width, 4) },
      outerLine: { ofWindowWidth: round(scene.lines.near / W, 4), reference: round(ref.lines.bottom / REFERENCE_SIZE.width, 4) },
      backRowSmallerPercent: { now: round((1 - scene.rowWidths.far / scene.rowWidths.near) * 100), reference: round((1 - ref.rows.far / ref.rows.near) * 100) },
      fromTo: { ofWindowHeight: [round(scene.asphalt.top / H, 4), round(scene.asphalt.bottom / H, 4)], reference: [round(ref.asphalt.from / REFERENCE_SIZE.height, 4), round(ref.asphalt.to / REFERENCE_SIZE.height, 4)] },
      cellPitchPx: round(pitch, 1),
    },
    queue: {
      // Portrait only: under the waiting places down to the parking, as a share of the window height. On a landscape
      // window the parking lies on the square beside them.
      gapToAsphalt: portrait && { ofWindowHeight: round((scene.asphalt.top - slotBottom) / H, 4), reference: round((ref.asphalt.from - REFERENCE_QUEUE.bottom) / REFERENCE_SIZE.height, 4) },
      gapToOuterLine: portrait && { ofWindowHeight: round((scene.lines.top - slotBottom) / H, 4), reference: round((885.5 - REFERENCE_QUEUE.bottom) / REFERENCE_SIZE.height, 4) },
      car: queueCar && { widthPx: round(queueCar.width), heightPx: round(queueCar.height), perPitch: round(queueCar.width / pitch, 3), reference: round(REFERENCE_QUEUE.car / referencePitch, 3), againstFarRowAlong: percent(queueCar.width / meanOf(scene.cars.filter((car) => car.way === 'along' && car.row === 0).map((car) => car.picture.width))) },
    },
    decks: {
      places: scene.decks,
      carOfFerry: { now: deckCar, sketch6: own.decks.carOfFerry.sketch.map((value) => round(value, 3)), reference: round(ref.deckCar / (ref.ferries[0].right - ref.ferries[0].left), 3) },
      growthPercent: deckCar.map((value) => percent(value / own.decks.carOfFerry.sketch[0])),
      baysOverRails: overRails,
      carsOverRails: picturesOverRails,
    },
    ferries: ships.map((ship, index) => ({ widthPx: round(ship.width), ofWindowWidth: round(ship.width / W, 4), rampOffQuayPx: round(scene.ramps[index].bottom - quay, 2) })),
    quayEdgePx: round(quay, 1),
    // Landscape only (add-on C): the top bar lies over the sea and covers no ferry. On a portrait window it may cut the
    // mast and the top of the bridge (layout.ts `HULL.crop`).
    topBarOverFerries: portrait ? null : coveredFerries,
    boosters: scene.boosters.map((button) => round(button.width)),
    taps: {
      method: 'the box of each car on screen; a small car takes taps up to `reach` around it besides (layout.ts tapReach)',
      reach: round(reach, 1),
      smallest: { width: round(Math.min(...scene.cars.map((car) => car.tap.width)) + 2 * reach), height: round(Math.min(...scene.cars.map((car) => car.tap.height)) + 2 * reach) },
      more: { width: round(scene.more.width), height: round(scene.more.height) },
    },
    clipped,
  }
}

for (const viewport of WINDOWS) {
  const size = `${viewport.width}x${viewport.height}`
  const name = viewport.height < 500 ? `game-${size}-mouse` : `game-${size}`
  test(`${name}: rovinj/12`, async ({ page }) => {
    test.setTimeout(120_000)
    await page.setViewportSize(viewport)
    const errors = await openShot(page, LEVEL.port, LEVEL.level, LEVEL.number)
    expect(errors).toEqual([])
    const measured = await measure(page, viewport)
    await shoot(page, viewport, name, viewport.final, viewport.d6)
    // The fullest lane in a tab of its own: the profile is set once per tab (shell-helpers.ts `openWith`).
    const fullestPage = await page.context().newPage()
    await fullestPage.setViewportSize(viewport)
    expect(await openFullest(fullestPage, FULLEST)).toEqual([])
    const fit = laneFit(await readScene(fullestPage), FULLEST)
    const fullest: unknown = JSON.parse(JSON.stringify(fit, (_key, value: unknown) => (typeof value === 'number' ? round(value, 2) : value)))
    writeFileSync(`${FINAL}/measure-${size}.json`, `${JSON.stringify({ ...measured, fullestLane: fullest }, null, 2)}\n`)
    if (!fit.fits) writeFileSync(`${FINAL}/fullest-${size}.png`, await fullestPage.screenshot({ type: 'png' }))
    expect(fit.fits).toBe(true)
    expect(measured.arrows.overCar).toBe(0)
    expect(measured.decks.baysOverRails + measured.decks.carsOverRails).toBe(0)
  })
}

test.describe('on a touch phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })

  test('game-844x390-touch: the rotate prompt over rovinj/12', async ({ page }) => {
    test.setTimeout(120_000)
    const errors = await openShot(page, LEVEL.port, LEVEL.level, LEVEL.number)
    const viewport = { width: 844, height: 390 }
    await page.setViewportSize(viewport)
    await expect(page.locator('dialog.rotate-prompt')).toBeVisible()
    expect(errors).toEqual([])
    await shoot(page, viewport, 'game-844x390-touch', true, false)
  })
})

const MECHANICS = [
  { name: 'tallinn', port: 'tallinn', level: 15 },
  { name: 'tallinn05', port: 'tallinn', level: 5 },
  { name: 'venice', port: 'venice', level: 20 },
  { name: 'geiranger', port: 'geiranger', level: 20 },
  { name: 'athinios', port: 'athinios', level: 1 },
  { name: 'rovinj', port: 'rovinj', level: 2 },
]

for (const { name, port, level } of MECHANICS) {
  test(`mechanics-${name}-390x844: ${port}/${level}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const number = campaign.indexOf(port) * LEVELS_PER_PORT + level
    const errors = await openWith(page, playerProfile(0, { levels: campaignWins(number, 2), settings: { language: 'cs', sound: false, music: false, vibration: false } }))
    await openLevel(page, port, level)
    await idle(page)
    await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => undefined))))
    expect(errors).toEqual([])
    writeFileSync(`${FINAL}/mechanics-${name}-390x844.png`, await page.screenshot({ type: 'png' }))
  })
}
