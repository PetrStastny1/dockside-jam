import { expect, test, type Page } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import campaign from '../src/content/campaign.json' with { type: 'json' }
import { tapReach } from '../src/game/render/layout.ts'
import { REFERENCE_SIZE, besideReference, openShot, round } from './sketch-measure.ts'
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

/**
 * Measured on the reference (941 × 1672 px) from its pixels:
 * - the asphalt of the parking from y 871 to 1467, x 57–884 at its top and about 11–930 at its bottom (under the
 *   flowers at the left, so taken by the right edge);
 * - its outer white line 778.8 px wide at the top (y 885.5) and 907.3 px at the bottom (y 1446.5), 789 px at the middle
 *   of the far row (y 963) and 887 px at the middle of the near row (y 1370);
 * - the white lines 7 px thick; the arrows 68 px long, their head 34 px wide;
 * - cars across the rows 173 px long in the far row (yellow), 185 and 197 px in the near row (green, blue), 31 px
 *   apart nose to tail (x 227 and 258); cars along the rows 91 px wide in the far row (green), 92 and 99 px in the
 *   middle row (red, blue), 100 px in the near row (yellow);
 * - the ferries 313 px wide, x 157–470 and 534–846, their ramps from x 225–400 and 609–790 down to the quay at y 661,
 *   the two chevrons on a ramp 50 × 45 px;
 *   a car on a deck 63.5 px, the places of a deck in 2 columns;
 * - the round boosters 141 px across, their middles at x 360 and 573, y 1577.
 */
const REFERENCE6 = {
  asphalt: { top: 827, bottom: 919, from: 871, to: 1467 },
  lines: { top: 778.8, bottom: 907.3 },
  rows: { far: 789, near: 887 },
  line: 7,
  arrow: { length: 68, head: 34 },
  across: { far: 173, near: 191, apart: 31 },
  along: { far: 91, near: 100 },
  ferries: [
    { left: 157, right: 470 },
    { left: 534, right: 846 },
  ],
  ramps: [
    { left: 225, right: 400 },
    { left: 609, right: 790 },
  ],
  quay: 661,
  rampChevrons: { width: 50, height: 45 },
  deckCar: 63.5,
  boosters: { size: 141, middles: [360, 573], middle: 1577 },
}

function readScene(page: Page) {
  return page.evaluate(() => {
    const project = (element: HTMLElement, points: [number, number][]) => {
      const style = getComputedStyle(element)
      const matrix = new DOMMatrix(style.transform)
      const [originX, originY] = style.transformOrigin.split(' ').map(Number.parseFloat)
      element.style.transform = 'none'
      const box = element.getBoundingClientRect()
      element.style.transform = ''
      return points.map(([x, y]) => {
        const point = matrix.transformPoint(new DOMPoint(x - originX, y - originY, 0, 1))
        return { x: box.left + originX + point.x / point.w, y: box.top + originY + point.y / point.w }
      })
    }
    /** Boxes of `parts` in the plane `element` (px from the top left of its box), read with the plane laid flat. */
    const flat = (element: HTMLElement, parts: Element[]) => {
      element.style.transform = 'none'
      const origin = element.getBoundingClientRect()
      const boxes = parts.map((part) => {
        const box = part.getBoundingClientRect()
        return { left: box.left - origin.left, top: box.top - origin.top, right: box.right - origin.left, bottom: box.bottom - origin.top }
      })
      element.style.transform = ''
      return boxes
    }
    /** Far and near width on screen of a box in a plane, and its top and bottom on screen. */
    const trapezoid = (plane: HTMLElement, box: { left: number; top: number; right: number; bottom: number }) => {
      const [topLeft, topRight, bottomLeft, bottomRight] = project(plane, [
        [box.left, box.top],
        [box.right, box.top],
        [box.left, box.bottom],
        [box.right, box.bottom],
      ])
      return { far: topRight.x - topLeft.x, near: bottomRight.x - bottomLeft.x, top: topLeft.y, bottom: bottomLeft.y }
    }
    const pictureOf = (image: HTMLImageElement) => {
      const box = image.getBoundingClientRect()
      const scale = Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight)
      const [width, height] = [image.naturalWidth * scale, image.naturalHeight * scale]
      return { left: box.left + (box.width - width) / 2, top: box.bottom - height, width, height }
    }
    const boxOf = (element: Element) => {
      const { left, top, right, bottom, width, height } = element.getBoundingClientRect()
      return { left, top, right, bottom, width, height }
    }
    const board = document.querySelector<HTMLElement>('.board')!
    const style = getComputedStyle(document.querySelector<HTMLElement>('section.game')!)
    const cols = Number(style.getPropertyValue('--cols'))
    const gap = Number.parseFloat(style.getPropertyValue('--grid-gap'))
    const lots = [...board.querySelectorAll<HTMLElement>('.lot')]
    const rows = lots.length / cols
    const lotBoxes = flat(board, lots)
    const [first, last] = [lotBoxes[0], lotBoxes[lotBoxes.length - 1]]
    // The outer white line on the middle of the gap around the grid (game.css `.board::after`).
    const lines = trapezoid(board, { left: first.left - gap / 2, top: first.top - gap / 2, right: last.right + gap / 2, bottom: last.bottom + gap / 2 })
    /** Width on screen of the outer line at the middle of a row. */
    const rowWidth = (row: number) => {
      const [left, right] = [lotBoxes[row * cols], lotBoxes[row * cols + cols - 1]]
      const middle = (left.top + left.bottom) / 2
      const [a, b] = project(board, [
        [left.left - gap / 2, middle],
        [right.right + gap / 2, middle],
      ])
      return b.x - a.x
    }
    const cars = [...board.querySelectorAll<HTMLElement>('.car')].map((car) => {
      const dir = car.dataset.dir ?? ''
      const picture = pictureOf(car.querySelector<HTMLImageElement>('.vehicle-sprite')!)
      return { id: car.dataset.car ?? '', way: dir === 'N' || dir === 'S' ? 'along' : 'across', row: Number.parseInt(car.style.gridRow, 10) - 1, column: Number.parseInt(car.style.gridColumn, 10) - 1, size: Number(car.dataset.size), picture, tap: boxOf(car) }
    })
    // Every painted arrow in front of a car, and whether it reaches over the picture of any car.
    // In a free cell the arrow picture, elsewhere its head with as much stem as fits (game.css `.car-chevron`).
    const arrows = [...board.querySelectorAll<HTMLElement>('.car:not([data-moving])')].flatMap((car) => {
      const arrow = car.querySelector(car.dataset.front === 'free' ? '.arrow-paint' : '.car-chevron')
      if (!arrow) return []
      const box = arrow.getBoundingClientRect()
      const dir = car.dataset.dir
      const overCar = cars.some(({ picture }) => box.right > picture.left + 0.5 && box.left < picture.left + picture.width - 0.5 && box.bottom > picture.top + 0.5 && box.top < picture.top + picture.height - 0.5)
      const [length, head] = dir === 'N' || dir === 'S' ? [box.height, box.width] : [box.width, box.height]
      return [{ car: car.dataset.car ?? '', front: car.dataset.front ?? '', length, head, overCar }]
    })
    const lane = board.querySelector('.lane')
    const [farTop, farBottom] = project(board, [
      [first.left, first.top],
      [first.left, first.bottom],
    ])
    return {
      window: { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight },
      rows,
      gap,
      target: Number.parseFloat(style.getPropertyValue('--target-min')),
      // The asphalt as seen: as wide as the plane at its near edge, its layer wider at its far edge (game.css).
      asphalt: { ...trapezoid(board, { left: 0, top: 0, right: board.offsetWidth, bottom: board.offsetHeight }), far: trapezoid(board, flat(board, [board.querySelector('.asphalt')!])[0]).far },
      lines,
      rowWidths: { far: rowWidth(0), near: rowWidth(rows - 1) },
      line: lane ? Math.max(...(['borderLeftWidth', 'borderTopWidth'] as const).map((side) => Number.parseFloat(getComputedStyle(lane, '::before')[side]))) : 0,
      cars,
      arrows,
      // A deck shows a place per unit of the capacity of its ferry, in 2 columns where it has more than one.
      decks: [...document.querySelectorAll<HTMLElement>('.berth .deck')].map((deck) => {
        const units = [...deck.querySelectorAll<HTMLElement>('.deck-unit')]
        return { places: units.length, columns: new Set(units.map((unit) => unit.style.gridColumn)).size }
      }),
      deckCars: [...document.querySelectorAll<HTMLElement>('.deck-unit[data-filled] .deck-sprite')].map((image) => pictureOf(image as HTMLImageElement).width),
      ferries: [...document.querySelectorAll<HTMLElement>('.berth .hull-sprite')].map((image) => pictureOf(image as HTMLImageElement)),
      ramps: [...document.querySelectorAll('.berth .ramp-body')].map(boxOf),
      boosters: [...document.querySelectorAll('.tools > .tool-round')].map(boxOf),
      more: boxOf(document.querySelector('[data-tool="more"]')!),
      rampChevrons: [...document.querySelectorAll('.berth .ramp-chevrons .chevron-paint')].map(boxOf),
      farRow: farBottom.y - farTop.y,
    }
  })
}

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
