import { expect, test, type Page } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import campaign from '../src/content/campaign.json' with { type: 'json' }
import { REFERENCE, REFERENCE_SIZE, besideReference, deltaE2000, describe, hueGap, meanColours, oklch, openShot, round, type Rect } from './sketch-measure.ts'

// Sketch 4 of v1.4 for Petr (BRIEF v1.4, "Po náčrtu 3: ještě ne"): the game screen at level 5 (rovinj/5) on a phone
// (390 × 844) and on a 9:16 window (432 × 768, where the reference at the same height is as wide, so the two compare
// 1:1), each beside the reference and measured against it. Written to docs/design/v14/:
//   sketch4-l5-<w>x<h>.png    the screenshot (left) beside the reference (right)
//   measure4-l5-<w>x<h>.json  the reference against the sketch: the cell (px and share of the window width), a car in its
//                             cell, the ferry against the window width, far against near width of the parking and the
//                             waiting row (painted lines and outer curb), the front face of the curb, light and colour
//                             of the asphalt and the tap areas on screen
// Not part of the normal run:
//   SCREENS=1 E2E_PORT=43480 npx playwright test e2e/sketch4.spec.ts

test.skip(!process.env.SCREENS, 'Set SCREENS=1 to make sketch 4.')
test.use({ reducedMotion: 'reduce' })

const OUTPUT = 'docs/design/v14'
const WINDOWS = [
  { width: 390, height: 844 },
  { width: 432, height: 768 },
]

/**
 * Measured on the reference (941 × 1672) from profiles of its pixels: the outer white line of the parking runs at
 * y 885.5 (top) and 1446.5 (bottom), its sides through x 76 / 63 / 29 / 18 (left, at y 907 / 1012 / 1312 / 1422) and
 * 872 / 890.5 / 908 / 920 (right, at y 1012 / 1162 / 1312 / 1422), fitted by straight lines. The lines between its
 * rows lie at y 1042 and 1259. The outer lines of the waiting places run at y 710.5 and 829.5, their outer sides through
 * x 158.5 / 155.5 (left, at y 719 / 737) and 787.5 / 791.5 / 801.5 / 804.5 (right, at y 719 / 737 / 797 / 813). The
 * curb between the waiting row and the parking shows its top face at y 843–865 and its dark front face at y 866–871.
 * The ferries are 313 px wide (the round buttons 140 px, layout.ts `ROUND_BUTTON`).
 */
const REFERENCE_PLANE = {
  parking: { top: { y: 885.5, left: 78.4, right: 857.2 }, bottom: { y: 1446.5, left: 15.4, right: 922.7 }, rows: [885.5, 1042, 1259, 1446.5] },
  queue: { top: { y: 710.5, left: 159.9, right: 786 }, bottom: { y: 829.5, left: 140, right: 807.5 } },
  curbFace: 6,
  ferry: 313,
  /** The cars of the reference parking by row (0 far) and column, lying across the row or along it. */
  cars: [
    { row: 0, column: 0, way: 'across' },
    { row: 0, column: 2, way: 'along' },
    { row: 0, column: 3, way: 'across' },
    { row: 1, column: 0, way: 'along' },
    { row: 1, column: 1, way: 'across' },
    { row: 1, column: 2, way: 'across' },
    { row: 1, column: 3, way: 'along' },
    { row: 2, column: 0, way: 'across' },
    { row: 2, column: 1, way: 'across' },
    { row: 2, column: 2, way: 'across' },
    { row: 2, column: 3, way: 'along' },
  ] as { row: number; column: number; way: 'across' | 'along' }[],
}

/** x of the left and right side of the reference parking at `y`, on the straight lines through its corners. */
function referenceSides(y: number): [number, number] {
  const { top, bottom } = REFERENCE_PLANE.parking
  const at = (from: number, to: number) => from + ((to - from) * (y - top.y)) / (bottom.y - top.y)
  return [at(top.left, bottom.left), at(top.right, bottom.right)]
}

/** The cell of the reference parking at `row` and `column`: its box between the row lines and its middle width. */
function referenceCell(row: number, column: number): { box: Rect; width: number; depth: number } {
  const [top, bottom] = [REFERENCE_PLANE.parking.rows[row], REFERENCE_PLANE.parking.rows[row + 1]]
  const [left, right] = referenceSides((top + bottom) / 2)
  const width = (right - left) / 4
  return { box: { left: left + column * width, top, width, height: bottom - top }, width, depth: bottom - top }
}

/**
 * The geometry on screen: the corners of the painted grid, of the outer curb of the parking and of the waiting row, the
 * lines between the rows, each car with its bay, its tap area and its picture, the ferries and the bands to sample the
 * light in, all projected through the transforms of the planes.
 */
function readScene(page: Page) {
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
    /** The outer edges of the curb of a plane (its 9-slice `::before`), far and near, on screen. */
    const curbOf = (plane: HTMLElement) => {
      const curb = getComputedStyle(plane, '::before')
      const [top, right, bottom, left] = [curb.top, curb.right, curb.bottom, curb.left].map(Number.parseFloat)
      const [width, height] = [plane.offsetWidth, plane.offsetHeight]
      const [topLeft, topRight, bottomLeft, bottomRight] = project(plane, [
        [left, top],
        [width - right, top],
        [left, height - bottom],
        [width - right, height - bottom],
      ])
      return { far: topRight.x - topLeft.x, near: bottomRight.x - bottomLeft.x }
    }
    /** The picture in an `img` drawn with `object-fit: contain` at the bottom of its box: its box on screen. */
    const pictureOf = (image: HTMLImageElement) => {
      const box = image.getBoundingClientRect()
      const scale = Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight)
      const [width, height] = [image.naturalWidth * scale, image.naturalHeight * scale]
      return { left: box.left + (box.width - width) / 2, top: box.bottom - height, width, height }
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
    // The inner face of the far curb: from the edge of the asphalt, where its top face ends, down by the rest of its band
    // (game.css `--curb-far` less `--curb-top`), read in the plane by a probe.
    const probe = document.createElement('span')
    probe.style.cssText = 'position: absolute; height: calc(var(--curb-far) - var(--curb-top))'
    board.append(probe)
    const [{ top: faceStart, bottom: faceEnd }] = flat(board, [probe])
    const face = faceEnd - faceStart
    probe.remove()
    const [faceTop, faceBottom] = project(board, [
      [left, 0],
      [left, face],
    ])
    // The way of a car from its sprite: one seen from the side lies across the row.
    const wayOf = (car: Element) => (car.querySelector('.vehicle-sprite[src*="-left-"]') ? 'across' : 'along')
    const carEls = [...board.querySelectorAll<HTMLElement>('.car[data-size="1"]')]
    const carBoxes = flat(board, carEls)
    const rowHeight = lotBoxes[cols].top - lotBoxes[0].top
    const cars = carEls.map((car, index) => {
      const box = carBoxes[index]
      const [farLeft, farRight, nearLeft, nearRight] = project(board, [
        [box.left, box.top],
        [box.right, box.top],
        [box.left, box.bottom],
        [box.right, box.bottom],
      ])
      return {
        id: car.dataset.car ?? '',
        way: wayOf(car),
        row: Math.round((box.top - lotBoxes[0].top) / rowHeight),
        /** The bay on screen: as wide as its edges in the middle, as deep as drawn. */
        bay: { width: (farRight.x - farLeft.x + nearRight.x - nearLeft.x) / 2, depth: nearLeft.y - farLeft.y, near: nearRight.x - nearLeft.x },
        tap: rect(car),
        picture: pictureOf(car.querySelector<HTMLImageElement>('.vehicle-sprite')!),
        ground: rect(car.querySelector('.car-body')!).width,
      }
    })
    const queueCars = [...document.querySelectorAll<HTMLElement>('.queue .car[data-size="1"]')].map((car) => ({
      id: car.dataset.car ?? '',
      picture: pictureOf(car.querySelector<HTMLImageElement>('.vehicle-sprite')!),
      ground: rect(car.querySelector('.car-body')!).width,
    }))
    const rowBand = (row: number, share: number, from: 'top' | 'bottom') => {
      const boxes = lots.slice(row * cols, row * cols + cols).map((lot) => lot.getBoundingClientRect())
      const [top, bottom] = [Math.min(...boxes.map((box) => box.top)), Math.max(...boxes.map((box) => box.bottom))]
      const [x0, x1] = [Math.min(...boxes.map((box) => box.left)), Math.max(...boxes.map((box) => box.right))]
      const height = (bottom - top) * share
      return { left: x0, top: from === 'top' ? top : bottom - height, width: x1 - x0, height }
    }
    const nearRow = cars.find((car) => car.row === rows - 1)
    const farRow = cars.find((car) => car.row === 0)
    return {
      window: { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight },
      parking: { topLeft, topRight, bottomLeft, bottomRight, rowLines, curb: curbOf(board) },
      queue: { topLeft: queueTopLeft, topRight: queueTopRight, bottomLeft: queueBottomLeft, bottomRight: queueBottomRight, curb: curbOf(slots) },
      cell: { near: nearRow ? nearRow.bay.near : (bottomRight.x - bottomLeft.x) / cols, far: (topRight.x - topLeft.x) / cols, farRow: farRow?.bay.width ?? null },
      curbFace: faceBottom.y - faceTop.y,
      cars,
      queueCars,
      ferries: [...document.querySelectorAll<HTMLElement>('.berth .ship:not([data-empty])')].map((ship) => pictureOf(ship.querySelector<HTMLImageElement>('.hull-sprite')!).width),
      light: { far: rowBand(0, 0.25, 'top'), near: rowBand(rows - 1, 0.25, 'bottom') },
      board: rect(board),
    }
  })
}

/**
 * The extent of the saturated pixels (a car body, its chrome and glass left out) in each box of a PNG, in px: the widest
 * row (a car across) or the span of the rows that have any (a car along).
 */
function bodyExtents(page: Page, png: Buffer, boxes: Rect[]): Promise<{ widest: number; tall: number }[]> {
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
        let [widest, firstRow, lastRow] = [0, -1, -1]
        for (let y = 0; y < height; y++) {
          let [first, last, count] = [-1, -1, 0]
          for (let x = 0; x < width; x++) {
            const index = (y * width + x) * 4
            const [r, g, b] = [pixels[index], pixels[index + 1], pixels[index + 2]]
            if (Math.max(r, g, b) - Math.min(r, g, b) <= 70) continue
            if (first < 0) first = x
            last = x
            count++
          }
          if (first >= 0) widest = Math.max(widest, last - first + 1)
          if (count >= 3) {
            if (firstRow < 0) firstRow = y
            lastRow = y
          }
        }
        return { widest, tall: firstRow < 0 ? 0 : lastRow - firstRow + 1 }
      })
    },
    { data: png.toString('base64'), boxes },
  )
}

const lightOf = (rgb: number[]) => round(oklch(rgb).l * 100)
const ratio = (value: number, of: number) => round(value / of, 3)
const meanOf = (values: number[]) => (values.length > 0 ? round(values.reduce((sum, value) => sum + value, 0) / values.length, 3) : null)
/** Per row from far (0) to near (2), the mean of the shares of the cars of one way. */
const perRow = (entries: { row: number; way: string; share: number }[]) =>
  Object.fromEntries(['across', 'along'].map((way) => [way, [0, 1, 2].map((row) => meanOf(entries.filter((entry) => entry.row === row && entry.way === way).map((entry) => entry.share)))]))

test.beforeAll(() => mkdirSync(OUTPUT, { recursive: true }))

for (const viewport of WINDOWS) {
  const name = `l5-${viewport.width}x${viewport.height}`
  test(`sketch4-${name}: rovinj/5 beside the reference, measured`, async ({ page }) => {
    await page.setViewportSize(viewport)
    const errors = await openShot(page, campaign[0], 5, 5)
    const scene = await readScene(page)
    const png = await page.screenshot({ type: 'png' })
    expect(errors).toEqual([])
    const referencePng = readFileSync(REFERENCE)
    const refWidth = REFERENCE_SIZE.width
    const { parking, queue } = scene
    const refParking = REFERENCE_PLANE.parking
    const refQueue = REFERENCE_PLANE.queue

    // Light: the far quarter of the far row and the near quarter of the near row, asphalt pixels only.
    const referenceLight = [
      { left: 90, top: 892, width: 780, height: 43 },
      { left: 40, top: 1400, width: 860, height: 46 },
    ]
    const [[refFar, refNear], [far, near], [refAsphalt], [sketchAsphalt]] = await Promise.all([
      meanColours(page, referencePng, referenceLight, 'asphalt'),
      meanColours(page, png, [scene.light.far, scene.light.near], 'asphalt'),
      meanColours(page, referencePng, [{ left: 60, top: 900, width: 820, height: 530 }], 'asphalt'),
      meanColours(page, png, [scene.board], 'asphalt'),
    ])

    // A car in its cell. The picture of the sketch from the page: its width against the width of its bay for a car
    // across the row, its height against the depth of its bay for one along it. Both by the saturated pixels of the
    // body too, which the reference has: a car across by its widest row against the cell width, one along by its rows.
    const referenceCells = REFERENCE_PLANE.cars.map(({ row, column }) => referenceCell(row, column))
    const [refBodies, sketchBodies] = await Promise.all([
      bodyExtents(page, referencePng, referenceCells.map(({ box }) => box)),
      bodyExtents(
        page,
        png,
        scene.cars.map(({ picture, bay }) => ({ left: picture.left, top: picture.top, width: picture.width, height: Math.min(picture.height, bay.depth * 1.6) })),
      ),
    ])
    const referenceBodies = perRow(
      REFERENCE_PLANE.cars.map(({ row, way }, index) => ({
        row,
        way,
        share: way === 'across' ? refBodies[index].widest / referenceCells[index].width : refBodies[index].tall / referenceCells[index].depth,
      })),
    )
    const sketchPictures = perRow(scene.cars.map(({ row, way, picture, bay }) => ({ row, way, share: way === 'across' ? picture.width / bay.width : picture.height / bay.depth })))
    const sketchBodiesPerRow = perRow(
      scene.cars.map(({ row, way, bay }, index) => ({ row, way, share: way === 'across' ? sketchBodies[index].widest / bay.width : sketchBodies[index].tall / bay.depth })),
    )

    const taps = scene.cars.map(({ id, tap }) => ({ car: id, width: round(tap.width), height: round(tap.height) }))
    const widthShare = (px: number) => ratio(px, scene.window.width)
    const measured = {
      shot: `sketch4-${name}`,
      level: `${campaign[0]}/5`,
      window: viewport,
      reference: { size: REFERENCE_SIZE, shownAt: { width: round((refWidth * viewport.height) / REFERENCE_SIZE.height), height: viewport.height } },
      cell: {
        method: 'width of a cell of the parking on screen at the near and the far edge, px and share of the window width',
        reference: {
          near: { px: round((refParking.bottom.right - refParking.bottom.left) / 4), share: ratio((refParking.bottom.right - refParking.bottom.left) / 4, refWidth) },
          far: { px: round((refParking.top.right - refParking.top.left) / 4), share: ratio((refParking.top.right - refParking.top.left) / 4, refWidth) },
        },
        sketch: { near: { px: round(scene.cell.near), share: widthShare(scene.cell.near) }, far: { px: round(scene.cell.far), share: widthShare(scene.cell.far) } },
      },
      carInCell: {
        method:
          'rows far (0) to near (2). picture: the sprite as drawn, a car across the row by its width against the width of its bay, one along by its height against the depth of its bay. body: the saturated pixels of the body (chrome, glass and wheels left out), measured the same way on the reference',
        target: 0.85,
        sketchPicture: sketchPictures,
        sketchBody: sketchBodiesPerRow,
        referenceBody: referenceBodies,
        queueAgainstFarRow: {
          method:
            'ground: the width on screen of the box a car stands in (its cell at the size of its row), the same for any way of the car; picture: its sprite as drawn, which depends on the way it faces',
          queue: scene.queueCars.map(({ id, picture, ground }) => ({ car: id, ground: round(ground), width: round(picture.width), height: round(picture.height) })),
          farRow: scene.cars
            .filter((car) => car.row === 0)
            .map(({ id, picture, ground }) => ({ car: id, ground: round(ground), width: round(picture.width), height: round(picture.height) })),
        },
      },
      ferry: {
        method: 'width of the hull sprite against the window width',
        reference: { px: REFERENCE_PLANE.ferry, share: ratio(REFERENCE_PLANE.ferry, refWidth) },
        sketch: scene.ferries.map((width) => ({ px: round(width), share: widthShare(width) })),
      },
      convergence: {
        method: 'far width against near width; lines: the outer painted lines; curb: the outer edges of the curb (Petr: 0.88–0.92)',
        reference: {
          parkingLines: ratio(refParking.top.right - refParking.top.left, refParking.bottom.right - refParking.bottom.left),
          queueLines: ratio(refQueue.top.right - refQueue.top.left, refQueue.bottom.right - refQueue.bottom.left),
        },
        sketch: {
          parkingLines: ratio(parking.topRight.x - parking.topLeft.x, parking.bottomRight.x - parking.bottomLeft.x),
          parkingCurb: ratio(parking.curb.far, parking.curb.near),
          queueLines: ratio(queue.topRight.x - queue.topLeft.x, queue.bottomRight.x - queue.bottomLeft.x),
          queueCurb: ratio(queue.curb.far, queue.curb.near),
        },
        rows: {
          reference: refParking.rows.slice(1).map((y, index) => round(y - refParking.rows[index])),
          sketch: parking.rowLines.slice(1).map((y, index) => round(y - parking.rowLines[index])),
        },
      },
      curbFace: {
        method: 'the front face of the far curb on screen; the reference value scaled to the window width',
        reference: { px: REFERENCE_PLANE.curbFace, atWindowWidth: round((REFERENCE_PLANE.curbFace * scene.window.width) / refWidth, 2) },
        sketch: { px: round(scene.curbFace, 2) },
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
      tapAreas: {
        smallest: { width: Math.min(...taps.map((tap) => tap.width)), height: Math.min(...taps.map((tap) => tap.height)) },
        cars: taps,
      },
    }
    writeFileSync(`${OUTPUT}/measure4-${name}.json`, `${JSON.stringify(measured, null, 2)}\n`)
    await besideReference(page, png, viewport, `${OUTPUT}/sketch4-${name}.png`)
  })
}
