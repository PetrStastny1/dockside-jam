import { expect, test } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import campaign from '../src/content/campaign.json' with { type: 'json' }
import { tapReach } from '../src/game/render/layout.ts'
import { REFERENCE6, REFERENCE_SIZE, besideReference, openShot, readScene, round } from './sketch-measure.ts'
import { TEST_NOW } from './shell-helpers.ts'

// Sketch 6 of v1.4 for Petr (BRIEF v1.4, "Po náčrtu 5: NE, doslovně podle předlohy", and its addition): the game screen
// at rovinj/12, 4 × 3 like the level of the reference, on a phone (390 × 844) and on a 9:16 window (432 × 768, where
// the reference as wide as the window is as tall, so the two compare 1:1), each beside the reference and measured
// against it in shares of the window, and on 432 × 768 the reference laid half transparent over the screen
// (src/ui/game/referenceOverlay.ts, development server only). Written to docs/design/v14/:
//   sketch6-l12-<w>x<h>.png    the screenshot (left) beside the reference (right)
//   sketch6-overlay-432x768.png the reference over the screenshot
//   measure6-l12-<w>x<h>.json  the reference against the sketch
// Not part of the normal run:
//   SCREENS=1 E2E_PORT=43421 npx playwright test e2e/sketch6.spec.ts

test.skip(!process.env.SCREENS, 'Set SCREENS=1 to make sketch 6.')
test.use({ reducedMotion: 'reduce' })

const OUTPUT = 'docs/design/v14'
const WINDOWS = [
  { width: 390, height: 844 },
  { width: 432, height: 768 },
]
const OVERLAY = { width: 432, height: 768 }
const LEVEL = { port: 'rovinj', level: 12, number: campaign.indexOf('rovinj') * 20 + 12 }

test.beforeAll(() => mkdirSync(OUTPUT, { recursive: true }))

const meanOf = (values: number[]) => (values.length > 0 ? values.reduce((sum, value) => sum + value, 0) / values.length : Number.NaN)

for (const viewport of WINDOWS) {
  const name = `l12-${viewport.width}x${viewport.height}`
  test(`sketch6-${name}: rovinj/12 beside the reference, measured`, async ({ page }) => {
    test.setTimeout(120_000)
    await page.setViewportSize(viewport)
    const errors = await openShot(page, LEVEL.port, LEVEL.level, LEVEL.number)
    const scene = await readScene(page)
    const png = await page.screenshot({ type: 'png' })
    expect(errors).toEqual([])
    const ref = REFERENCE6
    const [W, H] = [scene.window.width, scene.window.height]
    const [refW, refH] = [REFERENCE_SIZE.width, REFERENCE_SIZE.height]
    /** A length of the sketch against the reference as shares of the window width: apart in points and in % of it. */
    const pair = (sketchPx: number, referencePx: number) => {
      const [sketch, reference] = [sketchPx / W, referencePx / refW]
      return { sketch: round(sketch, 4), reference: round(reference, 4), apartPoints: round((sketch - reference) * 100, 2), offPercent: round((sketch / reference - 1) * 100) }
    }
    /** A height on screen against the reference as shares of the window height, apart in points. */
    const atHeight = (sketchPx: number, referencePx: number) => {
      const [sketch, reference] = [sketchPx / H, referencePx / refH]
      return { sketch: round(sketch, 4), reference: round(reference, 4), apartPoints: round((sketch - reference) * 100, 2) }
    }
    const carWidth = (way: string, row: number) => meanOf(scene.cars.filter((car) => car.size === 1 && car.way === way && car.row === row).map((car) => car.picture.width))
    // Nose to tail across the rows: neighbouring cars across in one row.
    const apart = scene.cars
      .filter((car) => car.way === 'across' && car.size === 1)
      .flatMap((car) => scene.cars.filter((other) => other.way === 'across' && other.row === car.row && other.column === car.column + 1).map((other) => other.picture.left - (car.picture.left + car.picture.width)))
    const reach = tapReach(scene.farRow, scene.gap, scene.target)
    const taps = scene.cars.map(({ id, tap }) => ({ car: id, width: round(tap.width), height: round(tap.height) }))
    const cars = {
      acrossFar: pair(carWidth('across', 0), ref.across.far),
      acrossNear: pair(carWidth('across', scene.rows - 1), ref.across.near),
      alongFar: pair(carWidth('along', 0), ref.along.far),
      alongNear: pair(carWidth('along', scene.rows - 1), ref.along.near),
    }
    const parking = {
      asphaltBottom: pair(scene.asphalt.near, ref.asphalt.bottom),
      asphaltTop: pair(scene.asphalt.far, ref.asphalt.top),
      outerLineBottom: pair(scene.lines.near, ref.lines.bottom),
      outerLineTop: pair(scene.lines.far, ref.lines.top),
      topPerBottom: { sketch: round(scene.lines.far / scene.lines.near, 3), reference: round(ref.lines.top / ref.lines.bottom, 3) },
      backRowSmallerPercent: { sketch: round((1 - scene.rowWidths.far / scene.rowWidths.near) * 100), reference: round((1 - ref.rows.far / ref.rows.near) * 100), method: 'the outer line at the middle of the far row against the near row' },
      asphaltFrom: atHeight(scene.asphalt.top, ref.asphalt.from),
      asphaltTo: atHeight(scene.asphalt.bottom, ref.asphalt.to),
    }
    const ferries = scene.ferries.map((ferry, index) => ({
      width: pair(ferry.width, ref.ferries[index].right - ref.ferries[index].left),
      middle: pair(ferry.left + ferry.width / 2, (ref.ferries[index].left + ref.ferries[index].right) / 2),
      ramp: { left: pair(scene.ramps[index].left, ref.ramps[index].left), right: pair(scene.ramps[index].right, ref.ramps[index].right) },
      quay: atHeight(scene.ramps[index].bottom, ref.quay),
    }))
    const boosters = scene.boosters.map((button, index) => ({
      size: pair(button.width, ref.boosters.size),
      middle: pair(button.left + button.width / 2, ref.boosters.middles[index]),
      height: atHeight(button.top + button.height / 2, ref.boosters.middle),
    }))
    const measured = {
      shot: `sketch6-${name}`,
      level: `${LEVEL.port}/${LEVEL.level}`,
      window: viewport,
      method:
        'lengths and places across as shares of the window width (the reference: of its 941 px), heights as shares of the window height (of its 1672 px); apart in percentage points of the window, off in % of the reference',
      // The addition to sketch 6, c: the parking within 3 points of the window width, a car within 10 % of its size.
      within: {
        parkingPoints: Math.max(...[parking.asphaltBottom, parking.asphaltTop, parking.outerLineBottom, parking.outerLineTop].map((value) => Math.abs(value.apartPoints))),
        carPercent: Math.max(...Object.values(cars).map((value) => Math.abs(value.offPercent))),
        ferryPoints: Math.max(...ferries.flatMap((ferry) => [ferry.width, ferry.middle, ferry.ramp.left, ferry.ramp.right, ferry.quay].map((value) => Math.abs(value.apartPoints)))),
        boosterPoints: Math.max(...boosters.flatMap((button) => [button.size, button.middle, button.height].map((value) => Math.abs(value.apartPoints)))),
      },
      parking,
      cars: { ...cars, apartNoseToTail: pair(meanOf(apart), ref.across.apart) },
      lines: { sketchPx: round(scene.line, 2), ...pair(scene.line, ref.line) },
      arrows: {
        method: 'every arrow in front of a car; as large as in the reference where the room in front of the car takes it, else as long as that room',
        overCar: scene.arrows.filter((arrow) => arrow.overCar).length,
        each: scene.arrows.map(({ car, front, length, head }) => ({ car, front, length: pair(length, ref.arrow.length), head: pair(head, ref.arrow.head) })),
      },
      decks: {
        places: scene.decks,
        carOfFerry: { sketch: scene.deckCars.map((width) => round(width / scene.ferries[0].width, 3)), reference: round(ref.deckCar / (ref.ferries[0].right - ref.ferries[0].left), 3) },
      },
      ferries,
      rampChevrons: scene.rampChevrons.map((chevrons, index) => ({
        width: pair(chevrons.width, ref.rampChevrons.width),
        height: pair(chevrons.height, ref.rampChevrons.height),
        ofRamp: { sketch: round(chevrons.width / scene.ramps[index].width, 3), reference: round(ref.rampChevrons.width / (ref.ramps[index].right - ref.ramps[index].left), 3) },
      })),
      boosters,
      tapAreas: {
        method: 'the box of each car on screen (its cells); a small car takes taps up to `reach` around it besides (layout.ts tapReach)',
        reach: round(reach, 1),
        smallest: { width: Math.min(...taps.map((tap) => tap.width)), height: Math.min(...taps.map((tap) => tap.height)) },
        more: { width: round(scene.more.width), height: round(scene.more.height) },
        cars: taps,
      },
    }
    writeFileSync(`${OUTPUT}/measure6-${name}.json`, `${JSON.stringify(measured, null, 2)}\n`)
    await besideReference(page, png, viewport, `${OUTPUT}/sketch6-${name}.png`)
  })
}

test('sketch6-overlay-432x768: the reference half transparent over the screen', async ({ page }) => {
  test.setTimeout(120_000)
  await page.setViewportSize(OVERLAY)
  const errors = await openShot(page, LEVEL.port, LEVEL.level, LEVEL.number, `?now=${TEST_NOW}&reference`)
  await page.locator('.reference-overlay').evaluate((image: HTMLImageElement) => image.decode())
  await page.screenshot({ path: `${OUTPUT}/sketch6-overlay-432x768.png` })
  expect(errors).toEqual([])
})
