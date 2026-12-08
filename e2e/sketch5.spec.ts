import { expect, test, type Page } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import campaign from '../src/content/campaign.json' with { type: 'json' }
import { tapReach } from '../src/game/render/layout.ts'
import { REFERENCE, REFERENCE_SIZE, besideReference, deltaE2000, describe, hueGap, meanColours, oklch, openShot, round } from './sketch-measure.ts'

// Sketch 5 of v1.4 for Petr (BRIEF v1.4, "Po náčrtu 4: ještě jedno kolo" with "Oprava k bodu 2 náčrtu 4"): the game
// screen at two dense levels and at level 5 (rovinj/5), on a phone (390 × 844) and on a 9:16 window (432 × 768,
// where the reference at the same height is as wide, so the two compare 1:1), each beside the reference and measured
// against it. Written to docs/design/v14/:
//   sketch5-<level>-<w>x<h>.png    the screenshot (left) beside the reference (right)
//   measure5-<level>-<w>x<h>.json  the reference against the sketch: a car in its lane in both directions, the far row
//                                  against the near one, far against near width of the parking, the waiting row and the
//                                  decks, the ferry against the window width, light and colour of the asphalt and the
//                                  smallest tap area
// Not part of the normal run:
//   SCREENS=1 E2E_PORT=43421 npx playwright test e2e/sketch5.spec.ts

test.skip(!process.env.SCREENS, 'Set SCREENS=1 to make sketch 5.')
test.use({ reducedMotion: 'reduce' })

const OUTPUT = 'docs/design/v14'
const WINDOWS = [
  { width: 390, height: 844 },
  { width: 432, height: 768 },
]
/** Levels in the order of the campaign: its number, and the port and number within the port. */
const levelAt = (port: string, level: number) => ({ port, level, number: campaign.indexOf(port) * 20 + level })
/**
 * Two dense levels for Petr to choose from (LOG, "jízdní pruhy místo stání"): of the levels with 3 columns the most
 * cars at the start (marseille/15, 16 on 3 × 6, only cars and three switches, no tarps, gates or ice that hide colours
 * or cells), and level 12, 4 × 3 like the level 12 of the reference; and level 5 as in sketches 2 to 4.
 */
const LEVELS = [
  { name: 'dense', ...levelAt('marseille', 15), why: 'the most cars at the start of the levels with 3 columns (16 on 3 × 6); only cars and three switches, no tarp, gate or ice' },
  { name: 'l12', ...levelAt('rovinj', 12), why: 'level 12 of the campaign, 4 × 3 with 12 cars: the grid and the number of the level of the reference' },
  { name: 'l5', ...levelAt('rovinj', 5), why: 'level 5 as in sketches 2 to 4' },
]

/**
 * Measured on the reference (941 × 1672) from profiles of its pixels: the outer white line of the parking 778.8 px wide
 * at the top (y 885.5) and 907.3 px at the bottom (y 1446.5), the waiting places 626.1 px at the top (y 710.5) and
 * 667.5 px at the bottom (y 829.5) (sketch 4). The ferries are 313 px wide. The places on the deck of the blue ferry
 * between their outer lines: 217.5 px at its far row (y 360, x 206–423.5) and 210.5 px at its near row (y 450, x
 * 222.5–433): not narrower at the far end, only shifted. Its cars are 63–64 px wide. A car in its lane by its saturated
 * pixels: the yellow car across the far row 173 × 119 px between the lines of its lane 149 px apart (y 890 and 1039),
 * 210 px of the lane long up to the next line (x 77 and 287); the green car along the far row 91 × 159 px against its
 * row of 157 px (lines at y 885 and 1042), so it reaches over its row.
 */
const REFERENCE_PLANE = {
  parking: { far: 778.8, near: 907.3 },
  queue: { far: 626.1, near: 667.5 },
  deck: { far: 217.5, near: 210.5, car: 63.5 },
  ferry: 313,
  lanes: { across: { car: [173, 119], lane: [210, 149] }, along: { car: 159, row: 157 } },
}

/** Points of the plane `element` (px from the top left of its box) on screen, through its 3D transform. */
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
    /** Far and near width on screen of the box of a plane, at its edges. */
    const widths = (plane: HTMLElement) => {
      const [w, h] = [plane.offsetWidth, plane.offsetHeight]
      const [topLeft, topRight, bottomLeft, bottomRight] = project(plane, [
        [0, 0],
        [w, 0],
        [0, h],
        [w, h],
      ])
      return { far: topRight.x - topLeft.x, near: bottomRight.x - bottomLeft.x, height: bottomLeft.y - topLeft.y }
    }
    const pictureOf = (image: HTMLImageElement) => {
      const box = image.getBoundingClientRect()
      const scale = Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight)
      const [width, height] = [image.naturalWidth * scale, image.naturalHeight * scale]
      return { left: box.left + (box.width - width) / 2, top: box.bottom - height, width, height }
    }
    const rect = (element: Element) => {
      const { left, top, width, height } = element.getBoundingClientRect()
      return { left, top, width, height }
    }
    const board = document.querySelector<HTMLElement>('.board')!
    const game = document.querySelector<HTMLElement>('section.game')!
    const style = getComputedStyle(game)
    const cols = Number(style.getPropertyValue('--cols'))
    const gap = Number.parseFloat(style.getPropertyValue('--grid-gap'))
    const lots = [...board.querySelectorAll<HTMLElement>('.lot')]
    const rows = lots.length / cols
    const lotBoxes = flat(board, lots)
    /** Width on screen of a row of the grid at its middle, one pitch of the raster. */
    const rowPitch = (row: number) => {
      const [first, last] = [lotBoxes[row * cols], lotBoxes[row * cols + cols - 1]]
      const middle = (first.top + first.bottom) / 2
      const [left, right] = project(board, [
        [first.left - gap / 2, middle],
        [last.right + gap / 2, middle],
      ])
      return (right.x - left.x) / cols
    }
    // Each vehicle in its lane: the lines of the lane (its `::before`) and the pitch of its cells projected at the
    // middle of its cells, the picture of the vehicle as drawn.
    const lanes = [...board.querySelectorAll<HTMLElement>('.lane')]
    const span = (value: string) => {
      const [start, count = 1] = value.split('/').map((part) => Number.parseInt(part.replace('span', ''), 10))
      return [start - 1, start + count - 2]
    }
    const carElements = [...board.querySelectorAll<HTMLElement>('.car')]
    const carBoxes = flat(board, carElements)
    const cars = carElements.map((car, index) => {
      const dir = car.dataset.dir ?? ''
      const way = dir === 'N' || dir === 'S' ? 'along' : 'across'
      const [columns, rowSpan] = [span(car.style.gridColumn), span(car.style.gridRow)]
      const lane = lanes.find((candidate) => {
        const [laneColumns, laneRows] = [span(candidate.style.gridColumn), span(candidate.style.gridRow)]
        return candidate.dataset.way === way && laneColumns[0] <= columns[0] && laneColumns[1] >= columns[1] && laneRows[0] <= rowSpan[0] && laneRows[1] >= rowSpan[1]
      })!
      const box = carBoxes[index]
      const [middleX, middleY] = [(box.left + box.right) / 2, (box.top + box.bottom) / 2]
      const property = (name: string) => Number.parseFloat(lane.style.getPropertyValue(name))
      const [pitchNear, pitchFar, pitchLeft, pitchRight] = project(board, [
        [middleX, box.bottom + gap / 2],
        [middleX, box.top - gap / 2],
        [box.left - gap / 2, middleY],
        [box.right + gap / 2, middleY],
      ])
      const pitch = way === 'across' ? pitchRight.x - pitchLeft.x : pitchNear.y - pitchFar.y
      const laneSize = (() => {
        if (way === 'along') {
          const [left, right] = project(board, [
            [middleX - property('--lane-width') / 2, middleY],
            [middleX + property('--lane-width') / 2, middleY],
          ])
          return right.x - left.x
        }
        const [near, far] = project(board, [
          [middleX, box.bottom - property('--lane-bottom')],
          [middleX, box.bottom - property('--lane-bottom') - property('--lane-depth')],
        ])
        return near.y - far.y
      })()
      const lines = getComputedStyle(lane, '::before')
      const picture = pictureOf(car.querySelector<HTMLImageElement>('.vehicle-sprite')!)
      return {
        id: car.dataset.car ?? '',
        way,
        size: Number(car.dataset.size),
        row: rowSpan[1],
        line: Number.parseFloat(lines.borderLeftWidth) || Number.parseFloat(lines.borderTopWidth),
        // Along its lane: its length against its pitch; across it: its other side against the lines of the lane.
        length: (way === 'across' ? picture.width : picture.height) / pitch,
        width: (way === 'across' ? picture.height : picture.width) / laneSize,
        picture,
        tap: rect(car),
      }
    })
    const deckShapes = [...document.querySelectorAll<HTMLElement>('.berth .ship:not([data-empty]) .deck')].map((deck) => widths(deck))
    const deckCars = [...document.querySelectorAll<HTMLElement>('.deck-unit[data-filled] .deck-sprite')].map((image) => pictureOf(image as HTMLImageElement))
    const asphaltBox = rect(board)
    return {
      window: { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight },
      rows,
      cols,
      gap,
      target: Number.parseFloat(style.getPropertyValue('--target-min')),
      pitch: { far: rowPitch(0), near: rowPitch(rows - 1) },
      parking: widths(board),
      queue: widths(document.querySelector<HTMLElement>('.queue-slots')!),
      decks: deckShapes,
      deckCars,
      cars,
      ferries: [...document.querySelectorAll<HTMLElement>('.berth .ship:not([data-empty])')].map((ship) => pictureOf(ship.querySelector<HTMLImageElement>('.hull-sprite')!).width),
      board: asphaltBox,
      farRow: (() => {
        const first = lotBoxes[0]
        const [top, bottom] = project(board, [
          [first.left, first.top],
          [first.left, first.bottom],
        ])
        return bottom.y - top.y
      })(),
    }
  })
}

const ratio = (value: number, of: number) => round(value / of, 3)
const meanOf = (values: number[]) => (values.length > 0 ? round(values.reduce((sum, value) => sum + value, 0) / values.length, 3) : null)
const rangeOf = (values: number[]) => (values.length > 0 ? [round(Math.min(...values), 3), round(Math.max(...values), 3)] : null)
const lightOf = (rgb: number[]) => round(oklch(rgb).l * 100)

test.beforeAll(() => mkdirSync(OUTPUT, { recursive: true }))

for (const level of LEVELS) {
  for (const viewport of WINDOWS) {
    const name = `${level.name}-${viewport.width}x${viewport.height}`
    test(`sketch5-${name}: ${level.port}/${level.level} beside the reference, measured`, async ({ page }) => {
      test.setTimeout(120_000)
      await page.setViewportSize(viewport)
      const errors = await openShot(page, level.port, level.level, level.number)
      const scene = await readScene(page)
      const png = await page.screenshot({ type: 'png' })
      expect(errors).toEqual([])
      const referencePng = readFileSync(REFERENCE)
      const refWidth = REFERENCE_SIZE.width
      const ref = REFERENCE_PLANE

      // Asphalt: the pixels of the parking that are neither a car, paint nor a dark gap, against those of the reference
      // parking; the paving next to the parking for contrast.
      const [[refAsphalt], [sketchAsphalt]] = await Promise.all([
        meanColours(page, referencePng, [{ left: 60, top: 900, width: 820, height: 530 }], 'asphalt'),
        meanColours(page, png, [scene.board], 'asphalt'),
      ])

      const fillOf = (way: string, size: number) => {
        const of = scene.cars.filter((car) => car.way === way && car.size === size)
        return {
          vehicles: of.length,
          length: { mean: meanOf(of.map((car) => car.length)), range: rangeOf(of.map((car) => car.length)) },
          width: { mean: meanOf(of.map((car) => car.width)), range: rangeOf(of.map((car) => car.width)) },
          perRow: Array.from({ length: scene.rows }, (_, row) => {
            const inRow = of.filter((car) => car.row === row)
            return inRow.length === 0 ? null : { row, length: meanOf(inRow.map((car) => car.length)), width: meanOf(inRow.map((car) => car.width)) }
          }).filter(Boolean),
        }
      }
      const reach = tapReach(scene.farRow, scene.gap, scene.target)
      const taps = scene.cars.map(({ id, tap }) => ({ car: id, width: round(tap.width), height: round(tap.height), withReach: { width: round(tap.width + 2 * reach), height: round(tap.height + 2 * reach) } }))
      const widthShare = (px: number) => ratio(px, scene.window.width)
      const measured = {
        shot: `sketch5-${name}`,
        level: `${level.port}/${level.level}`,
        campaignNumber: level.number,
        why: level.why,
        grid: { cols: scene.cols, rows: scene.rows, carsOnGrid: scene.cars.length },
        window: viewport,
        reference: { size: REFERENCE_SIZE, shownAt: { width: round((refWidth * viewport.height) / REFERENCE_SIZE.height), height: viewport.height } },
        carInLane: {
          method:
            'the picture of each vehicle as drawn: its length against its pitch along its lane (its cells with the gaps, the vehicles stand nose to tail), its other side against the white lines of its lane at its middle (Petr: 0.85–0.90 in both)',
          target: [0.85, 0.9],
          across: fillOf('across', 1),
          along: fillOf('along', 1),
          vansAcross: fillOf('across', 2),
          vansAlong: fillOf('along', 2),
          reference: {
            across: { length: ratio(ref.lanes.across.car[0], ref.lanes.across.lane[0]), width: ratio(ref.lanes.across.car[1], ref.lanes.across.lane[1]) },
            along: { lengthOfRow: ratio(ref.lanes.along.car, ref.lanes.along.row) },
          },
          lineWidth: { sketch: round(Math.min(...scene.cars.map((car) => car.line)), 2), referenceAtWindowWidth: round((8 * scene.window.width) / refWidth, 2) },
        },
        backRow: {
          method: 'width of one pitch of the raster at the middle of the far row against the near row, and how much smaller (Petr: 25–30 %)',
          sketch: { far: round(scene.pitch.far), near: round(scene.pitch.near), smallerPercent: round((1 - scene.pitch.far / scene.pitch.near) * 100) },
          reference: { smallerPercent: round((1 - ref.parking.far / ref.parking.near) * 100), note: 'its outer lines, top against bottom: its far row is less smaller still' },
        },
        convergence: {
          method: 'far width against near width of the plane (parking and waiting row: the asphalt; decks: the plane of the places); sketch 4: parking 0.886–0.899',
          reference: { parking: ratio(ref.parking.far, ref.parking.near), queue: ratio(ref.queue.far, ref.queue.near), deck: ratio(ref.deck.far, ref.deck.near) },
          sketch: {
            parking: ratio(scene.parking.far, scene.parking.near),
            queue: ratio(scene.queue.far, scene.queue.near),
            decks: scene.decks.map((deck) => ({ far: round(deck.far), near: round(deck.near), ratio: ratio(deck.far, deck.near) })),
          },
        },
        deckCars: {
          method: 'the picture of a car on a deck against the width of its ferry',
          sketch: scene.deckCars.map((picture) => ({ width: round(picture.width), height: round(picture.height), ofFerry: ratio(picture.width, scene.ferries[0]) })),
          reference: { ofFerry: ratio(ref.deck.car, ref.ferry) },
        },
        ferry: {
          method: 'width of the hull sprite against the window width',
          reference: { px: ref.ferry, share: ratio(ref.ferry, refWidth) },
          sketch: scene.ferries.map((width) => ({ px: round(width), share: widthShare(width) })),
        },
        asphalt: {
          method: 'mean of the asphalt pixels of the parking (no car, paint or dark gap), OKLCH lightness and ΔE2000 against the reference',
          reference: { ...describe(refAsphalt), lightness: lightOf(refAsphalt) },
          sketch: { ...describe(sketchAsphalt), lightness: lightOf(sketchAsphalt) },
          hueGapDegrees: round(hueGap(oklch(refAsphalt).h, oklch(sketchAsphalt).h)),
          deltaE2000: round(deltaE2000(refAsphalt, sketchAsphalt), 2),
        },
        tapAreas: {
          method: 'the box of each car on screen (its cells), and with the reach that takes taps around a small car (layout.ts tapReach)',
          reach: round(reach, 1),
          smallest: { width: Math.min(...taps.map((tap) => tap.width)), height: Math.min(...taps.map((tap) => tap.height)) },
          smallestWithReach: { width: Math.min(...taps.map((tap) => tap.withReach.width)), height: Math.min(...taps.map((tap) => tap.withReach.height)) },
          cars: taps,
        },
      }
      writeFileSync(`${OUTPUT}/measure5-${name}.json`, `${JSON.stringify(measured, null, 2)}\n`)
      await besideReference(page, png, viewport, `${OUTPUT}/sketch5-${name}.png`)
    })
  }
}
