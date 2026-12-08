import { expect, test, type Page } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import campaign from '../src/content/campaign.json' with { type: 'json' }
import { REFERENCE, besideReference, deltaE2000, describe, hueGap, meanColours, oklch, openShot, round, type Rect } from './sketch-measure.ts'

// Sketch 3 of v1.4 for Petr (BRIEF v1.4, "Po náčrtu 2: parkoviště a fronta ve 3D"): the parking and the waiting row as
// planes in perspective, level 5 (rovinj/5) on a phone beside the reference, measured against it. Written to
// docs/design/v14/:
//   sketch3-plane-l5-390x844.png   the screenshot (left) beside the reference (right)
//   measure3-plane-l5-390x844.json the reference against the sketch: widths of the far and near edges of the parking and
//                                  the waiting row, depths of the rows, light far and near, car against its bay per row,
//                                  the face of the curb and the tap areas on screen
// Not part of the normal run:
//   SCREENS=1 E2E_PORT=43480 npx playwright test e2e/plane-sketch.spec.ts

test.skip(!process.env.SCREENS, 'Set SCREENS=1 to make the plane sketch.')
test.use({ reducedMotion: 'reduce' })

const OUTPUT = 'docs/design/v14'
const VIEWPORT = { width: 390, height: 844 }

/**
 * Measured on the reference (941 × 1672) from profiles of its pixels: the outer white line of the parking runs at
 * y 885.5 (top) and 1446.5 (bottom), its sides through x 76 / 63 / 29 / 18 (left, at y 907 / 1012 / 1312 / 1422) and
 * 872 / 890.5 / 908 / 920 (right, at y 1012 / 1162 / 1312 / 1422), fitted by straight lines. The lines between its
 * rows lie at y 1042 and 1259. The outer lines of the waiting places run at y 710.5 and 829.5, their outer sides through
 * x 158.5 / 155.5 (left, at y 719 / 737) and 787.5 / 791.5 / 801.5 / 804.5 (right, at y 719 / 737 / 797 / 813). The
 * curb between the waiting row and the parking shows its top face at y 843–865 and its dark front face at y 866–871.
 */
const REFERENCE_PLANE = {
  parking: { top: { y: 885.5, left: 78.4, right: 857.2 }, bottom: { y: 1446.5, left: 15.4, right: 922.7 }, rows: [885.5, 1042, 1259, 1446.5] },
  queue: { top: { y: 710.5, left: 159.9, right: 786 }, bottom: { y: 829.5, left: 140, right: 807.5 } },
  curbFace: 6,
  /** Each car of the parking, its row (0 far) and its way (across the row or along it): the box to find its body in. */
  cars: [
    { row: 0, way: 'across', box: { left: 80, top: 940, width: 205, height: 40 } },
    { row: 0, way: 'across', box: { left: 660, top: 940, width: 200, height: 40 } },
    { row: 0, way: 'along', box: { left: 525, top: 960, width: 105, height: 30 } },
    { row: 1, way: 'across', box: { left: 245, top: 1140, width: 205, height: 40 } },
    { row: 1, way: 'across', box: { left: 495, top: 1140, width: 205, height: 40 } },
    { row: 1, way: 'along', box: { left: 75, top: 1120, width: 110, height: 40 } },
    { row: 1, way: 'along', box: { left: 760, top: 1120, width: 110, height: 40 } },
    { row: 2, way: 'across', box: { left: 30, top: 1330, width: 215, height: 40 } },
    { row: 2, way: 'across', box: { left: 260, top: 1330, width: 210, height: 40 } },
    { row: 2, way: 'across', box: { left: 520, top: 1330, width: 220, height: 40 } },
    { row: 2, way: 'along', box: { left: 770, top: 1320, width: 115, height: 40 } },
  ] as { row: number; way: 'across' | 'along'; box: Rect }[],
}

/** x of the left and right side of the reference parking at `y`, on the straight lines through its corners. */
function referenceSides(y: number): [number, number] {
  const { top, bottom } = REFERENCE_PLANE.parking
  const at = (from: number, to: number) => from + ((to - from) * (y - top.y)) / (bottom.y - top.y)
  return [at(top.left, bottom.left), at(top.right, bottom.right)]
}

/**
 * The geometry of the planes on screen: the corners of the painted grid and of the waiting places, the lines between
 * the rows, each car with its bay and picture, and the bands to sample the light in, all projected through the
 * transforms of the planes.
 */
function readPlanes(page: Page) {
  return page.evaluate(() => {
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
    /** Points of the plane `element` (px from the top left of its box) on screen, through its 3D transform. */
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
    const rect = (element: Element) => {
      const { left, top, width, height } = element.getBoundingClientRect()
      return { left, top, width, height }
    }
    const board = document.querySelector<HTMLElement>('.board')!
    const slots = document.querySelector<HTMLElement>('.queue-slots')!
    const game = document.querySelector<HTMLElement>('section.game')!
    const cols = Number(getComputedStyle(game).getPropertyValue('--cols'))
    const gap = Number.parseFloat(getComputedStyle(game).getPropertyValue('--grid-gap'))
    const lots = [...board.querySelectorAll<HTMLElement>('.lot')]
    const rows = lots.length / cols
    const lotBoxes = flat(board, lots)
    // The painted lines lie in the middle of the gaps, so the outer line is the grid widened by half a gap.
    const left = lotBoxes[0].left - gap / 2
    const right = lotBoxes[cols - 1].right + gap / 2
    const lineYs = [...Array.from({ length: rows }, (_, row) => lotBoxes[row * cols].top - gap / 2), lotBoxes.at(-1)!.bottom + gap / 2]
    const [topLeft, topRight, bottomLeft, bottomRight] = project(board, [
      [left, lineYs[0]],
      [right, lineYs[0]],
      [left, lineYs.at(-1)!],
      [right, lineYs.at(-1)!],
    ])
    const rowLines = project(
      board,
      lineYs.map((y) => [left, y]),
    ).map((point) => point.y)
    const places = flat(slots, [...slots.querySelectorAll('.slot')])
    // The places are laid out from the right (the first waits nearest the ramps), so take the outermost.
    const [placesLeft, placesRight] = [Math.min(...places.map((place) => place.left)), Math.max(...places.map((place) => place.right))]
    const [placesTop, placesBottom] = [Math.min(...places.map((place) => place.top)), Math.max(...places.map((place) => place.bottom))]
    const [queueTopLeft, queueTopRight, queueBottomLeft, queueBottomRight] = project(slots, [
      [placesLeft, placesTop],
      [placesRight, placesTop],
      [placesLeft, placesBottom],
      [placesRight, placesBottom],
    ])
    // The inner face of the far curb: 25 of the 109 px of its band, below its top face of 84 that ends at the edge of
    // the asphalt (game.css `--curb-far`), the top face 0.12 of a cell deep.
    const curbTop = Number.parseFloat(getComputedStyle(game).getPropertyValue('--cell')) * 0.12
    const [faceTop, faceBottom] = project(board, [
      [left, 0],
      [left, curbTop * (25 / 84)],
    ])
    // The way of a car from its sprite: one seen from the side lies across the row.
    const wayOf = (car: Element) => (car.querySelector('.vehicle-sprite[src*="-left-"]') ? 'across' : 'along')
    const carEls = [...board.querySelectorAll<HTMLElement>('.car[data-size="1"]')]
    const carBoxes = flat(board, carEls)
    const rowHeight = lotBoxes[cols].top - lotBoxes[0].top
    const cars = carEls.map((car, index) => ({
      id: car.dataset.car ?? '',
      way: wayOf(car),
      row: Math.round((carBoxes[index].top - lotBoxes[0].top) / rowHeight),
      bay: rect(car),
      picture: rect(car.querySelector('.car-body')!),
    }))
    const rowBand = (row: number, share: number, from: 'top' | 'bottom') => {
      const boxes = lots.slice(row * cols, row * cols + cols).map((lot) => lot.getBoundingClientRect())
      const [top, bottom] = [Math.min(...boxes.map((box) => box.top)), Math.max(...boxes.map((box) => box.bottom))]
      const [x0, x1] = [Math.min(...boxes.map((box) => box.left)), Math.max(...boxes.map((box) => box.right))]
      const height = (bottom - top) * share
      return { left: x0, top: from === 'top' ? top : bottom - height, width: x1 - x0, height }
    }
    return {
      parking: { topLeft, topRight, bottomLeft, bottomRight, rowLines, farCellWidth: (topRight.x - topLeft.x) / cols },
      queue: { topLeft: queueTopLeft, topRight: queueTopRight, bottomLeft: queueBottomLeft, bottomRight: queueBottomRight },
      curbFace: faceBottom.y - faceTop.y,
      cars,
      queueCars: [...document.querySelectorAll('.queue .car')].map((car) => ({ id: (car as HTMLElement).dataset.car ?? '', way: wayOf(car), picture: rect(car.querySelector('.car-body')!) })),
      light: { far: rowBand(0, 0.25, 'top'), near: rowBand(rows - 1, 0.25, 'bottom') },
      board: rect(board),
      queueBox: rect(slots),
    }
  })
}

/** The widest row of saturated pixels (a car body, its chrome left out) in each box of a PNG, in px. */
function bodyWidths(page: Page, png: Buffer, boxes: Rect[]): Promise<number[]> {
  return page.evaluate(
    async ({ data, boxes }) => {
      const image = new Image()
      image.src = `data:image/png;base64,${data}`
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      const context = canvas.getContext('2d')!
      context.drawImage(image, 0, 0)
      return boxes.map((box) => {
        const [left, top, width, height] = [box.left, box.top, box.width, box.height].map(Math.round)
        const { data: pixels } = context.getImageData(left, top, width, height)
        let widest = 0
        for (let y = 0; y < height; y++) {
          let [first, last] = [-1, -1]
          for (let x = 0; x < width; x++) {
            const index = (y * width + x) * 4
            const [r, g, b] = [pixels[index], pixels[index + 1], pixels[index + 2]]
            if (Math.max(r, g, b) - Math.min(r, g, b) <= 70) continue
            if (first < 0) first = x
            last = x
          }
          if (first >= 0) widest = Math.max(widest, last - first + 1)
        }
        return widest
      })
    },
    { data: png.toString('base64'), boxes },
  )
}

const lightOf = (rgb: number[]) => round(oklch(rgb).l * 100)
const ratio = (value: number, of: number) => round(value / of, 3)

test.beforeAll(() => mkdirSync(OUTPUT, { recursive: true }))

test('plane-l5-390x844: rovinj/5, the parking and the waiting row in perspective beside the reference, measured', async ({ page }) => {
  await page.setViewportSize(VIEWPORT)
  const errors = await openShot(page, campaign[0], 5, 5)
  const planes = await readPlanes(page)
  const png = await page.screenshot({ type: 'png' })
  expect(errors).toEqual([])
  const referencePng = readFileSync(REFERENCE)

  // The parking and the waiting row: far edge against near edge, and the depth of each row against its neighbours.
  const { parking, queue } = planes
  const sketchRows = parking.rowLines.slice(1).map((y, index) => y - parking.rowLines[index])
  const referenceRows = REFERENCE_PLANE.parking.rows.slice(1).map((y, index) => y - REFERENCE_PLANE.parking.rows[index])
  const rowShares = (rows: number[]) => ({
    rows: rows.map((depth) => round(depth)),
    farToMiddle: ratio(rows[0], rows[1]),
    middleToNear: ratio(rows[1], rows[2]),
  })
  const refParking = REFERENCE_PLANE.parking
  const refQueue = REFERENCE_PLANE.queue
  const refFarCell = (refParking.top.right - refParking.top.left) / 4

  // Light: the far quarter of the far row and the near quarter of the near row, asphalt pixels only.
  const referenceLight = [
    { left: 90, top: 892, width: 780, height: 43 },
    { left: 40, top: 1400, width: 860, height: 46 },
  ]
  const [[refFar, refNear], [far, near], [refAsphalt], [sketchAsphalt]] = await Promise.all([
    meanColours(page, referencePng, referenceLight, 'asphalt'),
    meanColours(page, png, [planes.light.far, planes.light.near], 'asphalt'),
    meanColours(page, referencePng, [{ left: 60, top: 900, width: 820, height: 530 }], 'asphalt'),
    meanColours(page, png, [planes.board], 'asphalt'),
  ])

  // A car against its bay, per row: the width of its body against the near edge of its bay.
  const [refBodies, sketchBodies] = await Promise.all([
    bodyWidths(page, referencePng, REFERENCE_PLANE.cars.map(({ box }) => box)),
    // Within its bay only: the roof of a far car rises past the bay onto the stone of the curb, which is as saturated
    // as a body.
    bodyWidths(
      page,
      png,
      planes.cars.map(({ picture, bay }) => {
        const top = Math.max(picture.top, bay.top)
        return { left: picture.left, top, width: picture.width, height: picture.top + picture.height - top }
      }),
    ),
  ])
  const referenceBay = (row: number) => {
    const [left, right] = referenceSides(refParking.rows[row + 1])
    return (right - left) / 4
  }
  const perRow = (entries: { row: number; way: string; share: number }[]) =>
    Object.fromEntries(
      ['across', 'along'].map((way) => [
        way,
        [0, 1, 2].map((row) => {
          const found = entries.filter((entry) => entry.row === row && entry.way === way).map((entry) => entry.share)
          return found.length > 0 ? round(found.reduce((sum, share) => sum + share, 0) / found.length, 3) : null
        }),
      ]),
    )
  const referenceCars = perRow(REFERENCE_PLANE.cars.map(({ row, way }, index) => ({ row, way, share: refBodies[index] / referenceBay(row) })))
  const sketchCars = perRow(planes.cars.map(({ row, way, bay }, index) => ({ row, way, share: sketchBodies[index] / bay.width })))
  const off = (sketch: (number | null)[], reference: (number | null)[]) =>
    sketch.map((value, index) => (value === null || reference[index] === null ? null : round((value / reference[index]! - 1) * 100)))

  const taps = planes.cars.map(({ id, bay }) => ({ car: id, width: round(bay.width), height: round(bay.height) }))
  const farRow = planes.cars.filter((car) => car.row === 0)
  const measured = {
    shot: 'plane-l5-390x844',
    level: `${campaign[0]}/5`,
    window: VIEWPORT,
    technique: 'CSS 3D: each plane `perspective(P) rotateX(16deg)` about its near edge (layout.ts PLANE), cars upright by rotateX(-16deg) about the near edge of their bay',
    parking: {
      reference: {
        farWidth: round(refParking.top.right - refParking.top.left),
        nearWidth: round(refParking.bottom.right - refParking.bottom.left),
        farToNear: ratio(refParking.top.right - refParking.top.left, refParking.bottom.right - refParking.bottom.left),
        height: round(refParking.bottom.y - refParking.top.y),
        ...rowShares(referenceRows),
      },
      sketch: {
        farWidth: round(parking.topRight.x - parking.topLeft.x),
        nearWidth: round(parking.bottomRight.x - parking.bottomLeft.x),
        farToNear: ratio(parking.topRight.x - parking.topLeft.x, parking.bottomRight.x - parking.bottomLeft.x),
        height: round(parking.bottomLeft.y - parking.topLeft.y),
        ...rowShares(sketchRows),
      },
    },
    queue: {
      reference: { farToNear: ratio(refQueue.top.right - refQueue.top.left, refQueue.bottom.right - refQueue.bottom.left), heightToNearWidth: ratio(refQueue.bottom.y - refQueue.top.y, refQueue.bottom.right - refQueue.bottom.left) },
      sketch: {
        farToNear: ratio(queue.topRight.x - queue.topLeft.x, queue.bottomRight.x - queue.bottomLeft.x),
        heightToNearWidth: ratio(queue.bottomLeft.y - queue.topLeft.y, queue.bottomRight.x - queue.bottomLeft.x),
      },
    },
    light: {
      reference: { far: describe(refFar), near: describe(refNear), oklchLightnessFar: lightOf(refFar), oklchLightnessNear: lightOf(refNear) },
      sketch: { far: describe(far), near: describe(near), oklchLightnessFar: lightOf(far), oklchLightnessNear: lightOf(near) },
    },
    asphalt: {
      reference: describe(refAsphalt),
      sketch: describe(sketchAsphalt),
      hueGapDegrees: round(hueGap(oklch(refAsphalt).h, oklch(sketchAsphalt).h)),
      deltaE2000: round(deltaE2000(refAsphalt, sketchAsphalt), 2),
    },
    carToBay: {
      method: 'widest row of saturated pixels of the body (chrome left out) against the near edge of its bay; rows from far (0) to near (2)',
      reference: referenceCars,
      sketch: sketchCars,
      offFromReferencePercent: { across: off(sketchCars.across, referenceCars.across), along: off(sketchCars.along, referenceCars.along) },
      queueAgainstFarRow: {
        method: 'the upright picture of a car, its cell at its place, on screen: the same size means the same car size',
        queue: planes.queueCars.map(({ id, picture }) => ({ car: id, width: round(picture.width), height: round(picture.height) })),
        farRow: farRow.map(({ id, picture }) => ({ car: id, width: round(picture.width), height: round(picture.height) })),
      },
    },
    curbFace: {
      reference: { px: REFERENCE_PLANE.curbFace, perFarCell: ratio(REFERENCE_PLANE.curbFace, refFarCell) },
      sketch: { px: round(planes.curbFace, 2), perFarCell: ratio(planes.curbFace, parking.farCellWidth) },
    },
    tapAreas: {
      smallest: { width: Math.min(...taps.map((tap) => tap.width)), height: Math.min(...taps.map((tap) => tap.height)) },
      cars: taps,
    },
  }
  writeFileSync(`${OUTPUT}/measure3-plane-l5-390x844.json`, `${JSON.stringify(measured, null, 2)}\n`)
  await besideReference(page, png, VIEWPORT, `${OUTPUT}/sketch3-plane-l5-390x844.png`)
})
